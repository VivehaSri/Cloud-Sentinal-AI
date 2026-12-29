import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Coins,
  TrendingDown,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Download,
  Trash2,
} from 'lucide-react';
import {
  COST_ANOMALIES,
  COST_MONTHLY_TREND,
  SECURITY_POSTURE,
  SERVICE_COST_BREAKDOWN,
  UNUSED_RESOURCES,
} from '../data/demoData';
import { SeverityBadge } from '../components/Badges';
import { downloadCsv } from '../services/api';

interface CostOptimizationPageProps {
  onToast: (title: string, message: string, type?: 'info' | 'success' | 'warning' | 'critical') => void;
}

export const CostOptimizationPage: React.FC<CostOptimizationPageProps> = ({ onToast }) => {
  const [simulatedIds, setSimulatedIds] = useState<string[]>([]);

  const realizedDemoSavings = UNUSED_RESOURCES.filter((r) => simulatedIds.includes(r.id)).reduce(
    (sum, r) => sum + r.monthlyCost,
    0
  );

  const handleSimulate = (id: string, name: string, amount: number) => {
    if (simulatedIds.includes(id)) return;
    setSimulatedIds((p) => [...p, id]);
    onToast(
      'Savings Simulated (Demo Mode)',
      `Queued right-sizing plan for ${name} (−$${amount.toLocaleString()}/mo). No cloud resource deleted.`,
      'success'
    );
  };

  const handleExportCsv = () => {
    downloadCsv(
      'cloudsentinel-cost-optimization-demo.csv',
      UNUSED_RESOURCES.map((r) => ({
        Resource: r.name,
        Type: r.type,
        Region: r.region,
        IdleDays: r.idleDays,
        UtilizationPct: r.utilizationPct,
        MonthlyCostUSD: r.monthlyCost,
        Risk: r.risk,
        Recommendation: r.recommendation,
      }))
    );
    onToast('CSV Exported', 'Downloaded cloudsentinel-cost-optimization-demo.csv', 'info');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Financial Hero Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="hero-border p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Total Cloud Spend (Dec)
            </span>
            <Coins className="h-4 w-4 text-[#4285FF]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-white tabular-nums">
              ${(SECURITY_POSTURE.monthlySpend - realizedDemoSavings).toLocaleString()}
            </span>
            <span className="text-xs text-slate-400">/ $48k budget</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Simulated FinOps telemetry · <span className="text-[#FFC46B]">+2.8% MoM</span>
          </p>
        </div>

        <div className="panel p-5 flex flex-col justify-between border-[#20D6A0]/30 bg-gradient-to-br from-[#20D6A0]/10 to-[#0B1220]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider text-[#3BE2B0] font-semibold">
              AI Potential Savings
            </span>
            <TrendingDown className="h-4 w-4 text-[#20D6A0]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-[#3BE2B0] tabular-nums">
              ${(SECURITY_POSTURE.potentialSavings - realizedDemoSavings).toLocaleString()}
            </span>
            <span className="text-xs text-slate-300">/ month</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-300">
            Annualized savings: <strong className="text-white">${((SECURITY_POSTURE.potentialSavings) * 12).toLocaleString()}/yr</strong>
          </p>
        </div>

        <div className="panel p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Active Cost Anomalies
            </span>
            <AlertTriangle className="h-4 w-4 text-[#FFB547]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-white tabular-nums">
              {COST_ANOMALIES.length}
            </span>
            <span className="text-xs text-[#FFC46B]">+$412 unbudgeted</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Top spike: NAT Gateway (<span className="text-[#FF8597] font-mono">+222%</span>)
          </p>
        </div>
      </div>

      {/* Spending Forecast & Service Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-white">
                Monthly Spend Trend & AI Cost Forecast
              </h2>
              <p className="text-[11px] text-slate-400">
                Actual run-rate, ML forecast band, budget cap & AI-optimized trajectory (Demo data)
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9575FF]/15 border border-[#9575FF]/35 px-2.5 py-0.5 text-[10px] font-mono text-[#CBB8FF]">
              <Sparkles className="h-3 w-3" /> Q1 Forecast: $48,420
            </span>
          </div>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={COST_MONTHLY_TREND} margin={{ left: -8, right: 12, top: 8 }}>
                <defs>
                  <linearGradient id="cost-actual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4285FF" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#4285FF" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="cost-opt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20D6A0" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#20D6A0" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="month" stroke="#64748B" fontSize={11} axisLine={false} tickLine={false} />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val: number) => `$${val.toLocaleString()}`}
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    borderColor: 'rgba(32,221,240,0.3)',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="actual" name="Actual Spend" stroke="#4285FF" strokeWidth={2.4} fill="url(#cost-actual)" />
                <Area type="monotone" dataKey="optimized" name="AI Optimized Path" stroke="#20D6A0" strokeWidth={2} fill="url(#cost-opt)" />
                <Line type="monotone" dataKey="forecast" name="ML Forecast" stroke="#9575FF" strokeWidth={2.5} strokeDasharray="6 4" dot={{ r: 4, fill: '#9575FF' }} />
                <Line type="monotone" dataKey="budget" name="Budget Limit" stroke="#FFB547" strokeWidth={1.6} strokeDasharray="3 4" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Service-wise Donut & Waste % */}
        <div className="xl:col-span-4 panel p-5 flex flex-col">
          <h2 className="font-display text-[15px] font-semibold text-white">Service Cost Breakdown</h2>
          <p className="text-[11px] text-slate-400">Share & estimated idle waste %</p>

          <div className="h-[165px] relative my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={SERVICE_COST_BREAKDOWN}
                  dataKey="cost"
                  nameKey="service"
                  innerRadius={48}
                  outerRadius={70}
                  paddingAngle={3}
                  stroke="none"
                >
                  {SERVICE_COST_BREAKDOWN.map((s) => (
                    <Cell key={s.service} fill={s.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number) => `$${v.toLocaleString()}`}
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
              <span className="font-display text-lg font-bold text-white">$42.9k</span>
              <span className="text-[10px] text-slate-400">Monthly</span>
            </div>
          </div>

          <div className="space-y-2 mt-1 flex-1">
            {SERVICE_COST_BREAKDOWN.map((s) => (
              <div key={s.service} className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-2 text-slate-300 truncate pr-2">
                  <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ backgroundColor: s.color }} />
                  <span className="truncate">{s.service}</span>
                </span>
                <span className="font-mono shrink-0 text-white">
                  ${s.cost.toLocaleString()}{' '}
                  <span className="text-[10px] text-[#FFC46B]">({s.wastePct}% waste)</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cost Anomalies */}
      <div className="panel p-5">
        <h2 className="font-display text-[15px] font-semibold text-white mb-4">
          Detected Cost Anomalies
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COST_ANOMALIES.map((a) => (
            <div key={a.id} className="rounded-2xl border border-slate-800 bg-[#0B1220]/80 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-400">{a.date}</span>
                <SeverityBadge severity={a.severity} />
              </div>
              <h3 className="text-sm font-semibold text-white">{a.service}</h3>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-lg font-bold text-[#FF8597]">${a.actual}/day</span>
                <span className="font-mono text-[11px] text-slate-400">vs ${a.expected} exp</span>
                <span className="ml-auto rounded bg-[#FF526B]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#FF8597]">
                  +{a.deltaPct}%
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{a.cause}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Unused Resources Table */}
      <div className="panel overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-[#0D1628]/70">
          <div>
            <h2 className="font-display text-[15px] font-semibold text-white">
              Unused & Underutilized Cloud Resources
            </h2>
            <p className="text-[11px] text-slate-400">
              Simulate savings safely — destructive actions are never executed automatically
            </p>
          </div>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#20DDF0]/35 bg-[#20DDF0]/10 hover:bg-[#20DDF0]/20 px-3 py-1.5 text-xs font-medium text-[#20DDF0] transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0B1220] text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                <th className="px-4 py-3">Resource</th>
                <th className="px-4 py-3">Region</th>
                <th className="px-4 py-3">Idle / Util</th>
                <th className="px-4 py-3">AI Recommendation</th>
                <th className="px-4 py-3">Est. Savings</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {UNUSED_RESOURCES.map((r) => {
                const done = simulatedIds.includes(r.id);
                return (
                  <tr key={r.id} className="hover:bg-[#17243A]/45 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-semibold text-white">{r.name}</div>
                      <div className="text-[10px] text-slate-400">{r.type}</div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-300">{r.region}</td>
                    <td className="px-4 py-3.5 font-mono text-[11px]">
                      <span className="text-[#FFC46B]">{r.idleDays}d idle</span>
                      <span className="text-slate-500"> · {r.utilizationPct}% CPU</span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300 max-w-[260px]">{r.recommendation}</td>
                    <td className="px-4 py-3.5 font-mono font-bold text-[#3BE2B0]">
                      ${r.monthlyCost.toLocaleString()}/mo
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#20D6A0]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Simulated
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSimulate(r.id, r.name, r.monthlyCost)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#20D6A0]/35 bg-[#20D6A0]/12 hover:bg-[#20D6A0]/25 px-2.5 py-1 text-[11px] font-semibold text-[#3BE2B0] transition-colors"
                        >
                          <Trash2 className="h-3 w-3" /> Plan Removal
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
