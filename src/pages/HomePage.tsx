import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  BookText,
  GraduationCap,
  Baby,
  SunMedium,
  ChevronLeft,
  Play,
  Smartphone,
  Heart,
  Radio,
  Clock,
  Compass,
  MapPin,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  DailyPrayerData,
  LocationState,
  fetchDailyPrayerTimes,
  formatCountdown,
  formatDisplayTime,
  getNextPrayerInfo,
  loadSavedLocation,
  loadSavedMadhab,
  loadSavedTimeFormat,
} from '../lib/egyptPrayer';

const APK_URL = 'https://median.co/share/mbeybbz#apk';

export default function HomePage() {
  const [location] = useState<LocationState>(() => loadSavedLocation());
  const [madhab] = useState(() => loadSavedMadhab());
  const [timeFormat] = useState(() => loadSavedTimeFormat());
  const [prayerData, setPrayerData] = useState<DailyPrayerData | null>(null);
  const [nowTick, setNowTick] = useState<Date>(() => new Date());
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchDailyPrayerTimes(location, madhab, new Date()).then((data) => {
      if (active) setPrayerData(data);
    });
    return () => {
      active = false;
    };
  }, [location, madhab]);

  useEffect(() => {
    const id = setInterval(() => setNowTick(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const nextPrayer = useMemo(() => {
    if (!prayerData) return null;
    return getNextPrayerInfo(prayerData.times, nowTick);
  }, [prayerData, nowTick]);

  const nextFormatted = nextPrayer
    ? formatDisplayTime(nextPrayer.nextTime24, timeFormat)
    : null;

  const sections = [
    {
      title: 'مواقيت الصلاة في مصر',
      desc: 'المواقيت الرسمية الدقيقة لـ ٢٧ محافظة وفق الهيئة المصرية العامة للمساحة مع المؤذن والتنبيهات.',
      icon: Clock,
      path: '/prayer-times',
      gradient: 'from-emerald-700 to-teal-800',
      accentText: 'text-emerald-700',
      meta: '٢٧ محافظة · ١٤ مؤذناً',
    },
    {
      title: 'اتجاه القبلة',
      desc: 'بوصلة فلكية دقيقة لتحديد اتجاه الكعبة المشرفة مباشرة عبر مستشعر الهاتف أو التحديد اليدوي.',
      icon: Compass,
      path: '/qibla',
      gradient: 'from-amber-600 to-yellow-700',
      accentText: 'text-amber-700',
      meta: 'بوصلة حية · مسافة',
    },
    {
      title: 'القرآن الكريم',
      desc: 'استمع وحمّل سور القرآن الكريم بصوت ٢٤ قارئاً بتلاوات مجودة ومرتلة دون انقطاع.',
      icon: BookOpen,
      path: '/quran',
      gradient: 'from-emerald-600 to-teal-600',
      accentText: 'text-emerald-700',
      meta: '١١٤ سورة كاملة',
    },
    {
      title: 'إذاعة القرآن الكريم',
      desc: 'البث الحي لإذاعة القرآن الكريم من القاهرة 98.2 FM على مدار ٢٤ ساعة وتلاوات كبار القراء.',
      icon: Radio,
      path: '/radio',
      gradient: 'from-[#800020] to-rose-800',
      accentText: 'text-[#800020]',
      meta: 'القاهرة 98.2 FM',
    },
    {
      title: 'أذكار المسلم',
      desc: 'حصن المسلم اليومي مع عداد ذكي وتلاوة صوتية حقيقية بصوت مشايخ معتمدين.',
      icon: SunMedium,
      path: '/azkar',
      gradient: 'from-amber-500 to-orange-600',
      accentText: 'text-amber-700',
      meta: 'بصوت شيخ حقيقي',
    },
    {
      title: 'تعلم الإنجليزية',
      desc: 'مسار تعليمي متدرج يبدأ من الحروف والمفردات وينتهي بإتقان المحادثات اليومية.',
      icon: BookText,
      path: '/english',
      gradient: 'from-indigo-600 to-blue-700',
      accentText: 'text-indigo-700',
      meta: 'محادثة وتأسيس',
    },
    {
      title: 'قسم الطلاب',
      desc: 'أدوات ذكية للمذاكرة وتلخيص المواد وحل الأسئلة المدرسية والجامعية.',
      icon: GraduationCap,
      path: '/students',
      gradient: 'from-slate-700 to-slate-900',
      accentText: 'text-slate-700',
      meta: 'مساعد دراسي',
    },
    {
      title: 'ركن الأطفال',
      desc: 'قصص الأنبياء والحروف والآداب والألعاب التعليمية الهادفة للصغار بأسلوب ممتع.',
      icon: Baby,
      path: '/kids',
      gradient: 'from-rose-500 to-pink-600',
      accentText: 'text-rose-700',
      meta: 'تأسيس وقصص',
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-7 pb-6" dir="rtl">
      {/* Restored Emerald & Gold Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-[#083329] to-slate-950 rounded-3xl shadow-xl border border-emerald-800/40 px-5 py-9 sm:py-12 md:py-14 text-center">
        {/* Subtle Golden Dotted Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(251, 191, 36, 0.45) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-20 w-72 h-72 rounded-full bg-emerald-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -start-20 w-72 h-72 rounded-full bg-amber-400/15 blur-3xl"
        />

        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="w-20 h-20 sm:w-24 sm:h-24 p-1 bg-gradient-to-br from-amber-300 via-emerald-400 to-teal-500 rounded-2xl sm:rounded-3xl shadow-lg flex items-center justify-center mb-5"
          >
            <div className="w-full h-full rounded-[0.85rem] sm:rounded-[1.2rem] overflow-hidden bg-emerald-950 flex items-center justify-center text-amber-200">
              {avatarFailed ? (
                <BookOpen size={34} />
              ) : (
                <img
                  src="https://i.imgur.com/sRBt7lJ.png"
                  alt="إسلام عاطف حسن"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={() => setAvatarFailed(true)}
                />
              )}
            </div>
          </motion.div>

          <p className="text-xs sm:text-sm font-bold text-emerald-200/90 mb-2.5 flex flex-wrap items-center justify-center gap-x-2">
            <span>بوابة إسلام للعلم والإيمان</span>
            <span aria-hidden="true" className="text-amber-300">·</span>
            <span>صدقة جارية</span>
          </p>

          <h1 className="text-2xl sm:text-4xl lg:text-[2.8rem] font-extrabold text-white mb-3 tracking-tight leading-[1.3] text-balance">
            صدقة جارية على روح
            <br />
            <span className="text-amber-200">أخي إسلام عاطف حسن</span>
          </h1>

          <p className="text-sm sm:text-base text-emerald-100/80 max-w-2xl mx-auto leading-relaxed mb-7">
            منصة إسلامية وتعليمية شاملة للقرآن الكريم، مواقيت الصلاة واتجاه القبلة، الإذاعة، الأذكار، والتعلّم النافع.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 w-full max-w-md">
            <Link
              to="/quran"
              className="min-h-[46px] flex-1 bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-5 py-3 rounded-xl font-extrabold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap shadow-lg shadow-emerald-950/40"
            >
              <Play size={16} className="fill-current shrink-0" />
              <span>استمع للقرآن</span>
            </Link>

            <Link
              to="/prayer-times"
              className="min-h-[46px] flex-1 bg-white/10 hover:bg-white/20 text-white border border-white/25 px-5 py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap backdrop-blur-sm"
            >
              <Clock size={16} className="shrink-0" />
              <span>مواقيت الصلاة</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Next Prayer Strip */}
      <section className="bg-white border border-slate-200/90 shadow-sm rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Clock size={21} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                <MapPin size={12} />
                {location.nameAr}
              </span>
              {prayerData?.hijriLabelAr && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{prayerData.hijriLabelAr}</span>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2.5 mt-0.5">
              <span className="text-base sm:text-lg font-extrabold text-slate-900">
                {nextPrayer
                  ? nextPrayer.nextKey === 'Sunrise'
                    ? 'الشروق القادم'
                    : `الصلاة القادمة: ${nextPrayer.nextNameAr}`
                  : 'جاري تحميل المواقيت...'}
              </span>
              {nextFormatted && (
                <span
                  className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-emerald-700"
                  dir="ltr"
                >
                  {nextFormatted.main}
                  {nextFormatted.suffix ? ` ${nextFormatted.suffix}` : ''}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
          <div className="text-start md:text-end">
            <span className="text-[11px] text-slate-500 block font-semibold">متبقي</span>
            <span
              className="text-lg sm:text-xl font-extrabold font-mono tabular-nums text-slate-900"
              dir="ltr"
            >
              {nextPrayer ? formatCountdown(nextPrayer.remainingSeconds) : '--:--:--'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/qibla"
              className="min-h-[42px] px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Compass size={15} />
              <span>القبلة</span>
            </Link>
            <Link
              to="/prayer-times"
              className="min-h-[42px] px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shadow-sm"
            >
              <span>الكل</span>
              <ChevronLeft size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Colorful Sections Grid — 2 columns side-by-side on mobile */}
      <div className="space-y-4">
        <div className="flex items-baseline justify-between px-0.5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">أقسام البوابة</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              جميع الأقسام متاحة مجاناً لوجه الله تعالى
            </p>
          </div>
          <span className="text-xs text-slate-500 font-bold tabular-nums">
            {sections.length} أقسام
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <Link
                key={sec.path}
                to={sec.path}
                className="block group h-full"
              >
                <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-start sm:items-center justify-between gap-1.5 mb-3 sm:mb-4">
                      <div
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br ${sec.gradient} text-white flex items-center justify-center shrink-0 shadow-md`}
                      >
                        <Icon size={21} strokeWidth={2} />
                      </div>
                      <span className="hidden sm:inline text-[11px] font-semibold text-slate-500 truncate">
                        {sec.meta}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mb-1 sm:mb-1.5 leading-snug group-hover:text-[#800020] transition-colors">
                      {sec.title}
                    </h3>
                    <p className="text-slate-600 text-[11px] sm:text-sm leading-relaxed line-clamp-2">
                      {sec.desc}
                    </p>
                  </div>

                  <div
                    className={`flex items-center justify-between pt-2.5 sm:pt-3.5 mt-3 sm:mt-4 border-t border-slate-100 text-[11px] sm:text-xs font-extrabold ${sec.accentText}`}
                  >
                    <span>فتح القسم</span>
                    <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform shrink-0" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Restored Slate-900 APK Download Banner */}
      <section className="relative overflow-hidden bg-slate-900 rounded-3xl shadow-xl border border-slate-800 p-6 sm:p-8 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -end-16 w-64 h-64 rounded-full bg-emerald-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -start-16 w-64 h-64 rounded-full bg-[#800020]/30 blur-3xl"
        />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-bold text-amber-300 mb-2">
              تطبيق أندرويد متوفر الآن
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold mb-2 text-white">
              ثبّت تطبيق بوابة إسلام على جوالك
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed mb-5">
              تجربة سريعة ومتكاملة للوصول الفوري إلى مواقيت الصلاة، اتجاه القبلة، القرآن الكريم، والأذكار كصدقة جارية على روح إسلام عاطف حسن.
            </p>
            <a
              href={APK_URL}
              target="_blank"
              rel="noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 bg-[#800020] hover:bg-rose-800 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-colors whitespace-nowrap shadow-lg shadow-[#800020]/30"
            >
              <Smartphone size={17} />
              <span>تحميل ملف APK مباشرة</span>
            </a>
          </div>

          <div className="hidden md:flex w-20 h-20 bg-white/10 border border-white/15 rounded-2xl items-center justify-center text-rose-300 shrink-0">
            <Heart size={34} className="fill-rose-400/40" />
          </div>
        </div>
      </section>
    </div>
  );
}
