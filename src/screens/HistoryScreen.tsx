import React, { useState } from 'react';
import { CheckInEntity } from '../types';
import { getScoreColor } from '../components/ScoreRing';
import { formatWeekLabel } from '../services/storageService';
import {
  ArrowLeft,
  ChevronRight,
  Trash2,
  Smartphone,
} from 'lucide-react';

interface HistoryScreenProps {
  checkIns: CheckInEntity[];
  onBack: () => void;
  onSelectCheckIn: (checkIn: CheckInEntity) => void;
  onDeleteCheckIn: (id: number) => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  checkIns,
  onBack,
  onSelectCheckIn,
  onDeleteCheckIn,
}) => {
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
          aria-label="Geri dön"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
            Geçmiş Ölçümler
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Toplam {checkIns.length} kayıtlı değerlendirme
          </p>
        </div>
      </div>

      {/* List */}
      {checkIns.length > 0 ? (
        <div className="space-y-3">
          {checkIns.map((item) => {
            const scoreColor = getScoreColor(item.score);
            const isPendingDelete = pendingDeleteId === item.id;

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 transition-all"
              >
                <div
                  onClick={() => onSelectCheckIn(item)}
                  className="flex items-center justify-between hover:opacity-90 cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-12 h-12 rounded-2xl flex flex-col items-center justify-center border font-extrabold text-sm"
                      style={{
                        color: scoreColor,
                        backgroundColor: `${scoreColor}15`,
                        borderColor: `${scoreColor}30`,
                      }}
                    >
                      <span>{item.score}</span>
                      <span className="text-[9px] font-semibold text-slate-400">puan</span>
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {formatWeekLabel(item.weekString)}
                        </h4>
                        {item.isDemo && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                            Demo
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold" style={{ color: scoreColor }}>
                        {item.levelLabel}
                      </p>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-0.5">
                        <span className="flex items-center gap-1">
                          <Smartphone className="w-3 h-3 text-indigo-500" />
                          {item.screenHours} sa/gün
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPendingDeleteId(isPendingDelete ? null : item.id);
                      }}
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Sil"
                      aria-label={`${formatWeekLabel(item.weekString)} ölçümünü sil`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                  </div>
                </div>

                {isPendingDelete && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-2xl border border-rose-200 dark:border-rose-900 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                      Bu ölçüm silinsin mi?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(null)}
                        className="px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300"
                      >
                        Vazgeç
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteCheckIn(item.id);
                          setPendingDeleteId(null);
                        }}
                        className="px-3 py-1 text-xs font-bold bg-rose-600 text-white rounded-lg hover:bg-rose-700"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-sm text-slate-500">Kayıtlı ölçüm bulunamadı.</p>
        </div>
      )}
    </div>
  );
};
