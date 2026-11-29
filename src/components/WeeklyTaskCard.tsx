import React, { useState } from 'react';
import { WeeklyTaskEntity } from '../types';
import { Check, Edit3, MessageSquareQuote, ChevronDown, ChevronUp } from 'lucide-react';

interface WeeklyTaskCardProps {
  task: WeeklyTaskEntity;
  onToggle: (taskId: number, isCompleted: boolean) => void;
  onSaveReflection: (taskId: number, reflection: string) => void;
  isCurrentDay?: boolean;
}

export function getCategoryBadgeClass(category: string): { bg: string; text: string; border: string } {
  switch (category) {
    case 'Sosyal':
      return {
        bg: 'bg-emerald-50 dark:bg-emerald-950/40',
        text: 'text-emerald-700 dark:text-emerald-300',
        border: 'border-emerald-200 dark:border-emerald-800',
      };
    case 'Dijital Detoks':
      return {
        bg: 'bg-indigo-50 dark:bg-indigo-950/40',
        text: 'text-indigo-700 dark:text-indigo-300',
        border: 'border-indigo-200 dark:border-indigo-800',
      };
    case 'Aktivite':
      return {
        bg: 'bg-amber-50 dark:bg-amber-950/40',
        text: 'text-amber-700 dark:text-amber-300',
        border: 'border-amber-200 dark:border-amber-800',
      };
    case 'İlk Adım':
    default:
      return {
        bg: 'bg-teal-50 dark:bg-teal-950/40',
        text: 'text-teal-700 dark:text-teal-300',
        border: 'border-teal-200 dark:border-teal-800',
      };
  }
}

export const WeeklyTaskCard: React.FC<WeeklyTaskCardProps> = ({
  task,
  onToggle,
  onSaveReflection,
  isCurrentDay = false,
}) => {
  const [isEditingReflection, setIsEditingReflection] = useState(false);
  const [reflectionText, setReflectionText] = useState(task.userReflection || '');
  const badgeStyle = getCategoryBadgeClass(task.category);

  const handleSave = () => {
    onSaveReflection(task.id, reflectionText);
    setIsEditingReflection(false);
  };

  return (
    <div
      className={`relative rounded-2xl p-4 transition-all duration-200 border ${
        task.isCompleted
          ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900/40'
          : isCurrentDay
          ? 'bg-white dark:bg-slate-900 border-emerald-500 shadow-sm ring-2 ring-emerald-500/20'
          : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
      }`}
    >
      {/* Top Header: Day & Category */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-md border ${
              isCurrentDay
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            {task.dayLabel}
            {isCurrentDay && ' • Bugün'}
          </span>

          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}
          >
            {task.category}
          </span>
        </div>

        {/* Checkbox Button */}
        <button
          type="button"
          onClick={() => onToggle(task.id, !task.isCompleted)}
          className={`w-7 h-7 rounded-xl flex items-center justify-center border transition-all ${
            task.isCompleted
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
              : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500 text-transparent'
          }`}
          aria-label={task.isCompleted ? 'Tamamlanan görevi geri al' : 'Görevi tamamla'}
        >
          <Check className="w-4 h-4 stroke-[3]" />
        </button>
      </div>

      {/* Task Content */}
      <div className="space-y-1">
        <h4
          className={`text-sm font-bold leading-tight ${
            task.isCompleted
              ? 'line-through text-slate-400 dark:text-slate-500'
              : 'text-slate-900 dark:text-slate-100'
          }`}
        >
          {task.title}
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {task.description}
        </p>
      </div>

      {/* Reflection Note Section */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
        {!isEditingReflection ? (
          <div className="flex items-center justify-between text-xs">
            {task.userReflection ? (
              <div className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300 italic bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl flex-1 mr-2">
                <MessageSquareQuote className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-[11px]">"{task.userReflection}"</span>
              </div>
            ) : (
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                Günün hissini cümleye dök...
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                setReflectionText(task.userReflection || '');
                setIsEditingReflection(true);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline px-1 py-0.5"
            >
              <Edit3 className="w-3 h-3" />
              {task.userReflection ? 'Düzenle' : 'Not Ekle'}
            </button>
          </div>
        ) : (
          <div className="space-y-2 mt-1">
            <textarea
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              placeholder="Bugün hissettiğin bir duyguyu veya bu adımı tamamladıktan sonraki düşünceni yaz..."
              className="w-full text-xs p-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/30 dark:bg-emerald-950/20 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              rows={2}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditingReflection(false)}
                className="text-[11px] font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 px-2.5 py-1"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="text-[11px] font-bold bg-emerald-600 text-white rounded-lg px-3 py-1 hover:bg-emerald-700"
              >
                Kaydet
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
