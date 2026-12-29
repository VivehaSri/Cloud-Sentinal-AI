import React, { useState } from 'react';
import {
  Cloud,
  KeyRound,
  Bell,
  ShieldCheck,
  Users,
  Check,
  X,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { CLOUD_INTEGRATIONS, RBAC_ROLES } from '../data/demoData';
import { BackendHealthStatus } from '../services/api';

interface SettingsPageProps {
  backendStatus: BackendHealthStatus;
  onRefreshBackend: () => void;
  onToast: (title: string, message: string, type?: 'info' | 'success' | 'warning' | 'critical') => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  backendStatus,
  onRefreshBackend,
  onToast,
}) => {
  const [prefs, setPrefs] = useState({
    criticalEmail: true,
    slackWebhook: true,
    costAnomaly: true,
    weeklyDigest: true,
    mfaEnforced: true,
    readOnlyGuardrail: true,
  });

  const toggle = (key: keyof typeof prefs) => {
    setPrefs((p) => ({ ...p, [key]: !p[key] }));
    onToast('Preference Updated', 'Saved locally in your demo session.', 'info');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Architecture & Security Banner */}
      <div className="hero-border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#20D6A0]/15 border border-[#20D6A0]/35 shrink-0">
            <Lock className="h-5 w-5 text-[#20D6A0]" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Zero-Trust Backend Secret Isolation
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 max-w-2xl">
              API keys (<code className="text-[#20DDF0] font-mono">GEMINI_API_KEY</code>, AWS IAM credentials, MySQL passwords)
              are <strong className="text-white">never stored or bundled in the frontend</strong>. Current mode:{' '}
              <span className="font-mono font-semibold text-[#20DDF0]">
                {backendStatus.mode === 'live' ? 'LIVE BACKEND' : 'SIMULATED DEMO MODE'}
              </span>
              .
            </p>
          </div>
        </div>
        <button
          onClick={onRefreshBackend}
          className="shrink-0 inline-flex items-center gap-2 rounded-xl border border-[#20DDF0]/35 bg-[#111B2E] hover:bg-[#17243A] px-3.5 py-2 text-xs font-semibold text-[#20DDF0] transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Re-check Backend
        </button>
      </div>

      {/* Cloud Provider & API Integrations */}
      <section className="panel p-5">
        <div className="flex items-center gap-2 mb-4">
          <Cloud className="h-4 w-4 text-[#20DDF0]" />
          <h2 className="font-display text-[15px] font-semibold text-white">
            Cloud Connectors & API Status
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {CLOUD_INTEGRATIONS.map((intg) => {
            const pillStyle =
              intg.status === 'connected'
                ? 'bg-[#20D6A0]/15 text-[#3BE2B0] border-[#20D6A0]/35'
                : intg.status === 'demo'
                ? 'bg-[#4285FF]/15 text-[#8BB5FF] border-[#4285FF]/35'
                : 'bg-[#FFB547]/15 text-[#FFC46B] border-[#FFB547]/35';

            return (
              <div key={intg.id} className="rounded-2xl border border-slate-800 bg-[#0B1220]/85 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-white">{intg.name}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[9px] font-mono font-semibold uppercase ${pillStyle}`}>
                      {intg.status === 'demo' ? 'DEMO DATA' : intg.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#20DDF0] mt-0.5">{intg.category}</p>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">{intg.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-1 text-[10px] font-mono">
                  <div className="flex justify-between gap-2 text-slate-400">
                    <span>Scope:</span>
                    <span className="text-slate-200 text-right truncate">{intg.permissions}</span>
                  </div>
                  <div className="flex justify-between gap-2 text-slate-400">
                    <span>Sync:</span>
                    <span className="text-[#3BE2B0]">{intg.lastSync}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Profile + Security & Notification Preferences */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 panel p-5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#9575FF]" />
            <h2 className="font-display text-[15px] font-semibold text-white">Operator Profile</h2>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-[#070B16] p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#20DDF0] via-[#4285FF] to-[#9575FF] text-base font-bold text-[#070B16]">
              VS
            </div>
            <div>
              <p className="font-display text-sm font-bold text-white">Viveha Sri</p>
              <p className="text-xs text-slate-400">principal.sec@cloudsentinel.demo</p>
              <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#3BE2B0]">
                <ShieldCheck className="h-3 w-3" /> CISO Admin · Hardware FIDO2 Active
              </span>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="rounded-xl bg-[#0B1220] border border-slate-800 px-3.5 py-2.5 flex justify-between">
              <span className="text-slate-400">Backend Proxy URL</span>
              <span className="font-mono text-[#20DDF0]">/api/v1</span>
            </div>
            <div className="rounded-xl bg-[#0B1220] border border-slate-800 px-3.5 py-2.5 flex justify-between">
              <span className="text-slate-400">AI Microservice</span>
              <span className="font-mono text-slate-200">FastAPI :8001</span>
            </div>
            <div className="rounded-xl bg-[#0B1220] border border-slate-800 px-3.5 py-2.5 flex justify-between">
              <span className="text-slate-400">Primary Database</span>
              <span className="font-mono text-slate-200">MySQL 8.0</span>
            </div>
          </div>
        </div>

        <div className="xl:col-span-7 panel p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#FFB547]" />
            <h2 className="font-display text-[15px] font-semibold text-white">
              Notification & Safety Guardrails
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {([
              { key: 'criticalEmail', title: 'Critical Threat Email', desc: 'Immediate P1 alert dispatch' },
              { key: 'slackWebhook', title: 'Slack #soc-alerts', desc: 'Real-time incident thread updates' },
              { key: 'costAnomaly', title: 'FinOps Anomaly Alerts', desc: 'Flag spend >2σ forecast band' },
              { key: 'weeklyDigest', title: 'Weekly Executive Brief', desc: 'Posture & CIS summary PDF' },
              { key: 'mfaEnforced', title: 'Enforce FIDO2 MFA', desc: 'Required for all privileged roles' },
              { key: 'readOnlyGuardrail', title: 'Read-Only Guardrail', desc: 'Block destructive AWS actions' },
            ] as const).map((item) => {
              const on = prefs[item.key];
              return (
                <button
                  key={item.key}
                  onClick={() => toggle(item.key)}
                  className="text-left rounded-xl border border-slate-800 bg-[#0B1220] hover:border-slate-600 p-3.5 flex items-center justify-between gap-3 transition-colors"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">{item.title}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                      on ? 'bg-[#20D6A0]' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                        on ? 'translate-x-4.5 ml-[18px]' : 'ml-0.5'
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RBAC Matrix */}
      <section className="panel overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 bg-[#0D1628]/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#4285FF]" />
            <h2 className="font-display text-[15px] font-semibold text-white">
              Role-Based Access Control (RBAC) Matrix
            </h2>
          </div>
          <span className="font-mono text-[10px] text-slate-400">Least-Privilege Model</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0B1220] text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Users</th>
                <th className="px-4 py-3 text-center">Dashboard</th>
                <th className="px-4 py-3 text-center">Threats</th>
                <th className="px-4 py-3 text-center">Run Scan</th>
                <th className="px-4 py-3 text-center">Remediate</th>
                <th className="px-4 py-3 text-center">FinOps</th>
                <th className="px-4 py-3 text-center">RBAC Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {RBAC_ROLES.map((r) => (
                <tr key={r.role} className="hover:bg-[#17243A]/45">
                  <td className="px-4 py-3 font-semibold text-white">{r.role}</td>
                  <td className="px-4 py-3 font-mono text-slate-300">{r.users}</td>
                  {[r.dashboard, r.threats, r.scannerRun, r.remediate, r.costView, r.rbacAdmin].map(
                    (allowed, idx) => (
                      <td key={idx} className="px-4 py-3 text-center">
                        {allowed ? (
                          <Check className="h-4 w-4 text-[#20D6A0] mx-auto" />
                        ) : (
                          <X className="h-4 w-4 text-slate-600 mx-auto" />
                        )}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
