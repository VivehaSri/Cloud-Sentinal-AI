import React from 'react';
import { Severity, IncidentStatus } from '../types';

export const SeverityBadge: React.FC<{ severity: Severity; pulse?: boolean }> = ({ severity, pulse }) => {
  const styles: Record<Severity, string> = {
    critical: 'bg-[#FF526B]/15 text-[#FF6B81] border-[#FF526B]/35',
    high: 'bg-[#FFB547]/15 text-[#FFC46B] border-[#FFB547]/35',
    medium: 'bg-[#4285FF]/15 text-[#6FA2FF] border-[#4285FF]/35',
    low: 'bg-[#20D6A0]/15 text-[#3BE2B0] border-[#20D6A0]/35',
  };
  const dotColors: Record<Severity, string> = {
    critical: 'bg-[#FF526B]',
    high: 'bg-[#FFB547]',
    medium: 'bg-[#4285FF]',
    low: 'bg-[#20D6A0]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${styles[severity]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColors[severity]} ${pulse ? 'animate-pulse' : ''}`} />
      {severity}
    </span>
  );
};

export const StatusPill: React.FC<{ status: IncidentStatus }> = ({ status }) => {
  const map: Record<IncidentStatus, string> = {
    open: 'bg-[#FF526B]/10 text-[#FF8597] border-[#FF526B]/25',
    investigating: 'bg-[#FFB547]/10 text-[#FFCD80] border-[#FFB547]/25',
    contained: 'bg-[#4285FF]/12 text-[#80AEFF] border-[#4285FF]/25',
    resolved: 'bg-[#20D6A0]/12 text-[#4EE4B6] border-[#20D6A0]/25',
  };
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize ${map[status]}`}
    >
      {status}
    </span>
  );
};

export const SectionSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => (
  <div className="space-y-4">
    <div className="h-28 w-full rounded-2xl skeleton-shimmer" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-36 rounded-2xl skeleton-shimmer" />
      ))}
    </div>
    <div className="h-64 w-full rounded-2xl skeleton-shimmer" />
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/70 bg-[#0B1220]/60 py-14 px-6 text-center">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#17243A] text-[#20DDF0] border border-[#20DDF0]/25">
      {icon}
    </div>
    <h4 className="font-display text-base font-semibold text-white">{title}</h4>
    <p className="mt-1.5 max-w-md text-sm text-slate-400">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
