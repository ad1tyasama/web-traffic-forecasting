import numpy as np
import pandas as pd
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.stattools import adfuller
from statsmodels.graphics.tsaplots import plot_acf, plot_pacf
from sklearn.metrics import mean_absolute_error, mean_squared_error
import warnings
import pickle
import os
from typing import Tuple, Dict, List, Optional

warnings.filterwarnings('ignore')

class ARIMAForecaster:
    def __init__(self, order: Tuple[int, int, int] = None):
        self.order = order or (2, 1, 2)  # Default ARIMA(2,1,2)
        self.model = None
        self.fitted_model = None
        self.is_trained = False
        
    def check_stationarity(self, data: pd.Series) -> Dict[str, any]:
        """Check if the time series is stationary using ADF test"""
        result = adfuller(data.dropna())
        return {
            'adf_statistic': result[0],
            'p_value': result[1],
            'critical_values': result[4],
            'is_stationary': result[1] <= 0.05
        }
    
    def auto_arima_order(self, data: pd.Series, max_p: int = 5, max_d: int = 2, max_q: int = 5) -> Tuple[int, int, int]:
        """Automatically determine the best ARIMA order using AIC"""
        best_aic = float('inf')
        best_order = (1, 1, 1)
        
        for p in range(max_p + 1):
            for d in range(max_d + 1):
                for q in range(max_q + 1):
                    try:
                        model = ARIMA(data, order=(p, d, q))
                        fitted = model.fit()
                        if fitted.aic < best_aic:
                            best_aic = fitted.aic
                            best_order = (p, d, q)
                    except:
                        continue
        
        return best_order
    
    def prepare_data(self, data: pd.DataFrame, date_col: str = 'date_recorded', 
                    value_col: str = 'daily_views') -> pd.Series:
        """Prepare data for ARIMA modeling"""
        # Convert to datetime and sort
        data[date_col] = pd.to_datetime(data[date_col])
        data = data.sort_values(date_col)
        
        # Set date as index and create time series
        ts_data = data.set_index(date_col)[value_col]
        
        # Handle missing dates by reindexing
        full_date_range = pd.date_range(start=ts_data.index.min(), 
                                       end=ts_data.index.max(), freq='D')
        ts_data = ts_data.reindex(full_date_range)
        
        # Fill missing values with interpolation
        ts_data = ts_data.interpolate(method='linear')
        
        return ts_data
    
    def train(self, data: pd.DataFrame, auto_order: bool = True) -> Dict[str, any]:
        """Train the ARIMA model"""
        try:
            # Prepare time series data
            ts_data = self.prepare_data(data)
            
            # Check stationarity
            stationarity = self.check_stationarity(ts_data)
            
            # Auto-determine order if requested
            if auto_order:
                self.order = self.auto_arima_order(ts_data)
            
            # Fit ARIMA model
            self.model = ARIMA(ts_data, order=self.order)
            self.fitted_model = self.model.fit()
            self.is_trained = True
            
            # Calculate performance metrics on training data
            fitted_values = self.fitted_model.fittedvalues
            actual_values = ts_data[len(ts_data) - len(fitted_values):]
            
            mae = mean_absolute_error(actual_values, fitted_values)
            rmse = np.sqrt(mean_squared_error(actual_values, fitted_values))
            mape = np.mean(np.abs((actual_values - fitted_values) / actual_values)) * 100
            
            return {
                'success': True,
                'order': self.order,
                'aic': self.fitted_model.aic,
                'bic': self.fitted_model.bic,
                'mae': mae,
                'rmse': rmse,
                'mape': mape,
                'stationarity': stationarity,
                'summary': str(self.fitted_model.summary())
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def predict(self, steps: int = 7, confidence_level: float = 0.95) -> Dict[str, any]:
        """Make predictions using the trained ARIMA model"""
        if not self.is_trained:
            raise ValueError("Model must be trained before making predictions")
        
        try:
            # Generate forecasts
            forecast = self.fitted_model.forecast(steps=steps)
            
            # Get confidence intervals
            forecast_ci = self.fitted_model.get_forecast(steps=steps).conf_int(alpha=1-confidence_level)
            
            # Prepare results
            predictions = []
            for i in range(steps):
                predictions.append({
                    'step': i + 1,
                    'predicted_value': max(0, int(forecast.iloc[i])),  # Ensure non-negative
                    'confidence_lower': max(0, int(forecast_ci.iloc[i, 0])),
                    'confidence_upper': max(0, int(forecast_ci.iloc[i, 1]))
                })
            
            return {
                'success': True,
                'predictions': predictions,
                'model_order': self.order
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def save_model(self, filepath: str) -> bool:
        """Save the trained model to disk"""
        try:
            if not self.is_trained:
                return False
            
            model_data = {
                'fitted_model': self.fitted_model,
                'order': self.order,
                'is_trained': self.is_trained
            }
            
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, 'wb') as f:
                pickle.dump(model_data, f)
            
            return True
        except Exception as e:
            print(f"Error saving model: {e}")
            return False
    
    def load_model(self, filepath: str) -> bool:
        """Load a trained model from disk"""
        try:
            with open(filepath, 'rb') as f:
                model_data = pickle.load(f)
            
            self.fitted_model = model_data['fitted_model']
            self.order = model_data['order']
            self.is_trained = model_data['is_trained']
            
            return True
        except Exception as e:
            print(f"Error loading model: {e}")
            return False
