import React from 'react';
import { CheckInEntity } from '../types';
import { formatWeekLabel } from '../services/storageService';
import { getScoreColor } from './ScoreRing';

interface DualChartProps {
  checkIns: CheckInEntity[];
  formatWeek?: (week: string) => string;
}

export const DualChart: React.FC<DualChartProps> = ({
  checkIns,
  formatWeek = formatWeekLabel,
}) => {
  const items = [...checkIns].slice(0, 7).reverse();

  if (items.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-slate-400">
        Henüz yeterli grafik verisi bulunmuyor.
      </div>
    );
  }

  // Max values for scaling
  const maxScreen = Math.max(...items.map((i) => i.screenHours), 8);

  return (
    <div className="w-full space-y-3">
      {/* Legend */}
      <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-orange-500 inline-block" />
          <span>Yalnızlık Skoru (0-100)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" />
          <span>Ekran Süresi (saat)</span>
        </div>
      </div>

      {/* Bar Chart Container */}
      <div className="relative h-44 w-full pt-4 pb-6 flex items-end justify-between border-b border-slate-200 dark:border-slate-800 px-2">
        {/* Background Grid Lines */}
        <div className="absolute inset-x-0 top-4 h-[1px] bg-slate-100 dark:bg-slate-800" />
        <div className="absolute inset-x-0 top-1/2 h-[1px] bg-slate-100 dark:bg-slate-800" />

        {items.map((item) => {
          const scorePercent = Math.min(100, Math.max(8, item.score));
          const screenPercent = Math.min(100, Math.max(8, (item.screenHours / maxScreen) * 100));
          const barColor = getScoreColor(item.score);

          return (
            <div key={item.id} className="flex-1 flex flex-col items-center group relative max-w-[64px]">
              {/* Tooltip on Hover */}
              <div className="opacity-0 group-hover:opacity-100 pointer-events-none absolute -top-10 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-lg whitespace-nowrap z-10 transition-opacity">
                <div>Skor: {item.score}</div>
                <div>Ekran: {item.screenHours} sa</div>
              </div>

              {/* Bars Pair */}
              <div className="w-full h-28 flex items-end justify-center gap-1.5">
                {/* Score Bar */}
                <div
                  className="w-3 rounded-t transition-all duration-500"
                  style={{
                    height: `${scorePercent}%`,
                    backgroundColor: barColor,
                  }}
                  title={`Yalnızlık Skoru: ${item.score}`}
                />
                {/* Screen Time Bar */}
                <div
                  className="w-3 bg-indigo-500/80 rounded-t transition-all duration-500"
                  style={{
                    height: `${screenPercent}%`,
                  }}
                  title={`Ekran Süresi: ${item.screenHours} sa`}
                />
              </div>

              {/* X-axis Week Label */}
              <div className="absolute -bottom-6 text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate w-full text-center">
                {formatWeek(item.weekString)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
