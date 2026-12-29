CREATE DATABASE IF NOT EXISTS cloudsentinel_ai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cloudsentinel_ai;

-- Users & RBAC
CREATE TABLE roles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL UNIQUE,
  can_view_dashboard BOOLEAN DEFAULT TRUE,
  can_view_threats BOOLEAN DEFAULT FALSE,
  can_run_scans BOOLEAN DEFAULT FALSE,
  can_remediate BOOLEAN DEFAULT FALSE,
  can_view_costs BOOLEAN DEFAULT FALSE,
  is_rbac_admin BOOLEAN DEFAULT FALSE
);

CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(160) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role_id BIGINT NOT NULL,
  mfa_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- Cloud Assets Inventory
CREATE TABLE cloud_resources (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(140) NOT NULL,
  resource_type VARCHAR(48) NOT NULL,
  region VARCHAR(32) NOT NULL,
  arn VARCHAR(255) NOT NULL,
  ip_address VARCHAR(64),
  status ENUM('healthy', 'warning', 'critical') NOT NULL DEFAULT 'healthy',
  risk_score INT NOT NULL DEFAULT 0,
  cpu_pct DOUBLE DEFAULT 0,
  memory_pct DOUBLE DEFAULT 0,
  latency_ms INT DEFAULT 0,
  throughput_mbps INT DEFAULT 0,
  compliance_label VARCHAR(48),
  monthly_cost_usd DECIMAL(12,2) DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_res_status (status),
  INDEX idx_res_region (region)
);

-- Threat Events
CREATE TABLE threat_events (
  id VARCHAR(32) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(64) NOT NULL,
  severity ENUM('critical', 'high', 'medium', 'low') NOT NULL,
  status ENUM('open', 'investigating', 'contained', 'resolved') NOT NULL DEFAULT 'open',
  confidence INT NOT NULL,
  source_ip VARCHAR(80),
  location VARCHAR(120),
  target_resource_id VARCHAR(64),
  mitre_tactic VARCHAR(120),
  description TEXT,
  ai_reasoning TEXT,
  detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (target_resource_id) REFERENCES cloud_resources(id) ON DELETE SET NULL,
  INDEX idx_threat_sev_status (severity, status)
);

-- Security Scanner Findings
CREATE TABLE scan_findings (
  id VARCHAR(32) PRIMARY KEY,
  rule_id VARCHAR(32) NOT NULL,
  title VARCHAR(220) NOT NULL,
  category VARCHAR(64) NOT NULL,
  severity ENUM('critical', 'high', 'medium', 'low') NOT NULL,
  resource_arn VARCHAR(255) NOT NULL,
  framework VARCHAR(64) NOT NULL,
  cve VARCHAR(32),
  cvss DECIMAL(3,1),
  description TEXT,
  remediation_cli TEXT,
  status ENUM('open', 'remediated', 'suppressed') NOT NULL DEFAULT 'open',
  detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_find_fw_sev (framework, severity)
);

-- Incidents & Alerts
CREATE TABLE security_incidents (
  id VARCHAR(32) PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  title VARCHAR(220) NOT NULL,
  severity ENUM('critical', 'high', 'medium', 'low') NOT NULL,
  status ENUM('open', 'investigating', 'contained', 'resolved') NOT NULL DEFAULT 'open',
  source VARCHAR(100),
  resource_ref VARCHAR(255),
  assignee VARCHAR(120),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- FinOps Monthly Cloud Spend Records
CREATE TABLE cost_records (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  billing_month CHAR(7) NOT NULL,
  service_name VARCHAR(120) NOT NULL,
  actual_cost_usd DECIMAL(12,2) NOT NULL,
  budget_usd DECIMAL(12,2) NOT NULL,
  waste_pct INT DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT TRUE,
  INDEX idx_cost_month (billing_month)
);

-- Immutable Audit Log
CREATE TABLE audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  actor VARCHAR(120) NOT NULL,
  action VARCHAR(120) NOT NULL,
  target VARCHAR(255),
  details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
