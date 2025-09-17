from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict, Any, List

class AuditLogResponse(BaseModel):
    id: int
    user_id: Optional[int]
    action: str
    table_name: Optional[str]
    record_id: Optional[int]
    old_values: Optional[Dict[str, Any]]
    new_values: Optional[Dict[str, Any]]
    ip_address: Optional[str]
    user_agent: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

class SystemStats(BaseModel):
    total_users: int
    active_users: int
    total_traffic_records: int
    total_forecasts: int
    total_models: int
    active_alerts: int
    recent_activity: List[Dict[str, Any]]

class UserActivity(BaseModel):
    user_id: int
    full_name: str
    email: str
    role: str
    last_login: Optional[datetime]
    total_actions: int
    recent_actions: List[str]
