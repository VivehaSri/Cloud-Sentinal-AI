import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  LayoutDashboard,
  ShieldAlert,
  ScanSearch,
  Server,
  Coins,
  Sparkles,
  BellRing,
  FileBarChart2,
  Settings,
  ArrowRight,
  Cpu,
} from 'lucide-react';
import { PageId } from '../types';
import { THREAT_EVENTS, TOPOLOGY_NODES, SCAN_FINDINGS } from '../data/demoData';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const navItems: { id: PageId; label: string; desc: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Command Center', desc: 'Overview, gauge & topology map', icon: <LayoutDashboard className="h-4 w-4 text-[#20DDF0]" /> },
    { id: 'threats', label: 'Threat Detection', desc: 'ML anomalies & MITRE investigation', icon: <ShieldAlert className="h-4 w-4 text-[#FF526B]" /> },
    { id: 'scanner', label: 'Cloud Security Scanner', desc: 'CIS/SOC2 scans & findings', icon: <ScanSearch className="h-4 w-4 text-[#4285FF]" /> },
    { id: 'infrastructure', label: 'Infrastructure Monitoring', desc: 'CPU, memory, IOPS & uptime', icon: <Server className="h-4 w-4 text-[#20D6A0]" /> },
    { id: 'cost', label: 'AI Cost Optimization', desc: 'Spend trends & $9,420/mo savings', icon: <Coins className="h-4 w-4 text-[#FFB547]" /> },
    { id: 'sentinel-ai', label: 'Sentinel AI Assistant', desc: 'Ask security & cost questions', icon: <Sparkles className="h-4 w-4 text-[#9575FF]" /> },
    { id: 'alerts', label: 'Alerts & Incidents', desc: 'Queue triage & playbooks', icon: <BellRing className="h-4 w-4 text-[#FFB547]" /> },
    { id: 'reports', label: 'Reports & Analytics', desc: 'PDF & CSV executive exports', icon: <FileBarChart2 className="h-4 w-4 text-[#4285FF]" /> },
    { id: 'settings', label: 'Settings & Integrations', desc: 'AWS read-only status & RBAC', icon: <Settings className="h-4 w-4 text-slate-300" /> },
  ];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = navItems.filter(
      (i) => !q || i.label.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q)
    );
    const threats = q
      ? THREAT_EVENTS.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.id.toLowerCase().includes(q) ||
            t.targetResource.toLowerCase().includes(q)
        ).slice(0, 4)
      : [];
    const assets = q
      ? TOPOLOGY_NODES.filter(
          (n) =>
            n.name.toLowerCase().includes(q) ||
            n.arn.toLowerCase().includes(q) ||
            n.region.toLowerCase().includes(q)
        ).slice(0, 4)
      : [];
    const findings = q
      ? SCAN_FINDINGS.filter(
          (f) =>
            f.title.toLowerCase().includes(q) ||
            f.ruleId.toLowerCase().includes(q) ||
            (f.cve && f.cve.toLowerCase().includes(q))
        ).slice(0, 3)
      : [];
    return { pages, threats, assets, findings };
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[65] flex items-start justify-center pt-[12vh] px-4 no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#04070F]/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-xl rounded-2xl border border-[#20DDF0]/30 bg-[#0D1628] shadow-2xl shadow-black/70 overflow-hidden"
          >
            <div className="flex items-center gap-3 border-b border-slate-700/60 px-4 py-3.5 bg-[#111B2E]">
              <Search className="h-4 w-4 text-[#20DDF0]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to page, threat ID, CVE, S3 bucket, or node..."
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              <kbd className="rounded bg-[#0B1220] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 border border-slate-700">
                ESC
              </kbd>
            </div>

            <div className="max-h-[400px] overflow-y-auto p-2 space-y-3">
              {results.pages.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                    Navigation
                  </p>
                  {results.pages.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        onNavigate(item.id);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-[#17243A] transition-colors group"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1220] border border-slate-700/60">
                          {item.icon}
                        </span>
                        <span>
                          <span className="block text-xs font-semibold text-white">{item.label}</span>
                          <span className="block text-[11px] text-slate-400">{item.desc}</span>
                        </span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-[#20DDF0]" />
                    </button>
                  ))}
                </div>
              )}

              {results.threats.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                    Threats
                  </p>
                  {results.threats.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        onNavigate('threats');
                        onClose();
                      }}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-[#17243A] transition-colors"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <ShieldAlert className="h-4 w-4 text-[#FF526B] shrink-0" />
                        <span className="text-xs text-slate-200 truncate">
                          <span className="font-mono text-[#FF8597] mr-1.5">{t.id}</span>
                          {t.title}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.assets.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                    Cloud Assets
                  </p>
                  {results.assets.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => {
                        onNavigate('dashboard');
                        onClose();
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-[#17243A] transition-colors"
                    >
                      <Cpu className="h-4 w-4 text-[#20DDF0] shrink-0" />
                      <span className="text-xs text-slate-200 truncate">{n.name}</span>
                      <span className="ml-auto font-mono text-[10px] text-slate-400">{n.region}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.findings.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                    Scanner Findings
                  </p>
                  {results.findings.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        onNavigate('scanner');
                        onClose();
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-[#17243A] transition-colors"
                    >
                      <ScanSearch className="h-4 w-4 text-[#FFB547] shrink-0" />
                      <span className="text-xs text-slate-200 truncate">
                        <span className="font-mono text-[#FFCD80] mr-1.5">{f.cve ?? f.ruleId}</span>
                        {f.title}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {!results.pages.length && !results.threats.length && !results.assets.length && !results.findings.length && (
                <p className="py-8 text-center text-xs text-slate-400">
                  No results matching &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
