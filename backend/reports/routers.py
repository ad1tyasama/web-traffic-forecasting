from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.routers import get_current_user
from auth.models import User, UserRole
from models.routers import get_analyst_user
from reports.schemas import ReportResponse, ReportGenerate
from reports.services import ReportService

router = APIRouter()

# Dependency to check manager or admin role
async def get_manager_user(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in [UserRole.MANAGER, UserRole.ADMIN]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions. Manager role required."
        )
    return current_user

@router.get("/", response_model=List[ReportResponse])
async def get_reports(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all reports"""
    return ReportService.get_reports(db, skip=skip, limit=limit)

@router.get("/{report_id}", response_model=ReportResponse)
async def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific report"""
    report = ReportService.get_report_by_id(db, report_id)
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    return report

@router.post("/generate")
async def generate_report(
    request: ReportGenerate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Generate a new traffic report"""
    result = ReportService.generate_report(db, request, current_user.id)
    
    if not result['success']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result['error']
        )
    
    return result

@router.get("/{report_id}/export")
async def export_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_manager_user)
):
    """Export report to JSON file"""
    filepath = ReportService.export_report_to_json(db, report_id)
    
    if not filepath:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found or export failed"
        )
    
    return FileResponse(
        filepath,
        media_type='application/json',
        filename=f"report_{report_id}.json"
    )
