import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.optimizers import Adam
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error
import pickle
import os
from typing import Tuple, Dict, List, Optional

class LSTMForecaster:
    def __init__(self, sequence_length: int = 30, units: int = 50, dropout: float = 0.2):
        self.sequence_length = sequence_length
        self.units = units
        self.dropout = dropout
        self.model = None
        self.scaler = MinMaxScaler()
        self.is_trained = False
        self.history = None
        
    def prepare_data(self, data: pd.DataFrame, date_col: str = 'date_recorded', 
                    value_col: str = 'daily_views') -> pd.Series:
        """Prepare data for LSTM modeling"""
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
    
    def create_sequences(self, data: np.array) -> Tuple[np.array, np.array]:
        """Create sequences for LSTM training"""
        X, y = [], []
        for i in range(self.sequence_length, len(data)):
            X.append(data[i-self.sequence_length:i])
            y.append(data[i])
        return np.array(X), np.array(y)
    
    def build_model(self) -> Sequential:
        """Build the LSTM model architecture"""
        model = Sequential([
            LSTM(self.units, return_sequences=True, input_shape=(self.sequence_length, 1)),
            Dropout(self.dropout),
            LSTM(self.units, return_sequences=True),
            Dropout(self.dropout),
            LSTM(self.units),
            Dropout(self.dropout),
            Dense(25),
            Dense(1)
        ])
        
        model.compile(optimizer=Adam(learning_rate=0.001), loss='mse', metrics=['mae'])
        return model
    
    def train(self, data: pd.DataFrame, epochs: int = 100, batch_size: int = 32, 
              validation_split: float = 0.2) -> Dict[str, any]:
        """Train the LSTM model"""
        try:
            # Prepare time series data
            ts_data = self.prepare_data(data)
            
            # Scale the data
            scaled_data = self.scaler.fit_transform(ts_data.values.reshape(-1, 1))
            
            # Create sequences
            X, y = self.create_sequences(scaled_data)
            
            if len(X) < 10:  # Need minimum data for training
                return {
                    'success': False,
                    'error': 'Insufficient data for training. Need at least 40 data points.'
                }
            
            # Reshape for LSTM
            X = X.reshape((X.shape[0], X.shape[1], 1))
            
            # Build and train model
            self.model = self.build_model()
            
            # Add early stopping
            early_stopping = tf.keras.callbacks.EarlyStopping(
                monitor='val_loss', patience=10, restore_best_weights=True
            )
            
            # Train the model
            self.history = self.model.fit(
                X, y,
                epochs=epochs,
                batch_size=batch_size,
                validation_split=validation_split,
                callbacks=[early_stopping],
                verbose=0
            )
            
            self.is_trained = True
            
            # Calculate performance metrics
            predictions = self.model.predict(X, verbose=0)
            predictions_scaled = self.scaler.inverse_transform(predictions)
            actual_scaled = self.scaler.inverse_transform(y.reshape(-1, 1))
            
            mae = mean_absolute_error(actual_scaled, predictions_scaled)
            rmse = np.sqrt(mean_squared_error(actual_scaled, predictions_scaled))
            mape = np.mean(np.abs((actual_scaled - predictions_scaled) / actual_scaled)) * 100
            
            return {
                'success': True,
                'epochs_trained': len(self.history.history['loss']),
                'final_loss': self.history.history['loss'][-1],
                'final_val_loss': self.history.history['val_loss'][-1],
                'mae': mae,
                'rmse': rmse,
                'mape': mape[0],
                'model_params': {
                    'sequence_length': self.sequence_length,
                    'units': self.units,
                    'dropout': self.dropout
                }
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def predict(self, data: pd.DataFrame, steps: int = 7) -> Dict[str, any]:
        """Make predictions using the trained LSTM model"""
        if not self.is_trained:
            raise ValueError("Model must be trained before making predictions")
        
        try:
            # Prepare the most recent data for prediction
            ts_data = self.prepare_data(data)
            recent_data = ts_data.tail(self.sequence_length).values.reshape(-1, 1)
            scaled_recent = self.scaler.transform(recent_data)
            
            predictions = []
            current_sequence = scaled_recent.copy()
            
            # Generate multi-step predictions
            for _ in range(steps):
                # Reshape for prediction
                X_pred = current_sequence.reshape((1, self.sequence_length, 1))
                
                # Make prediction
                pred_scaled = self.model.predict(X_pred, verbose=0)
                pred_value = self.scaler.inverse_transform(pred_scaled)[0, 0]
                
                predictions.append(max(0, int(pred_value)))  # Ensure non-negative
                
                # Update sequence for next prediction
                current_sequence = np.roll(current_sequence, -1)
                current_sequence[-1] = pred_scaled
            
            # Prepare results (LSTM doesn't provide confidence intervals natively)
            results = []
            for i, pred in enumerate(predictions):
                # Simple confidence interval estimation (±15% of prediction)
                confidence_range = int(pred * 0.15)
                results.append({
                    'step': i + 1,
                    'predicted_value': pred,
                    'confidence_lower': max(0, pred - confidence_range),
                    'confidence_upper': pred + confidence_range
                })
            
            return {
                'success': True,
                'predictions': results,
                'model_params': {
                    'sequence_length': self.sequence_length,
                    'units': self.units,
                    'dropout': self.dropout
                }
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
            
            # Create directory if it doesn't exist
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            
            # Save Keras model
            model_path = filepath.replace('.pkl', '_keras.h5')
            self.model.save(model_path)
            
            # Save scaler and other attributes
            model_data = {
                'scaler': self.scaler,
                'sequence_length': self.sequence_length,
                'units': self.units,
                'dropout': self.dropout,
                'is_trained': self.is_trained,
                'model_path': model_path
            }
            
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
            
            # Load Keras model
            self.model = tf.keras.models.load_model(model_data['model_path'])
            
            # Load other attributes
            self.scaler = model_data['scaler']
            self.sequence_length = model_data['sequence_length']
            self.units = model_data['units']
            self.dropout = model_data['dropout']
            self.is_trained = model_data['is_trained']
            
            return True
        except Exception as e:
            print(f"Error loading model: {e}")
            return False
