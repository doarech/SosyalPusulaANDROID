import React from 'react';

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

export function getScoreColor(score: number): string {
  if (score >= 76) return '#DC2626'; // Red - Severe
  if (score >= 51) return '#EA580C'; // Orange - High
  if (score >= 26) return '#D97706'; // Amber - Medium
  return '#059669'; // Emerald - Low / Good
}

export function getScoreBgColor(score: number): string {
  if (score >= 76) return 'rgba(220, 38, 38, 0.15)';
  if (score >= 51) return 'rgba(234, 88, 12, 0.15)';
  if (score >= 26) return 'rgba(217, 119, 6, 0.15)';
  return 'rgba(5, 150, 105, 0.15)';
}

export const ScoreRing: React.FC<ScoreRingProps> = ({
  score,
  size = 140,
  strokeWidth = 10,
  showLabel = true,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.min(100, Math.max(0, score));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;
  const color = getScoreColor(score);

  return (
    <div className="relative inline-flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg]">
        {/* Background Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-slate-800"
          fill="transparent"
        />
        {/* Animated Progress Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
        />
      </svg>

      {/* Center Label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-black tracking-tight" style={{ color }}>
          {clampedScore}
        </span>
        {showLabel && (
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            / 100 Puan
          </span>
        )}
      </div>
    </div>
  );
};
