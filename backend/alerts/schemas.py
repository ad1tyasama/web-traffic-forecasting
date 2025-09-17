from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List
from alerts.models import AlertType, ComparisonOperator, NotificationMethod, AlertStatus

class AlertBase(BaseModel):
    alert_type: AlertType
    page_url: Optional[str] = Field(None, max_length=500)
    threshold_value: Optional[int] = Field(None, ge=0)
    comparison_operator: ComparisonOperator = ComparisonOperator.greater_than
    notification_method: NotificationMethod = NotificationMethod.email
    is_active: bool = True

class AlertCreate(AlertBase):
    pass

class AlertUpdate(BaseModel):
    alert_type: Optional[AlertType] = None
    page_url: Optional[str] = Field(None, max_length=500)
    threshold_value: Optional[int] = Field(None, ge=0)
    comparison_operator: Optional[ComparisonOperator] = None
    notification_method: Optional[NotificationMethod] = None
    is_active: Optional[bool] = None

class AlertResponse(AlertBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class AlertLogResponse(BaseModel):
    id: int
    alert_id: int
    triggered_at: datetime
    trigger_value: Optional[int]
    message: Optional[str]
    status: AlertStatus
    
    class Config:
        from_attributes = True

class AlertTrigger(BaseModel):
    alert_id: int
    trigger_value: int
    message: str
