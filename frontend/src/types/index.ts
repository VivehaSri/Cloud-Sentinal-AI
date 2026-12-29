export type PageId =
  | 'dashboard'
  | 'threats'
  | 'scanner'
  | 'infrastructure'
  | 'cost'
  | 'sentinel-ai'
  | 'alerts'
  | 'reports'
  | 'settings';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type IncidentStatus = 'open' | 'investigating' | 'contained' | 'resolved';

export type NodeType =
  | 'gateway'
  | 'network'
  | 'server'
  | 'vm'
  | 'api'
  | 'app'
  | 'database'
  | 'storage';

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'critical';
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  severity: Severity;
  read: boolean;
  targetPage: PageId;
}

export interface TopologyNode {
  id: string;
  name: string;
  type: NodeType;
  region: string;
  arn: string;
  ip: string;
  x: number; // percentage 0..100 on 960x480 viewBox scaled
  y: number;
  status: 'healthy' | 'warning' | 'critical';
  riskScore: number;
  cpu: number;
  memory: number;
  latencyMs: number;
  throughputMbps: number;
  compliance: string;
  activeAlerts: number;
  owner: string;
  summary: string;
  lastChecked: string;
  monthlyCost: number;
}

export interface TopologyEdge {
  from: string;
  to: string;
  protocol: string;
  encrypted: boolean;
  trafficLevel: 'low' | 'medium' | 'high';
  anomaly?: boolean;
}

export interface ThreatTimelinePoint {
  time: string;
  anomalies: number;
  blocked: number;
  suspiciousLogins: number;
  networkSpikes: number;
  riskIndex: number;
}

export interface ThreatEvent {
  id: string;
  title: string;
  category:
    | 'AI Anomaly'
    | 'Suspicious Login'
    | 'Network Burst'
    | 'Unauthorized Access'
    | 'Data Exfiltration'
    | 'Privilege Escalation';
  severity: Severity;
  status: IncidentStatus;
  confidence: number;
  sourceIp: string;
  location: string;
  targetResource: string;
  targetNodeId: string;
  timestamp: string;
  mitreTactic: string;
  description: string;
  indicators: string[];
  recommendedActions: string[];
  aiReasoning: string;
  affectedAccount: string;
}

export interface SecurityEventFeedItem {
  id: string;
  timestamp: string;
  severity: Severity;
  resource: string;
  event: string;
  status: IncidentStatus;
  nodeId: string;
  source: 'GuardDuty (Demo)' | 'CloudTrail (Demo)' | 'Config (Demo)' | 'Sentinel ML';
}

export interface AiRecommendation {
  id: string;
  title: string;
  riskLevel: Severity;
  category: 'IAM' | 'Network' | 'Storage' | 'Compute' | 'Cost' | 'Encryption';
  explanation: string;
  suggestedAction: string;
  impact: string;
  confidence: number;
  targetResource: string;
  estimatedSavings?: number;
  effort: 'Low' | 'Medium' | 'High';
  applied?: boolean;
}

export interface ScanFinding {
  id: string;
  ruleId: string;
  title: string;
  category:
    | 'Public Exposure'
    | 'IAM Policy'
    | 'Excessive Permissions'
    | 'Misconfiguration'
    | 'Vulnerability'
    | 'Encryption';
  severity: Severity;
  resource: string;
  resourceType: string;
  region: string;
  framework: 'CIS AWS 3.0' | 'SOC 2 Type II' | 'ISO 27001' | 'NIST 800-53';
  cve?: string;
  cvss?: number;
  description: string;
  remediationCli: string;
  remediationSummary: string;
  status: 'open' | 'remediated' | 'suppressed';
  detectedAt: string;
}

export interface ComplianceScore {
  framework: string;
  score: number;
  passed: number;
  failed: number;
  delta: number;
  color: string;
}

export interface InfraNodeMetric {
  id: string;
  name: string;
  role: string;
  zone: string;
  instanceType: string;
  status: 'healthy' | 'warning' | 'critical';
  cpu: number;
  memory: number;
  storage: number;
  networkIn: number;
  networkOut: number;
  uptime: string;
  iops: number;
  tempC: number;
  sparkCpu: number[];
}

export interface CostMonthPoint {
  month: string;
  actual?: number;
  forecast?: number;
  forecastHigh?: number;
  forecastLow?: number;
  budget: number;
  optimized: number;
}

export interface ServiceCostItem {
  service: string;
  cost: number;
  prevCost: number;
  changePct: number;
  color: string;
  wastePct: number;
}

export interface UnusedResourceItem {
  id: string;
  name: string;
  type: string;
  region: string;
  idleDays: number;
  utilizationPct: number;
  monthlyCost: number;
  recommendation: string;
  risk: 'Low' | 'Medium';
}

export interface CostAnomalyItem {
  id: string;
  date: string;
  service: string;
  expected: number;
  actual: number;
  deltaPct: number;
  cause: string;
  severity: Severity;
}

export interface AlertIncident {
  id: string;
  code: string;
  title: string;
  severity: Severity;
  status: IncidentStatus;
  source: string;
  resource: string;
  assignee: string;
  createdAt: string;
  updatedAt: string;
  slaRemaining: string;
  description: string;
  playbook: string[];
  history: { time: string; actor: string; note: string }[];
}

export interface ReportItem {
  id: string;
  title: string;
  type: 'Security Assessment' | 'Threat Intelligence' | 'Infrastructure Health' | 'Cost Optimization';
  generatedAt: string;
  period: string;
  scoreLabel: string;
  scoreValue: string;
  findingsCount: number;
  format: string;
  summary: string;
  highlights: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  provider?: 'Demo Intelligence Engine' | 'Gemini API (Backend Proxy)';
  confidence?: number;
  tags?: string[];
}

export interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface CloudIntegration {
  id: string;
  name: string;
  category: string;
  status: 'demo' | 'connected' | 'disconnected';
  region: string;
  lastSync: string;
  permissions: string;
  description: string;
}

export interface RolePermission {
  role: string;
  users: number;
  dashboard: boolean;
  threats: boolean;
  scannerRun: boolean;
  remediate: boolean;
  costView: boolean;
  rbacAdmin: boolean;
}
