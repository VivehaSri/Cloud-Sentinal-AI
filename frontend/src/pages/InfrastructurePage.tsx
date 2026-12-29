import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Cpu,
  HardDrive,
  MemoryStick,
  Network,
  Pause,
  Play,
  Thermometer,
  Clock,
  Activity,
} from 'lucide-react';
import { INFRA_NODES, INFRA_TIME_SERIES } from '../data/demoData';
import { InfraNodeMetric } from '../types';

export const InfrastructurePage: React.FC = () => {
  const [liveTick, setLiveTick] = useState(true);
  const [series, setSeries] = useState(INFRA_TIME_SERIES);
  const [selectedNode, setSelectedNode] = useState<InfraNodeMetric>(INFRA_NODES[0]);

  useEffect(() => {
    if (!liveTick) return;
    const id = setInterval(() => {
      setSeries((prev) => {
        const last = prev[prev.length - 1];
        const jitter = (base: number, span: number, min: number, max: number) =>
          Math.max(min, Math.min(max, Math.round(base + (Math.random() - 0.5) * span)));
        const now = new Date();
        const label = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        return [
          ...prev.slice(1),
          {
            t: label.slice(0, 5),
            cpu: jitter(last.cpu, 8, 35, 92),
            mem: jitter(last.mem, 4, 52, 88),
            net: jitter(last.net, 120, 320, 1100),
            storage: last.storage,
          },
        ];
      });
    }, 3200);
    return () => clearInterval(id);
  }, [liveTick]);

  const latest = series[series.length - 1];

  const gauges = [
    { label: 'Fleet CPU Avg', value: `${latest.cpu}%`, pct: latest.cpu, icon: Cpu, color: '#20DDF0', note: 'Peak: auth-api-gateway (89%)' },
    { label: 'Memory Utilization', value: `${latest.mem}%`, pct: latest.mem, icon: MemoryStick, color: '#9575FF', note: '468 / 640 GB allocated' },
    { label: 'Network Throughput', value: `${latest.net} Mb/s`, pct: Math.min(latest.net / 12, 100), icon: Network, color: '#4285FF', note: 'Ingress + East-West' },
    { label: 'Storage Capacity', value: `${latest.storage}%`, pct: latest.storage, icon: HardDrive, color: '#20D6A0', note: '18.4 / 29.7 TB provisioned' },
  ];

  const statusColors = {
    healthy: 'bg-[#20D6A0]/15 text-[#3BE2B0] border-[#20D6A0]/35',
    warning: 'bg-[#FFB547]/15 text-[#FFC46B] border-[#FFB547]/35',
    critical: 'bg-[#FF526B]/15 text-[#FF8597] border-[#FF526B]/40',
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top Utilization Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-400">
            Simulated AWS CloudWatch & EKS node exporter stream (<span className="text-[#20DDF0]">Demo Telemetry</span>)
          </p>
        </div>
        <button
          onClick={() => setLiveTick((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#20DDF0]/35 bg-[#111B2E] hover:bg-[#17243A] px-3.5 py-1.5 text-xs font-medium text-[#20DDF0] transition-colors"
        >
          {liveTick ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {liveTick ? 'Pause Live Stream' : 'Resume Stream'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {gauges.map((g) => {
          const Icon = g.icon;
          return (
            <div key={g.label} className="panel p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  {g.label}
                </span>
                <Icon className="h-4 w-4" style={{ color: g.color }} />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="font-display text-2xl font-bold text-white tabular-nums">
                  {g.value}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${g.pct}%`, backgroundColor: g.color }}
                />
              </div>
              <p className="mt-2 text-[10px] text-slate-400">{g.note}</p>
            </div>
          );
        })}
      </div>

      {/* Main Dual Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 panel p-5">
          <div className="mb-4">
            <h2 className="font-display text-[15px] font-semibold text-white">
              CPU & Memory Utilization Trend
            </h2>
            <p className="text-[11px] text-slate-400">Cluster-wide rolling telemetry percentage</p>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ left: -18, right: 8 }}>
                <defs>
                  <linearGradient id="inf-cpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20DDF0" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#20DDF0" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="inf-mem" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9575FF" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#9575FF" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="t" stroke="#64748B" fontSize={11} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    borderColor: 'rgba(32,221,240,0.3)',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="cpu" name="CPU %" stroke="#20DDF0" strokeWidth={2.2} fill="url(#inf-cpu)" />
                <Area type="monotone" dataKey="mem" name="Memory %" stroke="#9575FF" strokeWidth={2.2} fill="url(#inf-mem)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 panel p-5">
          <div className="mb-4">
            <h2 className="font-display text-[15px] font-semibold text-white">
              Network Traffic (Mb/s)
            </h2>
            <p className="text-[11px] text-slate-400">Combined ingress & internal east-west flow</p>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ left: -14, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="t" stroke="#64748B" fontSize={11} axisLine={false} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    borderColor: 'rgba(32,221,240,0.3)',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="net"
                  name="Throughput Mb/s"
                  stroke="#4285FF"
                  strokeWidth={2.6}
                  dot={{ r: 3.5, fill: '#20DDF0', strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Server Health Matrix + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 panel overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800 bg-[#0D1628]/70 flex items-center justify-between">
            <h2 className="font-display text-[15px] font-semibold text-white">
              Server & Node Health Matrix
            </h2>
            <span className="font-mono text-[10px] text-slate-400">6 managed nodes · DEMO</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] font-semibold uppercase tracking-wider text-slate-400 bg-[#0B1220]">
                  <th className="px-4 py-3">Node</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">CPU</th>
                  <th className="px-4 py-3">Memory</th>
                  <th className="px-4 py-3">Disk</th>
                  <th className="px-4 py-3">CPU Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs">
                {INFRA_NODES.map((n) => (
                  <tr
                    key={n.id}
                    onClick={() => setSelectedNode(n)}
                    className={`cursor-pointer transition-colors ${
                      selectedNode.id === n.id
                        ? 'bg-[#17243A]/85'
                        : 'hover:bg-[#111B2E]/70'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-semibold text-white">{n.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {n.role} · {n.zone}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusColors[n.status]}`}
                      >
                        {n.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-200">{n.cpu}%</td>
                    <td className="px-4 py-3 font-mono text-slate-200">{n.memory}%</td>
                    <td className="px-4 py-3 font-mono text-slate-200">{n.storage}%</td>
                    <td className="px-4 py-3">
                      <div className="flex items-end gap-0.5 h-6">
                        {n.sparkCpu.map((v, i) => (
                          <span
                            key={i}
                            className="w-1.5 rounded-t-sm"
                            style={{
                              height: `${Math.max((v / 100) * 100, 14)}%`,
                              backgroundColor:
                                n.status === 'critical'
                                  ? '#FF526B'
                                  : n.status === 'warning'
                                  ? '#FFB547'
                                  : '#20DDF0',
                            }}
                          />
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4 panel p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusColors[selectedNode.status]}`}>
                {selectedNode.status}
              </span>
              <h3 className="mt-2 font-display text-base font-bold text-white font-mono">
                {selectedNode.name}
              </h3>
              <p className="text-[11px] text-slate-400">
                {selectedNode.instanceType} · {selectedNode.zone}
              </p>
            </div>
            <Activity className="h-5 w-5 text-[#20DDF0]" />
          </div>

          <div className="space-y-3 pt-2">
            {[
              { label: 'CPU Load', value: selectedNode.cpu, color: '#20DDF0' },
              { label: 'Memory Usage', value: selectedNode.memory, color: '#9575FF' },
              { label: 'Storage Volume', value: selectedNode.storage, color: '#20D6A0' },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">{bar.label}</span>
                  <span className="font-mono font-semibold text-white">{bar.value}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${bar.value}%`, backgroundColor: bar.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 text-[11px]">
            <div className="rounded-xl bg-[#070B16] border border-slate-800 p-3">
              <span className="text-slate-500 flex items-center gap-1 text-[10px]">
                <Network className="h-3 w-3 text-[#4285FF]" /> Net In / Out
              </span>
              <span className="font-mono font-semibold text-white mt-1 block">
                {selectedNode.networkIn} / {selectedNode.networkOut} Mb/s
              </span>
            </div>
            <div className="rounded-xl bg-[#070B16] border border-slate-800 p-3">
              <span className="text-slate-500 flex items-center gap-1 text-[10px]">
                <HardDrive className="h-3 w-3 text-[#20D6A0]" /> Disk IOPS
              </span>
              <span className="font-mono font-semibold text-white mt-1 block">
                {selectedNode.iops.toLocaleString()}
              </span>
            </div>
            <div className="rounded-xl bg-[#070B16] border border-slate-800 p-3">
              <span className="text-slate-500 flex items-center gap-1 text-[10px]">
                <Clock className="h-3 w-3 text-[#20DDF0]" /> Uptime
              </span>
              <span className="font-mono font-semibold text-white mt-1 block">
                {selectedNode.uptime}
              </span>
            </div>
            <div className="rounded-xl bg-[#070B16] border border-slate-800 p-3">
              <span className="text-slate-500 flex items-center gap-1 text-[10px]">
                <Thermometer className="h-3 w-3 text-[#FFB547]" /> Thermal
              </span>
              <span className="font-mono font-semibold text-white mt-1 block">
                {selectedNode.tempC}°C
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
