import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ScanSearch,
  ShieldCheck,
  Play,
  CheckCircle2,
  Copy,
  Check,
  AlertOctagon,
  FileCode2,
  Search,
} from 'lucide-react';
import { ScanFinding, Severity } from '../types';
import { COMPLIANCE_SCORES, SCAN_FINDINGS } from '../data/demoData';
import { EmptyState, SeverityBadge } from '../components/Badges';
import { Modal } from '../components/Modal';

interface SecurityScannerPageProps {
  onToast: (title: string, message: string, type?: 'info' | 'success' | 'warning' | 'critical') => void;
}

const SCAN_STAGES = [
  'Enumerating AWS IAM roles, trust policies & inline permissions...',
  'Inspecting S3 bucket ACLs, encryption & public exposure...',
  'Checking VPC security groups, NAT gateways & ingress routes...',
  'Correlating EC2/EKS package manifests against NVD CVE feed...',
  'Evaluating CIS AWS 3.0, SOC 2, ISO 27001 & NIST 800-53 controls...',
];

export const SecurityScannerPage: React.FC<SecurityScannerPageProps> = ({ onToast }) => {
  const [findings, setFindings] = useState<ScanFinding[]>(SCAN_FINDINGS);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(100);
  const [stageIdx, setStageIdx] = useState(4);
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [frameworkFilter, setFrameworkFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [activeFinding, setActiveFinding] = useState<ScanFinding | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!scanning) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + 4, 100);
        setStageIdx(Math.min(Math.floor((next / 100) * SCAN_STAGES.length), SCAN_STAGES.length - 1));
        if (next >= 100) {
          clearInterval(interval);
          setScanning(false);
          onToast(
            'Security Scan Completed (Demo)',
            `Evaluated 148 simulated assets across 4 compliance frameworks. ${findings.filter((f) => f.status === 'open').length} open findings.`,
            'success'
          );
        }
        return next;
      });
    }, 110);
    return () => clearInterval(interval);
  }, [scanning, findings, onToast]);

  const startScan = () => {
    setProgress(0);
    setStageIdx(0);
    setScanning(true);
    onToast('Cloud Security Scan Started', 'Running read-only posture checks (simulated demo mode).', 'info');
  };

  const handleCopy = (id: string, cmd: string) => {
    navigator.clipboard?.writeText(cmd);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
    onToast('CLI Command Copied', 'Review carefully before executing in a non-demo environment.', 'info');
  };

  const markRemediated = (id: string) => {
    setFindings((prev) => prev.map((f) => (f.id === id ? { ...f, status: 'remediated' } : f)));
    setActiveFinding((cur) => (cur && cur.id === id ? { ...cur, status: 'remediated' } : cur));
    onToast('Finding Marked Remediated (Demo)', 'Simulated compliance score recalculated locally.', 'success');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return findings.filter((f) => {
      const mSev = severityFilter === 'all' || f.severity === severityFilter;
      const mFw = frameworkFilter === 'all' || f.framework === frameworkFilter;
      const mQ =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.resource.toLowerCase().includes(q) ||
        f.ruleId.toLowerCase().includes(q) ||
        (f.cve && f.cve.toLowerCase().includes(q));
      return mSev && mFw && mQ;
    });
  }, [findings, severityFilter, frameworkFilter, search]);

  const openCount = findings.filter((f) => f.status === 'open').length;
  const critCount = findings.filter((f) => f.status === 'open' && f.severity === 'critical').length;

  return (
    <div className="space-y-6 pb-8">
      {/* Scanner Orchestrator Hero */}
      <div className="hero-border p-6 relative overflow-hidden">
        {scanning && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#20DDF0]/18 to-transparent animate-scan-line"
          />
        )}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#20DDF0]/20 to-[#4285FF]/20 border border-[#20DDF0]/40 shrink-0">
              <ScanSearch className={`h-7 w-7 text-[#20DDF0] ${scanning ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-white">
                  Autonomous Cloud Posture Scanner
                </h2>
                <span className="rounded-full bg-[#20D6A0]/15 border border-[#20D6A0]/30 px-2.5 py-0.5 font-mono text-[10px] text-[#3BE2B0]">
                  READ-ONLY · DEMO
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300 max-w-2xl">
                {scanning
                  ? SCAN_STAGES[stageIdx]
                  : `Last scan completed 12 mins ago across 148 simulated AWS resources. ${openCount} open findings (${critCount} critical) require review.`}
              </p>

              {/* Animated progress bar */}
              <div className="mt-4 max-w-xl">
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span className="text-slate-400">
                    {scanning ? 'Scanning configuration graph...' : 'Scan Engine Ready'}
                  </span>
                  <span className="font-mono font-bold text-[#20DDF0]">{progress}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#070B16] border border-slate-800 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#4285FF] via-[#20DDF0] to-[#20D6A0]"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.15 }}
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={startScan}
            disabled={scanning}
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4285FF] to-[#20DDF0] px-5 py-3 text-sm font-semibold text-[#070B16] hover:brightness-110 disabled:opacity-60 transition-all shadow-glow-cyan"
          >
            <Play className="h-4 w-4 fill-current" />
            {scanning ? 'Scanning...' : 'Run Full Security Scan'}
          </button>
        </div>
      </div>

      {/* Compliance Framework Scorecards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {COMPLIANCE_SCORES.map((fw) => (
          <button
            key={fw.framework}
            onClick={() => setFrameworkFilter(frameworkFilter === fw.framework ? 'all' : fw.framework)}
            className={`panel p-4 text-left transition-all ${
              frameworkFilter === fw.framework
                ? 'border-[#20DDF0]/55 shadow-glow-cyan'
                : 'hover:border-slate-600/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">{fw.framework}</span>
              <span className="font-mono text-[10px] font-semibold text-[#3BE2B0]">+{fw.delta}%</span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold text-white tabular-nums">{fw.score}%</span>
              <span className="text-[11px] text-slate-400">
                {fw.passed} pass · <span className="text-[#FF8597]">{fw.failed} fail</span>
              </span>
            </div>
            <div className="mt-3 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${fw.score}%`, backgroundColor: fw.color }}
              />
            </div>
          </button>
        ))}
      </div>

      {/* Filter Row */}
      <div className="panel p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rule ID, CVE, bucket, IAM role, or finding..."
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
        {frameworkFilter !== 'all' && (
          <button
            onClick={() => setFrameworkFilter('all')}
            className="rounded-lg border border-[#9575FF]/40 bg-[#9575FF]/15 px-2.5 py-1.5 text-[11px] text-[#D2C3FF]"
          >
            Framework: {frameworkFilter} ×
          </button>
        )}
      </div>

      {/* Findings Table */}
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<ShieldCheck className="h-5 w-5" />}
                title="No findings match filters"
                description="Clear filters to inspect all simulated vulnerability and compliance checks."
              />
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0B1220]/90 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Rule / CVE</th>
                  <th className="px-4 py-3">Finding</th>
                  <th className="px-4 py-3">Resource</th>
                  <th className="px-4 py-3">Framework</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs">
                {filtered.map((f) => (
                  <tr
                    key={f.id}
                    onClick={() => setActiveFinding(f)}
                    className="cursor-pointer hover:bg-[#17243A]/55 transition-colors"
                  >
                    <td className="px-4 py-3.5">
                      <SeverityBadge severity={f.severity} pulse={f.severity === 'critical' && f.status === 'open'} />
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-[#20DDF0]">
                      <div>{f.ruleId}</div>
                      {f.cve && (
                        <div className="text-[10px] text-[#FF8597] mt-0.5">
                          {f.cve} ({f.cvss})
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-white">{f.title}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{f.category}</div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-300 max-w-[210px] truncate">
                      {f.resource}
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-300">{f.framework}</td>
                    <td className="px-4 py-3.5">
                      {f.status === 'remediated' ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#20D6A0]/15 border border-[#20D6A0]/30 px-2 py-0.5 text-[10px] font-semibold text-[#3BE2B0]">
                          <CheckCircle2 className="h-3 w-3" /> Remediated
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FF526B]/10 border border-[#FF526B]/30 px-2 py-0.5 text-[10px] font-semibold text-[#FF8597]">
                          <AlertOctagon className="h-3 w-3" /> Open
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveFinding(f);
                        }}
                        className="rounded-lg border border-[#4285FF]/35 bg-[#4285FF]/15 hover:bg-[#4285FF]/30 px-2.5 py-1 text-[11px] font-medium text-white transition-colors"
                      >
                        Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Detailed Vulnerability Report Modal */}
      <Modal
        open={Boolean(activeFinding)}
        onClose={() => setActiveFinding(null)}
        title={activeFinding?.title ?? ''}
        subtitle={
          activeFinding
            ? `${activeFinding.ruleId} · ${activeFinding.framework} · ${activeFinding.region}`
            : undefined
        }
      >
        {activeFinding && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={activeFinding.severity} />
              {activeFinding.cve && (
                <span className="rounded-md bg-[#FF526B]/15 border border-[#FF526B]/35 px-2 py-0.5 font-mono text-[11px] text-[#FF8597]">
                  {activeFinding.cve} · CVSS {activeFinding.cvss}
                </span>
              )}
              <span className="rounded-md bg-[#17243A] px-2 py-0.5 font-mono text-[11px] text-slate-300">
                {activeFinding.resourceType}
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#070B16] p-4 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Affected Resource
              </p>
              <p className="font-mono text-xs text-[#20DDF0] break-all">{activeFinding.resource}</p>
              <p className="text-xs text-slate-300 leading-relaxed pt-2">{activeFinding.description}</p>
            </div>

            <div className="rounded-xl border border-[#20DDF0]/25 bg-[#070B16] overflow-hidden">
              <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800 bg-[#111B2E]/70">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#20DDF0]">
                  <FileCode2 className="h-3.5 w-3.5" /> Recommended CLI Remediation
                </span>
                <button
                  onClick={() => handleCopy(activeFinding.id, activeFinding.remediationCli)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] text-slate-300 hover:bg-[#17243A] hover:text-white"
                >
                  {copiedId === activeFinding.id ? (
                    <>
                      <Check className="h-3 w-3 text-[#20D6A0]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3.5 text-[11px] font-mono text-slate-200 whitespace-pre-wrap break-all leading-relaxed">
                {activeFinding.remediationCli}
              </pre>
            </div>

            <p className="text-xs text-slate-400">
              <strong className="text-slate-200">Summary:</strong> {activeFinding.remediationSummary}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
              <button
                onClick={() => setActiveFinding(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:bg-[#17243A]"
              >
                Close
              </button>
              {activeFinding.status === 'open' && (
                <button
                  onClick={() => markRemediated(activeFinding.id)}
                  className="rounded-xl bg-gradient-to-r from-[#20D6A0] to-[#20DDF0] px-4 py-2 text-xs font-semibold text-[#070B16] hover:brightness-110"
                >
                  Mark Remediated (Demo)
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
