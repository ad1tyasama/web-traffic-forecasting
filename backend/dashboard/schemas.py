from pydantic import BaseModel, HttpUrl
from datetime import date, datetime
from typing import Optional, List
from decimal import Decimal

class TrafficDataBase(BaseModel):
    page_url: str
    page_title: Optional[str] = None
    date_recorded: date
    daily_views: int = 0
    unique_visitors: int = 0
    bounce_rate: Decimal = 0.00
    avg_session_duration: int = 0
    conversion_rate: Decimal = 0.00

class TrafficDataCreate(TrafficDataBase):
    source_id: int

class TrafficDataResponse(TrafficDataBase):
    id: int
    source_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class DashboardStats(BaseModel):
    total_pages: int
    total_views_today: int
    total_views_week: int
    total_views_month: int
    avg_bounce_rate: Decimal
    avg_conversion_rate: Decimal
    top_pages: List[dict]
    active_models: int
    forecast_accuracy: float

class TrafficTrend(BaseModel):
    date: date
    total_views: int
    avg_bounce_rate: Decimal
    avg_conversion_rate: Decimal

class PagePerformance(BaseModel):
    page_url: str
    page_title: Optional[str]
    avg_daily_views: int
    total_views: int
    avg_conversion_rate: Decimal
    data_points: int

class DataSourceBase(BaseModel):
    name: str
    source_type: str
    connection_config: Optional[dict] = None
    is_active: bool = True

class DataSourceCreate(DataSourceBase):
    pass

class DataSourceResponse(DataSourceBase):
    id: int
    created_by: Optional[int]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
