from sqlalchemy.orm import Session
from sqlalchemy import func, desc, text
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any

from admin.models import AuditLog
from admin.schemas import SystemStats, UserActivity
from auth.models import User
from traffic.models import TrafficData
from forecasts.models import Forecast
from models.models import MLModel
from alerts.models import Alert

class AdminService:
    @staticmethod
    def log_action(
        db: Session,
        user_id: Optional[int],
        action: str,
        table_name: Optional[str] = None,
        record_id: Optional[int] = None,
        old_values: Optional[Dict[str, Any]] = None,
        new_values: Optional[Dict[str, Any]] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None
    ) -> AuditLog:
        """Log an action to the audit trail"""
        audit_log = AuditLog(
            user_id=user_id,
            action=action,
            table_name=table_name,
            record_id=record_id,
            old_values=old_values,
            new_values=new_values,
            ip_address=ip_address,
            user_agent=user_agent
        )
        
        db.add(audit_log)
        db.commit()
        db.refresh(audit_log)
        return audit_log
    
    @staticmethod
    def get_audit_logs(
        db: Session,
        user_id: Optional[int] = None,
        action: Optional[str] = None,
        days: int = 30,
        skip: int = 0,
        limit: int = 100
    ) -> List[AuditLog]:
        """Get audit logs with filters"""
        start_date = datetime.now() - timedelta(days=days)
        
        query = db.query(AuditLog).filter(AuditLog.created_at >= start_date)
        
        if user_id:
            query = query.filter(AuditLog.user_id == user_id)
        if action:
            query = query.filter(AuditLog.action.ilike(f"%{action}%"))
        
        return query.order_by(desc(AuditLog.created_at)).offset(skip).limit(limit).all()
    
    @staticmethod
    def get_system_stats(db: Session) -> SystemStats:
        """Get overall system statistics"""
        # User statistics
        total_users = db.query(func.count(User.id)).scalar()
        active_users = db.query(func.count(User.id)).filter(User.is_active == True).scalar()
        
        # Data statistics
        total_traffic_records = db.query(func.count(TrafficData.id)).scalar()
        total_forecasts = db.query(func.count(Forecast.id)).scalar()
        total_models = db.query(func.count(MLModel.id)).scalar()
        active_alerts = db.query(func.count(Alert.id)).filter(Alert.is_active == True).scalar()
        
        # Recent activity
        recent_logs = db.query(AuditLog).order_by(desc(AuditLog.created_at)).limit(10).all()
        recent_activity = [
            {
                'action': log.action,
                'user_id': log.user_id,
                'timestamp': log.created_at.isoformat(),
                'table_name': log.table_name
            }
            for log in recent_logs
        ]
        
        return SystemStats(
            total_users=total_users or 0,
            active_users=active_users or 0,
            total_traffic_records=total_traffic_records or 0,
            total_forecasts=total_forecasts or 0,
            total_models=total_models or 0,
            active_alerts=active_alerts or 0,
            recent_activity=recent_activity
        )
    
    @staticmethod
    def get_user_activity(db: Session, days: int = 30) -> List[UserActivity]:
        """Get user activity statistics"""
        start_date = datetime.now() - timedelta(days=days)
        
        # Get user activity data
        user_activity_query = db.query(
            User.id,
            User.full_name,
            User.email,
            User.role,
            User.last_login,
            func.count(AuditLog.id).label('total_actions')
        ).outerjoin(AuditLog).filter(
            User.is_active == True
        ).group_by(
            User.id, User.full_name, User.email, User.role, User.last_login
        ).all()
        
        activity_list = []
        for user_data in user_activity_query:
            # Get recent actions for this user
            recent_actions = db.query(AuditLog.action).filter(
                AuditLog.user_id == user_data.id,
                AuditLog.created_at >= start_date
            ).order_by(desc(AuditLog.created_at)).limit(5).all()
            
            activity_list.append(UserActivity(
                user_id=user_data.id,
                full_name=user_data.full_name,
                email=user_data.email,
                role=user_data.role.value,
                last_login=user_data.last_login,
                total_actions=user_data.total_actions or 0,
                recent_actions=[action[0] for action in recent_actions]
            ))
        
        return activity_list
    
    @staticmethod
    def cleanup_old_logs(db: Session, days: int = 90) -> Dict[str, Any]:
        """Clean up old audit logs"""
        try:
            cutoff_date = datetime.now() - timedelta(days=days)
            
            deleted_count = db.query(AuditLog).filter(
                AuditLog.created_at < cutoff_date
            ).delete()
            
            db.commit()
            
            return {
                'success': True,
                'deleted_logs': deleted_count,
                'message': f'Cleaned up {deleted_count} audit logs older than {days} days'
            }
            
        except Exception as e:
            db.rollback()
            return {
                'success': False,
                'error': str(e)
            }
