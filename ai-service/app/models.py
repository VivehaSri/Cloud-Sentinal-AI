from typing import List
from pydantic import BaseModel, Field


class MetricSample(BaseModel):
    timestamp: str
    failed_logins: float = Field(ge=0)
    request_rate: float = Field(ge=0)
    egress_mbps: float = Field(ge=0)
    iam_changes: float = Field(ge=0)


class AnomalyRequest(BaseModel):
    samples: List[MetricSample]
    contamination: float = Field(default=0.15, gt=0.01, le=0.4)


class AnomalyResult(BaseModel):
    timestamp: str
    is_anomaly: bool
    anomaly_score: float
    severity: str
    explanation: str


class CostForecastRequest(BaseModel):
    monthly_history: List[float]
    horizon_months: int = Field(default=3, ge=1, le=12)


class ThreatClassifyRequest(BaseModel):
    failed_logins_per_min: float
    unique_ips: int
    egress_mbps: float
    iam_wildcard_attempt: bool = False
    public_acl_change: bool = False
