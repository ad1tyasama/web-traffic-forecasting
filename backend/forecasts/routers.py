from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date

from database import get_db
from auth.routers import get_current_user
from auth.models import User
from models.routers import get_analyst_user
from forecasts.schemas import ForecastResponse, ForecastCreate, ForecastUpdate, ForecastAccuracy
from forecasts.services import ForecastService

router = APIRouter()

@router.get("/", response_model=List[ForecastResponse])
async def get_forecasts(
    page_url: Optional[str] = None,
    model_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get forecasts with optional filters"""
    return ForecastService.get_forecasts(
        db, page_url=page_url, model_id=model_id,
        start_date=start_date, end_date=end_date,
        skip=skip, limit=limit
    )

@router.put("/{forecast_id}/actual", response_model=ForecastResponse)
async def update_forecast_actual(
    forecast_id: int,
    forecast_update: ForecastUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Update forecast with actual traffic data"""
    forecast = ForecastService.update_forecast_actual(
        db, forecast_id, forecast_update.actual_views
    )
    if not forecast:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forecast not found"
        )
    return forecast

@router.post("/update-actual")
async def update_forecasts_with_actual_data(
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Update all forecasts with available actual traffic data"""
    result = ForecastService.update_forecasts_with_actual_data(db)
    if not result['success']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result['error']
        )
    return result

@router.get("/accuracy", response_model=List[ForecastAccuracy])
async def get_forecast_accuracy(
    model_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get forecast accuracy metrics for models"""
    return ForecastService.get_forecast_accuracy(db, model_id=model_id)

@router.get("/compare/{page_url}/{forecast_date}")
async def get_forecast_comparison(
    page_url: str,
    forecast_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Compare forecasts from different models for the same page and date"""
    return ForecastService.get_forecast_comparison(db, page_url, forecast_date)
