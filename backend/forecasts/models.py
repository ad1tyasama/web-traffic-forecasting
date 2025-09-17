from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, DECIMAL
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Forecast(Base):
    __tablename__ = "forecasts"
    
    id = Column(Integer, primary_key=True, index=True)
    model_id = Column(Integer, ForeignKey("ml_models.id"))
    page_url = Column(String(500), nullable=False, index=True)
    forecast_date = Column(Date, nullable=False, index=True)
    predicted_views = Column(Integer, nullable=False)
    confidence_lower = Column(Integer)
    confidence_upper = Column(Integer)
    confidence_level = Column(DECIMAL(3, 2), default=0.95)
    actual_views = Column(Integer, nullable=True)
    prediction_error = Column(DECIMAL(10, 4), nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    model = relationship("MLModel", back_populates="forecasts")
