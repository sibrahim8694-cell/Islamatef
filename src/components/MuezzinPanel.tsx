import React from 'react';
import {
  Bell,
  BellOff,
  Play,
  Square,
  Loader2,
  Volume2,
  Check,
  BellRing,
} from 'lucide-react';
import {
  AFTER_ADHAN_DUA,
  MUEZZINS,
  OBLIGATORY_PRAYERS,
  getMuezzinById,
} from '../lib/adhanData';
import { PRAYER_LABELS } from '../lib/egyptPrayer';
import { useAdhan } from '../context/AdhanContext';

export const MuezzinPanel: React.FC = () => {
  const {
    settings,
    updateSettings,
    togglePrayerAlert,
    isAdhanPlaying,
    isAdhanLoading,
    playingMuezzin,
    playAdhan,
    stopAdhan,
    requestNotificationPermission,
  } = useAdhan();

  const regularMuezzins = MUEZZINS.filter(m => !m.isFajr);
  const fajrMuezzins = MUEZZINS.filter(m => m.isFajr);
  const selectedMuezzin = getMuezzinById(settings.selectedMuezzinId);
  const selectedFajrMuezzin = getMuezzinById(settings.fajrMuezzinId);

  const isPreviewing = (id: string) =>
    playingMuezzin?.id === id && (isAdhanPlaying || isAdhanLoading);

  return (
    <div className="space-y-8" dir="rtl">
      {/* Master Control Card */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                settings.enabled
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {settings.enabled ? <BellRing size={20} /> : <BellOff size={20} />}
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                المؤذن والتنبيه التلقائي بالأذان
              </h2>
              <p className="text-xs text-slate-500">
                {settings.enabled
                  ? `مفعّل الآن · المؤذن: ${selectedMuezzin.nameAr}`
                  : 'معطّل حالياً — فعّله لينطلق الأذان تلقائياً عند دخول وقت الصلاة'}
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
            يعمل التنبيه الصوتي أثناء فتح التطبيق والتنقل بين أقسامه، ويستخدم أذان الفجر المخصص تلقائياً عند صلاة الفجر.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => updateSettings({ enabled: !settings.enabled })}
            className={`min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-press ${
              settings.enabled
                ? 'bg-slate-900 hover:bg-slate-800 text-white'
                : 'bg-emerald-700 hover:bg-emerald-800 text-white'
            }`}
          >
            {settings.enabled ? <BellOff size={16} /> : <Bell size={16} />}
            <span>{settings.enabled ? 'إيقاف الأذان التلقائي' : 'تفعيل الأذان التلقائي'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              isPreviewing(selectedMuezzin.id)
                ? stopAdhan()
                : playAdhan(selectedMuezzin.id)
            }
            className="min-h-[44px] px-4 py-2.5 bg-amber-100 hover:bg-amber-200 text-amber-950 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-press"
          >
            {isPreviewing(selectedMuezzin.id) ? (
              isAdhanLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Square size={14} className="fill-current" />
              )
            ) : (
              <Play size={15} className="fill-current" />
            )}
            <span>{isPreviewing(selectedMuezzin.id) ? 'إيقاف التجربة' : 'تجربة الأذان'}</span>
          </button>

          <button
            type="button"
            onClick={requestNotificationPermission}
            className="min-h-[44px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bell size={15} />
            <span>
              {settings.notificationsEnabled ? 'الإشعارات مفعّلة' : 'تفعيل الإشعارات'}
            </span>
          </button>
        </div>
      </section>

      {/* Volume + Per-Prayer Toggles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Per-prayer alert switches */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <h3 className="text-sm font-extrabold text-slate-900 mb-4">
            الصلوات المفعّل لها الأذان
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {OBLIGATORY_PRAYERS.map(key => {
              const active = settings.prayers[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => togglePrayerAlert(key)}
                  aria-pressed={active}
                  className={`min-h-[56px] px-3 py-2.5 rounded-xl border text-center transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    active
                      ? 'bg-emerald-50 border-emerald-600/50 text-emerald-950'
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-sm font-bold">{PRAYER_LABELS[key]}</span>
                  <span className="text-[11px] font-semibold flex items-center gap-1">
                    {active ? (
                      <>
                        <Bell size={11} className="text-emerald-700" />
                        <span className="text-emerald-700">مفعّل</span>
                      </>
                    ) : (
                      <>
                        <BellOff size={11} />
                        <span>صامت</span>
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Adhan Volume Slider */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-center gap-3">
          <div className="flex items-center justify-between">
            <label htmlFor="adhan-volume-range" className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Volume2 size={17} className="text-emerald-700" />
              <span>مستوى صوت المؤذن</span>
            </label>
            <span className="text-sm font-mono tabular-nums font-bold text-slate-700">
              {Math.round(settings.volume * 100)}%
            </span>
          </div>
          <input
            id="adhan-volume-range"
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={settings.volume}
            onChange={e => updateSettings({ volume: parseFloat(e.target.value) })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-700"
          />
          <p className="text-xs text-slate-500">
            يُحفظ مستوى الصوت تلقائياً مع المؤذن المختار لكل صلاة.
          </p>
        </section>
      </div>

      {/* Fajr Muezzin Picker */}
      <section className="space-y-3">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">مؤذن صلاة الفجر</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            يتضمن نداء «الصلاة خير من النوم» ويُشغّل تلقائياً في وقت الفجر
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {fajrMuezzins.map(m => {
            const isSelected = selectedFajrMuezzin.id === m.id;
            const previewing = isPreviewing(m.id);
            return (
              <div
                key={m.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                  isSelected
                    ? 'bg-emerald-50/80 border-emerald-600/50'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => updateSettings({ fajrMuezzinId: m.id })}
                  className="flex-1 min-w-0 text-right cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900 truncate">
                      {m.nameAr}
                    </span>
                    {isSelected && <Check size={15} className="text-emerald-700 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {m.originAr} · {m.styleAr}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => (previewing ? stopAdhan() : playAdhan(m.id))}
                  className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    previewing
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                  aria-label={previewing ? `إيقاف ${m.nameAr}` : `استماع إلى ${m.nameAr}`}
                >
                  {previewing ? (
                    isAdhanLoading ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Square size={14} className="fill-current" />
                    )
                  ) : (
                    <Play size={16} className="fill-current mr-0.5" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Muezzin Catalog */}
      <section className="space-y-3">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">
            اختر صوت المؤذن للصلوات الخمس
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            تسجيلات أصلية وموثقة لأعلام دولة التلاوة المصرية والحرمين الشريفين والمسجد الأقصى
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {regularMuezzins.map(m => {
            const isSelected = selectedMuezzin.id === m.id;
            const previewing = isPreviewing(m.id);
            return (
              <div
                key={m.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                  isSelected
                    ? 'bg-emerald-50/80 border-emerald-600/50'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => updateSettings({ selectedMuezzinId: m.id })}
                  className="flex-1 min-w-0 text-right cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900 truncate">
                      {m.nameAr}
                    </span>
                    {isSelected && <Check size={15} className="text-emerald-700 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {m.originAr} · {m.styleAr}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => (previewing ? stopAdhan() : playAdhan(m.id))}
                  className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    previewing
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                  aria-label={previewing ? `إيقاف ${m.nameAr}` : `استماع إلى ${m.nameAr}`}
                >
                  {previewing ? (
                    isAdhanLoading ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Square size={14} className="fill-current" />
                    )
                  ) : (
                    <Play size={16} className="fill-current mr-0.5" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* After-Adhan Dua */}
      <section className="pt-6 border-t border-slate-200">
        <h3 className="text-sm font-extrabold text-slate-900 mb-2">
          دعاء ما بعد الأذان
        </h3>
        <p className="text-base sm:text-lg font-bold text-slate-800 leading-loose max-w-3xl">
          «{AFTER_ADHAN_DUA}»
        </p>
      </section>
    </div>
  );
};
