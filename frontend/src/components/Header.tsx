import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Menu,
  Radio,
  ShieldCheck,
  Database,
  ChevronDown,
  LogOut,
  User,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { PageId } from '../types';
import { BackendHealthStatus } from '../services/api';

interface HeaderProps {
  activePage: PageId;
  onOpenMobileMenu: () => void;
  onOpenCommandPalette: () => void;
  onOpenNotifications: () => void;
  unreadNotifications: number;
  onNavigate: (page: PageId) => void;
  backendStatus: BackendHealthStatus;
}

const PAGE_TITLES: Record<PageId, { title: string; subtitle: string }> = {
  dashboard: { title: 'AI Security Command Center', subtitle: 'See Threats. Predict Risks. Secure the Cloud.' },
  threats: { title: 'Threat Detection & Hunting', subtitle: 'ML anomaly scoring, behavioral triage & MITRE ATT&CK analysis' },
  scanner: { title: 'Cloud Security Scanner', subtitle: 'Misconfigurations, public exposure, IAM hygiene & compliance checks' },
  infrastructure: { title: 'Infrastructure Monitoring', subtitle: 'Real-time simulated compute, memory, network & storage telemetry' },
  cost: { title: 'AI Cost Optimization', subtitle: 'FinOps spending trends, anomaly spikes & right-sizing forecasts' },
  'sentinel-ai': { title: 'Sentinel AI Assistant', subtitle: 'Context-aware cloud security & FinOps copilot' },
  alerts: { title: 'Alerts & Incident Center', subtitle: 'Lifecycle tracking, severity queues & remediation playbooks' },
  reports: { title: 'Reports & Analytics', subtitle: 'Executive posture briefs with CSV & print-ready PDF export' },
  settings: { title: 'Settings & Integrations', subtitle: 'AWS read-only posture connectors, API proxy status & RBAC' },
};

export const Header: React.FC<HeaderProps> = ({
  activePage,
  onOpenMobileMenu,
  onOpenCommandPalette,
  onOpenNotifications,
  unreadNotifications,
  onNavigate,
  backendStatus,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const meta = PAGE_TITLES[activePage];

  return (
    <header className="sticky top-0 z-30 h-[68px] border-b border-slate-700/40 bg-[#070B16]/85 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden rounded-lg p-2 text-slate-300 hover:bg-[#17243A] hover:text-white"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="font-display text-[15px] sm:text-lg font-semibold text-white truncate">
            {meta.title}
          </h1>
          <p className="hidden sm:block text-[11px] text-slate-400 truncate">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Global search trigger */}
        <button
          onClick={onOpenCommandPalette}
          className="hidden md:flex items-center gap-2.5 rounded-xl border border-slate-700/60 bg-[#0B1220]/90 hover:border-[#20DDF0]/40 px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors w-[210px] xl:w-[250px]"
        >
          <Search className="h-3.5 w-3.5 text-[#20DDF0]" />
          <span className="flex-1 text-left truncate">Search threats, assets...</span>
          <kbd className="rounded bg-[#17243A] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 border border-slate-700/70">
            Ctrl+K
          </kbd>
        </button>
        <button
          onClick={onOpenCommandPalette}
          className="md:hidden rounded-xl border border-slate-700/60 bg-[#0B1220] p-2 text-slate-300 hover:border-[#20DDF0]/40"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Live monitoring + Demo mode pill */}
        <div
          className="hidden xl:flex items-center gap-2 rounded-full border border-[#20D6A0]/30 bg-[#20D6A0]/10 px-3 py-1 text-[11px] font-medium text-[#3BE2B0]"
          title={backendStatus.message}
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#20D6A0] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#20D6A0]" />
          </span>
          <Radio className="h-3 w-3" />
          <span>{backendStatus.mode === 'live' ? 'LIVE API' : 'DEMO TELEMETRY'}</span>
        </div>

        {/* System health quick pill */}
        <button
          onClick={() => onNavigate('settings')}
          className="hidden sm:flex items-center gap-1.5 rounded-full border border-[#4285FF]/30 bg-[#4285FF]/10 hover:bg-[#4285FF]/20 px-2.5 py-1 text-[11px] font-medium text-[#8BB5FF] transition-colors"
          title="System Status & Backend Connectors"
        >
          <Database className="h-3 w-3" />
          <span className="font-mono">99.98%</span>
        </button>

        {/* Quick AI shortcut */}
        <button
          onClick={() => onNavigate('sentinel-ai')}
          className="hidden sm:flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4285FF]/25 to-[#9575FF]/25 border border-[#9575FF]/40 hover:border-[#20DDF0]/50 px-2.5 py-1.5 text-xs font-medium text-white transition-all"
          title="Open Sentinel AI Assistant"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#20DDF0]" />
          <span className="hidden lg:inline">Ask AI</span>
        </button>

        {/* Notifications */}
        <button
          onClick={onOpenNotifications}
          className="relative rounded-xl border border-slate-700/60 bg-[#0B1220] hover:border-[#20DDF0]/40 p-2 text-slate-300 hover:text-white transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadNotifications > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF526B] px-1 text-[9px] font-bold text-white shadow-glow-critical">
              {unreadNotifications}
            </span>
          )}
        </button>

        {/* User profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl border border-slate-700/60 bg-[#0B1220] hover:border-[#4285FF]/50 pl-1.5 pr-2.5 py-1 transition-colors"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#20DDF0] via-[#4285FF] to-[#9575FF] text-[11px] font-bold text-[#070B16]">
              VS
            </div>
            <div className="hidden lg:block text-left leading-tight">
              <p className="text-[11px] font-semibold text-white">Viveha Sri</p>
              <p className="text-[10px] text-slate-400">CloudSec Lead</p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden lg:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[#20DDF0]/25 bg-[#0D1628] shadow-2xl shadow-black/70 overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-slate-800 bg-[#111B2E]/70">
                <p className="text-xs font-semibold text-white">Viveha Sri</p>
                <p className="text-[11px] text-slate-400">principal.sec@cloudsentinel.demo</p>
                <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#20D6A0]">
                  <ShieldCheck className="h-3 w-3" />
                  <span>CISO Admin • FIDO2 Verified</span>
                </div>
              </div>
              <div className="p-1.5 text-xs">
                <button
                  onClick={() => {
                    onNavigate('settings');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-slate-300 hover:bg-[#17243A] hover:text-white"
                >
                  <User className="h-3.5 w-3.5 text-[#20DDF0]" />
                  Profile & Preferences
                </button>
                <button
                  onClick={() => {
                    onNavigate('settings');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-slate-300 hover:bg-[#17243A] hover:text-white"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#9575FF]" />
                  RBAC & AWS Connectors
                </button>
                <div className="my-1 border-t border-slate-800" />
                <button
                  onClick={() => setProfileOpen(false)}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[#FF6B81] hover:bg-[#FF526B]/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out (Demo)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
