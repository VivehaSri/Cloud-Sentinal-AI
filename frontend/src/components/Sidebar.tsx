import React from 'react';
import {
  LayoutDashboard,
  ShieldAlert,
  ScanSearch,
  Server,
  Coins,
  Sparkles,
  BellRing,
  FileBarChart2,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { PageId } from '../types';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  openAlertsCount: number;
  activeThreatsCount: number;
}

const NAV_GROUPS: {
  label: string;
  items: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }>; badgeKey?: 'threats' | 'alerts' | 'ai' }[];
}[] = [
  {
    label: 'Command',
    items: [
      { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
      { id: 'threats', label: 'Threat Detection', icon: ShieldAlert, badgeKey: 'threats' },
      { id: 'scanner', label: 'Security Scanner', icon: ScanSearch },
      { id: 'infrastructure', label: 'Infrastructure', icon: Server },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { id: 'cost', label: 'AI Cost Optimizer', icon: Coins },
      { id: 'sentinel-ai', label: 'Sentinel AI', icon: Sparkles, badgeKey: 'ai' },
      { id: 'alerts', label: 'Alerts & Incidents', icon: BellRing, badgeKey: 'alerts' },
    ],
  },
  {
    label: 'Governance',
    items: [
      { id: 'reports', label: 'Reports & Export', icon: FileBarChart2 },
      { id: 'settings', label: 'Settings & IAM', icon: Settings },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  openAlertsCount,
  activeThreatsCount,
}) => {
  const renderContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#0B1220]/95 border-r border-slate-700/40 select-none">
      {/* Brand header */}
      <div className={`flex h-[68px] items-center ${collapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-4'} border-b border-slate-800/80`}>
        <button
          onClick={() => {
            onNavigate('dashboard');
            if (isMobile) onCloseMobile();
          }}
          className="focus:outline-none"
        >
          <BrandLogo compact={collapsed && !isMobile} size={36} />
        </button>
        {isMobile ? (
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-[#17243A] hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          !collapsed && (
            <button
              onClick={onToggleCollapse}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-[#17243A] hover:text-[#20DDF0] transition-colors"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {/* Navigation links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {group.label}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      if (isMobile) onCloseMobile();
                    }}
                    title={collapsed && !isMobile ? item.label : undefined}
                    className={`group relative w-full flex items-center ${
                      collapsed && !isMobile ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
                    } rounded-xl text-[13px] font-medium transition-all duration-200 ${
                      active
                        ? 'text-white bg-gradient-to-r from-[#4285FF]/22 via-[#20DDF0]/14 to-transparent border border-[#20DDF0]/30 shadow-glow-cyan'
                        : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-[#17243A]/70'
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-gradient-to-b from-[#20DDF0] to-[#9575FF]" />
                    )}
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          active ? 'text-[#20DDF0]' : 'text-slate-400 group-hover:text-[#4285FF]'
                        }`}
                      />
                      {(!collapsed || isMobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>

                    {(!collapsed || isMobile) && item.badgeKey === 'threats' && (
                      <span className="rounded-full bg-[#FF526B]/20 border border-[#FF526B]/40 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-[#FF6B81]">
                        {activeThreatsCount}
                      </span>
                    )}
                    {(!collapsed || isMobile) && item.badgeKey === 'alerts' && (
                      <span className="rounded-full bg-[#FFB547]/15 border border-[#FFB547]/35 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-[#FFC46B]">
                        {openAlertsCount}
                      </span>
                    )}
                    {(!collapsed || isMobile) && item.badgeKey === 'ai' && (
                      <span className="rounded-md bg-[#9575FF]/20 border border-[#9575FF]/40 px-1.5 py-0.5 text-[9px] font-mono font-semibold text-[#B9A4FF]">
                        AI
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom posture mini-card or expand button */}
      <div className="border-t border-slate-800/80 p-3">
        {collapsed && !isMobile ? (
          <button
            onClick={onToggleCollapse}
            className="w-full flex items-center justify-center rounded-xl p-2 text-slate-400 hover:bg-[#17243A] hover:text-[#20DDF0] transition-colors"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        ) : (
          <div className="rounded-xl border border-[#20DDF0]/20 bg-gradient-to-br from-[#111B2E] to-[#0D1627] p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-300">Posture Score</span>
              <span className="font-mono text-xs font-bold text-[#20D6A0]">84/100</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4285FF] via-[#20DDF0] to-[#20D6A0]"
                style={{ width: '84%' }}
              />
            </div>
            <p className="mt-2 text-[10px] text-slate-400 flex items-center justify-between">
              <span>AWS Demo Tenant</span>
              <span className="text-[#20DDF0]">+5 vs 30d</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 no-print ${
          collapsed ? 'w-[74px]' : 'w-[252px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[85vw]">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
