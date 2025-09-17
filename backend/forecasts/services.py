from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_
from datetime import date, datetime, timedelta
from typing import List, Optional, Dict, Any
import numpy as np

from forecasts.models import Forecast
from forecasts.schemas import ForecastCreate, ForecastUpdate, ForecastAccuracy
from models.models import MLModel
from traffic.models import TrafficData

class ForecastService:
    @staticmethod
    def create_forecast(db: Session, forecast: ForecastCreate, created_by: int) -> Forecast:
        db_forecast = Forecast(
            **forecast.dict(),
            created_by=created_by
        )
        db.add(db_forecast)
        db.commit()
        db.refresh(db_forecast)
        return db_forecast
    
    @staticmethod
    def get_forecasts(
        db: Session,
        page_url: Optional[str] = None,
        model_id: Optional[int] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[Forecast]:
        query = db.query(Forecast)
        
        if page_url:
            query = query.filter(Forecast.page_url == page_url)
        if model_id:
            query = query.filter(Forecast.model_id == model_id)
        if start_date:
            query = query.filter(Forecast.forecast_date >= start_date)
        if end_date:
            query = query.filter(Forecast.forecast_date <= end_date)
        
        return query.order_by(desc(Forecast.forecast_date)).offset(skip).limit(limit).all()
    
    @staticmethod
    def update_forecast_actual(db: Session, forecast_id: int, actual_views: int) -> Optional[Forecast]:
        forecast = db.query(Forecast).filter(Forecast.id == forecast_id).first()
        if not forecast:
            return None
        
        forecast.actual_views = actual_views
        
        # Calculate prediction error
        if forecast.predicted_views > 0:
            forecast.prediction_error = abs(forecast.predicted_views - actual_views) / forecast.predicted_views * 100
        
        db.commit()
        db.refresh(forecast)
        return forecast
    
    @staticmethod
    def update_forecasts_with_actual_data(db: Session) -> Dict[str, Any]:
        """Update forecasts with actual traffic data where available"""
        try:
            # Get forecasts that don't have actual values yet
            forecasts_to_update = db.query(Forecast).filter(
                Forecast.actual_views.is_(None),
                Forecast.forecast_date <= date.today()
            ).all()
            
            updated_count = 0
            
            for forecast in forecasts_to_update:
                # Find matching traffic data
                traffic_data = db.query(TrafficData).filter(
                    TrafficData.page_url == forecast.page_url,
                    TrafficData.date_recorded == forecast.forecast_date
                ).first()
                
                if traffic_data:
                    forecast.actual_views = traffic_data.daily_views
                    
                    # Calculate prediction error
                    if forecast.predicted_views > 0:
                        forecast.prediction_error = abs(forecast.predicted_views - traffic_data.daily_views) / forecast.predicted_views * 100
                    
                    updated_count += 1
            
            db.commit()
            
            return {
                'success': True,
                'updated_forecasts': updated_count,
                'message': f'Updated {updated_count} forecasts with actual data'
            }
            
        except Exception as e:
            db.rollback()
            return {
                'success': False,
                'error': str(e)
            }
    
    @staticmethod
    def get_forecast_accuracy(db: Session, model_id: Optional[int] = None) -> List[ForecastAccuracy]:
        """Calculate accuracy metrics for models"""
        query = db.query(
            MLModel.id,
            MLModel.name,
            func.count(Forecast.id).label('total_forecasts'),
            func.count(Forecast.actual_views).label('forecasts_with_actual'),
            func.avg(Forecast.prediction_error).label('avg_prediction_error')
        ).join(Forecast).filter(
            Forecast.actual_views.isnot(None)
        )
        
        if model_id:
            query = query.filter(MLModel.id == model_id)
        
        results = query.group_by(MLModel.id, MLModel.name).all()
        
        accuracy_data = []
        for result in results:
            # Calculate additional metrics
            forecasts = db.query(Forecast).filter(
                Forecast.model_id == result.id,
                Forecast.actual_views.isnot(None)
            ).all()
            
            if forecasts:
                # Calculate MAE and RMSE
                errors = [abs(f.predicted_views - f.actual_views) for f in forecasts]
                mae = np.mean(errors)
                rmse = np.sqrt(np.mean([e**2 for e in errors]))
                
                # Calculate accuracy within 10% threshold
                accurate_count = sum(1 for f in forecasts 
                                   if abs(f.predicted_views - f.actual_views) / f.actual_views <= 0.1)
                accuracy_percentage = (accurate_count / len(forecasts)) * 100
                
                accuracy_data.append(ForecastAccuracy(
                    model_id=result.id,
                    model_name=result.name,
                    total_forecasts=result.total_forecasts,
                    accurate_forecasts=accurate_count,
                    accuracy_percentage=accuracy_percentage,
                    avg_prediction_error=result.avg_prediction_error or 0,
                    mae=mae,
                    rmse=rmse
                ))
        
        return accuracy_data
    
    @staticmethod
    def get_forecast_comparison(db: Session, page_url: str, forecast_date: date) -> Dict[str, Any]:
        """Compare forecasts from different models for the same page and date"""
        forecasts = db.query(Forecast).join(MLModel).filter(
            Forecast.page_url == page_url,
            Forecast.forecast_date == forecast_date
        ).all()
        
        if not forecasts:
            return {
                'page_url': page_url,
                'forecast_date': forecast_date,
                'models': [],
                'actual_views': None
            }
        
        model_predictions = []
        actual_views = None
        
        for forecast in forecasts:
            model_info = {
                'model_id': forecast.model_id,
                'model_name': forecast.model.name,
                'model_type': forecast.model.model_type,
                'predicted_views': forecast.predicted_views,
                'confidence_lower': forecast.confidence_lower,
                'confidence_upper': forecast.confidence_upper,
                'prediction_error': float(forecast.prediction_error) if forecast.prediction_error else None
            }
            model_predictions.append(model_info)
            
            if forecast.actual_views and not actual_views:
                actual_views = forecast.actual_views
        
        return {
            'page_url': page_url,
            'forecast_date': forecast_date,
            'models': model_predictions,
            'actual_views': actual_views
        }
