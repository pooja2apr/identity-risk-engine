
CREATE DATABASE IF NOT EXISTS identity_risk_engine;

USE identity_risk_engine;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT NOT NULL AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    department VARCHAR(100) DEFAULT NULL,
    normal_location VARCHAR(100) DEFAULT NULL,
    account_status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY email (email)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- Login events table
CREATE TABLE IF NOT EXISTS login_events (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    login_location VARCHAR(100) NOT NULL,
    device_known TINYINT(1) NOT NULL DEFAULT 0,
    failed_attempts INT NOT NULL DEFAULT 0,
    login_hour TINYINT NOT NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY fk_login_events_user (user_id),
    CONSTRAINT fk_login_events_user
        FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- Risk assessments table
CREATE TABLE IF NOT EXISTS risk_assessments (
    id INT NOT NULL AUTO_INCREMENT,
    login_event_id INT NOT NULL,
    risk_score INT NOT NULL,
    decision ENUM('ALLOW', 'CHALLENGE', 'BLOCK') NOT NULL,
    reasons JSON DEFAULT NULL,
    assessed_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY fk_assessment_event (login_event_id),
    CONSTRAINT fk_assessment_event
        FOREIGN KEY (login_event_id) REFERENCES login_events (id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;

  
