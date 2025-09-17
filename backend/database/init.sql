-- Traffic Forecasting System Database Schema
-- Generated from SQLAlchemy models

SET FOREIGN_KEY_CHECKS = 0;

-- Create database
CREATE DATABASE IF NOT EXISTS web_traffic_forecasting 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE web_traffic_forecasting;

-- Table: users
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role ENUM('analyst', 'manager', 'admin') DEFAULT 'analyst' NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login DATETIME NULL,
    INDEX idx_users_email (email),
    INDEX idx_users_id (id)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Table: audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(255) NOT NULL,
    table_name VARCHAR(100),
    record_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_logs_id (id),
    INDEX idx_audit_logs_user_id (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Table: alerts
CREATE TABLE IF NOT EXISTS alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    alert_type ENUM('traffic_spike', 'traffic_drop', 'forecast_ready', 'model_retrain') NOT NULL,
    page_url VARCHAR(500),
    threshold_value INT,
    comparison_operator ENUM('>', '<', '>=', '<=', '=') DEFAULT '>',
    notification_method ENUM('email', 'sms', 'slack') DEFAULT 'email',
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_alerts_id (id),
    INDEX idx_alerts_user_id (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Table: alert_logs
CREATE TABLE IF NOT EXISTS alert_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alert_id INT,
    triggered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    trigger_value INT,
    message TEXT,
    status ENUM('sent', 'failed', 'pending') DEFAULT 'pending',
    INDEX idx_alert_logs_id (id),
    INDEX idx_alert_logs_alert_id (alert_id),
    FOREIGN KEY (alert_id) REFERENCES alerts(id) ON DELETE CASCADE
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Table: ml_models
CREATE TABLE IF NOT EXISTS ml_models (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    model_type VARCHAR(50) NOT NULL,
    parameters JSON,
    training_data_start DATE,
    training_data_end DATE,
    accuracy_score DECIMAL(5,4),
    mae DECIMAL(10,4),
    rmse DECIMAL(10,4),
    mape DECIMAL(5,2),
    model_file_path VARCHAR(500),
    training_log TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_ml_models_id (id),
    INDEX idx_ml_models_created_by (created_by),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Table: data_sources
CREATE TABLE IF NOT EXISTS data_sources (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    source_type VARCHAR(50) NOT NULL,
    connection_config JSON,
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_data_sources_id (id),
    INDEX idx_data_sources_created_by (created_by),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Table: traffic_data
CREATE TABLE IF NOT EXISTS traffic_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    source_id INT,
    page_url VARCHAR(500) NOT NULL,
    page_title VARCHAR(255),
    date_recorded DATE NOT NULL,
    daily_views INT DEFAULT 0 NOT NULL,
    unique_visitors INT DEFAULT 0,
    bounce_rate DECIMAL(5,2) DEFAULT 0.00,
    avg_session_duration INT DEFAULT 0,
    conversion_rate DECIMAL(5,2) DEFAULT 0.00,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_traffic_data_id (id),
    INDEX idx_traffic_data_page_url (page_url),
    INDEX idx_traffic_data_date_recorded (date_recorded),
    INDEX idx_traffic_data_source_id (source_id),
    FOREIGN KEY (source_id) REFERENCES data_sources(id) ON DELETE CASCADE
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Table: forecasts
CREATE TABLE IF NOT EXISTS forecasts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    model_id INT,
    page_url VARCHAR(500) NOT NULL,
    forecast_date DATE NOT NULL,
    predicted_views INT NOT NULL,
    confidence_lower INT,
    confidence_upper INT,
    confidence_level DECIMAL(3,2) DEFAULT 0.95,
    actual_views INT,
    prediction_error DECIMAL(10,4),
    created_by INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_forecasts_id (id),
    INDEX idx_forecasts_page_url (page_url),
    INDEX idx_forecasts_forecast_date (forecast_date),
    INDEX idx_forecasts_model_id (model_id),
    INDEX idx_forecasts_created_by (created_by),
    FOREIGN KEY (model_id) REFERENCES ml_models(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Table: reports
CREATE TABLE IF NOT EXISTS reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    report_type ENUM('daily', 'weekly', 'monthly', 'custom') NOT NULL,
    date_range_start DATE NOT NULL,
    date_range_end DATE NOT NULL,
    content JSON,
    file_path VARCHAR(500),
    generated_by INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_reports_id (id),
    INDEX idx_reports_generated_by (generated_by),
    FOREIGN KEY (generated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Reset foreign key checks
SET FOREIGN_KEY_CHECKS = 1;
