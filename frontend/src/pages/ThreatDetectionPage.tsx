import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import {
  Search,
  ShieldAlert,
  Sparkles,
  Crosshair,
  Globe,
  Terminal,
  CheckCircle2,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { IncidentStatus, PageId, Severity, ThreatEvent } from '../types';
import { THREAT_CLASSIFICATION, THREAT_EVENTS, THREAT_TIMELINE } from '../data/demoData';
import { EmptyState, SeverityBadge, StatusPill } from '../components/Badges';

interface ThreatDetectionPageProps {
  onNavigate: (page: PageId) => void;
  onToast: (title: string, message: string, type?: 'info' | 'success' | 'warning' | 'critical') => void;
}

export const ThreatDetectionPage: React.FC<ThreatDetectionPageProps> = ({ onNavigate, onToast }) => {
  const [events, setEvents] = useState<ThreatEvent[]>(THREAT_EVENTS);
  const [selectedId, setSelectedId] = useState<string>(THREAT_EVENTS[0].id);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const categories = ['all', ...Array.from(new Set(THREAT_EVENTS.map((t) => t.category)))];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((t) => {
      const matchSev = severityFilter === 'all' || t.severity === severityFilter;
      const matchCat = categoryFilter === 'all' || t.category === categoryFilter;
      const matchQ =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.targetResource.toLowerCase().includes(q) ||
        t.mitreTactic.toLowerCase().includes(q) ||
        t.sourceIp.toLowerCase().includes(q);
      return matchSev && matchCat && matchQ;
    });
  }, [events, search, severityFilter, categoryFilter]);

  const selected = useMemo(
    () => events.find((e) => e.id === selectedId) ?? filtered[0] ?? null,
    [events, selectedId, filtered]
  );

  const updateStatus = (id: string, status: IncidentStatus) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    onToast(
      `Threat ${id} updated`,
      `Status changed to "${status}" (simulated workspace state).`,
      status === 'resolved' || status === 'contained' ? 'success' : 'info'
    );
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top Visual Analytics Strip */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-white">
                AI Anomaly & Risk Index Telemetry
              </h2>
              <p className="text-[11px] text-slate-400">
                Suspicious logins, network spikes & IsolationForest composite risk score (Demo data)
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF526B]/35 bg-[#FF526B]/12 px-2.5 py-0.5 font-mono text-[10px] text-[#FF8597]">
              <Activity className="h-3 w-3" /> Peak Risk Index: 78 @ 14:00
            </span>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={THREAT_TIMELINE} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="td-net" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20DDF0" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#20DDF0" stopOpacity={0.02} />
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
                <Area type="monotone" dataKey="networkSpikes" name="Network Spikes" stroke="#20DDF0" fill="url(#td-net)" strokeWidth={2} />
                <Bar dataKey="suspiciousLogins" name="Suspicious Logins" fill="#9575FF" radius={[3, 3, 0, 0]} barSize={12} />
                <Line type="monotone" dataKey="riskIndex" name="AI Risk Index" stroke="#FF526B" strokeWidth={2.4} dot={{ r: 3, fill: '#FF526B' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-4 panel p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-[15px] font-semibold text-white">Vector Breakdown</h2>
            <p className="text-[11px] text-slate-400">Auto-contained vs raw detections</p>
          </div>
          <div className="h-[190px] mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={THREAT_CLASSIFICATION.slice(0, 5)} margin={{ left: -18, right: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="category" stroke="#64748B" fontSize={10} tickFormatter={(v) => v.split(' ')[0]} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    borderColor: 'rgba(32,221,240,0.3)',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="detected" name="Detected" fill="#4285FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="blocked" name="Blocked" fill="#20D6A0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Automated Containment Rate</span>
            <span className="font-mono font-bold text-[#20D6A0]">91.7%</span>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="panel p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by threat ID, MITRE tactic, IP, or resource..."
            className="w-full rounded-xl border border-slate-700/70 bg-[#070B16] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#20DDF0]/50 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'critical', 'high', 'medium', 'low'] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium capitalize border transition-colors ${
                severityFilter === sev
                  ? 'bg-[#20DDF0]/15 text-[#20DDF0] border-[#20DDF0]/40'
                  : 'bg-[#0B1220] text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-700/70 bg-[#070B16] px-3 py-2 text-xs text-slate-200 focus:border-[#20DDF0]/50 focus:outline-none"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'all' ? 'All Categories' : c}
            </option>
          ))}
        </select>
      </div>

      {/* Master-Detail Investigation Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Threat Queue */}
        <div className="xl:col-span-5 space-y-2.5">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<ShieldAlert className="h-5 w-5" />}
              title="No matching threats"
              description="Adjust your severity, category, or search filters to view detected events."
              action={
                <button
                  onClick={() => {
                    setSearch('');
                    setSeverityFilter('all');
                    setCategoryFilter('all');
                  }}
                  className="rounded-lg border border-[#20DDF0]/40 px-3 py-1.5 text-xs text-[#20DDF0] hover:bg-[#20DDF0]/10"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            filtered.map((item) => {
              const active = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all ${
                    active
                      ? 'border-[#20DDF0]/55 bg-gradient-to-br from-[#14223B] to-[#0D1628] shadow-glow-cyan'
                      : 'border-slate-800/90 bg-[#0B1220]/85 hover:border-slate-600/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#20DDF0]">
                        {item.id}
                      </span>
                      <SeverityBadge severity={item.severity} pulse={item.severity === 'critical' && item.status === 'open'} />
                    </div>
                    <StatusPill status={item.status} />
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold text-white leading-snug">
                    {item.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className="truncate">{item.category}</span>
                    <span className="font-mono text-[10px]">
                      AI {item.confidence}% · {item.timestamp}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Investigation Panel */}
        <div className="xl:col-span-7">
          {selected ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="panel p-6 space-y-5 sticky top-[84px]"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#20DDF0]">{selected.id}</span>
                    <SeverityBadge severity={selected.severity} />
                    <StatusPill status={selected.status} />
                    <span className="rounded-md bg-[#9575FF]/15 border border-[#9575FF]/35 px-2 py-0.5 font-mono text-[10px] text-[#CBB8FF]">
                      Confidence: {selected.confidence}%
                    </span>
                  </div>
                  <h2 className="mt-2.5 font-display text-lg font-bold text-white">
                    {selected.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    {selected.mitreTactic} · Account: <span className="font-mono text-slate-300">{selected.affectedAccount}</span>
                  </p>
                </div>
              </div>

              {/* Meta grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#070B16]/80 border border-slate-800 p-3 flex items-center gap-3">
                  <Globe className="h-4 w-4 text-[#FFB547] shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase text-slate-500">Source IP & Origin</span>
                    <span className="font-mono text-slate-200 truncate block">{selected.sourceIp}</span>
                    <span className="text-[11px] text-slate-400">{selected.location}</span>
                  </div>
                </div>
                <div className="rounded-xl bg-[#070B16]/80 border border-slate-800 p-3 flex items-center gap-3">
                  <Crosshair className="h-4 w-4 text-[#FF526B] shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase text-slate-500">Target Resource</span>
                    <span className="font-mono text-slate-200 truncate block">{selected.targetResource}</span>
                    <span className="text-[11px] text-slate-400">Detected {selected.timestamp}</span>
                  </div>
                </div>
              </div>

              {/* Summary & AI Reasoning */}
              <div className="space-y-3">
                <div>
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Incident Analysis
                  </h4>
                  <p className="text-xs text-slate-200 leading-relaxed">{selected.description}</p>
                </div>

                <div className="rounded-xl border border-[#9575FF]/30 bg-gradient-to-br from-[#9575FF]/10 to-[#20DDF0]/5 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#CBB8FF]">
                    <Sparkles className="h-3.5 w-3.5 text-[#20DDF0]" /> Sentinel ML Reasoning
                  </p>
                  <p className="mt-1.5 text-xs text-slate-200 leading-relaxed">{selected.aiReasoning}</p>
                </div>
              </div>

              {/* IOCs & Mitigation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-800 bg-[#070B16]/80 p-4">
                  <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#FF8597] mb-2.5">
                    <Terminal className="h-3.5 w-3.5" /> Indicators of Compromise
                  </h4>
                  <ul className="space-y-1.5">
                    {selected.indicators.map((ioc, i) => (
                      <li key={i} className="font-mono text-[11px] text-slate-300 flex items-start gap-2">
                        <span className="text-[#FF526B] mt-0.5">•</span>
                        <span>{ioc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#070B16]/80 p-4">
                  <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#3BE2B0] mb-2.5">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Recommended Mitigation
                  </h4>
                  <ul className="space-y-1.5">
                    {selected.recommendedActions.map((act, i) => (
                      <li key={i} className="text-[11px] text-slate-300 flex items-start gap-2">
                        <span className="text-[#20D6A0] font-mono">{i + 1}.</span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Workflow Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => updateStatus(selected.id, 'investigating')}
                    className="rounded-lg border border-[#FFB547]/40 bg-[#FFB547]/15 hover:bg-[#FFB547]/25 px-3 py-1.5 text-[11px] font-semibold text-[#FFC46B] transition-colors"
                  >
                    Mark Investigating
                  </button>
                  <button
                    onClick={() => updateStatus(selected.id, 'contained')}
                    className="rounded-lg border border-[#4285FF]/40 bg-[#4285FF]/15 hover:bg-[#4285FF]/25 px-3 py-1.5 text-[11px] font-semibold text-[#8BB5FF] transition-colors"
                  >
                    Contain Threat
                  </button>
                  <button
                    onClick={() => updateStatus(selected.id, 'resolved')}
                    className="rounded-lg border border-[#20D6A0]/40 bg-[#20D6A0]/15 hover:bg-[#20D6A0]/25 px-3 py-1.5 text-[11px] font-semibold text-[#3BE2B0] transition-colors"
                  >
                    Resolve
                  </button>
                </div>

                <button
                  onClick={() => onNavigate('sentinel-ai')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4285FF] to-[#9575FF] px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110 transition-all"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Deep-Dive in Sentinel AI
                </button>
              </div>
            </motion.div>
          ) : (
            <EmptyState
              icon={<AlertTriangle className="h-5 w-5" />}
              title="Select a threat event"
              description="Choose any threat signal on the left to inspect indicators, AI reasoning, and mitigation playbooks."
            />
          )}
        </div>
      </div>
    </div>
  );
};
