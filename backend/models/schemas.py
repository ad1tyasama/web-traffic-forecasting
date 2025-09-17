from pydantic import BaseModel, Field
from datetime import date, datetime
from typing import Optional, List, Dict, Any
from decimal import Decimal
from models.models import ModelType

class MLModelBase(BaseModel):
    name: str
    model_type: ModelType
    parameters: Optional[Dict[str, Any]] = None

class MLModelCreate(MLModelBase):
    training_data_start: date
    training_data_end: date

class MLModelUpdate(BaseModel):
    name: Optional[str] = None
    parameters: Optional[Dict[str, Any]] = None
    is_active: Optional[bool] = None

class MLModelResponse(MLModelBase):
    id: int
    training_data_start: Optional[date]
    training_data_end: Optional[date]
    accuracy_score: Optional[Decimal]
    mae: Optional[Decimal]
    rmse: Optional[Decimal]
    #mape: Optional[Decimal]
    model_file_path: Optional[str]
    is_active: bool
    created_by: Optional[int]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class ForecastBase(BaseModel):
    page_url: str
    forecast_date: date
    predicted_views: int
    confidence_lower: Optional[int] = None
    confidence_upper: Optional[int] = None
    confidence_level: Decimal = Field(default=0.95, ge=0.5, le=0.99)

class ForecastCreate(ForecastBase):
    model_id: int

class ForecastResponse(ForecastBase):
    id: int
    model_id: int
    actual_views: Optional[int]
    prediction_error: Optional[Decimal]
    created_by: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True

class TrainingRequest(BaseModel):
    model_name: str
    model_type: ModelType
    page_url: str
    training_days: int = Field(default=90, ge=30, le=365)
    parameters: Optional[Dict[str, Any]] = None

class PredictionRequest(BaseModel):
    model_id: int
    page_url: str
    forecast_days: int = Field(default=7, ge=1, le=30)

class ModelPerformance(BaseModel):
    model_id: int
    model_name: str
    model_type: str
    accuracy_score: Optional[Decimal]
    mae: Optional[Decimal]
    rmse: Optional[Decimal]
    mape: Optional[Decimal]
    total_forecasts: int
    avg_prediction_error: Optional[Decimal]

class TrainingResult(BaseModel):
    model_id: int
    success: bool
    message: str
    performance_metrics: Optional[Dict[str, float]] = None
    training_time: Optional[float] = None
