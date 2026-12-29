import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  size?: number;
}

/**
 * Original CloudSentinel AI emblem combining:
 * 1. Shield silhouette (cybersecurity perimeter)
 * 2. Inner cloud arc (multi-cloud infrastructure)
 * 3. Glowing neural network nodes & edges (AI intelligence)
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, size = 38 }) => {
  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className="relative flex items-center justify-center shrink-0"
        style={{ width: size, height: size }}
      >
        <div
          className="absolute inset-0 rounded-xl blur-md opacity-60"
          style={{
            background:
              'radial-gradient(circle, rgba(32,221,240,0.45) 0%, rgba(66,133,255,0.25) 55%, transparent 78%)',
          }}
        />
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10"
          aria-label="CloudSentinel AI Logo"
        >
          <defs>
            <linearGradient id="cs-shield-grad" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#20DDF0" />
              <stop offset="52%" stopColor="#4285FF" />
              <stop offset="100%" stopColor="#9575FF" />
            </linearGradient>
            <linearGradient id="cs-shield-bg" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#13233D" />
              <stop offset="100%" stopColor="#091020" />
            </linearGradient>
            <linearGradient id="cs-cloud-grad" x1="13" y1="18" x2="35" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#20DDF0" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#9575FF" stopOpacity="0.95" />
            </linearGradient>
          </defs>

          {/* Outer Shield */}
          <path
            d="M24 3.5L7.5 10.2V22.4C7.5 32.8 14.5 41.2 24 44.5C33.5 41.2 40.5 32.8 40.5 22.4V10.2L24 3.5Z"
            fill="url(#cs-shield-bg)"
            stroke="url(#cs-shield-grad)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />

          {/* Inner Cyber Rim */}
          <path
            d="M24 7.8L11.2 13V22.1C11.2 30.2 16.5 36.9 24 39.8C31.5 36.9 36.8 30.2 36.8 22.1V13L24 7.8Z"
            stroke="#4285FF"
            strokeOpacity="0.26"
            strokeWidth="1"
          />

          {/* Cloud Contour */}
          <path
            d="M17.2 28.4H31.2C33.4 28.4 35.1 26.7 35.1 24.5C35.1 22.5 33.6 20.9 31.7 20.7C31.1 17.5 28.3 15.1 25 15.1C21.3 15.1 18.4 17.9 18.2 21.5C15.9 21.7 14.1 23.5 14.1 25.7C14.1 27.2 15.5 28.4 17.2 28.4Z"
            stroke="url(#cs-cloud-grad)"
            strokeWidth="1.6"
            fill="rgba(32, 221, 240, 0.08)"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* AI Neural Network Edges */}
          <path
            d="M19.5 24.6L24.2 19.6L29.1 24.2L24.2 33.1L19.5 24.6Z"
            stroke="#20DDF0"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
          <path
            d="M19.5 24.6H29.1M24.2 19.6V33.1"
            stroke="#9575FF"
            strokeWidth="1.1"
            strokeOpacity="0.7"
          />

          {/* AI Neural Nodes */}
          <circle cx="24.2" cy="19.6" r="2" fill="#20DDF0" />
          <circle cx="19.5" cy="24.6" r="1.8" fill="#4285FF" />
          <circle cx="29.1" cy="24.2" r="1.8" fill="#9575FF" />
          <circle cx="24.2" cy="33.1" r="2.1" fill="#20D6A0" />
          <circle cx="24.2" cy="24.5" r="1.4" fill="#FFFFFF" />
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-[15px] font-bold tracking-[0.06em] text-white">
              CLOUDSENTINEL
            </span>
            <span className="rounded px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-[#20DDF0]/15 text-[#20DDF0] border border-[#20DDF0]/30">
              AI
            </span>
          </div>
          <span className="text-[10px] text-slate-400 tracking-[0.08em] uppercase mt-1">
            Security Command Center
          </span>
        </div>
      )}
    </div>
  );
};
