-- Common queries for the web traffic forecasting application

-- 1. Get traffic data for a specific page with date range
SELECT 
    td.date_recorded,
    td.daily_views,
    td.unique_visitors,
    td.bounce_rate,
    td.avg_session_duration,
    td.conversion_rate
FROM traffic_data td
WHERE td.page_url = '/products/laptop-pro'
    AND td.date_recorded BETWEEN '2024-01-01' AND '2024-12-31'
ORDER BY td.date_recorded DESC;

-- 2. Get forecasts vs actual data for accuracy analysis
SELECT 
    f.forecast_date,
    f.predicted_views,
    f.confidence_lower,
    f.confidence_upper,
    f.actual_views,
    ABS(f.predicted_views - COALESCE(f.actual_views, 0)) as prediction_error,
    m.name as model_name,
    m.model_type
FROM forecasts f
JOIN ml_models m ON f.model_id = m.id
WHERE f.page_url = '/products/laptop-pro'
    AND f.forecast_date >= CURDATE() - INTERVAL 30 DAY
ORDER BY f.forecast_date DESC;

-- 3. Get top performing pages by traffic
SELECT 
    td.page_url,
    td.page_title,
    AVG(td.daily_views) as avg_daily_views,
    SUM(td.daily_views) as total_views,
    AVG(td.conversion_rate) as avg_conversion_rate,
    COUNT(*) as data_points
FROM traffic_data td
WHERE td.date_recorded >= CURDATE() - INTERVAL 30 DAY
GROUP BY td.page_url, td.page_title
ORDER BY avg_daily_views DESC
LIMIT 10;

-- 4. Get model performance comparison
SELECT 
    m.name,
    m.model_type,
    m.accuracy_score,
    m.mae,
    m.rmse,
    COUNT(f.id) as total_forecasts,
    AVG(ABS(f.predicted_views - COALESCE(f.actual_views, 0))) as avg_prediction_error
FROM ml_models m
LEFT JOIN forecasts f ON m.id = f.model_id
WHERE m.is_active = TRUE
GROUP BY m.id, m.name, m.model_type, m.accuracy_score, m.mae, m.rmse
ORDER BY m.accuracy_score DESC;

-- 5. Get traffic trends for dashboard
SELECT 
    DATE(td.date_recorded) as date,
    SUM(td.daily_views) as total_views,
    AVG(td.bounce_rate) as avg_bounce_rate,
    AVG(td.conversion_rate) as avg_conversion_rate
FROM traffic_data td
WHERE td.date_recorded >= CURDATE() - INTERVAL 90 DAY
GROUP BY DATE(td.date_recorded)
ORDER BY date DESC;

-- 6. Get upcoming forecasts for next 7 days
SELECT 
    f.page_url,
    f.forecast_date,
    f.predicted_views,
    f.confidence_lower,
    f.confidence_upper,
    m.name as model_name,
    td.page_title
FROM forecasts f
JOIN ml_models m ON f.model_id = m.id
LEFT JOIN traffic_data td ON f.page_url = td.page_url
WHERE f.forecast_date BETWEEN CURDATE() AND CURDATE() + INTERVAL 7 DAY
    AND m.is_active = TRUE
GROUP BY f.page_url, f.forecast_date, f.predicted_views, f.confidence_lower, f.confidence_upper, m.name, td.page_title
ORDER BY f.forecast_date ASC, f.predicted_views DESC;

-- 7. Get alert triggers for monitoring
SELECT 
    a.alert_type,
    a.page_url,
    a.threshold_value,
    a.comparison_operator,
    td.daily_views as current_value,
    u.full_name as user_name,
    u.email
FROM alerts a
JOIN users u ON a.user_id = u.id
LEFT JOIN traffic_data td ON a.page_url = td.page_url 
    AND td.date_recorded = CURDATE()
WHERE a.is_active = TRUE
    AND (
        (a.comparison_operator = '>' AND td.daily_views > a.threshold_value) OR
        (a.comparison_operator = '<' AND td.daily_views < a.threshold_value) OR
        (a.comparison_operator = '>=' AND td.daily_views >= a.threshold_value) OR
        (a.comparison_operator = '<=' AND td.daily_views <= a.threshold_value) OR
        (a.comparison_operator = '=' AND td.daily_views = a.threshold_value)
    );

-- 8. Get user activity for admin dashboard
SELECT 
    u.full_name,
    u.email,
    u.role,
    u.last_login,
    COUNT(al.id) as total_actions,
    MAX(al.created_at) as last_activity
FROM users u
LEFT JOIN audit_logs al ON u.id = al.user_id
WHERE u.is_active = TRUE
GROUP BY u.id, u.full_name, u.email, u.role, u.last_login
ORDER BY last_activity DESC;

-- 9. Get data source status and recent imports
SELECT 
    ds.name,
    ds.source_type,
    ds.is_active,
    COUNT(td.id) as total_records,
    MAX(td.created_at) as last_import,
    u.full_name as created_by
FROM data_sources ds
LEFT JOIN traffic_data td ON ds.id = td.source_id
LEFT JOIN users u ON ds.created_by = u.id
GROUP BY ds.id, ds.name, ds.source_type, ds.is_active, u.full_name
ORDER BY last_import DESC;

-- 10. Get seasonal patterns analysis
SELECT 
    DAYOFWEEK(td.date_recorded) as day_of_week,
    CASE DAYOFWEEK(td.date_recorded)
        WHEN 1 THEN 'Sunday'
        WHEN 2 THEN 'Monday'
        WHEN 3 THEN 'Tuesday'
        WHEN 4 THEN 'Wednesday'
        WHEN 5 THEN 'Thursday'
        WHEN 6 THEN 'Friday'
        WHEN 7 THEN 'Saturday'
    END as day_name,
    AVG(td.daily_views) as avg_views,
    MIN(td.daily_views) as min_views,
    MAX(td.daily_views) as max_views,
    COUNT(*) as data_points
FROM traffic_data td
WHERE td.date_recorded >= CURDATE() - INTERVAL 90 DAY
GROUP BY DAYOFWEEK(td.date_recorded)
ORDER BY day_of_week;
