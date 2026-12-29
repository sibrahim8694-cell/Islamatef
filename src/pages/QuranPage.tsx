import React, { useState } from 'react';
import {
  Play,
  Pause,
  Download,
  Volume2,
  VolumeX,
  Loader2,
  SkipForward,
  SkipBack,
  X,
  Search,
  BookOpen,
  Mic2,
  ChevronDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { SURAHS, RECITERS, Reciter } from '../lib/quranData';
import { useGlobalAudio } from '../context/GlobalAudioContext';

export default function QuranPage() {
  const {
    playingSurah,
    selectedReciter,
    isQuranPlaying,
    isQuranLoading,
    isQuranMuted,
    quranProgress,
    bufferedProgress,
    quranCurrentTime,
    quranDuration,
    setSelectedReciter,
    playSurah,
    seekQuran,
    playNextSurah,
    playPrevSurah,
    toggleQuranMute,
    stopQuran,
    getSurahAudioUrl,
  } = useGlobalAudio();

  const [downloadingSurah, setDownloadingSurah] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    seekQuran(parseFloat(e.target.value));
  };

  const hasNextSurah = () => {
    if (playingSurah === null) return false;
    if (selectedReciter.availableSurahs) {
      return selectedReciter.availableSurahs.some((idx) => idx > playingSurah);
    }
    return playingSurah < 113;
  };

  const hasPrevSurah = () => {
    if (playingSurah === null) return false;
    if (selectedReciter.availableSurahs) {
      return selectedReciter.availableSurahs.some((idx) => idx < playingSurah);
    }
    return playingSurah > 0;
  };

  const forceDownload = async (index: number, e: React.MouseEvent) => {
    e.preventDefault();
    if (downloadingSurah === index) return;
    setDownloadingSurah(index);
    const url = getSurahAudioUrl(selectedReciter, index);

    if (!url) {
      setDownloadingSurah(null);
      toast.error('عذراً، هذه السورة غير متوفرة لهذا القارئ.');
      return;
    }

    const filename = `سورة_${SURAHS[index]}_${selectedReciter.name}.mp3`;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch (err: any) {
      console.warn('Download fallback notice:', err?.message || String(err));
      window.open(url, '_blank');
    } finally {
      setDownloadingSurah(null);
    }
  };

  const handleReciterChange = (newReciter: Reciter) => {
    setSelectedReciter(newReciter);
    if (playingSurah !== null) {
      if (newReciter.availableSurahs && !newReciter.availableSurahs.includes(playingSurah)) {
        const firstAvail = newReciter.availableSurahs[0] ?? 0;
        if (isQuranPlaying) {
          playSurah(firstAvail, newReciter);
        }
      } else if (isQuranPlaying) {
        playSurah(playingSurah, newReciter);
      }
    }
  };

  const filteredSurahs = SURAHS.map((name, index) => ({ name, index })).filter(
    ({ name, index }) => {
      if (selectedReciter.availableSurahs && !selectedReciter.availableSurahs.includes(index)) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.trim();
      const numMatch = (index + 1).toString().includes(q);
      const nameMatch = name.includes(q);
      return numMatch || nameMatch;
    }
  );

  return (
    <div className="space-y-5 sm:space-y-6 pb-36 select-none" dir="rtl">
      {/* Header Banner with Emerald Glow */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 rounded-3xl shadow-xl border border-emerald-700/40 px-5 py-6 sm:px-8 sm:py-8 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -end-16 w-64 h-64 rounded-full bg-emerald-400/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-bold text-amber-300 flex flex-wrap items-center gap-x-2">
              <span>{RECITERS.length} قارئاً معتمداً</span>
              <span aria-hidden="true">·</span>
              <span>
                {selectedReciter.availableSurahs
                  ? `${selectedReciter.availableSurahs.length} سورة نادرة`
                  : 'المصحف الكامل ١١٤ سورة'}
              </span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">القرآن الكريم</h1>
            <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
              استمع وحمّل تلاوات مجودة ومرتلة لكبار القراء بدقة عالية دون انقطاع مع دعم التشغيل في الخلفية.
            </p>
          </div>
          <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-white/10 border border-emerald-300/30 items-center justify-center text-amber-200 shrink-0">
            <BookOpen size={30} strokeWidth={1.8} />
          </div>
        </div>
      </section>

      {/* Controls Card: Reciter + Search + Featured */}
      <section className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
          {/* Reciter Selector */}
          <div>
            <label
              htmlFor="quran-reciter-select"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              اختر القارئ
            </label>
            <div className="relative">
              <select
                id="quran-reciter-select"
                className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl ps-4 pe-10 py-2.5 focus:outline-none focus:border-[#800020] appearance-none font-bold text-sm text-slate-900 cursor-pointer"
                value={selectedReciter.id}
                onChange={(e) => {
                  const reciter = RECITERS.find((r) => r.id === parseInt(e.target.value));
                  if (reciter) {
                    handleReciterChange(reciter);
                  }
                }}
              >
                {RECITERS.map((reciter) => (
                  <option key={reciter.id} value={reciter.id}>
                    {reciter.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={18}
                className="pointer-events-none absolute top-1/2 -translate-y-1/2 end-3.5 text-slate-500"
              />
            </div>
          </div>

          {/* Search Input */}
          <div>
            <label
              htmlFor="quran-surah-search"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              ابحث عن سورة
            </label>
            <div className="relative">
              <input
                id="quran-surah-search"
                type="text"
                placeholder="اسم السورة أو رقمها (مثال: الكهف أو 18)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl ps-10 pe-10 py-2.5 focus:outline-none focus:border-[#800020] font-medium text-sm text-slate-900 placeholder:text-slate-400"
              />
              <Search
                size={17}
                className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="مسح البحث"
                  className="w-8 h-8 flex items-center justify-center absolute end-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Featured Reciters with #800020 burgundy active state */}
        <div className="pt-1">
          <p className="text-xs font-bold text-slate-500 mb-2">القراء المميزون</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              { id: 26, name: 'الطنطاوي (مجود)' },
              { id: 24, name: 'محمد رفعت (نادر)' },
              { id: 25, name: 'شعبان الصياد (مجود)' },
              { id: 1, name: 'الحصري (مجود)' },
              { id: 2, name: 'عبد الباسط (مجود)' },
              { id: 3, name: 'المنشاوي (مجود)' },
            ].map((fastReciter) => {
              const isSelected = selectedReciter.id === fastReciter.id;
              return (
                <button
                  type="button"
                  key={fastReciter.id}
                  onClick={() => {
                    const reciter = RECITERS.find((r) => r.id === fastReciter.id);
                    if (reciter) handleReciterChange(reciter);
                  }}
                  className={`min-h-[40px] px-2.5 py-2 rounded-xl border text-center text-xs font-bold transition-all truncate cursor-pointer ${
                    isSelected
                      ? 'bg-[#800020] text-white border-[#800020] shadow-md shadow-[#800020]/20'
                      : 'bg-slate-50 text-slate-700 hover:bg-rose-50 hover:text-[#800020] border-slate-200'
                  }`}
                >
                  {fastReciter.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Historical Recordings Authenticity Banner */}
      {selectedReciter.id === 24 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-slate-900 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <Mic2 size={19} />
          </div>
          <div className="text-xs sm:text-sm leading-relaxed">
            <span className="font-bold block text-amber-900 mb-0.5">
              تسجيلات الشيخ محمد رفعت التاريخية الأصلية
            </span>
            تلاوات نادرة بصوت قيثارة السماء الحقيقي (٣١ سورة مسجلة وموثقة) من أرشيف الإذاعة المصرية بجودة نقية دون أي تعديل للأصوات.
          </div>
        </div>
      )}

      {selectedReciter.id === 25 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-slate-900 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
            <Mic2 size={19} />
          </div>
          <div className="text-xs sm:text-sm leading-relaxed">
            <span className="font-bold block text-emerald-900 mb-0.5">
              المصحف المجود للشيخ شعبان الصياد
            </span>
            تلاوات مجودة نادرة وموثقة (٦٥ سورة بصوته الأصيل الخاشع) بجودة صوتية عالية.
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="flex items-center justify-between px-0.5 text-xs text-slate-500">
        <span className="font-bold text-slate-900">{selectedReciter.name}</span>
        <span className="tabular-nums font-semibold">{filteredSurahs.length} سورة</span>
      </div>

      {/* Surahs Grid — 2 columns side-by-side on mobile */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {filteredSurahs.map(({ name: surahName, index }) => {
          const isCurrentActive = playingSurah === index;
          const isCurrentPlaying = isCurrentActive && isQuranPlaying;
          const isCurrentLoading = isCurrentActive && isQuranLoading;
          const dlUrl = getSurahAudioUrl(selectedReciter, index);

          return (
            <div
              key={index}
              className={`p-3 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-all shadow-sm ${
                isCurrentActive
                  ? 'border-[#800020] bg-rose-50/70 shadow-md'
                  : 'border-slate-200 bg-white hover:border-[#800020]/40'
              }`}
            >
              <button
                type="button"
                onClick={() => playSurah(index)}
                className="flex items-center gap-2.5 min-w-0 flex-1 text-start cursor-pointer"
              >
                <span
                  className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-[11px] sm:text-xs font-extrabold tabular-nums shrink-0 transition-colors ${
                    isCurrentActive
                      ? 'bg-[#800020] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <span
                    className={`text-xs sm:text-base font-extrabold block truncate ${
                      isCurrentActive ? 'text-[#800020]' : 'text-slate-900'
                    }`}
                  >
                    سورة {surahName}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-slate-500 block">
                    {index < 86 ? 'مكية' : 'مدنية'}
                  </span>
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0 justify-end">
                <button
                  type="button"
                  onClick={() => playSurah(index)}
                  className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                    isCurrentActive
                      ? 'bg-[#800020] text-white'
                      : 'bg-rose-50 text-[#800020] hover:bg-rose-100'
                  }`}
                  aria-label={isCurrentPlaying ? `إيقاف سورة ${surahName}` : `تشغيل سورة ${surahName}`}
                >
                  {isCurrentLoading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : isCurrentPlaying ? (
                    <Pause size={16} className="fill-current" />
                  ) : (
                    <Play size={16} className="fill-current" />
                  )}
                </button>
                <a
                  href={dlUrl}
                  onClick={(e) => forceDownload(index, e)}
                  target="_blank"
                  rel="noreferrer"
                  download
                  aria-label={`تحميل سورة ${surahName}`}
                  title="تحميل السورة"
                  className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  {downloadingSurah === index ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Download size={15} />
                  )}
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {filteredSurahs.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 px-4">
          <p className="text-slate-600 font-bold text-base">
            لم يتم العثور على سورة تطابق «{searchQuery}»
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-4 min-h-[42px] px-5 bg-[#800020] text-white text-sm font-bold rounded-xl hover:bg-rose-800 transition-colors cursor-pointer"
          >
            عرض جميع السور
          </button>
        </div>
      )}

      {/* Docked Audio Player — Restored slate-900 with emerald-teal progress bar */}
      <AnimatePresence>
        {playingSurah !== null && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="fixed bottom-[72px] lg:bottom-5 inset-x-3 sm:inset-x-6 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:w-full lg:max-w-3xl bg-slate-900/95 backdrop-blur-xl text-white rounded-2xl shadow-2xl border border-slate-700/80 z-40 overflow-hidden"
          >
            {/* Top Progress Line */}
            <div className="w-full bg-white/10 h-1.5 relative overflow-hidden">
              <div
                className="h-full bg-white/25 transition-all duration-300 absolute top-0 start-0 pointer-events-none"
                style={{ width: `${bufferedProgress || 0}%` }}
              />
              <div
                className="h-full bg-gradient-to-l from-emerald-400 to-teal-400 transition-all duration-150 relative z-10"
                style={{ width: `${quranProgress || 0}%` }}
              />
            </div>

            <div className="p-3 sm:p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600/25 border border-emerald-500/30 text-emerald-300 flex items-center justify-center shrink-0">
                    <Volume2 size={19} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-bold text-white truncate">
                      سورة {SURAHS[playingSurah]}
                    </span>
                    <span className="text-xs text-slate-300 truncate">
                      {selectedReciter.name}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={playPrevSurah}
                    disabled={!hasPrevSurah()}
                    className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-white disabled:opacity-30 transition-colors cursor-pointer"
                    aria-label="السورة السابقة"
                  >
                    <SkipForward size={19} />
                  </button>

                  <button
                    type="button"
                    onClick={() => playSurah(playingSurah)}
                    className="w-11 h-11 bg-emerald-600 hover:bg-emerald-500 rounded-xl flex items-center justify-center text-white transition-colors active:scale-95 cursor-pointer shadow-lg shadow-emerald-950/50"
                    aria-label={isQuranPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                  >
                    {isQuranLoading ? (
                      <Loader2 size={21} className="animate-spin" />
                    ) : isQuranPlaying ? (
                      <Pause size={21} className="fill-current" />
                    ) : (
                      <Play size={21} className="fill-current" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={playNextSurah}
                    disabled={!hasNextSurah()}
                    className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-white disabled:opacity-30 transition-colors cursor-pointer"
                    aria-label="السورة التالية"
                  >
                    <SkipBack size={19} />
                  </button>

                  <button
                    type="button"
                    onClick={stopQuran}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors ms-1 cursor-pointer"
                    aria-label="إغلاق المشغل"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs">
                <span className="font-mono text-slate-300 shrink-0 w-10 text-end tabular-nums text-[11px]" dir="ltr">
                  {formatTime(quranCurrentTime)}
                </span>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={quranProgress || 0}
                  onChange={handleSeek}
                  aria-label="شريط تقدم التلاوة"
                  className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                />

                <span className="font-mono text-slate-300 shrink-0 w-10 text-start tabular-nums text-[11px]" dir="ltr">
                  {formatTime(quranDuration)}
                </span>

                <div className="hidden sm:flex items-center gap-1 shrink-0 border-s border-white/15 ps-2">
                  <button
                    type="button"
                    onClick={toggleQuranMute}
                    className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
                    aria-label={isQuranMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
                  >
                    {isQuranMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>

                  <a
                    href={getSurahAudioUrl(selectedReciter, playingSurah)}
                    onClick={(e) => forceDownload(playingSurah, e)}
                    target="_blank"
                    rel="noreferrer"
                    download
                    aria-label="تحميل السورة MP3"
                    className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
                  >
                    {downloadingSurah === playingSurah ? (
                      <Loader2 size={16} className="animate-spin text-emerald-400" />
                    ) : (
                      <Download size={16} />
                    )}
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
