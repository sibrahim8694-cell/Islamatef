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
      iconClass: 'bg-[#064e3b] text-[#ead49f]',
      meta: '٢٧ محافظة · ١٤ مؤذناً',
    },
    {
      title: 'اتجاه القبلة',
      desc: 'بوصلة فلكية دقيقة لتحديد اتجاه الكعبة المشرفة مباشرة عبر مستشعر الهاتف أو التحديد اليدوي.',
      icon: Compass,
      path: '/qibla',
      iconClass: 'bg-[#fbf7ec] text-[#875e20] border border-[#ead49f]',
      meta: 'بوصلة حية · مسافة',
    },
    {
      title: 'القرآن الكريم',
      desc: 'استمع وحمّل سور القرآن الكريم بصوت ٢٤ قارئاً بتلاوات مجودة ومرتلة دون انقطاع.',
      icon: BookOpen,
      path: '/quran',
      iconClass: 'bg-[#eef7f3] text-[#064e3b] border border-[#d5ebe1]',
      meta: '١١٤ سورة كاملة',
    },
    {
      title: 'إذاعة القرآن الكريم',
      desc: 'البث الحي لإذاعة القرآن الكريم من القاهرة 98.2 FM على مدار ٢٤ ساعة وتلاوات كبار القراء.',
      icon: Radio,
      path: '/radio',
      iconClass: 'bg-[#042b21] text-white',
      meta: 'القاهرة 98.2 FM',
    },
    {
      title: 'أذكار المسلم',
      desc: 'حصن المسلم اليومي ومفتاح الطمأنينة والسكينة مع عداد ذكي تفاعلي وقراءة صوتية.',
      icon: SunMedium,
      path: '/azkar',
      iconClass: 'bg-[#fbf7ec] text-[#a97a2b] border border-[#ead49f]',
      meta: 'صباح ومساء',
    },
    {
      title: 'تعلم الإنجليزية',
      desc: 'مسار تعليمي متدرج يبدأ من الحروف والمفردات وينتهي بإتقان المحادثات اليومية.',
      icon: BookText,
      path: '/english',
      iconClass: 'bg-[#eef7f3] text-[#065f46] border border-[#d5ebe1]',
      meta: 'محادثة وتأسيس',
    },
    {
      title: 'قسم الطلاب',
      desc: 'أدوات ذكية للمذاكرة وتلخيص المواد وحل الأسئلة المدرسية والجامعية.',
      icon: GraduationCap,
      path: '/students',
      iconClass: 'bg-[#efeee7] text-[#11201b] border border-[#e3e0d6]',
      meta: 'مساعد دراسي',
    },
    {
      title: 'ركن الأطفال',
      desc: 'قصص الأنبياء والحروف والآداب والألعاب التعليمية الهادفة للصغار بأسلوب ممتع.',
      icon: Baby,
      path: '/kids',
      iconClass: 'bg-[#eef7f3] text-[#064e3b] border border-[#d5ebe1]',
      meta: 'تأسيس وقصص',
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-7 pb-6" dir="rtl">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#042b21] islamic-geo-surface rounded-2xl sm:rounded-3xl border border-[#065f46]/50 px-5 py-8 sm:py-12 md:py-14 text-center">
        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
          {/* Memorial Portrait Frame with clean fallback */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="w-20 h-20 sm:w-24 sm:h-24 p-1 bg-white/10 border border-[#d9b66a]/40 rounded-2xl sm:rounded-3xl flex items-center justify-center mb-5"
          >
            <div className="w-full h-full rounded-[0.85rem] sm:rounded-[1.2rem] overflow-hidden bg-[#064e3b] flex items-center justify-center text-[#ead49f]">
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

          <p className="text-xs sm:text-sm font-medium text-emerald-100/85 mb-2.5 flex flex-wrap items-center justify-center gap-x-2">
            <span>بوابة إسلام للعلم والإيمان</span>
            <span aria-hidden="true" className="text-[#d9b66a]">·</span>
            <span>صدقة جارية</span>
          </p>

          <h1 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-white mb-3 tracking-tight leading-[1.3] text-balance">
            صدقة جارية على روح
            <br />
            <span className="text-[#ead49f]">أخي إسلام عاطف حسن</span>
          </h1>

          <p className="text-sm sm:text-base text-emerald-100/80 max-w-2xl mx-auto leading-relaxed mb-7">
            منصة إسلامية وتعليمية شاملة للقرآن الكريم، مواقيت الصلاة واتجاه القبلة، الإذاعة، الأذكار، والتعلّم النافع.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 w-full max-w-md">
            <Link
              to="/quran"
              className="min-h-[46px] flex-1 bg-[#d9b66a] hover:bg-[#ead49f] text-[#042b21] px-5 py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap touch-press"
            >
              <Play size={16} className="fill-current shrink-0" />
              <span>استمع للقرآن</span>
            </Link>

            <Link
              to="/prayer-times"
              className="min-h-[46px] flex-1 bg-white/10 hover:bg-white/18 text-white border border-white/20 px-5 py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap touch-press"
            >
              <Clock size={16} className="shrink-0" />
              <span>مواقيت الصلاة</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Next Prayer Strip */}
      <section className="bg-white border border-[#e3e0d6] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#eef7f3] text-[#064e3b] flex items-center justify-center shrink-0">
            <Clock size={21} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#65756f]">
              <span className="inline-flex items-center gap-1 text-[#065f46] font-semibold">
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
              <span className="text-base sm:text-lg font-extrabold text-[#11201b]">
                {nextPrayer
                  ? nextPrayer.nextKey === 'Sunrise'
                    ? 'الشروق القادم'
                    : `الصلاة القادمة: ${nextPrayer.nextNameAr}`
                  : 'جاري تحميل المواقيت...'}
              </span>
              {nextFormatted && (
                <span
                  className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#065f46]"
                  dir="ltr"
                >
                  {nextFormatted.main}
                  {nextFormatted.suffix ? ` ${nextFormatted.suffix}` : ''}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-[#efeee7] shrink-0">
          <div className="text-start md:text-end">
            <span className="text-[11px] text-[#65756f] block">متبقي</span>
            <span
              className="text-lg sm:text-xl font-extrabold font-mono tabular-nums text-[#11201b]"
              dir="ltr"
            >
              {nextPrayer ? formatCountdown(nextPrayer.remainingSeconds) : '--:--:--'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/qibla"
              className="min-h-[42px] px-3.5 py-2 bg-[#efeee7] hover:bg-[#e3e0d6] text-[#11201b] rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Compass size={15} />
              <span>القبلة</span>
            </Link>
            <Link
              to="/prayer-times"
              className="min-h-[42px] px-3.5 py-2 bg-[#064e3b] hover:bg-[#065f46] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>الكل</span>
              <ChevronLeft size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Sections Grid */}
      <div className="space-y-4">
        <div className="flex items-baseline justify-between px-0.5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#11201b]">أقسام المنصة</h2>
            <p className="text-xs sm:text-sm text-[#65756f] mt-0.5">
              جميع الأقسام متاحة مجاناً لوجه الله تعالى
            </p>
          </div>
          <span className="text-xs text-[#65756f] font-semibold tabular-nums">
            {sections.length} أقسام
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <Link
                key={sec.path}
                to={sec.path}
                className="block group touch-press h-full"
              >
                <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#e3e0d6] hover:border-[#065f46]/45 transition-colors h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-start sm:items-center justify-between gap-1.5 mb-3 sm:mb-4">
                      <div
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 ${sec.iconClass}`}
                      >
                        <Icon size={20} strokeWidth={1.9} />
                      </div>
                      <span className="hidden sm:inline text-[11px] font-medium text-[#65756f] truncate">
                        {sec.meta}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-extrabold text-[#11201b] mb-1 sm:mb-1.5 leading-snug group-hover:text-[#064e3b] transition-colors">
                      {sec.title}
                    </h3>
                    <p className="text-[#43534d] text-[11px] sm:text-sm leading-relaxed line-clamp-2">
                      {sec.desc}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 sm:pt-3.5 mt-3 sm:mt-4 border-t border-[#efeee7] text-[11px] sm:text-xs font-bold text-[#065f46]">
                    <span>فتح القسم</span>
                    <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform shrink-0" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Direct App Download Banner */}
      <section className="bg-[#042b21] islamic-geo-surface rounded-2xl sm:rounded-3xl border border-[#065f46]/40 p-6 sm:p-8 text-white">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-[#d9b66a] mb-2">
              تطبيق أندرويد متوفر الآن
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold mb-2 text-white">
              ثبّت تطبيق بوابة إسلام على جوالك
            </h3>
            <p className="text-emerald-100/80 text-sm leading-relaxed mb-5">
              تجربة سريعة ومتكاملة للوصول الفوري إلى مواقيت الصلاة، اتجاه القبلة، القرآن الكريم، والأذكار كصدقة جارية على روح إسلام عاطف حسن.
            </p>
            <a
              href={APK_URL}
              target="_blank"
              rel="noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 bg-[#d9b66a] hover:bg-[#ead49f] text-[#042b21] px-5 py-2.5 rounded-xl font-bold text-sm transition-colors whitespace-nowrap touch-press"
            >
              <Smartphone size={17} />
              <span>تحميل ملف APK مباشرة</span>
            </a>
          </div>

          <div className="hidden md:flex w-18 h-18 bg-white/10 border border-white/15 rounded-2xl items-center justify-center text-[#ead49f] shrink-0">
            <Heart size={32} className="fill-[#d9b66a]/30" />
          </div>
        </div>
      </section>
    </div>
  );
}
