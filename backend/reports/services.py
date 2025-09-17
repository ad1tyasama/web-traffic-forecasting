from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import date, datetime, timedelta
from typing import List, Optional, Dict, Any
import json
import os
from jinja2 import Template

from reports.models import Report, ReportType
from reports.schemas import ReportCreate, ReportGenerate, ReportSummary
from traffic.models import TrafficData
from forecasts.models import Forecast
from models.models import MLModel
from config import settings

class ReportService:
    @staticmethod
    def create_report(db: Session, report: ReportCreate, generated_by: int) -> Report:
        db_report = Report(
            **report.dict(),
            generated_by=generated_by
        )
        db.add(db_report)
        db.commit()
        db.refresh(db_report)
        return db_report
    
    @staticmethod
    def get_reports(db: Session, skip: int = 0, limit: int = 100) -> List[Report]:
        return db.query(Report).order_by(desc(Report.created_at)).offset(skip).limit(limit).all()
    
    @staticmethod
    def get_report_by_id(db: Session, report_id: int) -> Optional[Report]:
        return db.query(Report).filter(Report.id == report_id).first()
    
    @staticmethod
    def generate_report(db: Session, request: ReportGenerate, generated_by: int) -> Dict[str, Any]:
        """Generate a comprehensive traffic report"""
        try:
            # Collect traffic data
            traffic_query = db.query(TrafficData).filter(
                TrafficData.date_recorded >= request.date_range_start,
                TrafficData.date_recorded <= request.date_range_end
            )
            
            if request.page_urls:
                traffic_query = traffic_query.filter(TrafficData.page_url.in_(request.page_urls))
            
            traffic_data = traffic_query.all()
            
            if not traffic_data:
                return {
                    'success': False,
                    'error': 'No traffic data found for the specified date range'
                }
            
            # Calculate summary statistics
            total_views = sum(record.daily_views for record in traffic_data)
            days_count = (request.date_range_end - request.date_range_start).days + 1
            avg_daily_views = total_views // days_count if days_count > 0 else 0
            
            # Find top performing page
            page_views = {}
            for record in traffic_data:
                if record.page_url not in page_views:
                    page_views[record.page_url] = 0
                page_views[record.page_url] += record.daily_views
            
            top_page = max(page_views.items(), key=lambda x: x[1]) if page_views else ("", 0)
            
            # Calculate growth rate
            mid_date = request.date_range_start + (request.date_range_end - request.date_range_start) / 2
            first_half = [r for r in traffic_data if r.date_recorded <= mid_date]
            second_half = [r for r in traffic_data if r.date_recorded > mid_date]
            
            first_half_avg = sum(r.daily_views for r in first_half) / len(first_half) if first_half else 0
            second_half_avg = sum(r.daily_views for r in second_half) / len(second_half) if second_half else 0
            
            growth_rate = ((second_half_avg - first_half_avg) / first_half_avg * 100) if first_half_avg > 0 else 0
            
            # Get forecast accuracy if requested
            forecast_accuracy = 0
            if request.include_forecasts:
                forecasts = db.query(Forecast).filter(
                    Forecast.forecast_date >= request.date_range_start,
                    Forecast.forecast_date <= request.date_range_end,
                    Forecast.actual_views.isnot(None)
                ).all()
                
                if forecasts:
                    accurate_forecasts = sum(1 for f in forecasts 
                                           if abs(f.predicted_views - f.actual_views) / f.actual_views <= 0.1)
                    forecast_accuracy = (accurate_forecasts / len(forecasts)) * 100
            
            # Generate insights
            insights = ReportService._generate_insights(traffic_data, growth_rate, forecast_accuracy)
            
            # Create report content
            report_content = {
                'summary': {
                    'total_views': total_views,
                    'avg_daily_views': avg_daily_views,
                    'top_performing_page': top_page[0],
                    'growth_rate': growth_rate,
                    'forecast_accuracy': forecast_accuracy,
                    'key_insights': insights
                },
                'traffic_data': [
                    {
                        'page_url': record.page_url,
                        'page_title': record.page_title,
                        'date_recorded': record.date_recorded.isoformat(),
                        'daily_views': record.daily_views,
                        'unique_visitors': record.unique_visitors,
                        'bounce_rate': float(record.bounce_rate),
                        'conversion_rate': float(record.conversion_rate)
                    }
                    for record in traffic_data[:100]  # Limit for performance
                ],
                'page_performance': [
                    {'page_url': url, 'total_views': views}
                    for url, views in sorted(page_views.items(), key=lambda x: x[1], reverse=True)[:10]
                ]
            }
            
            # Create report record
            report = Report(
                title=request.title,
                report_type=request.report_type,
                date_range_start=request.date_range_start,
                date_range_end=request.date_range_end,
                content=report_content,
                generated_by=generated_by
            )
            
            db.add(report)
            db.commit()
            db.refresh(report)
            
            return {
                'success': True,
                'report_id': report.id,
                'summary': report_content['summary'],
                'message': 'Report generated successfully'
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    @staticmethod
    def _generate_insights(traffic_data: List, growth_rate: float, forecast_accuracy: float) -> List[str]:
        """Generate key insights from traffic data"""
        insights = []
        
        # Growth insights
        if growth_rate > 10:
            insights.append(f"Traffic is growing strongly with {growth_rate:.1f}% growth rate")
        elif growth_rate < -10:
            insights.append(f"Traffic is declining with {growth_rate:.1f}% negative growth")
        else:
            insights.append("Traffic is relatively stable")
        
        # Forecast accuracy insights
        if forecast_accuracy > 80:
            insights.append(f"Forecasting models are highly accurate ({forecast_accuracy:.1f}%)")
        elif forecast_accuracy > 60:
            insights.append(f"Forecasting models show good accuracy ({forecast_accuracy:.1f}%)")
        elif forecast_accuracy > 0:
            insights.append(f"Forecasting models need improvement ({forecast_accuracy:.1f}% accuracy)")
        
        # Seasonal patterns
        weekday_views = {}
        for record in traffic_data:
            weekday = record.date_recorded.weekday()
            if weekday not in weekday_views:
                weekday_views[weekday] = []
            weekday_views[weekday].append(record.daily_views)
        
        if weekday_views:
            avg_weekday_views = {day: sum(views)/len(views) for day, views in weekday_views.items()}
            best_day = max(avg_weekday_views.items(), key=lambda x: x[1])
            worst_day = min(avg_weekday_views.items(), key=lambda x: x[1])
            
            days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
            insights.append(f"Best performing day: {days[best_day[0]]} ({best_day[1]:.0f} avg views)")
            insights.append(f"Lowest performing day: {days[worst_day[0]]} ({worst_day[1]:.0f} avg views)")
        
        return insights
    
    @staticmethod
    def export_report_to_json(db: Session, report_id: int) -> Optional[str]:
        """Export report to JSON file"""
        report = ReportService.get_report_by_id(db, report_id)
        if not report:
            return None
        
        try:
            filename = f"report_{report_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
            filepath = os.path.join(settings.UPLOAD_DIR, 'reports', filename)
            
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            
            export_data = {
                'report_id': report.id,
                'title': report.title,
                'report_type': report.report_type,
                'date_range_start': report.date_range_start.isoformat(),
                'date_range_end': report.date_range_end.isoformat(),
                'generated_at': report.created_at.isoformat(),
                'content': report.content
            }
            
            with open(filepath, 'w') as f:
                json.dump(export_data, f, indent=2, default=str)
            
            # Update report with file path
            report.file_path = filepath
            db.commit()
            
            return filepath
            
        except Exception as e:
            print(f"Error exporting report: {e}")
            return None
