from typing import List, Dict, Any
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.linear_model import Ridge
from .models import MetricSample, AnomalyResult


def detect_anomalies(samples: List[MetricSample], contamination: float = 0.15) -> List[AnomalyResult]:
    if len(samples) < 4:
        return [
            AnomalyResult(
                timestamp=s.timestamp,
                is_anomaly=False,
                anomaly_score=0.0,
                severity="low",
                explanation="Insufficient baseline samples (minimum 4 required).",
            )
            for s in samples
        ]

    matrix = np.array(
        [[s.failed_logins, s.request_rate, s.egress_mbps, s.iam_changes] for s in samples],
        dtype=float,
    )
    model = IsolationForest(
        n_estimators=150,
        contamination=contamination,
        random_state=42,
    )
    preds = model.fit_predict(matrix)
    scores = model.decision_function(matrix)

    results: List[AnomalyResult] = []
    for sample, pred, score in zip(samples, preds, scores):
        is_anom = bool(pred == -1)
        norm_score = round(float(score), 4)
        if not is_anom:
            severity = "low"
            explanation = "Within expected behavioral baseline."
        elif norm_score < -0.12 or sample.failed_logins > 250 or sample.iam_changes > 3:
            severity = "critical"
            explanation = "Severe multivariate outlier detected across auth/egress/IAM dimensions."
        elif norm_score < -0.05:
            severity = "high"
            explanation = "Significant deviation from rolling 24h cloud telemetry baseline."
        else:
            severity = "medium"
            explanation = "Moderate spike flagged for SOC analyst triage."

        results.append(
            AnomalyResult(
                timestamp=sample.timestamp,
                is_anomaly=is_anom,
                anomaly_score=norm_score,
                severity=severity,
                explanation=explanation,
            )
        )
    return results


def forecast_costs(history: List[float], horizon: int = 3) -> Dict[str, Any]:
    if len(history) < 2:
        last = history[0] if history else 0.0
        return {
            "forecast": [round(last, 2)] * horizon,
            "confidence_band_pct": 12.0,
            "monthly_slope": 0.0,
            "optimized_estimate": [round(last * 0.78, 2)] * horizon,
        }

    x = np.arange(len(history)).reshape(-1, 1)
    y = np.array(history, dtype=float)
    reg = Ridge(alpha=0.5).fit(x, y)

    future_x = np.arange(len(history), len(history) + horizon).reshape(-1, 1)
    preds = reg.predict(future_x)
    residuals = y - reg.predict(x)
    std_err = float(np.std(residuals)) if len(residuals) > 1 else y[-1] * 0.06

    return {
        "forecast": [round(max(float(p), 0.0), 2) for p in preds],
        "upper_bound": [round(max(float(p + 1.65 * std_err), 0.0), 2) for p in preds],
        "lower_bound": [round(max(float(p - 1.65 * std_err), 0.0), 2) for p in preds],
        "optimized_estimate": [round(max(float(p * 0.78), 0.0), 2) for p in preds],
        "monthly_slope": round(float(reg.coef_[0]), 2),
        "model": "Scikit-learn Ridge Regression (90% interval)",
    }


def classify_threat(
    failed_logins_per_min: float,
    unique_ips: int,
    egress_mbps: float,
    iam_wildcard_attempt: bool,
    public_acl_change: bool,
) -> Dict[str, Any]:
    if public_acl_change:
        return {
            "classification": "Data Exfiltration Exposure",
            "mitre_tactic": "T1530 — Data from Cloud Storage",
            "severity": "critical",
            "confidence": 0.95,
            "recommended_action": "Enable S3 BlockPublicAccess and audit CloudTrail PutBucketAcl caller.",
        }
    if iam_wildcard_attempt:
        return {
            "classification": "Privilege Escalation",
            "mitre_tactic": "T1098.003 — Additional Cloud Roles",
            "severity": "high",
            "confidence": 0.92,
            "recommended_action": "Block wildcard iam:* via SCP and review CI/CD Terraform diff.",
        }
    if failed_logins_per_min >= 40 and unique_ips >= 5:
        return {
            "classification": "Credential Stuffing",
            "mitre_tactic": "T1110.004 — Credential Stuffing",
            "severity": "critical",
            "confidence": 0.96,
            "recommended_action": "Apply AWS WAF rate-based rule and enforce step-up FIDO2 MFA.",
        }
    if egress_mbps >= 500:
        return {
            "classification": "Anomalous Network Burst",
            "mitre_tactic": "T1041 — Exfiltration Over C2 Channel",
            "severity": "medium",
            "confidence": 0.81,
            "recommended_action": "Verify destination ASN and pin registries via VPC endpoint policy.",
        }
    return {
        "classification": "Low-Risk Baseline Event",
        "mitre_tactic": "None",
        "severity": "low",
        "confidence": 0.88,
        "recommended_action": "Continue passive monitoring.",
    }
