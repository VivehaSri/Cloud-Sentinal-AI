import React, { useState } from 'react';
import {
  FileBarChart2,
  FileDown,
  Printer,
  Calendar,
  Eye,
  CheckCircle2,
} from 'lucide-react';
import { REPORTS_LIST, SCAN_FINDINGS, THREAT_EVENTS, UNUSED_RESOURCES } from '../data/demoData';
import { ReportItem } from '../types';
import { downloadCsv } from '../services/api';
import { Modal } from '../components/Modal';

interface ReportsPageProps {
  onToast: (title: string, message: string, type?: 'info' | 'success' | 'warning' | 'critical') => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ onToast }) => {
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'q4'>('30d');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [previewReport, setPreviewReport] = useState<ReportItem | null>(null);

  const visible = REPORTS_LIST.filter(
    (r) => typeFilter === 'all' || r.type === typeFilter
  );

  const exportReportCsv = (report: ReportItem) => {
    if (report.type === 'Threat Intelligence') {
      downloadCsv(
        `${report.id.toLowerCase()}-threats-demo.csv`,
        THREAT_EVENTS.map((t) => ({
          ID: t.id,
          Title: t.title,
          Category: t.category,
          Severity: t.severity,
          Status: t.status,
          Confidence: t.confidence,
          MITRE: t.mitreTactic,
          Target: t.targetResource,
        }))
      );
    } else if (report.type === 'Cost Optimization') {
      downloadCsv(
        `${report.id.toLowerCase()}-finops-demo.csv`,
        UNUSED_RESOURCES.map((u) => ({
          Resource: u.name,
          Type: u.type,
          Region: u.region,
          IdleDays: u.idleDays,
          MonthlyCostUSD: u.monthlyCost,
          Recommendation: u.recommendation,
        }))
      );
    } else {
      downloadCsv(
        `${report.id.toLowerCase()}-security-demo.csv`,
        SCAN_FINDINGS.map((f) => ({
          RuleID: f.ruleId,
          Severity: f.severity,
          Title: f.title,
          Resource: f.resource,
          Framework: f.framework,
          CVE: f.cve ?? 'N/A',
          Status: f.status,
        }))
      );
    }
    onToast('CSV Report Downloaded', `Exported ${report.title} (demo data).`, 'success');
  };

  const handlePrintPdf = () => {
    onToast('Preparing PDF View', 'Use your browser print dialog → "Save as PDF".', 'info');
    setTimeout(() => window.print(), 200);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Controls Strip */}
      <div className="panel p-4 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2">
          <Calendar className="h-4 w-4 text-[#20DDF0] mr-1" />
          {([
            { id: '7d', label: 'Last 7D' },
            { id: '30d', label: 'Last 30D' },
            { id: '90d', label: 'Last 90D' },
            { id: 'q4', label: 'Q4 2026' },
          ] as const).map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                range === r.id
                  ? 'border-[#20DDF0]/45 bg-[#20DDF0]/15 text-[#20DDF0]'
                  : 'border-slate-800 bg-[#0B1220] text-slate-400 hover:text-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-700/70 bg-[#070B16] px-3 py-1.5 text-xs text-slate-200 focus:border-[#20DDF0]/50 focus:outline-none"
          >
            <option value="all">All Report Types</option>
            <option value="Security Assessment">Security Assessment</option>
            <option value="Threat Intelligence">Threat Intelligence</option>
            <option value="Infrastructure Health">Infrastructure Health</option>
            <option value="Cost Optimization">Cost Optimization</option>
          </select>

          <button
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4285FF] to-[#20DDF0] px-3.5 py-1.5 text-xs font-semibold text-[#070B16] hover:brightness-110 transition-all"
          >
            <Printer className="h-3.5 w-3.5" /> Export PDF Snapshot
          </button>
        </div>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visible.map((rpt) => (
          <div key={rpt.id} className="panel panel-interactive p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4285FF]/15 border border-[#4285FF]/35 px-2.5 py-0.5 font-mono text-[10px] text-[#8BB5FF]">
                  <FileBarChart2 className="h-3 w-3" /> {rpt.type}
                </span>
                <span className="font-mono text-[10px] text-slate-400">{rpt.id}</span>
              </div>

              <h3 className="mt-3 font-display text-lg font-bold text-white">{rpt.title}</h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{rpt.summary}</p>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#070B16]/80 border border-slate-800 p-3.5">
                <div>
                  <span className="block text-[10px] uppercase text-slate-500">{rpt.scoreLabel}</span>
                  <span className="font-display text-xl font-bold text-[#20DDF0]">{rpt.scoreValue}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-slate-500">Findings / Items</span>
                  <span className="font-display text-xl font-bold text-white">{rpt.findingsCount}</span>
                </div>
              </div>

              <ul className="mt-4 space-y-1.5">
                {rpt.highlights.map((h, i) => (
                  <li key={i} className="text-[11px] text-slate-300 flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#20D6A0] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-slate-500">
                {rpt.generatedAt} · {range.toUpperCase()}
              </span>
              <div className="flex items-center gap-2 no-print">
                <button
                  onClick={() => setPreviewReport(rpt)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B1220] hover:bg-[#17243A] px-2.5 py-1.5 text-[11px] font-medium text-slate-200"
                >
                  <Eye className="h-3 w-3" /> Preview
                </button>
                <button
                  onClick={() => exportReportCsv(rpt)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#20DDF0]/35 bg-[#20DDF0]/12 hover:bg-[#20DDF0]/25 px-2.5 py-1.5 text-[11px] font-semibold text-[#20DDF0]"
                >
                  <FileDown className="h-3 w-3" /> CSV
                </button>
                <button
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#9575FF]/35 bg-[#9575FF]/15 hover:bg-[#9575FF]/25 px-2.5 py-1.5 text-[11px] font-semibold text-[#D2C3FF]"
                >
                  <Printer className="h-3 w-3" /> PDF
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(previewReport)}
        onClose={() => setPreviewReport(null)}
        title={previewReport?.title ?? ''}
        subtitle={previewReport ? `${previewReport.id} · ${previewReport.type} · Demo Telemetry Report` : undefined}
      >
        {previewReport && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#070B16] border border-slate-800 p-4">
              <p className="text-xs text-slate-300 leading-relaxed">{previewReport.summary}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">KPI</span>
                  <span className="font-mono font-bold text-[#20DDF0]">{previewReport.scoreValue}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Window</span>
                  <span className="font-mono font-semibold text-white">{range.toUpperCase()}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Generated</span>
                  <span className="font-mono text-slate-300">{previewReport.generatedAt}</span>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                Key Executive Highlights
              </p>
              {previewReport.highlights.map((h, i) => (
                <div key={i} className="rounded-lg border border-slate-800 bg-[#0B1220] px-3 py-2 text-xs text-slate-200 flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#20D6A0] shrink-0" />
                  {h}
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => exportReportCsv(previewReport)}
                className="rounded-xl border border-[#20DDF0]/40 bg-[#20DDF0]/12 px-4 py-2 text-xs font-semibold text-[#20DDF0]"
              >
                Download CSV
              </button>
              <button
                onClick={handlePrintPdf}
                className="rounded-xl bg-gradient-to-r from-[#4285FF] to-[#20DDF0] px-4 py-2 text-xs font-semibold text-[#070B16]"
              >
                Print / Save PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
