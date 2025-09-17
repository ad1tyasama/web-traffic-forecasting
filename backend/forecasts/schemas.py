from pydantic import BaseModel, Field
from datetime import date, datetime
from typing import Optional, List
from decimal import Decimal

class ForecastBase(BaseModel):
    page_url: str
    forecast_date: date
    predicted_views: int = Field(ge=0)
    confidence_lower: Optional[int] = Field(None, ge=0)
    confidence_upper: Optional[int] = Field(None, ge=0)
    confidence_level: Decimal = Field(default=0.95, ge=0.5, le=0.99)

class ForecastCreate(ForecastBase):
    model_id: int

class ForecastUpdate(BaseModel):
    actual_views: Optional[int] = Field(None, ge=0)

class ForecastResponse(ForecastBase):
    id: int
    model_id: int
    actual_views: Optional[int]
    prediction_error: Optional[Decimal]
    created_by: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True

class ForecastAccuracy(BaseModel):
    model_id: int
    model_name: str
    total_forecasts: int
    accurate_forecasts: int
    accuracy_percentage: Decimal
    avg_prediction_error: Decimal
    mae: Decimal
    rmse: Decimal

class ForecastComparison(BaseModel):
    page_url: str
    forecast_date: date
    models: List[dict]  # List of model predictions for comparison
