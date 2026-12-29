import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface SecurityGaugeProps {
  score: number;
  previousScore: number;
  grade: string;
}

export const SecurityGauge: React.FC<SecurityGaugeProps> = ({ score, previousScore, grade }) => {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1100;
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(eased * score));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  const size = 216;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 82;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.78;
  const arcLength = circumference * arcFraction;
  const dashOffset = arcLength * (1 - score / 100);
  const delta = score - previousScore;

  // Generate 36 precision tick marks around the arc
  const ticks = Array.from({ length: 37 }, (_, i) => {
    const angleDeg = 130 + (i / 36) * (360 * arcFraction);
    const rad = (angleDeg * Math.PI) / 180;
    const isMajor = i % 6 === 0;
    const r1 = isMajor ? 66 : 70;
    const r2 = 74;
    return {
      x1: cx + Math.cos(rad) * r1,
      y1: cy + Math.sin(rad) * r1,
      x2: cx + Math.cos(rad) * r2,
      y2: cy + Math.sin(rad) * r2,
      active: i / 36 <= score / 100,
      isMajor,
    };
  });

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      {/* Soft radial aura */}
      <div
        className="absolute inset-4 rounded-full blur-2xl opacity-45 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(32,221,240,0.45) 0%, rgba(66,133,255,0.22) 48%, rgba(149,117,255,0.08) 76%, transparent 100%)',
        }}
      />

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="relative z-10 overflow-visible">
        <defs>
          <linearGradient id="sg-arc" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9575FF" />
            <stop offset="45%" stopColor="#4285FF" />
            <stop offset="78%" stopColor="#20DDF0" />
            <stop offset="100%" stopColor="#20D6A0" />
          </linearGradient>
          <filter id="sg-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer subtle rotating telemetry ring */}
        <circle
          cx={cx}
          cy={cy}
          r={96}
          fill="none"
          stroke="rgba(32,221,240,0.16)"
          strokeWidth="1"
          strokeDasharray="4 8"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 ${cx} ${cy}`}
            to={`360 ${cx} ${cy}`}
            dur="46s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Precision tick marks */}
        {ticks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.active ? (t.isMajor ? '#20DDF0' : '#4285FF') : 'rgba(148,163,184,0.2)'}
            strokeWidth={t.isMajor ? 2 : 1.1}
            strokeLinecap="round"
          />
        ))}

        {/* Track Arc */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="rgba(148,163,184,0.12)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${arcLength} ${circumference}`}
          transform={`rotate(130 ${cx} ${cy})`}
        />

        {/* Animated Value Arc */}
        <motion.circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="url(#sg-arc)"
          strokeWidth="12"
          strokeLinecap="round"
          filter="url(#sg-glow)"
          strokeDasharray={`${arcLength} ${circumference}`}
          initial={{ strokeDashoffset: arcLength }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          transform={`rotate(130 ${cx} ${cy})`}
        />

        {/* Inner glossy disc */}
        <circle
          cx={cx}
          cy={cy}
          r={58}
          fill="rgba(7,11,22,0.75)"
          stroke="rgba(66,133,255,0.2)"
          strokeWidth="1"
        />
      </svg>

      {/* Center Readout */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#20DDF0]/90">
          Score
        </span>
        <div className="flex items-baseline gap-0.5 leading-none mt-1">
          <span className="font-display text-5xl font-bold text-white tabular-nums tracking-tight">
            {displayScore}
          </span>
          <span className="text-xs font-mono text-slate-400">/100</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <span className="rounded-md bg-[#20D6A0]/15 border border-[#20D6A0]/35 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#3BE2B0]">
            Grade {grade}
          </span>
          <span className="font-mono text-[10px] font-semibold text-[#20DDF0]">
            {delta >= 0 ? `+${delta}` : delta} pts
          </span>
        </div>
      </div>
    </div>
  );
};
