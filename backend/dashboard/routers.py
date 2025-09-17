from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.routers import get_current_user
from auth.models import User
from dashboard.schemas import DashboardStats, TrafficTrend, PagePerformance
from dashboard.services import DashboardService

router = APIRouter()

@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get overall dashboard statistics"""
    return DashboardService.get_dashboard_stats(db)

@router.get("/trends", response_model=List[TrafficTrend])
async def get_traffic_trends(
    days: int = Query(30, ge=1, le=365, description="Number of days to look back"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get traffic trends for the specified number of days"""
    return DashboardService.get_traffic_trends(db, days)

@router.get("/performance", response_model=List[PagePerformance])
async def get_page_performance(
    limit: int = Query(10, ge=1, le=50, description="Number of top pages to return"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get top performing pages"""
    return DashboardService.get_page_performance(db, limit)
