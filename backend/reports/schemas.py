from pydantic import BaseModel, Field
from datetime import date, datetime
from typing import Optional, Dict, Any, List
from reports.models import ReportType

class ReportBase(BaseModel):
    title: str = Field(..., max_length=255)
    report_type: ReportType
    date_range_start: date
    date_range_end: date

class ReportCreate(ReportBase):
    content: Optional[Dict[str, Any]] = None

class ReportResponse(ReportBase):
    id: int
    content: Optional[Dict[str, Any]]
    file_path: Optional[str]
    generated_by: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True

class ReportGenerate(BaseModel):
    title: str
    report_type: ReportType
    date_range_start: date
    date_range_end: date
    page_urls: Optional[List[str]] = None
    include_forecasts: bool = True
    include_analytics: bool = True

class ReportSummary(BaseModel):
    total_views: int
    avg_daily_views: int
    top_performing_page: str
    growth_rate: float
    forecast_accuracy: float
    key_insights: List[str]
