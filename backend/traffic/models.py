from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, JSON, Boolean, DECIMAL, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class DataSource(Base):
    __tablename__ = "data_sources"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    source_type = Column(String(50), nullable=False)  # csv, api, google_analytics, internal
    connection_config = Column(JSON)
    is_active = Column(Boolean, default=True)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    traffic_data = relationship("TrafficData", back_populates="source")

class TrafficData(Base):
    __tablename__ = "traffic_data"
    
    id = Column(Integer, primary_key=True, index=True)
    source_id = Column(Integer, ForeignKey("data_sources.id"))
    page_url = Column(String(500), nullable=False, index=True)
    page_title = Column(String(255))
    date_recorded = Column(Date, nullable=False, index=True)
    daily_views = Column(Integer, nullable=False, default=0)
    unique_visitors = Column(Integer, default=0)
    bounce_rate = Column(DECIMAL(5, 2), default=0.00)
    avg_session_duration = Column(Integer, default=0)
    conversion_rate = Column(DECIMAL(5, 2), default=0.00)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    source = relationship("DataSource", back_populates="traffic_data")
