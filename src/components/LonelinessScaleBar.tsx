import React from 'react';
import { getScoreColor } from './ScoreRing';

interface LonelinessScaleBarProps {
  score?: number;
  interactive?: boolean;
}

export const LonelinessScaleBar: React.FC<LonelinessScaleBarProps> = ({ score }) => {
  const clampedScore = score !== undefined ? Math.min(100, Math.max(0, score)) : undefined;

  return (
    <div className="w-full space-y-2">
      {/* 4 Segment Gradient/Bar */}
      <div className="relative w-full h-3 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 flex">
        <div className="h-full w-1/4 bg-emerald-500" title="0 - 25: Düşük Yalnızlık (İyi)" />
        <div className="h-full w-1/4 bg-amber-500" title="26 - 50: Orta Seviye" />
        <div className="h-full w-1/4 bg-orange-500" title="51 - 75: Yüksek Yalnızlık" />
        <div className="h-full w-1/4 bg-red-500" title="76 - 100: Şiddetli Yalnızlık" />

        {/* Current score pointer marker */}
        {clampedScore !== undefined && (
          <div
            className="absolute top-0 bottom-0 w-2.5 bg-white border-2 border-slate-900 shadow-md rounded-full -translate-x-1/2 transition-all duration-500"
            style={{ left: `${clampedScore}%` }}
          />
        )}
      </div>

      {/* Segment Labels */}
      <div className="flex justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">0-25 Düşük</span>
        <span className="text-amber-600 dark:text-amber-400 font-semibold">26-50 Orta</span>
        <span className="text-orange-600 dark:text-orange-400 font-semibold">51-75 Yüksek</span>
        <span className="text-red-600 dark:text-red-400 font-semibold">76-100 Şiddetli</span>
      </div>
    </div>
  );
};
