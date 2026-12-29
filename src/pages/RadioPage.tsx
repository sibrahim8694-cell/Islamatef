import React, { useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Loader2,
  Share2,
  ShieldCheck,
  RadioTower,
  Sparkles,
  MapPin,
  Clock,
  BookOpen,
  Mic2,
  RefreshCw,
  Award,
  Server,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import {
  RADIO_STATIONS,
  CAIRO_FREQUENCIES,
  CAIRO_PROGRAMS,
  CAIRO_STREAM_SERVERS,
  RadioStation,
} from '../data/radioData';
import { useGlobalAudio } from '../context/GlobalAudioContext';

export default function RadioPage() {
  const station: RadioStation = RADIO_STATIONS[0];
  const [activeTab, setActiveTab] = useState<'overview' | 'frequencies' | 'programs' | 'servers'>(
    'overview'
  );

  const {
    isRadioPlaying,
    isRadioLoading,
    isRadioMuted,
    radioVolume,
    radioStreamHealth,
    activeRadioServer,
    toggleRadio,
    stopRadio,
    setRadioVolume,
    toggleRadioMute,
    switchRadioServer,
    reconnectRadio,
  } = useGlobalAudio();

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: station.name,
          text: 'استمع الآن إلى البث المباشر لإذاعة القرآن الكريم من القاهرة (98.2 FM) - بوابة إسلام للعلم والإيمان',
          url: window.location.href,
        });
      } catch {
        // Ignored dismissal
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('تم نسخ رابط البث المباشر');
    }
  };

  const tabs = [
    { id: 'overview' as const, label: 'عن الإذاعة وأعلامها', icon: Sparkles },
    { id: 'frequencies' as const, label: `الترددات (${CAIRO_FREQUENCIES.length})`, icon: MapPin },
    { id: 'programs' as const, label: 'البرامج التاريخية', icon: BookOpen },
    { id: 'servers' as const, label: `السيرفرات (${CAIRO_STREAM_SERVERS.length})`, icon: Server },
  ];

  return (
    <div className="space-y-5 sm:space-y-6 pb-36 select-none" dir="rtl">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#800020] mb-1">
            جمهورية مصر العربية · بث مباشر 98.2 FM
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            إذاعة القرآن الكريم من القاهرة
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm mt-1">
            أعرق إذاعة قرآنية في العالم تعمل في الخلفية وعلى مدار ٢٤ ساعة
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={reconnectRadio}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 px-3.5 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-bold rounded-xl border border-slate-200 transition-colors cursor-pointer whitespace-nowrap shadow-sm"
            title="إعادة ضبط الاتصال بالبث"
          >
            <RefreshCw size={15} className={isRadioLoading ? 'animate-spin' : ''} />
            <span>تحديث البث</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 bg-[#800020] hover:bg-rose-800 text-white text-xs sm:text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap shadow-md shadow-[#800020]/20"
          >
            <Share2 size={15} />
            <span>مشاركة</span>
          </button>
        </div>
      </div>

      {/* Restored Vibrant Burgundy Hero Live Player Card */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#800020] via-rose-950 to-slate-950 text-white border border-rose-800/40 shadow-2xl p-5 sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-20 w-72 h-72 rounded-full bg-amber-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -start-16 w-64 h-64 rounded-full bg-rose-500/20 blur-3xl"
        />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-7">
          {/* Station Info */}
          <div className="space-y-4 text-center lg:text-start max-w-xl">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 text-xs font-bold text-amber-300">
              <span>مصر · القاهرة</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">98.2 FM</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 text-rose-100">
                {isRadioPlaying && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" aria-hidden="true" />
                )}
                {isRadioPlaying
                  ? radioStreamHealth === 'buffering'
                    ? 'جاري ضبط التردد...'
                    : 'بث مباشر الآن'
                  : 'جاهز للتشغيل'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight">
              إذاعة القرآن الكريم{' '}
              <span className="bg-gradient-to-l from-amber-300 to-rose-300 bg-clip-text text-transparent">
                من القاهرة
              </span>
            </h2>

            <p className="text-rose-100/85 text-sm leading-relaxed">
              هنا القاهرة.. إذاعة القرآن الكريم من جمهورية مصر العربية، أقدم وأعرق إذاعة متخصصة في تلاوة القرآن الكريم وتفسيره وبرامج السنة النبوية الشريفة منذ عام 1964م.
            </p>

            <p className="text-xs text-rose-200/85 inline-flex items-center gap-2">
              <Server size={14} className="text-amber-300" />
              <span>السيرفر النشط: {activeRadioServer.name}</span>
            </p>

            {/* Audio Wave Visualizer */}
            <div className="flex items-end justify-center lg:justify-start gap-1.5 h-10 pt-1">
              {[40, 70, 30, 90, 60, 100, 45, 80, 65, 95, 50, 85, 35, 75, 55, 90].map((h, i) => (
                <motion.div
                  key={i}
                  animate={
                    isRadioPlaying
                      ? { height: [`${h * 0.25}%`, `${h}%`, `${h * 0.4}%`, `${h * 0.85}%`] }
                      : { height: '18%' }
                  }
                  transition={
                    isRadioPlaying
                      ? {
                          duration: 0.9 + (i % 4) * 0.2,
                          repeat: Infinity,
                          repeatType: 'reverse',
                          ease: 'easeInOut',
                        }
                      : { duration: 0.3 }
                  }
                  className="w-1 sm:w-1.5 rounded-full bg-gradient-to-t from-amber-400 to-rose-300 origin-bottom"
                />
              ))}
            </div>
          </div>

          {/* Player Hub with Golden Play Button */}
          <div className="flex flex-col items-center gap-4 bg-white/10 backdrop-blur-md p-6 sm:p-7 rounded-2xl border border-white/15 w-full sm:w-76 shrink-0">
            <button
              type="button"
              onClick={toggleRadio}
              aria-label={isRadioPlaying ? 'إيقاف البث مؤقتاً' : 'تشغيل إذاعة القرآن الكريم'}
              className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-500 to-yellow-300 text-slate-950 flex items-center justify-center shadow-xl shadow-amber-950/50 transition-transform hover:scale-[1.04] active:scale-95 cursor-pointer"
            >
              {isRadioLoading ? (
                <Loader2 size={32} className="animate-spin" />
              ) : isRadioPlaying ? (
                <Pause size={32} className="fill-current" />
              ) : (
                <Play size={32} className="fill-current" />
              )}
            </button>

            <div className="text-center">
              <span className="text-sm font-bold text-white block">
                {isRadioLoading
                  ? 'جاري الاتصال بالأثير...'
                  : isRadioPlaying
                    ? 'جاري البث المباشر'
                    : 'اضغط للاستماع للبث الحي'}
              </span>
              <span className="text-[11px] text-rose-100/80 block mt-0.5">
                يعمل في الخلفية وعند قفل الشاشة
              </span>
            </div>

            <div className="w-full flex items-center gap-2.5 pt-3 border-t border-white/15">
              <button
                type="button"
                onClick={toggleRadioMute}
                aria-label={isRadioMuted ? 'إلغاء الكتم' : 'كتم الصوت'}
                className="w-9 h-9 flex items-center justify-center text-rose-100/85 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                {isRadioMuted || radioVolume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isRadioMuted ? 0 : radioVolume}
                onChange={(e) => setRadioVolume(parseFloat(e.target.value))}
                className="w-full accent-amber-400 h-1.5 rounded-full cursor-pointer"
                aria-label="مستوى الصوت"
              />
              <span className="text-[11px] text-rose-100/85 font-mono tabular-nums w-9 text-end" dir="ltr">
                {isRadioMuted ? '0%' : `${Math.round(radioVolume * 100)}%`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs with #800020 active state */}
      <div className="flex border-b border-slate-200 gap-1.5 overflow-x-auto pb-2 hide-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[42px] flex items-center gap-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#800020] text-white shadow-md shadow-[#800020]/20'
                  : 'text-slate-600 hover:bg-rose-50 hover:text-[#800020]'
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#800020] flex items-center justify-center">
                <RadioTower size={20} />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">التأسيس العريق (1964م)</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                انطلق أول بث لإذاعة القرآن الكريم من القاهرة في 25 مارس 1964م، لتكون أول وأقدم إذاعة قرآنية في العالم لحفظ كتاب الله وتلاوته.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Mic2 size={20} />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">دولة التلاوة المصرية</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                تصدح الإذاعة بتسجيلات المصحف المرتل والمجود لأعظم قراء التاريخ: الحصري، عبد الباسط، المنشاوي، مصطفى إسماعيل، ومحمود علي البنا.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2.5 sm:col-span-2 lg:col-span-1">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <ShieldCheck size={20} />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">المرجعية الأزهرية المعتمدة</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                تعتمد الإذاعة المنهج الأزهري الوسطي في كافة برامجها وتفاسيرها، وتقدم إجابات فتاوى موثقة لكبار علماء الأمة.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  أعلام الإذاعة المصرية
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  أصوات مباركة شرفت أثير إذاعة القرآن الكريم من القاهرة
                </p>
              </div>
              <Award className="text-amber-500 shrink-0" size={22} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { name: 'الشيخ محمود خليل الحصري', role: 'شيخ عموم المقارئ · أول مصحف مرتل' },
                { name: 'الشيخ عبد الباسط عبد الصمد', role: 'صوت مكة · الحنجرة الذهبية' },
                { name: 'الشيخ محمد صديق المنشاوي', role: 'الصوت الباكي الخاشع' },
                { name: 'الشيخ مصطفى إسماعيل', role: 'أمير القراء والمقامات' },
                { name: 'الشيخ محمود علي البنا', role: 'صاحب النبرة الرخيمة المؤثرة' },
                { name: 'الشيخ محمد محمود الطبلاوي', role: 'نقيب القراء السابق' },
                { name: 'الشيخ أحمد نعينع', role: 'قارئ الإذاعة المصرية' },
                { name: 'الشيخ محمد متولي الشعراوي', role: 'إمام الدعاة وخواطر التفسير' },
              ].map((reciter, idx) => (
                <div
                  key={idx}
                  className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-start"
                >
                  <span className="text-xs sm:text-sm font-extrabold text-slate-900 block mb-1">
                    {reciter.name}
                  </span>
                  <span className="text-[11px] sm:text-xs text-slate-500 leading-relaxed block">
                    {reciter.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Frequencies */}
      {activeTab === 'frequencies' && (
        <div className="space-y-4">
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-start">
            <p className="text-xs sm:text-sm font-bold text-[#800020]">
              استمع لإذاعة القرآن الكريم من القاهرة عبر الراديو بترددات الـ FM الرسمية في محافظات مصر:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {CAIRO_FREQUENCIES.map((freq, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between gap-3 text-start"
              >
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold text-slate-500 block mb-0.5 truncate">
                    {freq.region}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 truncate">{freq.city}</h4>
                </div>
                <div
                  className="bg-[#800020] text-amber-200 px-3 py-1.5 rounded-xl font-mono tabular-nums font-bold text-xs sm:text-sm shrink-0"
                  dir="ltr"
                >
                  {freq.freq}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Programs */}
      {activeTab === 'programs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {CAIRO_PROGRAMS.map((prog, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2 text-start"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-bold text-amber-700">{prog.timeSlot}</span>
                <Clock size={14} />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">{prog.title}</h3>
              <p className="text-xs font-bold text-[#800020]">تقديم: {prog.broadcaster}</p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">{prog.desc}</p>
            </div>
          ))}
        </div>
      )}

      {/* Servers */}
      {activeTab === 'servers' && (
        <div className="space-y-4">
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-start">
            <p className="text-xs sm:text-sm font-bold text-[#800020]">
              نظام استمرارية البث التلقائي: عند ضعف الشبكة ينتقل التطبيق تلقائياً للسيرفر الاحتياطي لتجنب انقطاع الصوت.
            </p>
          </div>

          <div className="space-y-3">
            {CAIRO_STREAM_SERVERS.map((srv) => {
              const isActive = activeRadioServer.id === srv.id;
              return (
                <div
                  key={srv.id}
                  className={`p-4 rounded-2xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-rose-50/80 border-[#800020] shadow-sm'
                      : 'bg-white border-slate-200 hover:border-[#800020]/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isActive ? 'bg-[#800020] text-amber-200' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Server size={19} />
                    </div>
                    <div className="text-start min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2">
                        <span className="font-bold text-slate-900 text-sm">{srv.name}</span>
                        {isActive && (
                          <span className="text-[11px] font-bold text-[#800020]">· نشط الآن</span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500 font-mono tabular-nums" dir="ltr">
                        {srv.bitrate}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => switchRadioServer(srv.id)}
                    className={`min-h-[40px] px-4 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#800020] text-white'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                    }`}
                  >
                    {isActive ? 'السيرفر الحالي' : 'التبديل لهذا السيرفر'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Docked Radio Mini Player */}
      <AnimatePresence>
        {isRadioPlaying && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 230 }}
            className="fixed bottom-[72px] lg:bottom-5 inset-x-3 sm:inset-x-6 max-w-3xl mx-auto z-40 bg-slate-900/95 backdrop-blur-xl border border-[#800020]/50 text-white p-3 sm:p-3.5 rounded-2xl shadow-2xl flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#800020] text-amber-200 flex items-center justify-center shrink-0">
                <RadioTower size={20} />
              </div>
              <div className="min-w-0 text-start">
                <h4 className="text-xs sm:text-sm font-bold truncate">
                  إذاعة القرآن الكريم من القاهرة
                </h4>
                <p className="text-[11px] text-rose-200/85 truncate">
                  بث مباشر · 98.2 FM
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleRadioMute}
                  aria-label={isRadioMuted ? 'إلغاء الكتم' : 'كتم الصوت'}
                  className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                >
                  {isRadioMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isRadioMuted ? 0 : radioVolume}
                  onChange={(e) => setRadioVolume(parseFloat(e.target.value))}
                  aria-label="مستوى الصوت"
                  className="w-18 accent-amber-400 h-1.5 rounded-full cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={toggleRadio}
                aria-label={isRadioPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                className="w-10 h-10 bg-gradient-to-br from-amber-500 to-yellow-300 text-slate-950 rounded-xl flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
              >
                {isRadioLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : isRadioPlaying ? (
                  <Pause size={18} className="fill-current" />
                ) : (
                  <Play size={18} className="fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={stopRadio}
                aria-label="إيقاف البث"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
