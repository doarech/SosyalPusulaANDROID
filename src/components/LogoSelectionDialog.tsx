import React from 'react';
import { LogoConcept } from '../types';
import { Check, X, Palette } from 'lucide-react';

export const LOGO_CONCEPTS: LogoConcept[] = [
  {
    id: 1,
    title: '1. Konsept: Orman Yeşili & İkiz İbre Pusula (Yeni Resmi Logo)',
    subtitle: 'Denge, Dinginlik ve Organik Yön Bulma',
    description: 'Kullanıcı tasarımı: Derin zümrüt zemin üzerinde sonsuzluk formunda yaprak ibresi ve sıcak terracota odak noktası. Sosyal Pusula\'nın modern, sakin ve dingin yeni görsel kimliği.',
    tags: ['Orman Yeşili', 'Sonsuzluk İbresi', 'Modern Minimalist'],
    imageSrc: '/ic_concept_1.png',
  },
  {
    id: 2,
    title: '2. Konsept: Sosyal Ağ & Takımyıldızı',
    subtitle: 'Topluluk, Bağlantı ve Aidiyet',
    description: 'Birbirine bağlanan insan ve dostluk düğüm noktaları, altın sarısı ve turkuaz tonlarında modern pusula. Kimsenin yalnız olmadığını hatırlatır.',
    tags: ['Turkuaz', 'Altın Sarısı', 'Topluluk'],
    imageSrc: '/ic_concept_2.png',
  },
  {
    id: 3,
    title: '3. Konsept: Huzur Yaprağı & Pusula',
    subtitle: 'Dijital Denge, Dinginlik ve Detoks',
    description: 'Kuzey yönünü gösteren iğnesi taze bir yeşil yaprağa dönüşen, zihinsel berraklığı ve ekran-hayat dengesini simgeleyen minimalist tasarım.',
    tags: ['Adaçayı Yeşili', 'Safir Mavisi', 'Dinginlik'],
    imageSrc: '/ic_concept_3.png',
  },
];

interface LogoSelectionDialogProps {
  isOpen: boolean;
  selectedLogoId: number;
  isDarkMode?: boolean;
  onSelectLogo: (id: number) => void;
  onClose: () => void;
}

export const LogoSelectionDialog: React.FC<LogoSelectionDialogProps> = ({
  isOpen,
  selectedLogoId,
  isDarkMode = false,
  onSelectLogo,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                Logo Tasarımı Seçimi
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                3 özel görsel konseptten birini seçin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of Concepts */}
        <div className="overflow-y-auto py-4 space-y-4 flex-1 pr-1">
          {LOGO_CONCEPTS.map((concept) => {
            const isSelected = concept.id === selectedLogoId;

            return (
              <div
                key={concept.id}
                onClick={() => onSelectLogo(concept.id)}
                className={`cursor-pointer rounded-2xl p-4 border transition-all ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 shadow-sm ring-2 ring-emerald-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex gap-4 items-start">
                  {/* Visual Concept Image */}
                  <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-900 shrink-0 shadow-md border border-slate-200 dark:border-slate-800">
                    <img
                      src={concept.id === 1 && isDarkMode ? '/ic_app_logo_dark.jpeg' : concept.imageSrc}
                      alt={concept.title}
                      className={`w-full h-full object-cover ${concept.id === 1 ? 'scale-[1.18]' : ''}`}
                    />
                    {isSelected && (
                      <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 space-y-1">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {concept.title}
                    </h4>
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {concept.subtitle}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                      {concept.description}
                    </p>
                  </div>
                </div>

                {/* Tags and Action */}
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    {concept.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-200/60 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectLogo(concept.id);
                    }}
                    className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${
                      isSelected
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white'
                    }`}
                  >
                    {isSelected ? 'Aktif Logo' : 'Seç'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
          >
            Tamamla ve Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
