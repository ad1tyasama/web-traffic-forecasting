from sqlalchemy.orm import Session
from sqlalchemy import desc, and_
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from alerts.models import Alert, AlertLog, AlertType, AlertStatus
from alerts.schemas import AlertCreate, AlertUpdate, AlertTrigger
from traffic.models import TrafficData
from auth.models import User
from config import settings

class AlertService:
    @staticmethod
    def create_alert(db: Session, alert: AlertCreate, user_id: int) -> Alert:
        db_alert = Alert(
            **alert.dict(),
            user_id=user_id
        )
        db.add(db_alert)
        db.commit()
        db.refresh(db_alert)
        return db_alert
    
    @staticmethod
    def get_user_alerts(db: Session, user_id: int) -> List[Alert]:
        return db.query(Alert).filter(Alert.user_id == user_id).all()
    
    @staticmethod
    def get_alert_by_id(db: Session, alert_id: int) -> Optional[Alert]:
        return db.query(Alert).filter(Alert.id == alert_id).first()
    
    @staticmethod
    def update_alert(db: Session, alert_id: int, alert_update: AlertUpdate) -> Optional[Alert]:
        alert = db.query(Alert).filter(Alert.id == alert_id).first()
        if not alert:
            return None
        
        update_data = alert_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(alert, field, value)
        
        db.commit()
        db.refresh(alert)
        return alert
    
    @staticmethod
    def delete_alert(db: Session, alert_id: int) -> bool:
        alert = db.query(Alert).filter(Alert.id == alert_id).first()
        if not alert:
            return False
        
        db.delete(alert)
        db.commit()
        return True
    
    @staticmethod
    def check_traffic_alerts(db: Session) -> Dict[str, Any]:
        """Check for traffic spike/drop alerts"""
        try:
            today = datetime.now().date()
            triggered_alerts = []
            
            # Get active traffic alerts
            traffic_alerts = db.query(Alert).filter(
                Alert.is_active == True,
                Alert.alert_type.in_([AlertType.TRAFFIC_SPIKE, AlertType.TRAFFIC_DROP])
            ).all()
            
            for alert in traffic_alerts:
                # Get today's traffic data for the page
                traffic_data = db.query(TrafficData).filter(
                    TrafficData.page_url == alert.page_url,
                    TrafficData.date_recorded == today
                ).first()
                
                if not traffic_data:
                    continue
                
                current_value = traffic_data.daily_views
                threshold = alert.threshold_value
                
                # Check if alert condition is met
                should_trigger = False
                if alert.comparison_operator.value == '>':
                    should_trigger = current_value > threshold
                elif alert.comparison_operator.value == '<':
                    should_trigger = current_value < threshold
                elif alert.comparison_operator.value == '>=':
                    should_trigger = current_value >= threshold
                elif alert.comparison_operator.value == '<=':
                    should_trigger = current_value <= threshold
                elif alert.comparison_operator.value == '=':
                    should_trigger = current_value == threshold
                
                if should_trigger:
                    # Check if we already sent an alert today
                    existing_log = db.query(AlertLog).filter(
                        AlertLog.alert_id == alert.id,
                        AlertLog.triggered_at >= datetime.combine(today, datetime.min.time())
                    ).first()
                    
                    if not existing_log:
                        # Trigger alert
                        message = f"Traffic alert: {alert.page_url} has {current_value} views (threshold: {threshold})"
                        
                        alert_log = AlertLog(
                            alert_id=alert.id,
                            trigger_value=current_value,
                            message=message,
                            status=AlertStatus.PENDING
                        )
                        
                        db.add(alert_log)
                        triggered_alerts.append({
                            'alert_id': alert.id,
                            'page_url': alert.page_url,
                            'current_value': current_value,
                            'threshold': threshold,
                            'message': message
                        })
            
            db.commit()
            
            # Send notifications for triggered alerts
            for alert_info in triggered_alerts:
                AlertService._send_notification(db, alert_info)
            
            return {
                'success': True,
                'triggered_alerts': len(triggered_alerts),
                'alerts': triggered_alerts
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    @staticmethod
    def _send_notification(db: Session, alert_info: Dict[str, Any]) -> bool:
        """Send notification for triggered alert"""
        try:
            alert = AlertService.get_alert_by_id(db, alert_info['alert_id'])
            if not alert:
                return False
            
            user = db.query(User).filter(User.id == alert.user_id).first()
            if not user:
                return False
            
            # For now, we'll just simulate email sending
            # In production, you would integrate with actual email/SMS/Slack services
            if alert.notification_method.value == 'email':
                success = AlertService._send_email(user.email, alert_info['message'])
            elif alert.notification_method.value == 'sms':
                success = AlertService._send_sms(user.full_name, alert_info['message'])
            elif alert.notification_method.value == 'slack':
                success = AlertService._send_slack(alert_info['message'])
            else:
                success = False
            
            # Update alert log status
            alert_log = db.query(AlertLog).filter(
                AlertLog.alert_id == alert.id,
                AlertLog.status == AlertStatus.PENDING
            ).order_by(desc(AlertLog.triggered_at)).first()
            
            if alert_log:
                alert_log.status = AlertStatus.SENT if success else AlertStatus.FAILED
                db.commit()
            
            return success
            
        except Exception as e:
            print(f"Error sending notification: {e}")
            return False
    
    @staticmethod
    def _send_email(email: str, message: str) -> bool:
        """Send email notification (placeholder implementation)"""
        try:
            # This is a placeholder - implement actual email sending
            print(f"EMAIL to {email}: {message}")
            return True
        except Exception as e:
            print(f"Email sending failed: {e}")
            return False
    
    @staticmethod
    def _send_sms(phone: str, message: str) -> bool:
        """Send SMS notification (placeholder implementation)"""
        try:
            # This is a placeholder - implement actual SMS sending
            print(f"SMS to {phone}: {message}")
            return True
        except Exception as e:
            print(f"SMS sending failed: {e}")
            return False
    
    @staticmethod
    def _send_slack(message: str) -> bool:
        """Send Slack notification (placeholder implementation)"""
        try:
            # This is a placeholder - implement actual Slack integration
            print(f"SLACK: {message}")
            return True
        except Exception as e:
            print(f"Slack sending failed: {e}")
            return False
    
    @staticmethod
    def get_alert_logs(db: Session, alert_id: Optional[int] = None, limit: int = 100) -> List[AlertLog]:
        query = db.query(AlertLog)
        
        if alert_id:
            query = query.filter(AlertLog.alert_id == alert_id)
        
        return query.order_by(desc(AlertLog.triggered_at)).limit(limit).all()
