import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Sunrise,
  Sun,
  SunMedium,
  Sunset,
  Moon,
  MoonStar,
  Calendar,
  Clock,
  ChevronRight,
  ChevronLeft,
  Check,
  RefreshCw,
  Share2,
  Bell,
  BellOff,
  Volume2,
} from 'lucide-react';
import { toast } from 'sonner';
import { EgyptLocationPicker } from '../components/EgyptLocationPicker';
import { MuezzinPanel } from '../components/MuezzinPanel';
import { useAdhan } from '../context/AdhanContext';
import { getMuezzinById } from '../lib/adhanData';
import {
  DailyPrayerData,
  LocationState,
  Madhab,
  MonthlyPrayerDay,
  PRAYER_LABELS,
  PRAYER_ORDER,
  PrayerKey,
  EGYPT_TIMEZONE,
  fetchDailyPrayerTimes,
  fetchMonthlyPrayerSchedule,
  formatCountdown,
  formatDisplayTime,
  getCairoNowParts,
  getLocalMonthlyPrayerSchedule,
  getNextPrayerInfo,
  loadSavedLocation,
  loadSavedMadhab,
  loadSavedTimeFormat,
  saveMadhab,
  saveTimeFormat,
} from '../lib/egyptPrayer';

const PRAYER_ICONS: Record<PrayerKey, React.ReactNode> = {
  Fajr: <MoonStar size={19} />,
  Sunrise: <Sunrise size={19} />,
  Dhuhr: <Sun size={19} />,
  Asr: <SunMedium size={19} />,
  Maghrib: <Sunset size={19} />,
  Isha: <Moon size={19} />,
};

const PRAYER_DESCRIPTIONS: Record<PrayerKey, string> = {
  Fajr: 'بداية وقت الصبح',
  Sunrise: 'نهاية وقت الفجر',
  Dhuhr: 'زوال الشمس',
  Asr: 'العصر الشرعي',
  Maghrib: 'غروب الشمس',
  Isha: 'غياب الشفق',
};

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export default function PrayerTimesPage() {
  const [location, setLocation] = useState<LocationState>(() => loadSavedLocation());
  const [madhab, setMadhab] = useState<Madhab>(() => loadSavedMadhab());
  const [timeFormat, setTimeFormat] = useState<'12h' | '24h'>(() => loadSavedTimeFormat());
  const [activeView, setActiveView] = useState<'today' | 'muezzin' | 'month'>('today');
  const { settings: adhanSettings, togglePrayerAlert } = useAdhan();
  const activeMuezzin = getMuezzinById(adhanSettings.selectedMuezzinId);

  const [dailyData, setDailyData] = useState<DailyPrayerData | null>(null);
  const [isLoadingDaily, setIsLoadingDaily] = useState(true);

  const [nowTick, setNowTick] = useState<Date>(() => new Date());

  const initialCairo = useMemo(() => getCairoNowParts(new Date()), []);
  const [monthYear, setMonthYear] = useState<{ year: number; month: number }>({
    year: initialCairo.year,
    month: initialCairo.month,
  });
  const [monthlySchedule, setMonthlySchedule] = useState<MonthlyPrayerDay[]>([]);
  const [isLoadingMonth, setIsLoadingMonth] = useState(false);

  // Live 1-second clock tick for countdown and Cairo local clock
  useEffect(() => {
    const id = setInterval(() => setNowTick(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Load daily prayer times whenever location or madhab changes
  const loadDaily = useCallback(async () => {
    setIsLoadingDaily(true);
    try {
      const data = await fetchDailyPrayerTimes(location, madhab, new Date());
      setDailyData(data);
    } finally {
      setIsLoadingDaily(false);
    }
  }, [location, madhab]);

  useEffect(() => {
    loadDaily();
  }, [loadDaily]);

  // Automatically refresh if Cairo calendar date rolls over at midnight
  const currentCairo = getCairoNowParts(nowTick);
  useEffect(() => {
    if (dailyData && dailyData.dateKey !== currentCairo.dateKey) {
      loadDaily();
    }
  }, [currentCairo.dateKey, dailyData, loadDaily]);

  // Load monthly timetable when user opens the Month tab or navigates months
  useEffect(() => {
    if (activeView !== 'month') return;
    let active = true;
    // Instant local render first for zero latency
    setMonthlySchedule(
      getLocalMonthlyPrayerSchedule(monthYear.year, monthYear.month, location, madhab)
    );
    setIsLoadingMonth(true);
    fetchMonthlyPrayerSchedule(monthYear.year, monthYear.month, location, madhab)
      .then(list => {
        if (active) setMonthlySchedule(list);
      })
      .finally(() => {
        if (active) setIsLoadingMonth(false);
      });
    return () => {
      active = false;
    };
  }, [activeView, monthYear.year, monthYear.month, location, madhab]);

  const nextPrayer = useMemo(() => {
    if (!dailyData) return null;
    return getNextPrayerInfo(dailyData.times, nowTick);
  }, [dailyData, nowTick]);

  const handleMadhabChange = (next: Madhab) => {
    setMadhab(next);
    saveMadhab(next);
  };

  const handleFormatChange = (next: '12h' | '24h') => {
    setTimeFormat(next);
    saveTimeFormat(next);
  };

  const shiftMonth = (delta: number) => {
    setMonthYear(prev => {
      let m = prev.month + delta;
      let y = prev.year;
      if (m < 1) {
        m = 12;
        y -= 1;
      } else if (m > 12) {
        m = 1;
        y += 1;
      }
      return { year: y, month: m };
    });
  };

  const handleShareSchedule = async () => {
    if (!dailyData) return;
    const lines = [
      `مواقيت الصلاة اليوم في ${location.nameAr} (${dailyData.hijriLabelAr})`,
      ...PRAYER_ORDER.map(k => {
        const f = formatDisplayTime(dailyData.times[k], timeFormat);
        return `${PRAYER_LABELS[k]}: ${f.main}${f.suffix ? ' ' + f.suffix : ''}`;
      }),
      'وفق الهيئة المصرية العامة للمساحة · بوابة إسلام',
    ];
    const text = lines.join('\n');
    if (navigator.share) {
      try {
        await navigator.share({ title: `مواقيت الصلاة - ${location.nameAr}`, text });
      } catch {
        // cancelled
      }
    } else {
      navigator.clipboard?.writeText(text);
      toast.success('تم نسخ مواقيت الصلاة اليوم لمشاركتها');
    }
  };

  const cairoClockLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-EG', {
        timeZone: EGYPT_TIMEZONE,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: timeFormat === '12h',
      }).format(nowTick);
    } catch {
      return '';
    }
  }, [nowTick, timeFormat]);

  const nextTimeFormatted = nextPrayer
    ? formatDisplayTime(nextPrayer.nextTime24, timeFormat)
    : null;

  return (
    <div className="space-y-6 pb-16" dir="rtl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
            مواقيت الصلاة في مصر
          </h1>
          <p className="text-sm text-slate-600 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>توقيت القاهرة</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums text-slate-700" dir="ltr">
              {cairoClockLabel}
            </span>
            {dailyData && (
              <>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>{dailyData.hijriLabelAr}</span>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleShareSchedule}
            className="min-h-[44px] px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share2 size={16} />
            <span>مشاركة المواقيت</span>
          </button>
          <button
            type="button"
            onClick={loadDaily}
            disabled={isLoadingDaily}
            className="min-h-[44px] min-w-[44px] bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-700 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label="تحديث المواقيت"
            title="تحديث المواقيت"
          >
            <RefreshCw size={16} className={isLoadingDaily ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Single Dominant Visual Anchor: Next Prayer Countdown Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-[#08382c] to-slate-950 text-white p-6 sm:p-8 lg:p-10 shadow-xl">
        {/* Subtle Architectural Star Grid */}
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(245,213,142,0.9) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          {/* Next Prayer Identity */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-emerald-200/90">
              <span className="font-semibold text-amber-200">{location.nameAr}</span>
              <span aria-hidden="true" className="text-emerald-500/70">·</span>
              <span>{dailyData?.gregorianLabelAr}</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                {nextPrayer
                  ? nextPrayer.nextKey === 'Sunrise'
                    ? 'الشروق القادم'
                    : `صلاة ${nextPrayer.nextNameAr}`
                  : 'جاري التحميل...'}
              </h2>
              {nextTimeFormatted && (
                <span className="text-2xl sm:text-3xl font-bold text-amber-300 tabular-nums font-mono">
                  {nextTimeFormatted.main}
                  {nextTimeFormatted.suffix && (
                    <span className="text-base font-sans font-semibold text-amber-200/90 mr-1.5">
                      {nextTimeFormatted.suffix}
                    </span>
                  )}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-emerald-100/80">
              {nextPrayer?.isTomorrowFajr
                ? 'الموعد القادم هو فجر الغد بإذن الله'
                : 'الوقت المتبقي على الأذان القادم حسب توقيت محافظتك'}
            </p>
          </div>

          {/* Live Countdown & Qibla Action */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 shrink-0">
            <div className="text-right lg:text-left">
              <span className="text-xs text-emerald-200/75 block mb-1">متبقي من الوقت</span>
              <div
                className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums tracking-wider text-white"
                dir="ltr"
              >
                {nextPrayer ? formatCountdown(nextPrayer.remainingSeconds) : '--:--:--'}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveView('muezzin')}
                className="min-h-[44px] px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-press"
              >
                <Volume2 size={16} />
                <span>
                  {adhanSettings.enabled ? `المؤذن: مفعّل` : 'إعداد المؤذن'}
                </span>
              </button>

              <Link
                to="/qibla"
                className="min-h-[44px] px-5 py-2.5 bg-amber-300 hover:bg-amber-200 text-slate-950 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 touch-press"
              >
                <Compass size={17} />
                <span>اتجاه القبلة</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Interval Progress Track */}
        <div className="relative z-10 mt-8 pt-5 border-t border-white/10">
          <div className="flex items-center justify-between text-xs text-emerald-100/80 mb-2">
            <span>
              {nextPrayer
                ? `منذ ${PRAYER_LABELS[nextPrayer.currentKey]}`
                : 'تقدم الفترة'}
            </span>
            <span className="tabular-nums font-mono">
              {nextPrayer ? `${Math.round(nextPrayer.progressPercent)}%` : '0%'}
            </span>
            <span>
              {nextPrayer
                ? `حتى ${nextPrayer.nextNameAr}`
                : ''}
            </span>
          </div>
          <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-amber-300 to-emerald-400 rounded-full transition-all duration-700"
              style={{ width: `${nextPrayer?.progressPercent ?? 0}%` }}
            />
          </div>
        </div>
      </section>

      {/* Workspace Toolbar: Location + Madhab + Time Format */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <EgyptLocationPicker location={location} onChange={setLocation} compact />

        <div className="flex flex-wrap items-center gap-2">
          {/* Madhab Toggle */}
          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-xl"
            role="group"
            aria-label="المذهب الفقهي لحساب العصر"
          >
            <button
              type="button"
              onClick={() => handleMadhabChange('shafi')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                madhab === 'shafi'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              الشافعي (مصر)
            </button>
            <button
              type="button"
              onClick={() => handleMadhabChange('hanafi')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                madhab === 'hanafi'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              الحنفي
            </button>
          </div>

          {/* 12h / 24h Format Toggle */}
          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-xl"
            role="group"
            aria-label="تنسيق الوقت"
          >
            <button
              type="button"
              onClick={() => handleFormatChange('12h')}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                timeFormat === '12h'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              12 ساعة
            </button>
            <button
              type="button"
              onClick={() => handleFormatChange('24h')}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                timeFormat === '24h'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              24 ساعة
            </button>
          </div>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 overflow-x-auto hide-scrollbar">
        <div className="flex items-center gap-5 sm:gap-7">
          <button
            type="button"
            onClick={() => setActiveView('today')}
            className={`min-h-[44px] pb-3 pt-2 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'today'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock size={16} />
            <span>مواقيت اليوم</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('muezzin')}
            className={`min-h-[44px] pb-3 pt-2 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'muezzin'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Volume2 size={16} />
            <span>المؤذن والأذان</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('month')}
            className={`min-h-[44px] pb-3 pt-2 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'month'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calendar size={16} />
            <span>جدول الشهر</span>
          </button>
        </div>
      </div>

      {/* MUEZZIN & ADHAN TAB */}
      {activeView === 'muezzin' && <MuezzinPanel />}

      {/* TODAY VIEW */}
      {activeView === 'today' && (
        <div className="space-y-8">
          {/* Primary 6-Prayer Schedule */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {PRAYER_ORDER.map(key => {
              const rawTime = dailyData?.times[key] || '--:--';
              const formatted = dailyData
                ? formatDisplayTime(rawTime, timeFormat)
                : { main: '--:--', suffix: '' };
              const isNext = nextPrayer?.nextKey === key && !nextPrayer.isTomorrowFajr;
              const isTomorrowNext = nextPrayer?.nextKey === key && nextPrayer.isTomorrowFajr;
              const isCurrent = nextPrayer?.currentKey === key && !nextPrayer.isTomorrowFajr;
              const nextIndex = nextPrayer ? PRAYER_ORDER.indexOf(nextPrayer.nextKey) : -1;
              const thisIndex = PRAYER_ORDER.indexOf(key);
              const isPassed =
                Boolean(nextPrayer) &&
                (nextPrayer?.isTomorrowFajr ? true : thisIndex < nextIndex && !isCurrent);

              return (
                <div
                  key={key}
                  className={`rounded-2xl p-5 flex items-center justify-between gap-4 transition-colors border ${
                    isNext || isTomorrowNext
                      ? 'bg-emerald-50/90 border-emerald-600/50 text-emerald-950'
                      : isCurrent
                      ? 'bg-white border-slate-300 text-slate-900'
                      : 'bg-white border-slate-200/90 text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        isNext || isTomorrowNext
                          ? 'bg-emerald-700 text-white'
                          : isPassed
                          ? 'bg-slate-100 text-slate-400'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {PRAYER_ICONS[key]}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-base font-extrabold ${
                            isPassed ? 'text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {PRAYER_LABELS[key]}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                        {isNext ? (
                          <span className="font-bold text-emerald-700">الصلاة القادمة</span>
                        ) : isTomorrowNext ? (
                          <span className="font-bold text-emerald-700">فجر الغد</span>
                        ) : isCurrent ? (
                          <span className="font-semibold text-slate-700">الوقت الحالي</span>
                        ) : isPassed ? (
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <Check size={12} />
                            <span>انتهى وقتها</span>
                          </span>
                        ) : (
                          <span>{PRAYER_DESCRIPTIONS[key]}</span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-left">
                      <div
                        className={`text-2xl font-extrabold font-mono tabular-nums tracking-tight leading-none ${
                          isNext || isTomorrowNext
                            ? 'text-emerald-800'
                            : isPassed
                            ? 'text-slate-400'
                            : 'text-slate-900'
                        }`}
                        dir="ltr"
                      >
                        {formatted.main}
                      </div>
                      {formatted.suffix && (
                        <span
                          className={`text-xs font-semibold block mt-1 ${
                            isPassed ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          {formatted.suffix === 'ص' ? 'صباحاً' : 'مساءً'}
                        </span>
                      )}
                    </div>

                    {key !== 'Sunrise' && (
                      <button
                        type="button"
                        onClick={() => {
                          togglePrayerAlert(key);
                          const willBeOn = !adhanSettings.prayers[key];
                          toast.info(
                            willBeOn
                              ? `تم تفعيل تنبيه الأذان لصلاة ${PRAYER_LABELS[key]} (${activeMuezzin.nameAr})`
                              : `تم كتم تنبيه الأذان لصلاة ${PRAYER_LABELS[key]}`
                          );
                        }}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                          adhanSettings.enabled && adhanSettings.prayers[key]
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-slate-100 text-slate-400 hover:text-slate-700 hover:bg-slate-200'
                        }`}
                        title={
                          adhanSettings.prayers[key]
                            ? `إيقاف تنبيه ${PRAYER_LABELS[key]}`
                            : `تفعيل تنبيه ${PRAYER_LABELS[key]}`
                        }
                        aria-label={`تنبيه الأذان لصلاة ${PRAYER_LABELS[key]}`}
                      >
                        {adhanSettings.enabled && adhanSettings.prayers[key] ? (
                          <Bell size={16} />
                        ) : (
                          <BellOff size={16} />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sunnah & Night Times Strip (Hairline Dividers, No Nested Boxes) */}
          {dailyData && (
            <section className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
              {[
                {
                  label: 'بداية وقت الضحى',
                  hint: 'بعد الشروق بـ ١٥ دقيقة',
                  time24: dailyData.duha,
                },
                {
                  label: 'منتصف الليل الشرعي',
                  hint: 'نهاية وقت العشاء الاختياري',
                  time24: dailyData.midnight,
                },
                {
                  label: 'الثلث الأخير من الليل',
                  hint: 'وقت السَّحَر وقيام الليل',
                  time24: dailyData.lastThird,
                },
              ].map((item, idx) => {
                const f = formatDisplayTime(item.time24, timeFormat);
                return (
                  <div
                    key={item.label}
                    className={`flex items-baseline justify-between sm:flex-col sm:items-start gap-1 ${
                      idx > 0 ? 'sm:border-r sm:border-slate-200 sm:pr-8' : ''
                    }`}
                  >
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{item.label}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{item.hint}</p>
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-slate-800 sm:mt-2" dir="ltr">
                      {f.main}{' '}
                      {f.suffix && (
                        <span className="text-xs font-sans font-semibold text-slate-500">
                          {f.suffix}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {/* Calculation Accuracy Attribution */}
          <p className="text-xs text-slate-500 leading-relaxed pt-4 border-t border-slate-200/70">
            المصدر وطريقة الحساب: {dailyData?.methodLabelAr || 'الهيئة المصرية العامة للمساحة'} · زاوية الفجر 19.5° والعشاء 17.5° · المذهب {madhab === 'hanafi' ? 'الحنفي' : 'الشافعي (المعتمد في مصر)'} · يُضبط التوقيت الصيفي والشتوي لمصر تلقائياً.
            {dailyData?.source === 'calculated' && ' (يُعرض الآن بالحساب الفلكي المحلي الدقيق لعدم توفر اتصال بخادم المواقيت).'}
          </p>
        </div>
      )}

      {/* MONTHLY SCHEDULE VIEW */}
      {activeView === 'month' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="min-h-[44px] px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ChevronRight size={16} />
              <span>الشهر السابق</span>
            </button>

            <div className="text-center">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                {ARABIC_MONTHS[monthYear.month - 1]} {monthYear.year}
              </h2>
              <p className="text-xs text-slate-500">{location.nameAr}</p>
            </div>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="min-h-[44px] px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>الشهر التالي</span>
              <ChevronLeft size={16} />
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto max-h-[600px]">
              <table className="w-full text-sm text-right border-collapse min-w-[640px]">
                <thead className="sticky top-0 z-10 bg-slate-900 text-white">
                  <tr>
                    <th className="py-3.5 px-4 font-bold whitespace-nowrap">اليوم</th>
                    <th className="py-3.5 px-3 font-bold whitespace-nowrap">هجري</th>
                    <th className="py-3.5 px-3 font-bold whitespace-nowrap">الفجر</th>
                    <th className="py-3.5 px-3 font-bold whitespace-nowrap">الشروق</th>
                    <th className="py-3.5 px-3 font-bold whitespace-nowrap">الظهر</th>
                    <th className="py-3.5 px-3 font-bold whitespace-nowrap">العصر</th>
                    <th className="py-3.5 px-3 font-bold whitespace-nowrap">المغرب</th>
                    <th className="py-3.5 px-3 font-bold whitespace-nowrap">العشاء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {monthlySchedule.map(row => {
                    const isToday = row.dateKey === currentCairo.dateKey;
                    const fmtCell = (t: string) => {
                      const f = formatDisplayTime(t, timeFormat);
                      return timeFormat === '24h' ? f.main : `${f.main} ${f.suffix}`;
                    };
                    return (
                      <tr
                        key={row.dateKey}
                        className={
                          isToday
                            ? 'bg-emerald-50 font-bold text-emerald-950'
                            : 'hover:bg-slate-50 text-slate-700'
                        }
                      >
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="font-mono tabular-nums font-bold ml-2">{row.day}</span>
                          <span className="text-xs text-slate-500">{row.weekdayAr}</span>
                          {isToday && (
                            <span className="text-xs text-emerald-700 font-bold mr-2">
                              (اليوم)
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-xs text-slate-600 tabular-nums">
                          {row.hijriDay} {row.hijriMonthAr}
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">{fmtCell(row.Fajr)}</td>
                        <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap text-slate-500">{fmtCell(row.Sunrise)}</td>
                        <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">{fmtCell(row.Dhuhr)}</td>
                        <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">{fmtCell(row.Asr)}</td>
                        <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">{fmtCell(row.Maghrib)}</td>
                        <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">{fmtCell(row.Isha)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {isLoadingMonth && (
              <div className="px-4 py-2 text-xs text-slate-500 border-t border-slate-100 text-center">
                جاري مطابقة الجدول الشهري مع الهيئة المصرية العامة للمساحة...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
