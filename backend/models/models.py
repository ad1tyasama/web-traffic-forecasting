from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, JSON, Boolean, DECIMAL, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class ModelType(str, enum.Enum):
    arima = "arima"
    lstm = "lstm"
    hybrid = "hybrid"

class MLModel(Base):
    __tablename__ = "ml_models"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    model_type = Column(String(50), nullable=False)  # arima, lstm, hybrid
    parameters = Column(JSON)
    training_data_start = Column(Date)
    training_data_end = Column(Date)
    accuracy_score = Column(DECIMAL(5, 4))
    mae = Column(DECIMAL(10, 4))  # Mean Absolute Error
    rmse = Column(DECIMAL(10, 4))  # Root Mean Square Error
    mape = Column(DECIMAL(5, 2))  # Mean Absolute Percentage Error
    model_file_path = Column(String(500))
    training_log = Column(Text)
    is_active = Column(Boolean, default=True)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    forecasts = relationship("Forecast", back_populates="model")
