from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from datetime import date, datetime, timedelta
from typing import List, Optional, Dict, Any
import os
import pandas as pd

from models.models import MLModel, ModelType
from forecasts.models import Forecast
from models.schemas import MLModelCreate, MLModelUpdate, TrainingRequest, PredictionRequest, ModelPerformance
from traffic.models import TrafficData
from models.arima_model import ARIMAForecaster
from models.lstm_model import LSTMForecaster
from models.hybrid_model import HybridForecaster
from config import settings

class ModelService:
    @staticmethod
    def get_models(db: Session, skip: int = 0, limit: int = 100) -> List[MLModel]:
        return db.query(MLModel).offset(skip).limit(limit).all()
    
    @staticmethod
    def get_model_by_id(db: Session, model_id: int) -> Optional[MLModel]:
        return db.query(MLModel).filter(MLModel.id == model_id).first()
    
    @staticmethod
    def create_model(db: Session, model: MLModelCreate, created_by: int) -> MLModel:
        db_model = MLModel(
            name=model.name,
            model_type=model.model_type.value,
            parameters=model.parameters,
            training_data_start=model.training_data_start,
            training_data_end=model.training_data_end,
            created_by=created_by
        )
        db.add(db_model)
        db.commit()
        db.refresh(db_model)
        return db_model
    
    @staticmethod
    def update_model(db: Session, model_id: int, model_update: MLModelUpdate) -> Optional[MLModel]:
        model = db.query(MLModel).filter(MLModel.id == model_id).first()
        if not model:
            return None
        
        update_data = model_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(model, field, value)
        
        db.commit()
        db.refresh(model)
        return model
    
    @staticmethod
    def delete_model(db: Session, model_id: int) -> bool:
        model = db.query(MLModel).filter(MLModel.id == model_id).first()
        if not model:
            return False
        
        # Delete model file if exists
        if model.model_file_path and os.path.exists(model.model_file_path):
            try:
                os.remove(model.model_file_path)
            except:
                pass
        
        db.delete(model)
        db.commit()
        return True
    
    @staticmethod
    def get_traffic_data_for_training(db: Session, page_url: str, days: int) -> pd.DataFrame:
        """Get traffic data for model training"""
        start_date = date.today() - timedelta(days=days)
        
        traffic_data = db.query(TrafficData).filter(
            TrafficData.page_url == page_url,
            TrafficData.date_recorded >= start_date
        ).order_by(TrafficData.date_recorded).all()
        
        # Convert to DataFrame
        data = []
        for record in traffic_data:
            data.append({
                'date_recorded': record.date_recorded,
                'daily_views': record.daily_views,
                'unique_visitors': record.unique_visitors,
                'bounce_rate': float(record.bounce_rate),
                'conversion_rate': float(record.conversion_rate)
            })
        
        return pd.DataFrame(data)
    
    @staticmethod
    def train_model(db: Session, request: TrainingRequest, created_by: int) -> Dict[str, Any]:
        """Train a new ML model"""
        try:
            # Get training data
            training_data = ModelService.get_traffic_data_for_training(
                db, request.page_url, request.training_days
            )
            
            if len(training_data) < 30:
                return {
                    'success': False,
                    'error': 'Insufficient training data. Need at least 30 days of data.'
                }
            
            # Create model instance based on type
            if request.model_type == ModelType.ARIMA:
                model = ARIMAForecaster()
                if request.parameters:
                    if 'order' in request.parameters:
                        model.order = tuple(request.parameters['order'])
            elif request.model_type == ModelType.LSTM:
                model = LSTMForecaster()
                if request.parameters:
                    model.sequence_length = request.parameters.get('sequence_length', 30)
                    model.units = request.parameters.get('units', 50)
                    model.dropout = request.parameters.get('dropout', 0.2)
            elif request.model_type == ModelType.HYBRID:
                model = HybridForecaster()
                if request.parameters:
                    model.arima_weight = request.parameters.get('arima_weight', 0.4)
                    model.lstm_weight = request.parameters.get('lstm_weight', 0.6)
            else:
                return {
                    'success': False,
                    'error': f'Unsupported model type: {request.model_type}'
                }
            
            # Train the model
            training_start = datetime.now()
            training_result = model.train(training_data, **(request.parameters or {}))
            training_time = (datetime.now() - training_start).total_seconds()
            
            if not training_result['success']:
                return training_result
            
            # Create database record
            db_model = MLModel(
                name=request.model_name,
                model_type=request.model_type.value,
                parameters=request.parameters,
                training_data_start=training_data['date_recorded'].min(),
                training_data_end=training_data['date_recorded'].max(),
                accuracy_score=None,  # Will be calculated later
                mae=training_result.get('mae'),
                rmse=training_result.get('rmse'),
                mape=training_result.get('mape'),
                training_log=str(training_result),
                created_by=created_by
            )
            
            db.add(db_model)
            db.commit()
            db.refresh(db_model)
            
            # Save model to disk
            model_filename = f"model_{db_model.id}_{request.model_type.value}.pkl"
            model_filepath = os.path.join(settings.MODELS_DIR, model_filename)
            
            if model.save_model(model_filepath):
                db_model.model_file_path = model_filepath
                db.commit()
            
            return {
                'success': True,
                'model_id': db_model.id,
                'training_time': training_time,
                'performance_metrics': {
                    'mae': training_result.get('mae'),
                    'rmse': training_result.get('rmse'),
                    'mape': training_result.get('mape')
                },
                'training_result': training_result
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    @staticmethod
    def make_prediction(db: Session, request: PredictionRequest, created_by: int) -> Dict[str, Any]:
        """Make predictions using a trained model"""
        try:
            # Get model from database
            db_model = ModelService.get_model_by_id(db, request.model_id)
            if not db_model or not db_model.is_active:
                return {
                    'success': False,
                    'error': 'Model not found or inactive'
                }
            
            # Load model from disk
            if not db_model.model_file_path or not os.path.exists(db_model.model_file_path):
                return {
                    'success': False,
                    'error': 'Model file not found'
                }
            
            # Create model instance and load
            if db_model.model_type == 'arima':
                model = ARIMAForecaster()
            elif db_model.model_type == 'lstm':
                model = LSTMForecaster()
            elif db_model.model_type == 'hybrid':
                model = HybridForecaster()
            else:
                return {
                    'success': False,
                    'error': f'Unsupported model type: {db_model.model_type}'
                }
            
            if not model.load_model(db_model.model_file_path):
                return {
                    'success': False,
                    'error': 'Failed to load model'
                }
            
            # Get recent data for prediction context (LSTM needs this)
            recent_data = ModelService.get_traffic_data_for_training(
                db, request.page_url, 60  # Get last 60 days for context
            )
            
            # Make predictions
            if db_model.model_type == 'arima':
                prediction_result = model.predict(steps=request.forecast_days)
            else:
                prediction_result = model.predict(recent_data, steps=request.forecast_days)
            
            if not prediction_result['success']:
                return prediction_result
            
            # Save forecasts to database
            forecasts = []
            for i, pred in enumerate(prediction_result['predictions']):
                forecast_date = date.today() + timedelta(days=i+1)
                
                forecast = Forecast(
                    model_id=request.model_id,
                    page_url=request.page_url,
                    forecast_date=forecast_date,
                    predicted_views=pred['predicted_value'],
                    confidence_lower=pred['confidence_lower'],
                    confidence_upper=pred['confidence_upper'],
                    created_by=created_by
                )
                
                db.add(forecast)
                forecasts.append(forecast)
            
            db.commit()
            
            return {
                'success': True,
                'forecasts': prediction_result['predictions'],
                'model_info': {
                    'model_id': db_model.id,
                    'model_name': db_model.name,
                    'model_type': db_model.model_type
                }
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    @staticmethod
    def get_model_performance(db: Session) -> List[ModelPerformance]:
        """Get performance metrics for all models"""
        performance_data = db.query(
            MLModel.id,
            MLModel.name,
            MLModel.model_type,
            MLModel.accuracy_score,
            MLModel.mae,
            MLModel.rmse,
            MLModel.mape,
            func.count(Forecast.id).label('total_forecasts'),
            func.avg(Forecast.prediction_error).label('avg_prediction_error')
        ).outerjoin(Forecast).filter(
            MLModel.is_active == True
        ).group_by(
            MLModel.id, MLModel.name, MLModel.model_type,
            MLModel.accuracy_score, MLModel.mae, MLModel.rmse, MLModel.mape
        ).all()
        
        return [
            ModelPerformance(
                model_id=row.id,
                model_name=row.name,
                model_type=row.model_type,
                accuracy_score=row.accuracy_score,
                mae=row.mae,
                rmse=row.rmse,
                mape=row.mape,
                total_forecasts=row.total_forecasts,
                avg_prediction_error=row.avg_prediction_error
            )
            for row in performance_data
        ]
