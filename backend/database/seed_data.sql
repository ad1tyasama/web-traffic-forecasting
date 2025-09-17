-- Insert mock data for all tables
USE web_traffic_forecasting;

-- 1. Insert audit logs with proper JSON structure
INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values, ip_address, user_agent) VALUES
(1, 'CREATE', 'users', 1, NULL, '{"email": "a@b.com", "role": "admin", "is_active": true}', '192.168.1.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(1, 'UPDATE', 'traffic_data', 5, '{"daily_views": 100, "unique_visitors": 80}', '{"daily_views": 150, "unique_visitors": 120}', '192.168.1.2', 'Mozilla/5.0 (Macintosh; Intel Mac OS X)'),
(1, 'DELETE', 'alerts', 3, '{"alert_type": "traffic_spike", "threshold_value": 1000}', NULL, '192.168.1.3', 'Mozilla/5.0 (Linux; Android)');

-- 2. Insert alerts
INSERT INTO alerts (user_id, alert_type, page_url, threshold_value, comparison_operator, notification_method, is_active) VALUES
(1, 'traffic_spike', 'https://example.com/home', 1000, '>', 'email', TRUE),
(1, 'traffic_drop', 'https://example.com/about', 500, '<', 'slack', TRUE),
(1, 'forecast_ready', NULL, NULL, '=', 'email', FALSE),
(1, 'model_retrain', NULL, NULL, '=', 'sms', TRUE);

-- 3. Insert alert logs
INSERT INTO alert_logs (alert_id, trigger_value, message, status) VALUES
(1, 1250, 'Traffic spike detected on homepage: 1250 views (threshold: 1000)', 'sent'),
(1, 1100, 'Traffic spike detected on homepage: 1100 views (threshold: 1000)', 'sent'),
(2, 350, 'Traffic drop detected on about page: 350 views (threshold: 500)', 'failed'),
(4, NULL, 'Model retraining completed successfully', 'pending');

-- 4. Insert ML models with proper JSON parameters
INSERT INTO ml_models (name, model_type, parameters, training_data_start, training_data_end, accuracy_score, mae, rmse, mape, model_file_path, training_log, is_active, created_by) VALUES
('ARIMA Homepage', 'arima', '{"p": 2, "d": 1, "q": 1, "seasonal": false, "max_iter": 50}', '2024-01-01', '2024-06-30', 0.8923, 45.2300, 58.7600, 8.50, '/models/arima_homepage.pkl', 'Training completed in 120 seconds with 1000 iterations', TRUE, 1),
('LSTM Product Pages', 'lstm', '{"layers": 3, "units": 64, "dropout": 0.2, "epochs": 100, "batch_size": 32}', '2024-01-01', '2024-06-30', 0.9345, 32.1500, 42.8900, 6.20, '/models/lstm_products.pkl', 'Training completed in 300 seconds with validation accuracy 0.92', TRUE, 1),
('Hybrid Global', 'hybrid', '{"arima_params": {"p": 1, "d": 1, "q": 1}, "lstm_params": {"layers": 2, "units": 32}, "weight_arima": 0.4, "weight_lstm": 0.6}', '2024-01-01', '2024-06-30', 0.9123, 38.4500, 49.1200, 7.10, '/models/hybrid_global.pkl', 'Training completed in 420 seconds, hybrid model optimized', FALSE, 1);

-- 5. Insert data sources with proper JSON connection_config
INSERT INTO data_sources (name, source_type, connection_config, is_active, created_by) VALUES
('Google Analytics Main', 'google_analytics', '{"property_id": "UA-123456-1", "view_id": "987654321", "credentials_path": "/config/ga_credentials.json", "scopes": ["https://www.googleapis.com/auth/analytics.readonly"]}', TRUE, 1),
('Internal Database', 'internal', '{"database": "production_db", "table": "page_views", "host": "localhost", "port": 3306, "username": "analytics_user", "ssl": true}', TRUE, 1),
('Marketing API', 'api', '{"endpoint": "https://api.marketing.com/v1/data", "api_key": "mk_1234567890abcdef", "secret": "sec_9876543210", "rate_limit": 100, "timeout": 30}', FALSE, 1);

-- 6. Insert traffic data
INSERT INTO traffic_data (source_id, page_url, page_title, date_recorded, daily_views, unique_visitors, bounce_rate, avg_session_duration, conversion_rate) VALUES
(1, 'https://example.com/home', 'Homepage', '2024-07-01', 1250, 980, 35.50, 180, 2.30),
(1, 'https://example.com/home', 'Homepage', '2024-07-02', 1100, 850, 38.20, 165, 2.10),
(1, 'https://example.com/about', 'About Us', '2024-07-01', 350, 280, 42.10, 210, 1.50),
(2, 'https://example.com/products', 'Products', '2024-07-01', 800, 620, 28.70, 240, 3.80),
(2, 'https://example.com/contact', 'Contact', '2024-07-01', 450, 380, 48.90, 150, 4.20);

-- 7. Insert forecasts
INSERT INTO forecasts (model_id, page_url, forecast_date, predicted_views, confidence_lower, confidence_upper, confidence_level, actual_views, prediction_error, created_by) VALUES
(1, 'https://example.com/home', '2024-07-03', 1180, 1050, 1310, 0.95, 1220, 40.0000, 1),
(1, 'https://example.com/home', '2024-07-04', 1210, 1080, 1340, 0.95, NULL, NULL, 1),
(2, 'https://example.com/products', '2024-07-03', 820, 730, 910, 0.95, 790, 30.0000, 1),
(3, 'https://example.com/about', '2024-07-03', 370, 310, 430, 0.90, 360, 10.0000, 1);

-- 8. Insert reports with proper JSON content
INSERT INTO reports (title, report_type, date_range_start, date_range_end, content, file_path, generated_by) VALUES
('Daily Traffic Report', 'daily', '2024-07-01', '2024-07-01', '{
  "summary": {
    "total_views": 2850,
    "unique_visitors": 2110,
    "avg_bounce_rate": 38.28,
    "avg_session_duration": 189
  },
  "top_pages": [
    {"url": "https://example.com/home", "views": 1250, "conversion_rate": 2.30},
    {"url": "https://example.com/products", "views": 800, "conversion_rate": 3.80}
  ],
  "metrics": {
    "sessions": 2850,
    "pageviews": 3450,
    "conversions": 87
  }
}', '/reports/daily_20240701.pdf', 1),

('Weekly Performance', 'weekly', '2024-06-24', '2024-06-30', '{
  "summary": {
    "total_views": 19850,
    "unique_visitors": 14560,
    "avg_bounce_rate": 36.45,
    "avg_session_duration": 195
  },
  "trends": {
    "views_trend": [1850, 1920, 2010, 2780, 2650, 2450, 2190],
    "conversion_trend": [3.2, 3.4, 3.1, 3.8, 3.6, 3.3, 3.0]
  },
  "comparison": {
    "previous_week_views": 18240,
    "growth_percentage": 8.82,
    "best_performing_day": "2024-06-27"
  }
}', '/reports/weekly_20240624_20240630.pdf', 1),

('Monthly Forecast Analysis', 'monthly', '2024-07-01', '2024-07-31', '{
  "forecast_overview": {
    "predicted_total_views": 89200,
    "confidence_interval": [84500, 93900],
    "expected_growth": 12.5,
    "model_accuracy": 0.91
  },
  "key_dates": {
    "peak_days": ["2024-07-15", "2024-07-22", "2024-07-29"],
    "low_traffic_days": ["2024-07-07", "2024-07-14", "2024-07-21"]
  },
  "recommendations": [
    {"action": "increase_ad_spend", "days": ["2024-07-15", "2024-07-16"]},
    {"action": "schedule_maintenance", "days": ["2024-07-07"]}
  ]
}', '/reports/monthly_forecast_202407.pdf', 1);

-- Verify data insertion
-- SELECT 'Mock data inserted successfully!' as status;
SELECT COUNT(*) as audit_logs_count FROM audit_logs;
SELECT COUNT(*) as alerts_count FROM alerts;
SELECT COUNT(*) as alert_logs_count FROM alert_logs;
SELECT COUNT(*) as ml_models_count FROM ml_models;
SELECT COUNT(*) as data_sources_count FROM data_sources;
SELECT COUNT(*) as traffic_data_count FROM traffic_data;
SELECT COUNT(*) as forecasts_count FROM forecasts;
SELECT COUNT(*) as reports_count FROM reports;
