from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Enum, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class AlertType(str, enum.Enum):
    traffic_spike = "traffic_spike"
    traffic_drop = "traffic_drop"
    forecast_ready = "forecast_ready"
    model_retrain = "model_retrain"

class ComparisonOperator(str, enum.Enum):
    greater_than = ">"
    less_than = "<"
    greater_equal = ">="
    less_equal = "<="
    equal = "="

class NotificationMethod(str, enum.Enum):
    email = "email"
    sms = "sms"
    slack = "slack"

class AlertStatus(str, enum.Enum):
    sent = "sent"
    failed = "failed"
    pending = "pending"

class Alert(Base):
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    alert_type = Column(Enum(AlertType), nullable=False)
    page_url = Column(String(500))
    threshold_value = Column(Integer)
    comparison_operator = Column(Enum(ComparisonOperator), default=ComparisonOperator.greater_than)
    notification_method = Column(Enum(NotificationMethod), default=NotificationMethod.email)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    alert_logs = relationship("AlertLog", back_populates="alert")

class AlertLog(Base):
    __tablename__ = "alert_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    alert_id = Column(Integer, ForeignKey("alerts.id"))
    triggered_at = Column(DateTime(timezone=True), server_default=func.now())
    trigger_value = Column(Integer)
    message = Column(Text)
    status = Column(Enum(AlertStatus), default=AlertStatus.pending)
    
    # Relationships
    alert = relationship("Alert", back_populates="alert_logs")
