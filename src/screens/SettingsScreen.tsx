import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  History,
  Smartphone,
  Palette,
  Quote,
  Moon,
  Sun,
  Trash2,
  ShieldCheck,
  Info,
} from 'lucide-react';
import { LogoSelectionDialog, LOGO_CONCEPTS } from '../components/LogoSelectionDialog';

interface SettingsScreenProps {
  onBack: () => void;
  onNavigateToHistory: () => void;
  onNavigateToDigitalBalance: () => void;
  isDarkTheme: boolean;
  onToggleDarkMode: () => void;
  showMotivationCard: boolean;
  onToggleMotivationCard: (show: boolean) => void;
  selectedLogoId: number;
  onSelectLogo: (id: number) => void;
  onDeleteDemoData: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onBack,
  onNavigateToHistory,
  onNavigateToDigitalBalance,
  isDarkTheme,
  onToggleDarkMode,
  showMotivationCard,
  onToggleMotivationCard,
  selectedLogoId,
  onSelectLogo,
  onDeleteDemoData,
}) => {
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const selectedConcept =
    LOGO_CONCEPTS.find((c) => c.id === selectedLogoId) || LOGO_CONCEPTS[0];

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
            Ayarlar & Veriler
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kişiselleştirme, geçmiş ve gizlilik ayarları
          </p>
        </div>
      </div>

      {/* Section 1: Kayıtlar & Analizler */}
      <div className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block px-1">
          Kayıtlar & Özel Analizler
        </span>

        <div className="space-y-2">
          <button
            type="button"
            onClick={onNavigateToHistory}
            className="w-full bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between hover:border-emerald-500/50 transition-all text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <History className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Geçmiş Ölçümler
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tüm haftalık değerlendirme raporlarını ve skorları incele
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-600 transition-colors" />
          </button>

          <button
            type="button"
            onClick={onNavigateToDigitalBalance}
            className="w-full bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between hover:border-indigo-500/50 transition-all text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Dijital Denge Analizi
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Telefon kullanımının yalnızlık hissin üzerindeki etkisini izle
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 transition-colors" />
          </button>
        </div>
      </div>

      {/* Section 2: Görsel & Deneyim Tercihleri */}
      <div className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block px-1">
          Görsel & Deneyim Tercihleri
        </span>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-100 dark:divide-slate-800">
          {/* Logo Concept Selection */}
          <div
            onClick={() => setIsLogoModalOpen(true)}
            className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-t-3xl transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xs shrink-0">
                <img
                  src={selectedConcept.id === 1 && isDarkTheme ? '/ic_app_logo_dark.jpeg' : selectedConcept.imageSrc}
                  alt={selectedConcept.title}
                  className={`w-full h-full object-cover ${selectedConcept.id === 1 ? 'scale-[1.18]' : ''}`}
                />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Logo Tasarımı Seçimi
                </h3>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  {selectedConcept.title}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-xl">
              Değiştir
            </span>
          </div>

          {/* Motivation Quote Toggle */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <Quote className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Günün İlham Kartı
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ana sayfada motivasyon sözü göster
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={showMotivationCard}
                onChange={(e) => onToggleMotivationCard(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>

          {/* Dark Mode Toggle */}
          <div className="p-4 flex items-center justify-between rounded-b-3xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                {isDarkTheme ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Koyu Tema
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Göz yormayan gece renk paleti
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isDarkTheme}
                onChange={onToggleDarkMode}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Section 3: Veri Yönetimi */}
      <div className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 block px-1">
          Veri Yönetimi
        </span>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Örnek / Demo Verilerini Temizle
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Uygulamayı sıfırdan kendi gerçek verilerinle kullanmak istersen test kayıtlarını silebilirsin.
              </p>
            </div>
          </div>

          {!showDeleteConfirm ? (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="py-2.5 px-4 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 hover:bg-rose-100 flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Demo Verileri Temizle
            </button>
          ) : (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-2xl border border-rose-200 dark:border-rose-900 space-y-2">
              <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                Demo veriler silinsin mi? Bu işlem geri alınamaz.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteDemoData();
                    setShowDeleteConfirm(false);
                  }}
                  className="px-3 py-1.5 text-xs font-bold bg-rose-600 text-white rounded-lg hover:bg-rose-700"
                >
                  Evet, Temizle
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 4: Hakkında & Sorumluluk Reddi */}
      <div className="bg-slate-100 dark:bg-slate-900/60 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-2 text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-bold">
          <Info className="w-4 h-4 text-emerald-600" />
          <span>Sosyal Pusula v1.0 • Yapay Zeka Destekli Rehber</span>
        </div>
        <p>
          Sosyal Pusula, bireylerin kendi sosyal refahlarını ve dijital alışkanlıklarını şefkatle fark etmeleri için tasarlanmıştır. Bu uygulama klinik veya tıbbi bir teşhis aracı değildir.
        </p>
      </div>

      {/* Logo Modal */}
      <LogoSelectionDialog
        isOpen={isLogoModalOpen}
        selectedLogoId={selectedLogoId}
        isDarkMode={isDarkTheme}
        onSelectLogo={(id) => {
          onSelectLogo(id);
          setIsLogoModalOpen(false);
        }}
        onClose={() => setIsLogoModalOpen(false)}
      />
    </div>
  );
};
