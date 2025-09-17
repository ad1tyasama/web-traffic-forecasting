from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date

from database import get_db
from auth.routers import get_current_user
from auth.models import User
from models.routers import get_analyst_user
from traffic.schemas import (
    TrafficDataResponse, TrafficDataCreate, TrafficDataBulkCreate,
    DataSourceResponse, DataSourceCreate, DataSourceUpdate, TrafficAnalytics
)
from traffic.services import TrafficService

router = APIRouter()

# Data Sources endpoints
@router.post("/sources", response_model=DataSourceResponse)
async def create_data_source(
    source: DataSourceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Create a new data source"""
    return TrafficService.create_data_source(db, source, current_user.id)

@router.get("/sources", response_model=List[DataSourceResponse])
async def get_data_sources(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all data sources"""
    return TrafficService.get_data_sources(db, skip=skip, limit=limit)

@router.get("/sources/{source_id}", response_model=DataSourceResponse)
async def get_data_source(
    source_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific data source"""
    source = TrafficService.get_data_source_by_id(db, source_id)
    if not source:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data source not found"
        )
    return source

@router.put("/sources/{source_id}", response_model=DataSourceResponse)
async def update_data_source(
    source_id: int,
    source_update: DataSourceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Update a data source"""
    source = TrafficService.update_data_source(db, source_id, source_update)
    if not source:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data source not found"
        )
    return source

# Traffic Data endpoints
@router.post("/data", response_model=TrafficDataResponse)
async def create_traffic_data(
    traffic_data: TrafficDataCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Create a single traffic data record"""
    return TrafficService.create_traffic_data(db, traffic_data)

@router.post("/data/bulk")
async def bulk_create_traffic_data(
    bulk_data: TrafficDataBulkCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Create multiple traffic data records"""
    result = TrafficService.bulk_create_traffic_data(db, bulk_data)
    if not result['success']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result['error']
        )
    return result

@router.get("/data", response_model=List[TrafficDataResponse])
async def get_traffic_data(
    page_url: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get traffic data with optional filters"""
    return TrafficService.get_traffic_data(
        db, page_url=page_url, start_date=start_date, 
        end_date=end_date, skip=skip, limit=limit
    )

@router.get("/analytics/{page_url}", response_model=TrafficAnalytics)
async def get_traffic_analytics(
    page_url: str,
    days: int = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get analytics for a specific page"""
    analytics = TrafficService.get_traffic_analytics(db, page_url, days)
    if not analytics:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No traffic data found for this page"
        )
    return analytics

@router.post("/import/csv")
async def import_csv_data(
    source_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Import traffic data from CSV file"""
    if not file.filename.endswith('.csv'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be a CSV"
        )
    
    # Read CSV content
    csv_content = await file.read()
    csv_string = csv_content.decode('utf-8')
    
    result = TrafficService.import_csv_data(db, source_id, csv_string)
    if not result['success']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result['error']
        )
    
    return result

@router.get("/top-pages")
async def get_top_pages(
    days: int = 30,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get top performing pages"""
    return TrafficService.get_top_pages(db, days=days, limit=limit)
