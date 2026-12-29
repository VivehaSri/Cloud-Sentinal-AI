import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Network,
  Server,
  MonitorCog,
  Webhook,
  Boxes,
  Database,
  HardDrive,
  AlertTriangle,
  Activity,
  X,
  ArrowUpRight,
  Lock,
  LockOpen,
} from 'lucide-react';
import { NodeType, PageId, TopologyNode } from '../types';
import { TOPOLOGY_EDGES, TOPOLOGY_NODES } from '../data/demoData';

interface TopologyMapProps {
  onNavigate: (page: PageId) => void;
  onInspectNode?: (node: TopologyNode) => void;
  heightClass?: string;
}

const NODE_ICON: Record<NodeType, React.ComponentType<{ className?: string }>> = {
  gateway: Shield,
  network: Network,
  server: Server,
  vm: MonitorCog,
  api: Webhook,
  app: Boxes,
  database: Database,
  storage: HardDrive,
};

const NODE_LABEL: Record<NodeType, string> = {
  gateway: 'WAF Edge',
  network: 'Network',
  server: 'Server',
  vm: 'VM',
  api: 'API',
  app: 'Cluster',
  database: 'Database',
  storage: 'Storage',
};

const STATUS_STYLE = {
  healthy: {
    ring: '#20D6A0',
    glow: 'rgba(32,214,160,0.4)',
    bg: 'rgba(13, 35, 38, 0.96)',
    border: 'rgba(32, 214, 160, 0.55)',
    text: 'text-[#3BE2B0]',
    badge: 'bg-[#20D6A0]/15 text-[#3BE2B0] border-[#20D6A0]/35',
  },
  warning: {
    ring: '#FFB547',
    glow: 'rgba(255,181,71,0.42)',
    bg: 'rgba(38, 30, 17, 0.96)',
    border: 'rgba(255, 181, 71, 0.6)',
    text: 'text-[#FFC46B]',
    badge: 'bg-[#FFB547]/15 text-[#FFC46B] border-[#FFB547]/35',
  },
  critical: {
    ring: '#FF526B',
    glow: 'rgba(255,82,107,0.52)',
    bg: 'rgba(42, 16, 28, 0.97)',
    border: 'rgba(255, 82, 107, 0.72)',
    text: 'text-[#FF6B81]',
    badge: 'bg-[#FF526B]/18 text-[#FF6B81] border-[#FF526B]/45',
  },
};

export const TopologyMap: React.FC<TopologyMapProps> = ({
  onNavigate,
  onInspectNode,
  heightClass = 'h-[400px]',
}) => {
  const [selectedId, setSelectedId] = useState<string>('s3-lake');
  const [filter, setFilter] = useState<'all' | 'risk' | 'healthy'>('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const selectedNode = useMemo(
    () => TOPOLOGY_NODES.find((n) => n.id === selectedId) ?? null,
    [selectedId]
  );

  const nodeMap = useMemo(() => {
    const m: Record<string, TopologyNode> = {};
    TOPOLOGY_NODES.forEach((n) => (m[n.id] = n));
    return m;
  }, []);

  const visibleNodeIds = useMemo(() => {
    if (filter === 'all') return new Set(TOPOLOGY_NODES.map((n) => n.id));
    if (filter === 'risk') {
      return new Set(TOPOLOGY_NODES.filter((n) => n.status !== 'healthy').map((n) => n.id));
    }
    return new Set(TOPOLOGY_NODES.filter((n) => n.status === 'healthy').map((n) => n.id));
  }, [filter]);

  const activeFocusId = hoveredId ?? selectedId;

  const handleSelect = (node: TopologyNode) => {
    setSelectedId(node.id);
    onInspectNode?.(node);
  };

  // Curved path generator in 1000x500 coordinate space
  const edgePath = (from: TopologyNode, to: TopologyNode) => {
    const x1 = from.x * 10;
    const y1 = from.y * 5;
    const x2 = to.x * 10;
    const y2 = to.y * 5;
    const cx = (x1 + x2) / 2;
    return `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
  };

  return (
    <div className="panel flex flex-col overflow-hidden">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-5 py-3.5 bg-[#0D1628]/70">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-[15px] font-semibold text-white">
              Interactive Cloud Infrastructure Topology
            </h2>
            <span className="rounded-full border border-[#20DDF0]/30 bg-[#20DDF0]/10 px-2 py-0.5 font-mono text-[10px] text-[#20DDF0]">
              {TOPOLOGY_NODES.length} nodes · DEMO
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Click any node to inspect security posture, blast radius, encryption & live metrics
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-[#070B16]/80 p-1 border border-slate-800">
          {([
            { id: 'all', label: 'All Assets' },
            { id: 'risk', label: 'At Risk (4)' },
            { id: 'healthy', label: 'Healthy (5)' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-all ${
                filter === tab.id
                  ? 'bg-[#17243A] text-[#20DDF0] border border-[#20DDF0]/30'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main canvas + Inspector split */}
      <div className="grid grid-cols-1 xl:grid-cols-12">
        {/* Topology Canvas */}
        <div
          className={`relative xl:col-span-8 ${heightClass} overflow-hidden bg-[#060A14]`}
          style={{
            backgroundImage:
              'radial-gradient(circle at 22% 48%, rgba(66,133,255,0.12), transparent 42%), radial-gradient(circle at 82% 40%, rgba(255,82,107,0.11), transparent 36%), radial-gradient(rgba(113,152,220,0.16) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 100% 100%, 24px 24px',
          }}
        >
          {/* SVG Connections + animated data flow particles */}
          <svg
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full pointer-events-none"
          >
            <defs>
              <linearGradient id="edge-normal" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4285FF" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#20DDF0" stopOpacity="0.7" />
              </linearGradient>
              <linearGradient id="edge-risk" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFB547" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#FF526B" stopOpacity="0.9" />
              </linearGradient>
              <filter id="edge-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.4" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {TOPOLOGY_EDGES.map((edge, idx) => {
              const from = nodeMap[edge.from];
              const to = nodeMap[edge.to];
              if (!from || !to) return null;
              const d = edgePath(from, to);
              const isHighlighted = activeFocusId === edge.from || activeFocusId === edge.to;
              const bothVisible = visibleNodeIds.has(edge.from) && visibleNodeIds.has(edge.to);
              const opacity = !bothVisible ? 0.12 : isHighlighted ? 0.95 : 0.42;
              const dur = edge.trafficLevel === 'high' ? '2.4s' : edge.trafficLevel === 'medium' ? '3.6s' : '5s';
              const stroke = edge.anomaly ? 'url(#edge-risk)' : 'url(#edge-normal)';
              const dotColor = edge.anomaly ? '#FF526B' : '#20DDF0';

              return (
                <g key={idx} opacity={opacity} className="transition-opacity duration-300">
                  <path
                    d={d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isHighlighted ? 2.4 : 1.4}
                    strokeDasharray={!edge.encrypted ? '6 5' : undefined}
                    filter={isHighlighted ? 'url(#edge-glow)' : undefined}
                  />
                  {bothVisible && (
                    <circle r={isHighlighted ? 4 : 2.8} fill={dotColor}>
                      <animateMotion dur={dur} repeatCount="indefinite" path={d} />
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Interactive Node Pins */}
          {TOPOLOGY_NODES.map((node) => {
            const Icon = NODE_ICON[node.type];
            const st = STATUS_STYLE[node.status];
            const isSelected = selectedId === node.id;
            const isDimmed = !visibleNodeIds.has(node.id);

            return (
              <motion.button
                key={node.id}
                onClick={() => handleSelect(node)}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: isDimmed ? 0.28 : 1, scale: isSelected ? 1.07 : 1 }}
                transition={{ duration: 0.22 }}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none z-10"
              >
                {/* Critical/warning pulse halo */}
                {node.status !== 'healthy' && !isDimmed && (
                  <span
                    className="absolute inset-0 -m-1.5 rounded-2xl animate-ping opacity-35 pointer-events-none"
                    style={{ backgroundColor: st.ring }}
                  />
                )}

                <div
                  className="relative flex items-center justify-center h-11 w-11 sm:h-12 sm:w-12 rounded-2xl transition-all duration-200"
                  style={{
                    backgroundColor: st.bg,
                    border: `1.5px solid ${isSelected ? '#FFFFFF' : st.border}`,
                    boxShadow: isSelected
                      ? `0 0 26px ${st.glow}, 0 0 0 3px rgba(32,221,240,0.28)`
                      : `0 0 18px -2px ${st.glow}`,
                  }}
                >
                  <Icon className={`h-5 w-5 ${st.text}`} />
                  {node.activeAlerts > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF526B] px-1 font-mono text-[9px] font-bold text-white border border-[#070B16]">
                      {node.activeAlerts}
                    </span>
                  )}
                </div>

                {/* Label tag underneath */}
                <div className="mt-1.5 flex flex-col items-center pointer-events-none">
                  <span
                    className={`whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-medium backdrop-blur-md border ${
                      isSelected
                        ? 'bg-[#17243A]/95 text-white border-[#20DDF0]/50'
                        : 'bg-[#070B16]/85 text-slate-300 border-slate-700/60'
                    }`}
                  >
                    {node.name.split(' ')[0]} {node.name.split(' ')[1] ?? ''}
                  </span>
                  <span className="mt-0.5 font-mono text-[9px] text-slate-500">
                    {NODE_LABEL[node.type]} · R:{node.riskScore}
                  </span>
                </div>
              </motion.button>
            );
          })}

          {/* Legend */}
          <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-xl border border-slate-800/90 bg-[#070B16]/88 backdrop-blur-md px-3 py-1.5 text-[10px] text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#20D6A0]" /> Healthy
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#FFB547]" /> Warning
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#FF526B]" /> Critical
            </span>
            <span className="hidden sm:flex items-center gap-1.5 text-slate-400">
              <span className="inline-block w-4 border-t border-dashed border-[#FF526B]" /> Unencrypted / Anomaly
            </span>
          </div>
        </div>

        {/* Right Node Inspector */}
        <div className="xl:col-span-4 border-t xl:border-t-0 xl:border-l border-slate-800/80 bg-[#0B1220]/90 p-5 flex flex-col">
          <AnimatePresence mode="wait">
            {selectedNode ? (
              <motion.div
                key={selectedNode.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="flex flex-col h-full"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        STATUS_STYLE[selectedNode.status].badge
                      }`}
                    >
                      {selectedNode.status === 'critical' && <AlertTriangle className="h-3 w-3" />}
                      {selectedNode.status}
                    </span>
                    <h3 className="mt-2 font-display text-base font-semibold text-white">
                      {selectedNode.name}
                    </h3>
                    <p className="font-mono text-[10px] text-slate-400 truncate mt-0.5" title={selectedNode.arn}>
                      {selectedNode.arn}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedId('')}
                    className="rounded-lg p-1 text-slate-500 hover:bg-[#17243A] hover:text-white"
                    aria-label="Clear selection"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="mt-3 text-xs text-slate-300 leading-relaxed bg-[#111B2E]/70 rounded-xl p-3 border border-slate-800">
                  {selectedNode.summary}
                </p>

                {/* Risk meter */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">AI Risk Score</span>
                    <span className={`font-mono font-bold ${STATUS_STYLE[selectedNode.status].text}`}>
                      {selectedNode.riskScore} / 100
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${selectedNode.riskScore}%`,
                        background:
                          selectedNode.status === 'critical'
                            ? 'linear-gradient(90deg, #FFB547, #FF526B)'
                            : selectedNode.status === 'warning'
                            ? 'linear-gradient(90deg, #4285FF, #FFB547)'
                            : 'linear-gradient(90deg, #20DDF0, #20D6A0)',
                      }}
                    />
                  </div>
                </div>

                {/* Telemetry grid */}
                <div className="mt-4 grid grid-cols-2 gap-2.5 text-[11px]">
                  <div className="rounded-xl bg-[#111B2E]/80 border border-slate-800 p-2.5">
                    <span className="text-slate-500 block text-[10px]">CPU / Memory</span>
                    <span className="font-mono font-semibold text-white">
                      {selectedNode.cpu}% · {selectedNode.memory}%
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#111B2E]/80 border border-slate-800 p-2.5">
                    <span className="text-slate-500 block text-[10px]">Latency / Flow</span>
                    <span className="font-mono font-semibold text-[#20DDF0]">
                      {selectedNode.latencyMs}ms · {selectedNode.throughputMbps} Mb/s
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#111B2E]/80 border border-slate-800 p-2.5">
                    <span className="text-slate-500 block text-[10px]">Compliance</span>
                    <span className="font-mono font-semibold text-slate-200">{selectedNode.compliance}</span>
                  </div>
                  <div className="rounded-xl bg-[#111B2E]/80 border border-slate-800 p-2.5">
                    <span className="text-slate-500 block text-[10px]">Monthly Cost</span>
                    <span className="font-mono font-semibold text-[#FFB547]">
                      ${selectedNode.monthlyCost.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Connected links */}
                <div className="mt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Connected Flows
                  </p>
                  <div className="space-y-1.5 max-h-[96px] overflow-y-auto pr-1">
                    {TOPOLOGY_EDGES.filter(
                      (e) => e.from === selectedNode.id || e.to === selectedNode.id
                    ).map((e, i) => {
                      const peerId = e.from === selectedNode.id ? e.to : e.from;
                      const peer = nodeMap[peerId];
                      return (
                        <div
                          key={i}
                          className="flex items-center justify-between rounded-lg bg-[#070B16]/70 border border-slate-800/80 px-2.5 py-1.5 text-[11px]"
                        >
                          <span className="flex items-center gap-1.5 text-slate-300 truncate">
                            {e.encrypted ? (
                              <Lock className="h-3 w-3 text-[#20D6A0] shrink-0" />
                            ) : (
                              <LockOpen className="h-3 w-3 text-[#FF526B] shrink-0" />
                            )}
                            <span className="truncate">{peer?.name ?? peerId}</span>
                          </span>
                          <span
                            className={`font-mono text-[10px] shrink-0 ${
                              e.anomaly ? 'text-[#FF6B81]' : 'text-[#20DDF0]'
                            }`}
                          >
                            {e.protocol}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-auto pt-4 flex items-center gap-2">
                  <button
                    onClick={() => onNavigate(selectedNode.activeAlerts > 0 ? 'threats' : 'infrastructure')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4285FF] to-[#20DDF0] px-3 py-2 text-xs font-semibold text-[#070B16] hover:brightness-110 transition-all"
                  >
                    <span>{selectedNode.activeAlerts > 0 ? 'Investigate Threats' : 'Open Telemetry'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onNavigate('sentinel-ai')}
                    className="rounded-xl border border-[#9575FF]/40 bg-[#9575FF]/15 hover:bg-[#9575FF]/25 px-3 py-2 text-xs font-semibold text-[#CBB8FF] transition-colors"
                  >
                    Ask AI
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center py-10">
                <Activity className="h-8 w-8 text-[#20DDF0]/60 mb-3" />
                <p className="text-sm font-medium text-white">Select a Cloud Asset</p>
                <p className="text-xs text-slate-400 mt-1 max-w-[220px]">
                  Click any node on the interactive topology graph to inspect risk posture and live flows.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
