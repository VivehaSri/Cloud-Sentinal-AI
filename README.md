# CLOUDSENTINEL AI

> **"See Threats. Predict Risks. Secure the Cloud."**

An enterprise-grade, futuristic AI-powered cloud security command center combining **interactive topology visualization**, **ML-based threat detection**, **automated posture scanning**, **infrastructure telemetry**, **FinOps cost optimization**, and the **Sentinel AI** copilot.

> **Demo Data Notice:** All AWS metrics, GuardDuty/Config findings, CVEs, and billing records shown in standalone mode are clearly labeled **simulated demo telemetry**. No live AWS account data is fabricated and zero destructive cloud operations are executed automatically.

---

## Architecture

```
cloudsentinel-ai/
├── frontend/     React 18 + TypeScript + Tailwind CSS + Recharts + Framer Motion + Lucide
├── backend/      Java 21 + Spring Boot 3.4 + Spring Security + JPA + AWS SDK v2 + Gemini Proxy
├── ai-service/   Python 3.12 + FastAPI + Scikit-learn (IsolationForest & Ridge Forecasting)
├── database/     MySQL 8.0 DDL schema (schema.sql) + consistent seed data (seed.sql)
└── docker-compose.yml
```

### Security-by-Design Highlights
- **Zero browser secrets:** `GEMINI_API_KEY`, MySQL passwords, and AWS credentials live strictly in backend environment variables (`.env`), never bundled in frontend code.
- **Least-privilege AWS boundary:** Connectors only request read-only scopes (`cloudwatch:GetMetricData`, `config:DescribeComplianceByConfigRule`, `securityhub:GetFindings`).
- **Safe remediation workflows:** Every suggested fix requires explicit human dry-run approval before execution.

---

## Quick Start

### 1. Frontend (Standalone Demo Mode — works immediately)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### 2. Full Stack (MySQL + FastAPI ML Engine + Spring Boot API)
```bash
cp .env.example .env
# Optionally set GEMINI_API_KEY in .env for live server-side Sentinel AI reasoning
docker compose up --build
```
- Spring Boot API: `http://localhost:8080/api/v1/health`
- Python ML Service: `http://localhost:8001/docs`
- MySQL Database: `localhost:3306/cloudsentinel_ai`

---

## Key Modules
1. **AI Security Command Center** — Animated circular security score gauge, asymmetric telemetry matrix, interactive glowing cloud topology map, threat timeline, severity distribution, AI risk predictions, activity feed, and dry-run recommendations.
2. **Threat Detection** — Anomaly & risk index chart, category/severity filters, MITRE ATT&CK investigation workbench, IOCs, and Sentinel ML reasoning.
3. **Cloud Security Scanner** — Live animated scan orchestrator, CIS AWS 3.0 / SOC 2 / ISO 27001 / NIST 800-53 compliance cards, and copyable AWS CLI remediation reports.
4. **Infrastructure Monitoring** — Rolling CPU/memory/network telemetry with pause/resume live simulation and node health matrix.
5. **AI Cost Optimization** — Spend trends, ML forecast curve, service breakdown with waste %, anomaly alerts, unused resource planner, and CSV export.
6. **Sentinel AI Assistant** — Conversation history, suggested prompts, typing indicator, safe markdown/table renderer, and secure backend Gemini proxy integration.
7. **Alerts & Incidents** — Severity queue tabs, SLA tracking, playbooks, audit trail, and status transitions.
8. **Reports & Analytics** — Executive briefs with date-range filters, live preview modal, CSV download, and print-ready PDF export.
9. **Settings & Integrations** — AWS read-only connector statuses, backend health probe, notification/guardrail toggles, and RBAC matrix.
