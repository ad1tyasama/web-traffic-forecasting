from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from database import get_db
from auth.routers import get_current_user, get_admin_user
from auth.models import User
from admin.schemas import AuditLogResponse, SystemStats, UserActivity
from admin.services import AdminService

router = APIRouter()

@router.get("/stats", response_model=SystemStats)
async def get_system_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Get system statistics (admin only)"""
    return AdminService.get_system_stats(db)

@router.get("/audit-logs", response_model=List[AuditLogResponse])
async def get_audit_logs(
    user_id: Optional[int] = Query(None, description="Filter by user ID"),
    action: Optional[str] = Query(None, description="Filter by action"),
    days: int = Query(30, ge=1, le=365, description="Number of days to look back"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Get audit logs (admin only)"""
    return AdminService.get_audit_logs(
        db, user_id=user_id, action=action, days=days, skip=skip, limit=limit
    )

@router.get("/user-activity", response_model=List[UserActivity])
async def get_user_activity(
    days: int = Query(30, ge=1, le=365, description="Number of days to analyze"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Get user activity statistics (admin only)"""
    return AdminService.get_user_activity(db, days=days)

@router.post("/cleanup-logs")
async def cleanup_old_logs(
    days: int = Query(90, ge=30, le=365, description="Delete logs older than this many days"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Clean up old audit logs (admin only)"""
    result = AdminService.cleanup_old_logs(db, days=days)
    
    if not result['success']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result['error']
        )
    
    return result
