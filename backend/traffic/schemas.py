from pydantic import BaseModel, HttpUrl, Field
from datetime import date, datetime
from typing import Optional, List
from decimal import Decimal

class TrafficDataBase(BaseModel):
    page_url: str = Field(..., max_length=500)
    page_title: Optional[str] = Field(None, max_length=255)
    date_recorded: date
    daily_views: int = Field(ge=0)
    unique_visitors: int = Field(ge=0, default=0)
    bounce_rate: Decimal = Field(ge=0, le=100, default=0.00)
    avg_session_duration: int = Field(ge=0, default=0)
    conversion_rate: Decimal = Field(ge=0, le=100, default=0.00)

class TrafficDataCreate(TrafficDataBase):
    source_id: int

class TrafficDataBulkCreate(BaseModel):
    source_id: int
    data: List[TrafficDataBase]

class TrafficDataResponse(TrafficDataBase):
    id: int
    source_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class DataSourceBase(BaseModel):
    name: str = Field(..., max_length=255)
    source_type: str = Field(..., max_length=50)
    connection_config: Optional[dict] = None
    is_active: bool = True

class DataSourceCreate(DataSourceBase):
    pass

class DataSourceUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    source_type: Optional[str] = Field(None, max_length=50)
    connection_config: Optional[dict] = None
    is_active: Optional[bool] = None

class DataSourceResponse(DataSourceBase):
    id: int
    created_by: Optional[int]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class TrafficAnalytics(BaseModel):
    page_url: str
    total_views: int
    avg_daily_views: int
    peak_views: int
    peak_date: date
    trend_direction: str  # "increasing", "decreasing", "stable"
    growth_rate: Decimal

class DateRangeQuery(BaseModel):
    start_date: date
    end_date: date
    page_urls: Optional[List[str]] = None
