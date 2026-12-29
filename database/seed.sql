USE cloudsentinel_ai;

INSERT INTO roles (name, can_view_dashboard, can_view_threats, can_run_scans, can_remediate, can_view_costs, is_rbac_admin) VALUES
  ('CISO / Security Admin', TRUE, TRUE, TRUE, TRUE, TRUE, TRUE),
  ('SOC Analyst', TRUE, TRUE, TRUE, FALSE, FALSE, FALSE),
  ('Cloud Architect', TRUE, TRUE, TRUE, TRUE, TRUE, FALSE),
  ('FinOps Engineer', TRUE, FALSE, FALSE, FALSE, TRUE, FALSE),
  ('Read-Only Auditor', TRUE, TRUE, FALSE, FALSE, TRUE, FALSE);

INSERT INTO cloud_resources (id, name, resource_type, region, arn, ip_address, status, risk_score, cpu_pct, memory_pct, latency_ms, throughput_mbps, compliance_label, monthly_cost_usd, is_demo_data) VALUES
  ('waf-edge', 'CloudFront + WAF Edge', 'gateway', 'global', 'arn:aws:wafv2:global:492019283741:webacl/cs-prod-edge', '13.225.41.18', 'healthy', 14, 24, 31, 9, 1480, 'CIS 98%', 1420.00, TRUE),
  ('vpc-core', 'Transit VPC Mesh', 'network', 'us-east-1', 'arn:aws:ec2:us-east-1:492019283741:transit-gateway/tgw-0a98d2f', '10.40.0.1', 'warning', 52, 41, 48, 4, 2290, 'CIS 81%', 1860.00, TRUE),
  ('api-gw', 'Payments & Auth API', 'api', 'us-east-1', 'arn:aws:apigateway:us-east-1::/restapis/cs9k2x71', '10.40.4.22', 'critical', 86, 78, 74, 68, 840, 'SOC2 72%', 2390.00, TRUE),
  ('app-eks', 'EKS Core Cluster', 'app', 'us-east-1', 'arn:aws:eks:us-east-1:492019283741:cluster/sentinel-prod', '10.40.10.14', 'healthy', 22, 61, 69, 14, 1120, 'CIS 93%', 9640.00, TRUE),
  ('vm-bastion', 'Legacy Admin VM', 'vm', 'us-east-1', 'arn:aws:ec2:us-east-1:492019283741:instance/i-0e4f91a2c7', '10.40.12.9', 'warning', 69, 54, 63, 21, 195, 'NIST 68%', 890.00, TRUE),
  ('srv-ml', 'GPU Inference Node', 'server', 'us-west-2', 'arn:aws:ec2:us-west-2:492019283741:instance/i-09b32d18fe', '10.42.8.40', 'healthy', 19, 72, 81, 29, 670, 'ISO 96%', 6280.00, TRUE),
  ('db-aurora', 'Aurora Postgres Primary', 'database', 'us-east-1', 'arn:aws:rds:us-east-1:492019283741:cluster:cs-ledger-pg', '10.40.20.11', 'healthy', 28, 49, 73, 6, 910, 'SOC2 95%', 7850.00, TRUE),
  ('s3-lake', 'S3 Telemetry Vault', 'storage', 'us-east-1', 'arn:aws:s3:::cloudsentinel-demo-exports-prod', '52.216.104.91', 'critical', 91, 12, 18, 32, 530, 'CIS 54%', 4120.00, TRUE),
  ('s3-backup', 'Glacier Immutable Vault', 'storage', 'eu-central-1', 'arn:aws:s3:::cs-immutable-audit-archive', '52.219.47.12', 'healthy', 8, 6, 10, 44, 240, 'ISO 100%', 1940.00, TRUE);

INSERT INTO threat_events (id, title, category, severity, status, confidence, source_ip, location, target_resource_id, mitre_tactic, description, ai_reasoning) VALUES
  ('THR-9041', 'Distributed Credential Stuffing on OAuth Endpoint', 'Suspicious Login', 'critical', 'investigating', 97, '185.220.101.47', 'Frankfurt, DE -> us-east-1', 'api-gw', 'T1110.004 — Credential Stuffing', '1,420 failed auth attempts within 90s from 43 rotated IPs.', 'IsolationForest anomaly score -0.89 (top 0.1% outlier).'),
  ('THR-9038', 'Public Read Drift & Anomalous LIST Burst on S3 Vault', 'Data Exfiltration', 'critical', 'open', 95, '91.199.212.52', 'Proxy -> us-east-1', 's3-lake', 'T1530 — Data from Cloud Storage', 'ACL drift enabled public-read on /exports/ staging prefix.', 'IAM drift + unsigned LIST burst yields 87% risk.'),
  ('THR-9034', 'Unusual East-West SSH & Postgres Probe from Bastion', 'Unauthorized Access', 'high', 'investigating', 88, '10.40.12.9', 'us-east-1b', 'vm-bastion', 'T1021.004 — Remote Services: SSH', '22 unencrypted port-5432 probes outside change window.', 'Exceeds 30d baseline by >500x.');

INSERT INTO scan_findings (id, rule_id, title, category, severity, resource_arn, framework, cve, cvss, description, remediation_cli, status) VALUES
  ('FND-101', 'CS-S3-001', 'S3 Bucket Allows Public Read Access via ACL', 'Public Exposure', 'critical', 'arn:aws:s3:::cloudsentinel-demo-exports-prod', 'CIS AWS 3.0', NULL, NULL, 'PublicAccessBlockConfiguration disabled on staging prefix.', 'aws s3api put-public-access-block --bucket cloudsentinel-demo-exports-prod --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true', 'open'),
  ('FND-102', 'CS-EC2-014', 'Unpatched OpenSSH Remote Code Execution (regreSSHion)', 'Vulnerability', 'critical', 'arn:aws:ec2:us-east-1:492019283741:instance/i-0e4f91a2c7', 'NIST 800-53', 'CVE-2024-6387', 8.1, 'OpenSSH 9.2p1 vulnerable to signal handler race condition.', 'sudo apt-get update && sudo apt-get install --only-upgrade openssh-server', 'open'),
  ('FND-103', 'CS-IAM-008', 'Overly Permissive Inline Role Policy', 'Excessive Permissions', 'critical', 'arn:aws:iam::492019283741:role/deploy-analytics-bot', 'SOC 2 Type II', NULL, NULL, 'Inline policy grants s3:* and iam:PassRole on *.', 'aws iam delete-role-policy --role-name deploy-analytics-bot --policy-name LegacyFullAccess', 'open');

INSERT INTO cost_records (billing_month, service_name, actual_cost_usd, budget_usd, waste_pct, is_demo_data) VALUES
  ('2026-12', 'EC2 & EKS Compute', 14920.00, 16000.00, 24, TRUE),
  ('2026-12', 'GPU AI Inference', 9140.00, 10000.00, 19, TRUE),
  ('2026-12', 'RDS Aurora Postgres', 7850.00, 8200.00, 9, TRUE),
  ('2026-12', 'S3 & Glacier Storage', 6060.00, 6800.00, 16, TRUE),
  ('2026-12', 'NAT / Transit Network', 3180.00, 3000.00, 31, TRUE),
  ('2026-12', 'WAF / GuardDuty / Misc', 1710.00, 4000.00, 4, TRUE);
