from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.routers import get_current_user
from auth.models import User, UserRole
from models.schemas import (
    MLModelResponse, MLModelCreate, MLModelUpdate, TrainingRequest, 
    PredictionRequest, ModelPerformance, TrainingResult
)
from models.services import ModelService

router = APIRouter()

# Dependency to check analyst or admin role
async def get_analyst_user(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in [UserRole.analyst, UserRole.admin]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions. Analyst role required."
        )
    return current_user

@router.get("/", response_model=List[MLModelResponse])
async def get_models(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all ML models"""
    return ModelService.get_models(db, skip=skip, limit=limit)

@router.get("/{model_id}", response_model=MLModelResponse)
async def get_model(
    model_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific ML model"""
    model = ModelService.get_model_by_id(db, model_id)
    if not model:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Model not found"
        )
    return model

@router.post("/train")
async def train_model(
    request: TrainingRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Train a new ML model"""
    # Training can take time, so we'll do it in the background
    # For now, we'll do it synchronously for simplicity
    result = ModelService.train_model(db, request, current_user.id)
    
    if not result['success']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result['error']
        )
    
    return {
        "message": "Model training completed successfully",
        "model_id": result['model_id'],
        "training_time": result['training_time'],
        "performance_metrics": result['performance_metrics']
    }

@router.post("/predict")
async def make_prediction(
    request: PredictionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Make predictions using a trained model"""
    result = ModelService.make_prediction(db, request, current_user.id)
    
    if not result['success']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result['error']
        )
    
    return result

@router.get("/performance/all", response_model=List[ModelPerformance])
async def get_model_performance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get performance metrics for all models"""
    return ModelService.get_model_performance(db)

@router.put("/{model_id}", response_model=MLModelResponse)
async def update_model(
    model_id: int,
    model_update: MLModelUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Update an ML model"""
    model = ModelService.update_model(db, model_id, model_update)
    if not model:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Model not found"
        )
    return model

@router.delete("/{model_id}")
async def delete_model(
    model_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_analyst_user)
):
    """Delete an ML model"""
    if not ModelService.delete_model(db, model_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Model not found"
        )
    return {"message": "Model deleted successfully"}
