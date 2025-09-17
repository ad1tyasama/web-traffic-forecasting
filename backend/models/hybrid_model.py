import numpy as np
import pandas as pd
from typing import Dict, List, Optional
from models.arima_model import ARIMAForecaster
from models.lstm_model import LSTMForecaster

class HybridForecaster:
    def __init__(self, arima_weight: float = 0.4, lstm_weight: float = 0.6):
        self.arima_weight = arima_weight
        self.lstm_weight = lstm_weight
        self.arima_model = ARIMAForecaster()
        self.lstm_model = LSTMForecaster()
        self.is_trained = False
        
        # Ensure weights sum to 1
        total_weight = arima_weight + lstm_weight
        self.arima_weight = arima_weight / total_weight
        self.lstm_weight = lstm_weight / total_weight
    
    def train(self, data: pd.DataFrame, **kwargs) -> Dict[str, any]:
        """Train both ARIMA and LSTM models"""
        try:
            # Train ARIMA model
            arima_result = self.arima_model.train(data)
            if not arima_result['success']:
                return {
                    'success': False,
                    'error': f"ARIMA training failed: {arima_result['error']}"
                }
            
            # Train LSTM model
            lstm_result = self.lstm_model.train(data, **kwargs)
            if not lstm_result['success']:
                return {
                    'success': False,
                    'error': f"LSTM training failed: {lstm_result['error']}"
                }
            
            self.is_trained = True
            
            # Combine performance metrics
            combined_mae = (arima_result['mae'] * self.arima_weight + 
                           lstm_result['mae'] * self.lstm_weight)
            combined_rmse = (arima_result['rmse'] * self.arima_weight + 
                            lstm_result['rmse'] * self.lstm_weight)
            combined_mape = (arima_result['mape'] * self.arima_weight + 
                            lstm_result['mape'] * self.lstm_weight)
            
            return {
                'success': True,
                'arima_results': arima_result,
                'lstm_results': lstm_result,
                'combined_metrics': {
                    'mae': combined_mae,
                    'rmse': combined_rmse,
                    'mape': combined_mape
                },
                'weights': {
                    'arima_weight': self.arima_weight,
                    'lstm_weight': self.lstm_weight
                }
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def predict(self, data: pd.DataFrame, steps: int = 7, confidence_level: float = 0.95) -> Dict[str, any]:
        """Make hybrid predictions combining ARIMA and LSTM"""
        if not self.is_trained:
            raise ValueError("Model must be trained before making predictions")
        
        try:
            # Get ARIMA predictions
            arima_pred = self.arima_model.predict(steps=steps, confidence_level=confidence_level)
            if not arima_pred['success']:
                return {
                    'success': False,
                    'error': f"ARIMA prediction failed: {arima_pred['error']}"
                }
            
            # Get LSTM predictions
            lstm_pred = self.lstm_model.predict(data, steps=steps)
            if not lstm_pred['success']:
                return {
                    'success': False,
                    'error': f"LSTM prediction failed: {lstm_pred['error']}"
                }
            
            # Combine predictions using weighted average
            hybrid_predictions = []
            for i in range(steps):
                arima_val = arima_pred['predictions'][i]['predicted_value']
                lstm_val = lstm_pred['predictions'][i]['predicted_value']
                
                # Weighted combination
                hybrid_val = int(arima_val * self.arima_weight + lstm_val * self.lstm_weight)
                
                # Combine confidence intervals (use ARIMA's intervals as base)
                arima_lower = arima_pred['predictions'][i]['confidence_lower']
                arima_upper = arima_pred['predictions'][i]['confidence_upper']
                lstm_lower = lstm_pred['predictions'][i]['confidence_lower']
                lstm_upper = lstm_pred['predictions'][i]['confidence_upper']
                
                # Weighted confidence intervals
                hybrid_lower = int(arima_lower * self.arima_weight + lstm_lower * self.lstm_weight)
                hybrid_upper = int(arima_upper * self.arima_weight + lstm_upper * self.lstm_weight)
                
                hybrid_predictions.append({
                    'step': i + 1,
                    'predicted_value': max(0, hybrid_val),
                    'confidence_lower': max(0, hybrid_lower),
                    'confidence_upper': max(0, hybrid_upper),
                    'arima_prediction': arima_val,
                    'lstm_prediction': lstm_val
                })
            
            return {
                'success': True,
                'predictions': hybrid_predictions,
                'weights': {
                    'arima_weight': self.arima_weight,
                    'lstm_weight': self.lstm_weight
                },
                'individual_results': {
                    'arima': arima_pred,
                    'lstm': lstm_pred
                }
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def save_model(self, filepath: str) -> bool:
        """Save both models"""
        try:
            if not self.is_trained:
                return False
            
            # Save ARIMA model
            arima_path = filepath.replace('.pkl', '_arima.pkl')
            if not self.arima_model.save_model(arima_path):
                return False
            
            # Save LSTM model
            lstm_path = filepath.replace('.pkl', '_lstm.pkl')
            if not self.lstm_model.save_model(lstm_path):
                return False
            
            # Save hybrid model metadata
            import pickle
            import os
            
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            hybrid_data = {
                'arima_weight': self.arima_weight,
                'lstm_weight': self.lstm_weight,
                'is_trained': self.is_trained,
                'arima_path': arima_path,
                'lstm_path': lstm_path
            }
            
            with open(filepath, 'wb') as f:
                pickle.dump(hybrid_data, f)
            
            return True
        except Exception as e:
            print(f"Error saving hybrid model: {e}")
            return False
    
    def load_model(self, filepath: str) -> bool:
        """Load both models"""
        try:
            import pickle
            
            with open(filepath, 'rb') as f:
                hybrid_data = pickle.load(f)
            
            # Load weights and metadata
            self.arima_weight = hybrid_data['arima_weight']
            self.lstm_weight = hybrid_data['lstm_weight']
            self.is_trained = hybrid_data['is_trained']
            
            # Load individual models
            if not self.arima_model.load_model(hybrid_data['arima_path']):
                return False
            
            if not self.lstm_model.load_model(hybrid_data['lstm_path']):
                return False
            
            return True
        except Exception as e:
            print(f"Error loading hybrid model: {e}")
            return False
