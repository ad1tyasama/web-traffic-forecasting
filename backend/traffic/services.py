from sqlalchemy.orm import Session
from sqlalchemy import func, desc, asc, and_
from datetime import date, datetime, timedelta
from typing import List, Optional, Dict, Any
import pandas as pd
import csv
import io

from traffic.models import TrafficData, DataSource
from traffic.schemas import TrafficDataCreate, TrafficDataBulkCreate, DataSourceCreate, DataSourceUpdate, TrafficAnalytics

class TrafficService:
    @staticmethod
    def create_data_source(db: Session, source: DataSourceCreate, created_by: int) -> DataSource:
        db_source = DataSource(
            name=source.name,
            source_type=source.source_type,
            connection_config=source.connection_config,
            is_active=source.is_active,
            created_by=created_by
        )
        db.add(db_source)
        db.commit()
        db.refresh(db_source)
        return db_source
    
    @staticmethod
    def get_data_sources(db: Session, skip: int = 0, limit: int = 100) -> List[DataSource]:
        return db.query(DataSource).offset(skip).limit(limit).all()
    
    @staticmethod
    def get_data_source_by_id(db: Session, source_id: int) -> Optional[DataSource]:
        return db.query(DataSource).filter(DataSource.id == source_id).first()
    
    @staticmethod
    def update_data_source(db: Session, source_id: int, source_update: DataSourceUpdate) -> Optional[DataSource]:
        source = db.query(DataSource).filter(DataSource.id == source_id).first()
        if not source:
            return None
        
        update_data = source_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(source, field, value)
        
        db.commit()
        db.refresh(source)
        return source
    
    @staticmethod
    def create_traffic_data(db: Session, traffic_data: TrafficDataCreate) -> TrafficData:
        db_traffic = TrafficData(**traffic_data.dict())
        db.add(db_traffic)
        db.commit()
        db.refresh(db_traffic)
        return db_traffic
    
    @staticmethod
    def bulk_create_traffic_data(db: Session, bulk_data: TrafficDataBulkCreate) -> Dict[str, Any]:
        try:
            traffic_records = []
            for data_item in bulk_data.data:
                traffic_record = TrafficData(
                    source_id=bulk_data.source_id,
                    **data_item.dict()
                )
                traffic_records.append(traffic_record)
            
            db.add_all(traffic_records)
            db.commit()
            
            return {
                'success': True,
                'records_created': len(traffic_records),
                'message': f'Successfully created {len(traffic_records)} traffic records'
            }
        except Exception as e:
            db.rollback()
            return {
                'success': False,
                'error': str(e)
            }
    
    @staticmethod
    def get_traffic_data(
        db: Session, 
        page_url: Optional[str] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[TrafficData]:
        query = db.query(TrafficData)
        
        if page_url:
            query = query.filter(TrafficData.page_url == page_url)
        if start_date:
            query = query.filter(TrafficData.date_recorded >= start_date)
        if end_date:
            query = query.filter(TrafficData.date_recorded <= end_date)
        
        return query.order_by(desc(TrafficData.date_recorded)).offset(skip).limit(limit).all()
    
    @staticmethod
    def get_traffic_analytics(db: Session, page_url: str, days: int = 30) -> Optional[TrafficAnalytics]:
        start_date = date.today() - timedelta(days=days)
        
        traffic_data = db.query(TrafficData).filter(
            TrafficData.page_url == page_url,
            TrafficData.date_recorded >= start_date
        ).order_by(TrafficData.date_recorded).all()
        
        if not traffic_data:
            return None
        
        # Calculate analytics
        total_views = sum(record.daily_views for record in traffic_data)
        avg_daily_views = total_views // len(traffic_data)
        peak_record = max(traffic_data, key=lambda x: x.daily_views)
        
        # Calculate trend
        if len(traffic_data) >= 7:
            recent_avg = sum(record.daily_views for record in traffic_data[-7:]) / 7
            older_avg = sum(record.daily_views for record in traffic_data[:7]) / 7
            growth_rate = ((recent_avg - older_avg) / older_avg) * 100 if older_avg > 0 else 0
            
            if growth_rate > 5:
                trend_direction = "increasing"
            elif growth_rate < -5:
                trend_direction = "decreasing"
            else:
                trend_direction = "stable"
        else:
            growth_rate = 0
            trend_direction = "stable"
        
        return TrafficAnalytics(
            page_url=page_url,
            total_views=total_views,
            avg_daily_views=avg_daily_views,
            peak_views=peak_record.daily_views,
            peak_date=peak_record.date_recorded,
            trend_direction=trend_direction,
            growth_rate=growth_rate
        )
    
    @staticmethod
    def import_csv_data(db: Session, source_id: int, csv_content: str) -> Dict[str, Any]:
        try:
            # Parse CSV content
            csv_reader = csv.DictReader(io.StringIO(csv_content))
            traffic_records = []
            
            for row in csv_reader:
                # Map CSV columns to our model
                traffic_record = TrafficData(
                    source_id=source_id,
                    page_url=row.get('page_url', ''),
                    page_title=row.get('page_title', ''),
                    date_recorded=datetime.strptime(row.get('date_recorded', ''), '%Y-%m-%d').date(),
                    daily_views=int(row.get('daily_views', 0)),
                    unique_visitors=int(row.get('unique_visitors', 0)),
                    bounce_rate=float(row.get('bounce_rate', 0.0)),
                    avg_session_duration=int(row.get('avg_session_duration', 0)),
                    conversion_rate=float(row.get('conversion_rate', 0.0))
                )
                traffic_records.append(traffic_record)
            
            # Bulk insert
            db.add_all(traffic_records)
            db.commit()
            
            return {
                'success': True,
                'records_imported': len(traffic_records),
                'message': f'Successfully imported {len(traffic_records)} records from CSV'
            }
            
        except Exception as e:
            db.rollback()
            return {
                'success': False,
                'error': str(e)
            }
    
    @staticmethod
    def get_top_pages(db: Session, days: int = 30, limit: int = 10) -> List[Dict[str, Any]]:
        start_date = date.today() - timedelta(days=days)
        
        top_pages = db.query(
            TrafficData.page_url,
            TrafficData.page_title,
            func.sum(TrafficData.daily_views).label('total_views'),
            func.avg(TrafficData.daily_views).label('avg_daily_views'),
            func.avg(TrafficData.conversion_rate).label('avg_conversion_rate')
        ).filter(
            TrafficData.date_recorded >= start_date
        ).group_by(
            TrafficData.page_url, TrafficData.page_title
        ).order_by(
            desc('total_views')
        ).limit(limit).all()
        
        return [
            {
                'page_url': page.page_url,
                'page_title': page.page_title,
                'total_views': page.total_views,
                'avg_daily_views': int(page.avg_daily_views),
                'avg_conversion_rate': float(page.avg_conversion_rate)
            }
            for page in top_pages
        ]
