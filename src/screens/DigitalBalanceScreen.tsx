import React from 'react';
import { CheckInEntity } from '../types';
import { DualChart } from '../components/DualChart';
import { calculateCorrelation } from '../services/storageService';
import {
  ArrowLeft,
  Smartphone,
  Sparkles,
  TrendingUp,
  ShieldAlert,
  Coffee,
  Moon,
  Users,
  RefreshCw,
  Radio,
  CheckCircle2,
} from 'lucide-react';
import {
  syncDeviceScreenTime,
  getAutoDeviceScreenHours,
} from '../services/deviceScreenTimeService';

interface DigitalBalanceScreenProps {
  checkIns: CheckInEntity[];
  onBack: () => void;
}

export const DigitalBalanceScreen: React.FC<DigitalBalanceScreenProps> = ({
  checkIns,
  onBack,
}) => {
  const [deviceScreen, setDeviceScreen] = React.useState<number>(() => getAutoDeviceScreenHours());
  const [isSyncing, setIsSyncing] = React.useState<boolean>(false);
  const [syncStatus, setSyncStatus] = React.useState<string>('Oturum Süresi & Günlük Kullanım Tahmini');

  const handleDeviceSync = async () => {
    setIsSyncing(true);
    try {
      const res = await syncDeviceScreenTime();
      setDeviceScreen(res.hours);
      setSyncStatus(`Tahmin güncellendi: ${res.todayActiveMinutes} dk uygulama içi oturum`);
    } finally {
      setIsSyncing(false);
    }
  };

  const avgScreen =
    checkIns.length > 0
      ? (checkIns.reduce((sum, c) => sum + c.screenHours, 0) / checkIns.length).toFixed(1)
      : deviceScreen.toFixed(1);

  const maxScreen =
    checkIns.length > 0
      ? Math.max(...checkIns.map((c) => c.screenHours), deviceScreen).toFixed(1)
      : deviceScreen.toFixed(1);

  const avgScore =
    checkIns.length > 0
      ? Math.round(checkIns.reduce((sum, c) => sum + c.score, 0) / checkIns.length)
      : 0;

  const correlation = calculateCorrelation(checkIns);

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
            Dijital Denge Analizi
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ekran alışkanlıkları ve sosyal doyum dengesi
          </p>
        </div>
      </div>

      {/* Session & Estimated Screen Time Card */}
      <div className="p-4 rounded-3xl bg-gradient-to-br from-indigo-50/90 via-slate-50 to-indigo-50/40 dark:from-indigo-950/30 dark:via-slate-900 dark:to-indigo-950/10 border border-indigo-200/80 dark:border-indigo-900/40 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100 block">
                Tahmini Günlük Ekran Kullanımı
              </span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                {syncStatus}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDeviceSync}
            disabled={isSyncing}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 flex items-center gap-1.5 transition-all shadow-xs disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Hesaplanıyor...' : 'Tahmini Yenile'}
          </button>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-indigo-100 dark:border-indigo-900/30 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Güncel Tahmini Ekran Süresi:</span>
          <span className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">
            {deviceScreen.toFixed(1)} sa / gün
          </span>
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed">
          Web tarayıcıları güvenlik nedeniyle diğer uygulamaların ekran süresini doğrudan okuyamaz; bu değer uygulama içi oturum süresi ve gün profiliyle tahmin edilir.
        </p>
      </div>

      {/* Stats 2x2 Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">Ortalama Ekran</span>
          <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {avgScreen} sa
          </div>
          <span className="text-[10px] text-slate-400">Günlük ortalama kullanım</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">En Yüksek Ekran</span>
          <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {maxScreen} sa
          </div>
          <span className="text-[10px] text-slate-400">Kayıtlı tepe süresi</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">Korelasyon (r)</span>
          <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {correlation !== null ? correlation.toFixed(2) : '—'}
          </div>
          <span className="text-[10px] text-slate-400">
            {correlation !== null && correlation > 0.3 ? 'Pozitif ilişki' : 'Dengeli / Bağımsız'}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">Ortalama Skor</span>
          <div className="text-xl font-extrabold text-orange-600 dark:text-orange-400">
            {avgScore} / 100
          </div>
          <span className="text-[10px] text-slate-400">Genel yalnızlık eğilimi</span>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Ekran Süresi ve Yalnızlık Eğrisi
        </h2>
        <DualChart checkIns={checkIns} />
      </div>

      {/* Digital Balance Micro-Habits Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
          <Sparkles className="w-5 h-5" />
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            Daha Canlı Sosyal Bağlar İçin 3 Dijital Kural
          </h3>
        </div>

        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 shrink-0">
              <Coffee className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Yemek Saatlerinde Telefonsuz Bölge
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Yemek yerken ekrana bakmak tokluk ve dinlenme hissini azaltır. Sofrayı sadece sohbete ve anın tadına ayır.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Pasif Kaydırma Yerine Aktif İletişim
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Sosyal medyada başkalarının hayatlarını sessizce izlemek yalnızlığı tetikler. Bir arkadaşına sesli mesaj göndermek bağı besler.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950 flex items-center justify-center text-amber-600 shrink-0">
              <Moon className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Uykudan Önce 45 Dakika Ekran Molası
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Gece geç saatlerde telefona bakmak sabah uyandığında içsel yorgunluk ve yalnızlık hissini artırabilir.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
