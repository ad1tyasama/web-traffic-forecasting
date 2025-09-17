from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn

from config import settings
from database import engine, Base

# Import routers
from auth.routers import router as auth_router
from dashboard.routers import router as dashboard_router
from traffic.routers import router as traffic_router
from models.routers import router as models_router
from forecasts.routers import router as forecasts_router
from reports.routers import router as reports_router
from alerts.routers import router as alerts_router
from admin.routers import router as admin_router

# Create database tables
Base.metadata.create_all(bind=engine)

# Initialize FastAPI app
app = FastAPI(
    title="Web Traffic Forecasting API",
    description="API for predicting web traffic using ARIMA + LSTM models",
    version="1.0.0",
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None
)

# Add middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["localhost", "127.0.0.1", "*.company.com"]
)

# Mount static files
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include routers
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(dashboard_router, prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(traffic_router, prefix="/api/traffic", tags=["Traffic Data"])
app.include_router(models_router, prefix="/api/models", tags=["ML Models"])
app.include_router(forecasts_router, prefix="/api/forecasts", tags=["Forecasts"])
app.include_router(reports_router, prefix="/api/reports", tags=["Reports"])
app.include_router(alerts_router, prefix="/api/alerts", tags=["Alerts"])
app.include_router(admin_router, prefix="/api/admin", tags=["Administration"])

@app.get("/")
async def root():
    return {"message": "Web Traffic Forecasting API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "environment": settings.ENVIRONMENT}

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="localhost",
        port=8000,
        reload=settings.DEBUG
    )
