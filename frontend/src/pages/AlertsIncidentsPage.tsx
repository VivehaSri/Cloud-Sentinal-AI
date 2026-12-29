import React, { useMemo, useState } from 'react';
import {
  Search,
  BellRing,
  Clock,
  UserCheck,
  CheckCircle2,
  ListChecks,
  History,
} from 'lucide-react';
import { AlertIncident, IncidentStatus, Severity } from '../types';
import { EmptyState, SeverityBadge, StatusPill } from '../components/Badges';

interface AlertsIncidentsPageProps {
  incidents: AlertIncident[];
  onUpdateStatus: (id: string, status: IncidentStatus) => void;
}

export const AlertsIncidentsPage: React.FC<AlertsIncidentsPageProps> = ({
  incidents,
  onUpdateStatus,
}) => {
  const [severityTab, setSeverityTab] = useState<Severity | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(incidents[0]?.id ?? '');

  const counts = useMemo(
    () => ({
      all: incidents.length,
      critical: incidents.filter((i) => i.severity === 'critical').length,
      high: incidents.filter((i) => i.severity === 'high').length,
      medium: incidents.filter((i) => i.severity === 'medium').length,
      low: incidents.filter((i) => i.severity === 'low').length,
    }),
    [incidents]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((inc) => {
      const mSev = severityTab === 'all' || inc.severity === severityTab;
      const mQ =
        !q ||
        inc.code.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q) ||
        inc.resource.toLowerCase().includes(q) ||
        inc.assignee.toLowerCase().includes(q);
      return mSev && mQ;
    });
  }, [incidents, severityTab, search]);

  const selected = incidents.find((i) => i.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="space-y-5 pb-8">
      {/* Severity Summary Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {([
            { id: 'all', label: 'All Incidents', color: 'text-white' },
            { id: 'critical', label: 'Critical', color: 'text-[#FF6B81]' },
            { id: 'high', label: 'High', color: 'text-[#FFC46B]' },
            { id: 'medium', label: 'Medium', color: 'text-[#6FA2FF]' },
            { id: 'low', label: 'Low', color: 'text-[#3BE2B0]' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSeverityTab(tab.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold flex items-center gap-2 transition-all ${
                severityTab === tab.id
                  ? 'border-[#20DDF0]/50 bg-[#17243A] shadow-glow-cyan'
                  : 'border-slate-800 bg-[#0B1220] hover:border-slate-600'
              }`}
            >
              <span className={tab.color}>{tab.label}</span>
              <span className="rounded-md bg-[#070B16] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                {counts[tab.id]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-[270px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search incident code, asset..."
            className="w-full rounded-xl border border-slate-700/70 bg-[#0B1220] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#20DDF0]/50 focus:outline-none"
          />
        </div>
      </div>

      {/* Queue + Details */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 space-y-2.5">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<BellRing className="h-5 w-5" />}
              title="No matching incidents"
              description="Try another severity tab or clear your search term."
            />
          ) : (
            filtered.map((inc) => (
              <button
                key={inc.id}
                onClick={() => setSelectedId(inc.id)}
                className={`w-full text-left rounded-2xl border p-4 transition-all ${
                  selected?.id === inc.id
                    ? 'border-[#20DDF0]/55 bg-[#14223B]'
                    : 'border-slate-800 bg-[#0B1220]/90 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#20DDF0]">{inc.code}</span>
                    <SeverityBadge severity={inc.severity} pulse={inc.severity === 'critical' && inc.status === 'open'} />
                  </div>
                  <StatusPill status={inc.status} />
                </div>
                <h3 className="mt-2 text-sm font-semibold text-white">{inc.title}</h3>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="truncate pr-2">{inc.assignee}</span>
                  <span className="font-mono text-[10px] shrink-0 text-[#FFC46B]">
                    {inc.slaRemaining}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="xl:col-span-7">
          {selected ? (
            <div className="panel p-6 space-y-5 sticky top-[84px]">
              <div className="border-b border-slate-800 pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#20DDF0]">{selected.code}</span>
                  <SeverityBadge severity={selected.severity} />
                  <StatusPill status={selected.status} />
                  <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#FFB547]/12 border border-[#FFB547]/30 px-2.5 py-0.5 font-mono text-[10px] text-[#FFC46B]">
                    <Clock className="h-3 w-3" /> {selected.slaRemaining}
                  </span>
                </div>
                <h2 className="mt-2.5 font-display text-lg font-bold text-white">
                  {selected.title}
                </h2>
                <p className="mt-1 text-xs text-slate-400 font-mono">{selected.resource}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#070B16] border border-slate-800 p-3">
                  <span className="text-[10px] uppercase text-slate-500 block">Source</span>
                  <span className="text-slate-200 font-medium">{selected.source}</span>
                </div>
                <div className="rounded-xl bg-[#070B16] border border-slate-800 p-3 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-[#20D6A0]" />
                  <div>
                    <span className="text-[10px] uppercase text-slate-500 block">Assigned Owner</span>
                    <span className="text-slate-200 font-medium">{selected.assignee}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Incident Details
                </h4>
                <p className="text-xs text-slate-200 leading-relaxed">{selected.description}</p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#070B16] p-4">
                <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#20DDF0] mb-2.5">
                  <ListChecks className="h-3.5 w-3.5" /> Recommended Response Playbook
                </h4>
                <ul className="space-y-1.5">
                  {selected.playbook.map((step, i) => (
                    <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#20D6A0] shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  <History className="h-3.5 w-3.5" /> Incident Audit History
                </h4>
                <div className="space-y-2 border-l border-slate-700/70 pl-4 ml-1.5">
                  {selected.history.map((h, i) => (
                    <div key={i} className="relative text-xs">
                      <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-[#20DDF0]" />
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-[#20DDF0]">{h.time}</span>
                        <span className="font-semibold text-white">{h.actor}</span>
                      </div>
                      <p className="text-slate-400 mt-0.5">{h.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Controls */}
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-800">
                <span className="text-[11px] text-slate-400 mr-1">Update status:</span>
                {(['open', 'investigating', 'contained', 'resolved'] as IncidentStatus[]).map((st) => (
                  <button
                    key={st}
                    onClick={() => onUpdateStatus(selected.id, st)}
                    className={`rounded-lg border px-3 py-1.5 text-[11px] font-semibold capitalize transition-colors ${
                      selected.status === st
                        ? 'border-[#20DDF0] bg-[#20DDF0]/20 text-white'
                        : 'border-slate-700 bg-[#0B1220] text-slate-400 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
