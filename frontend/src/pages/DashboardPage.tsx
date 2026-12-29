import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import {
  ShieldAlert,
  Bug,
  Server,
  Coins,
  Radar,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Zap,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { PageId } from '../types';
import {
  AI_RECOMMENDATIONS,
  AI_RISK_PREDICTIONS,
  SECURITY_FEED,
  SECURITY_POSTURE,
  THREAT_CLASSIFICATION,
  THREAT_SEVERITY_DIST,
  THREAT_TIMELINE,
} from '../data/demoData';
import { SecurityGauge } from '../components/SecurityGauge';
import { TopologyMap } from '../components/TopologyMap';
import { SeverityBadge, StatusPill } from '../components/Badges';
import { Modal } from '../components/Modal';

interface DashboardPageProps {
  onNavigate: (page: PageId) => void;
  onToast: (title: string, message: string, type?: 'info' | 'success' | 'warning' | 'critical') => void;
}

const SPARK_THREATS = [3, 5, 4, 8, 6, 11, 9, 7];

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onToast }) => {
  const [appliedRecs, setAppliedRecs] = useState<string[]>([]);
  const [activeRecModal, setActiveRecModal] = useState<typeof AI_RECOMMENDATIONS[number] | null>(null);
  const [timeframe, setTimeframe] = useState<'24h' | '7d' | '30d'>('24h');

  const scaledTimeline = THREAT_TIMELINE.map((p) => {
    const mult = timeframe === '24h' ? 1 : timeframe === '7d' ? 4.2 : 12.5;
    return {
      ...p,
      anomalies: Math.round(p.anomalies * mult),
      blocked: Math.round(p.blocked * mult),
      suspiciousLogins: Math.round(p.suspiciousLogins * mult),
    };
  });

  const handleSimulateRemediation = (recId: string, title: string) => {
    setAppliedRecs((prev) => (prev.includes(recId) ? prev : [...prev, recId]));
    setActiveRecModal(null);
    onToast(
      'Remediation Simulated (Demo Mode)',
      `"${title}" queued as a dry-run Terraform PR. No live AWS resource was modified.`,
      'success'
    );
  };

  return (
    <div className="space-y-6 pb-8">
      {/* HERO COMMAND STRIP — Asymmetric Bento (NOT identical cards!) */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="grid grid-cols-1 xl:grid-cols-12 gap-5"
      >
        {/* Left Hero Surface: Large Circular Gauge + Posture Narrative + Exposure Meter */}
        <div className="xl:col-span-7 hero-border p-5 sm:p-6 flex flex-col md:flex-row items-center gap-6 overflow-hidden">
          <SecurityGauge
            score={SECURITY_POSTURE.score + Math.min(appliedRecs.length * 2, 8)}
            previousScore={SECURITY_POSTURE.previousScore}
            grade={appliedRecs.length >= 2 ? 'A' : SECURITY_POSTURE.grade}
          />

          <div className="flex-1 w-full min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#20D6A0]/12 border border-[#20D6A0]/30 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[#3BE2B0] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#20D6A0] animate-pulse" />
                Cloud Security Health: Strong
              </span>
              <span className="rounded-full bg-[#9575FF]/15 border border-[#9575FF]/35 px-2.5 py-0.5 text-[10px] font-mono text-[#C4B2FF]">
                AI Coverage {SECURITY_POSTURE.aiCoveragePct}%
              </span>
            </div>

            <h2 className="mt-3 font-display text-xl sm:text-2xl font-bold text-white leading-tight">
              Proactive Defense Posture
            </h2>
            <p className="mt-1.5 text-xs sm:text-[13px] text-slate-300 leading-relaxed">
              Sentinel AI is monitoring <span className="text-white font-semibold">{SECURITY_POSTURE.protectedAssets} simulated cloud assets</span>.
              Resolving <span className="text-[#FF6B81] font-semibold">S3 Telemetry Vault ACL drift</span> and{' '}
              <span className="text-[#FFC46B] font-semibold">OAuth rate limiting</span> lifts posture above <span className="text-[#20DDF0] font-semibold">94/100</span>.
            </p>

            {/* Threat Exposure Level Horizontal Segmented Bar */}
            <div className="mt-5 rounded-xl bg-[#070B16]/75 border border-slate-800/90 p-3.5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <Radar className="h-3.5 w-3.5 text-[#FFB547]" />
                  Threat Exposure Level
                </span>
                <span className="font-mono text-xs font-semibold text-[#FFC46B]">
                  {SECURITY_POSTURE.exposureLevel} ({Math.max(SECURITY_POSTURE.exposurePct - appliedRecs.length * 7, 12)}%)
                </span>
              </div>
              <div className="grid grid-cols-10 gap-1">
                {Array.from({ length: 10 }).map((_, i) => {
                  const activeCount = Math.max(Math.round((SECURITY_POSTURE.exposurePct - appliedRecs.length * 7) / 10), 1);
                  const color = i < 3 ? '#20D6A0' : i < 6 ? '#FFB547' : '#FF526B';
                  return (
                    <div
                      key={i}
                      className="h-2 rounded-full transition-all duration-300"
                      style={{
                        backgroundColor: i < activeCount ? color : 'rgba(148,163,184,0.14)',
                        boxShadow: i < activeCount ? `0 0 8px ${color}66` : 'none',
                      }}
                    />
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock3 className="h-3 w-3 text-[#20DDF0]" /> MTTR: <strong className="text-white font-mono">{SECURITY_POSTURE.mttrMinutes}m</strong>
                </span>
                <span>Last full scan: <strong className="text-slate-200">{SECURITY_POSTURE.lastFullScan}</strong></span>
                <button
                  onClick={() => onNavigate('scanner')}
                  className="text-[#20DDF0] hover:underline font-medium inline-flex items-center gap-0.5"
                >
                  Run scan <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Asymmetric Command Matrix: 4 Distinctly Styled Telemetry Widgets */}
        <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Active Threats — Sparkline Bars */}
          <button
            onClick={() => onNavigate('threats')}
            className="panel panel-interactive text-left p-4 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#FF526B]/15 blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF526B]/15 border border-[#FF526B]/30 text-[#FF6B81]">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <span className="rounded-full bg-[#FF526B]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FF8597]">
                2 CRITICAL
              </span>
            </div>
            <div className="mt-3 flex items-end justify-between gap-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Active Threats</p>
                <p className="font-display text-3xl font-bold text-white tabular-nums mt-0.5">
                  {SECURITY_POSTURE.activeThreats}
                </p>
              </div>
              <div className="flex items-end gap-1 h-10 pb-1">
                {SPARK_THREATS.map((v, i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-t-sm"
                    style={{
                      height: `${(v / 12) * 100}%`,
                      background: i === SPARK_THREATS.length - 1 ? '#FF526B' : 'rgba(255,82,107,0.45)',
                    }}
                  />
                ))}
              </div>
            </div>
          </button>

          {/* Critical Vulnerabilities — Stacked Risk Distribution Bar */}
          <button
            onClick={() => onNavigate('scanner')}
            className="panel panel-interactive text-left p-4 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#FFB547]/15 blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFB547]/15 border border-[#FFB547]/30 text-[#FFC46B]">
                <Bug className="h-4 w-4" />
              </span>
              <span className="font-mono text-[10px] text-slate-400">CVE + IAM</span>
            </div>
            <div className="mt-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Critical Vulns</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="font-display text-3xl font-bold text-white tabular-nums">
                  {SECURITY_POSTURE.criticalVulnerabilities}
                </span>
                <span className="text-[11px] text-[#FFC46B]">of 77 total</span>
              </div>
              <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-slate-800 gap-0.5">
                <span className="bg-[#FF526B]" style={{ width: '16%' }} />
                <span className="bg-[#FFB547]" style={{ width: '24%' }} />
                <span className="bg-[#4285FF]" style={{ width: '32%' }} />
                <span className="bg-[#20D6A0]" style={{ width: '28%' }} />
              </div>
            </div>
          </button>

          {/* Infrastructure Health — Segmented Ring Pill */}
          <button
            onClick={() => onNavigate('infrastructure')}
            className="panel panel-interactive text-left p-4 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#20D6A0]/15 border border-[#20D6A0]/30 text-[#3BE2B0]">
                <Server className="h-4 w-4" />
              </span>
              <span className="font-mono text-[10px] text-[#3BE2B0]">5/6 OPTIMAL</span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Infra Health</p>
                <p className="font-display text-3xl font-bold text-white tabular-nums mt-0.5">
                  {SECURITY_POSTURE.infrastructureHealthPct}%
                </p>
              </div>
              <svg width="46" height="46" viewBox="0 0 46 46">
                <circle cx="23" cy="23" r="18" fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="4.5" />
                <circle
                  cx="23"
                  cy="23"
                  r="18"
                  fill="none"
                  stroke="#20D6A0"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 18 * 0.964} ${2 * Math.PI * 18}`}
                  transform="rotate(-90 23 23)"
                />
              </svg>
            </div>
          </button>

          {/* Cloud Expenditure — Burn Meter */}
          <button
            onClick={() => onNavigate('cost')}
            className="panel panel-interactive text-left p-4 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#9575FF]/15 border border-[#9575FF]/35 text-[#B9A4FF]">
                <Coins className="h-4 w-4" />
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#20D6A0]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#3BE2B0]">
                Save $9.4k
              </span>
            </div>
            <div className="mt-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Cloud Spend (MTD)</p>
              <div className="flex items-baseline justify-between mt-0.5">
                <span className="font-display text-2xl font-bold text-white tabular-nums">
                  ${SECURITY_POSTURE.monthlySpend.toLocaleString()}
                </span>
                <span className="font-mono text-[10px] text-slate-400">/ $48k</span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#4285FF] to-[#9575FF]"
                  style={{ width: `${(SECURITY_POSTURE.monthlySpend / SECURITY_POSTURE.budgetLimit) * 100}%` }}
                />
              </div>
            </div>
          </button>
        </div>
      </motion.section>

      {/* INTERACTIVE CLOUD INFRASTRUCTURE TOPOLOGY MAP */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08 }}
      >
        <TopologyMap onNavigate={onNavigate} />
      </motion.section>

      {/* AI THREAT INTELLIGENCE ANALYTICS ROW */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Threat Activity Timeline */}
        <div className="xl:col-span-7 panel p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-white">
                Threat Activity Timeline
              </h2>
              <p className="text-[11px] text-slate-400">
                Blocked attempts, AI anomalies & suspicious logins (Demo telemetry)
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-[#070B16]/80 p-1 border border-slate-800">
              {(['24h', '7d', '30d'] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    timeframe === tf
                      ? 'bg-[#4285FF]/25 text-[#20DDF0] border border-[#20DDF0]/30'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={scaledTimeline} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradBlocked" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4285FF" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#4285FF" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradLogins" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9575FF" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#9575FF" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradAnomalies" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF526B" stopOpacity={0.48} />
                    <stop offset="95%" stopColor="#FF526B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="time" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    borderColor: 'rgba(32,221,240,0.3)',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="blocked" name="Blocked Events" stroke="#4285FF" strokeWidth={2} fill="url(#gradBlocked)" />
                <Area type="monotone" dataKey="suspiciousLogins" name="Suspicious Logins" stroke="#9575FF" strokeWidth={2} fill="url(#gradLogins)" />
                <Area type="monotone" dataKey="anomalies" name="AI Anomalies" stroke="#FF526B" strokeWidth={2.2} fill="url(#gradAnomalies)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution + AI Risk Predictions */}
        <div className="xl:col-span-5 panel p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-white">
                AI Risk Predictions & Severity
              </h2>
              <p className="text-[11px] text-slate-400">Scikit-learn ensemble forecast model (demo)</p>
            </div>
            <Sparkles className="h-4 w-4 text-[#9575FF]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-[150px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={THREAT_SEVERITY_DIST}
                    innerRadius={46}
                    outerRadius={66}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {THREAT_SEVERITY_DIST.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1220',
                      borderColor: 'rgba(32,221,240,0.3)',
                      borderRadius: 10,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="font-display text-xl font-bold text-white">77</span>
                <span className="text-[10px] text-slate-400">Signals</span>
              </div>
            </div>

            <div className="space-y-2">
              {THREAT_SEVERITY_DIST.map((s) => (
                <div key={s.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
                    {s.name}
                  </span>
                  <span className="font-mono font-semibold text-white">{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Predictive Risk Bars */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
            {AI_RISK_PREDICTIONS.map((pred) => (
              <div key={pred.id} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-200 font-medium truncate pr-2">{pred.vector}</span>
                  <span className="flex items-center gap-1.5 font-mono shrink-0">
                    <span className="text-[10px] text-slate-400">{pred.horizon}</span>
                    <span
                      className={
                        pred.probability >= 75
                          ? 'text-[#FF6B81] font-semibold'
                          : pred.probability >= 55
                          ? 'text-[#FFC46B] font-semibold'
                          : 'text-[#20DDF0] font-semibold'
                      }
                    >
                      {pred.probability}%
                    </span>
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pred.probability}%`,
                      background:
                        pred.probability >= 75
                          ? 'linear-gradient(90deg, #FFB547, #FF526B)'
                          : pred.probability >= 55
                          ? 'linear-gradient(90deg, #4285FF, #FFB547)'
                          : 'linear-gradient(90deg, #4285FF, #20DDF0)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLASSIFICATION CHART + SECURITY ACTIVITY FEED */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Threat Classification Bar Chart */}
        <div className="xl:col-span-5 panel p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-white">
                Threat Classification
              </h2>
              <p className="text-[11px] text-slate-400">Detected vs auto-blocked attack vectors</p>
            </div>
            <TrendingUp className="h-4 w-4 text-[#20DDF0]" />
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={THREAT_CLASSIFICATION} layout="vertical" margin={{ left: 10, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" horizontal={false} />
                <XAxis type="number" stroke="#64748B" fontSize={11} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="category" stroke="#94A3B8" fontSize={11} width={104} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    borderColor: 'rgba(32,221,240,0.3)',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="detected" name="Detected" fill="#9575FF" radius={[0, 4, 4, 0]} barSize={10} />
                <Bar dataKey="blocked" name="Blocked" fill="#20DDF0" radius={[0, 4, 4, 0]} barSize={10} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Security Activity Feed */}
        <div className="xl:col-span-7 panel p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-white">
                Security Activity Feed
              </h2>
              <p className="text-[11px] text-slate-400">Real-time simulated event stream across GuardDuty, Config & ML</p>
            </div>
            <button
              onClick={() => onNavigate('alerts')}
              className="text-xs font-medium text-[#20DDF0] hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {SECURITY_FEED.map((ev) => (
              <div
                key={ev.id}
                onClick={() => onNavigate('threats')}
                className="group cursor-pointer flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 rounded-xl border border-slate-800/80 bg-[#0B1220]/70 hover:bg-[#17243A]/70 hover:border-[#20DDF0]/30 px-3.5 py-3 transition-all"
              >
                <span className="font-mono text-[11px] text-slate-400 shrink-0 w-16">
                  {ev.timestamp}
                </span>
                <div className="shrink-0">
                  <SeverityBadge severity={ev.severity} pulse={ev.severity === 'critical' && ev.status === 'open'} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-100 group-hover:text-white truncate">
                    {ev.event}
                  </p>
                  <p className="font-mono text-[10px] text-slate-400 truncate mt-0.5">
                    {ev.resource} · <span className="text-[#4285FF]">{ev.source}</span>
                  </p>
                </div>
                <div className="shrink-0 self-start sm:self-center">
                  <StatusPill status={ev.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI RECOMMENDATIONS RAIL */}
      <section className="panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#20DDF0]/20 to-[#9575FF]/25 border border-[#9575FF]/40">
              <Zap className="h-4 w-4 text-[#20DDF0]" />
            </span>
            <div>
              <h2 className="font-display text-[15px] font-semibold text-white">
                AI-Powered Security Recommendations
              </h2>
              <p className="text-[11px] text-slate-400">
                Prioritized actions with blast-radius reasoning & explicit dry-run approval
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('sentinel-ai')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#9575FF]/40 bg-[#9575FF]/15 hover:bg-[#9575FF]/25 px-3 py-1.5 text-xs font-semibold text-[#D2C3FF] transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Discuss with Sentinel AI
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AI_RECOMMENDATIONS.map((rec) => {
            const isApplied = appliedRecs.includes(rec.id);
            return (
              <div
                key={rec.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                  isApplied
                    ? 'border-[#20D6A0]/35 bg-[#20D6A0]/5'
                    : 'border-slate-700/60 bg-[#0B1220]/80 hover:border-[#20DDF0]/35'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={rec.riskLevel} />
                      <span className="rounded-md bg-[#17243A] px-2 py-0.5 text-[10px] font-mono text-slate-300">
                        {rec.category}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#20DDF0]">
                      {rec.confidence}% conf.
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-sm font-semibold text-white">
                    {rec.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                    {rec.explanation}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#3BE2B0]">{rec.impact}</span>
                  {isApplied ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#20D6A0]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Simulated
                    </span>
                  ) : (
                    <button
                      onClick={() => setActiveRecModal(rec)}
                      className="rounded-lg bg-[#4285FF]/20 hover:bg-[#4285FF]/35 border border-[#4285FF]/40 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors"
                    >
                      Review Action
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Safe Remediation Confirmation Modal */}
      <Modal
        open={Boolean(activeRecModal)}
        onClose={() => setActiveRecModal(null)}
        title={activeRecModal?.title ?? ''}
        subtitle="Authorization required · Simulated dry-run only (no destructive cloud actions executed)"
      >
        {activeRecModal && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={activeRecModal.riskLevel} />
              <span className="rounded-md bg-[#17243A] px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                Target: {activeRecModal.targetResource}
              </span>
              <span className="rounded-md bg-[#20DDF0]/10 border border-[#20DDF0]/30 px-2.5 py-0.5 font-mono text-[11px] text-[#20DDF0]">
                Effort: {activeRecModal.effort}
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#070B16] p-4 space-y-2">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">
                AI Reasoning
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">{activeRecModal.explanation}</p>
            </div>

            <div className="rounded-xl border border-[#20DDF0]/25 bg-[#20DDF0]/5 p-4 space-y-1.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#20DDF0]">
                Suggested Remediation Plan
              </p>
              <p className="text-xs text-white leading-relaxed">{activeRecModal.suggestedAction}</p>
              <p className="text-[11px] text-[#3BE2B0] pt-1 font-medium">
                Projected Impact: {activeRecModal.impact}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setActiveRecModal(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-[#17243A]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSimulateRemediation(activeRecModal.id, activeRecModal.title)}
                className="rounded-xl bg-gradient-to-r from-[#4285FF] to-[#20DDF0] px-4 py-2 text-xs font-semibold text-[#070B16] hover:brightness-110 transition-all"
              >
                Simulate Dry-Run Approval
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
