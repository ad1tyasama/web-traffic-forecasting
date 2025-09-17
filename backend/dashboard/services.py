from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import date, datetime, timedelta
from typing import List, Optional
from decimal import Decimal

from dashboard.schemas import DashboardStats, TrafficTrend, PagePerformance
from traffic.models import TrafficData
from models.models import MLModel
from forecasts.models import Forecast

class DashboardService:
    @staticmethod
    def get_dashboard_stats(db: Session) -> DashboardStats:
        today = date.today()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)
        
        # Total pages
        total_pages = db.query(func.count(func.distinct(TrafficData.page_url))).scalar()
        
        # Views statistics
        total_views_today = db.query(func.sum(TrafficData.daily_views)).filter(
            TrafficData.date_recorded == today
        ).scalar() or 0
        
        total_views_week = db.query(func.sum(TrafficData.daily_views)).filter(
            TrafficData.date_recorded >= week_ago
        ).scalar() or 0
        
        total_views_month = db.query(func.sum(TrafficData.daily_views)).filter(
            TrafficData.date_recorded >= month_ago
        ).scalar() or 0
        
        # Average rates
        avg_bounce_rate = db.query(func.avg(TrafficData.bounce_rate)).filter(
            TrafficData.date_recorded >= month_ago
        ).scalar() or 0
        
        avg_conversion_rate = db.query(func.avg(TrafficData.conversion_rate)).filter(
            TrafficData.date_recorded >= month_ago
        ).scalar() or 0
        
        # Top pages
        top_pages_query = db.query(
            TrafficData.page_url,
            TrafficData.page_title,
            func.sum(TrafficData.daily_views).label('total_views')
        #).filter(
        #    TrafficData.date_recorded >= week_ago
        ).group_by(
            TrafficData.page_url, TrafficData.page_title
        ).order_by(
            desc('total_views')
        ).limit(5)
        
        top_pages = [
            {
                "page_url": row.page_url,
                "page_title": row.page_title,
                "total_views": row.total_views
            }
            for row in top_pages_query
        ]
        # Active ML models
        active_models = db.query(func.count(MLModel.id)).filter(MLModel.is_active == True).scalar() or 0

        # Overall forecast accuracy (100 - average prediction error % across forecasts with actuals)
        avg_prediction_error = db.query(func.avg(Forecast.prediction_error)).filter(
            Forecast.actual_views.isnot(None)
        ).scalar() or 0
        # Ensure Decimal and clamp to [0, 100]
        avg_error_decimal = float(str(avg_prediction_error)) if not isinstance(avg_prediction_error, float) else avg_prediction_error
        forecast_accuracy = max(float(0), min(float(100), float(100) - avg_error_decimal))
        forecast_accuracy = round(forecast_accuracy, 2)

        return DashboardStats(
            total_pages=total_pages,
            total_views_today=total_views_today,
            total_views_week=total_views_week,
            total_views_month=total_views_month,
            avg_bounce_rate=avg_bounce_rate,
            avg_conversion_rate=avg_conversion_rate,
            top_pages=top_pages,
            active_models=active_models,
            forecast_accuracy=forecast_accuracy
        )
    
    @staticmethod
    def get_traffic_trends(db: Session, days: int = 30) -> List[TrafficTrend]:
        start_date = date.today() - timedelta(days=days)
        
        trends = db.query(
            TrafficData.date_recorded,
            func.sum(TrafficData.daily_views).label('total_views'),
            func.avg(TrafficData.bounce_rate).label('avg_bounce_rate'),
            func.avg(TrafficData.conversion_rate).label('avg_conversion_rate')
        ).filter(
            TrafficData.date_recorded >= start_date
        ).group_by(
            TrafficData.date_recorded
        ).order_by(
            desc(TrafficData.date_recorded)
        ).all()
        
        return [
            TrafficTrend(
                date=trend.date_recorded,
                total_views=trend.total_views or 0,
                avg_bounce_rate=trend.avg_bounce_rate or 0,
                avg_conversion_rate=trend.avg_conversion_rate or 0
            )
            for trend in trends
        ]
    
    @staticmethod
    def get_page_performance(db: Session, limit: int = 10) -> List[PagePerformance]:
        month_ago = date.today() - timedelta(days=30)
        
        performance = db.query(
            TrafficData.page_url,
            TrafficData.page_title,
            func.avg(TrafficData.daily_views).label('avg_daily_views'),
            func.sum(TrafficData.daily_views).label('total_views'),
            func.avg(TrafficData.conversion_rate).label('avg_conversion_rate'),
            func.count(TrafficData.id).label('data_points')
        ).filter(
            TrafficData.date_recorded >= month_ago
        ).group_by(
            TrafficData.page_url, TrafficData.page_title
        ).order_by(
            desc('avg_daily_views')
        ).limit(limit).all()
        
        return [
            PagePerformance(
                page_url=row.page_url,
                page_title=row.page_title,
                avg_daily_views=int(row.avg_daily_views or 0),
                total_views=row.total_views or 0,
                avg_conversion_rate=row.avg_conversion_rate or 0,
                data_points=row.data_points
            )
            for row in performance
        ]
