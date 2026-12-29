from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .models import AnomalyRequest, CostForecastRequest, ThreatClassifyRequest
from .engines import detect_anomalies, forecast_costs, classify_threat

app = FastAPI(
    title="CloudSentinel AI — ML Intelligence Engine",
    version="1.0.0",
    description="Scikit-learn anomaly detection, threat classification, and FinOps cost forecasting microservice.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://localhost:5173"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "cloudsentinel-ai-ml-engine",
        "models": ["IsolationForest", "RidgeCostForecaster", "RuleEnhancedClassifier"],
    }


@app.post("/ml/anomalies")
def run_anomaly_detection(req: AnomalyRequest):
    results = detect_anomalies(req.samples, req.contamination)
    return {
        "model": "IsolationForest",
        "total_samples": len(results),
        "anomalies_found": sum(1 for r in results if r.is_anomaly),
        "results": results,
    }


@app.post("/ml/cost-forecast")
def run_cost_forecast(req: CostForecastRequest):
    return forecast_costs(req.monthly_history, req.horizon_months)


@app.post("/ml/classify-threat")
def run_threat_classification(req: ThreatClassifyRequest):
    return classify_threat(
        req.failed_logins_per_min,
        req.unique_ips,
        req.egress_mbps,
        req.iam_wildcard_attempt,
        req.public_acl_change,
    )
