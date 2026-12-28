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
      {/* Header Banner */}
      <section className="bg-[#042b21] islamic-geo-surface rounded-2xl sm:rounded-3xl border border-[#065f46]/50 px-5 py-6 sm:px-8 sm:py-8 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#ead49f] flex flex-wrap items-center gap-x-2">
              <span>{RECITERS.length} قارئاً معتمداً</span>
              <span aria-hidden="true">·</span>
              <span>
                {selectedReciter.availableSurahs
                  ? `${selectedReciter.availableSurahs.length} سورة نادرة`
                  : 'المصحف الكامل ١١٤ سورة'}
              </span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">القرآن الكريم</h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              استمع وحمّل تلاوات مجودة ومرتلة لكبار القراء بدقة عالية دون انقطاع مع دعم التشغيل في الخلفية.
            </p>
          </div>
          <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-white/10 border border-[#d9b66a]/30 items-center justify-center text-[#ead49f] shrink-0">
            <BookOpen size={30} strokeWidth={1.7} />
          </div>
        </div>
      </section>

      {/* Controls Card: Reciter + Search + Featured */}
      <section className="bg-white rounded-2xl p-4 sm:p-6 border border-[#e3e0d6] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
          {/* Reciter Selector */}
          <div>
            <label
              htmlFor="quran-reciter-select"
              className="block text-xs font-bold text-[#43534d] mb-1.5"
            >
              اختر القارئ
            </label>
            <div className="relative">
              <select
                id="quran-reciter-select"
                className="w-full min-h-[46px] bg-[#f7f6f1] border border-[#e3e0d6] rounded-xl ps-4 pe-10 py-2.5 focus:outline-none focus:border-[#065f46] appearance-none font-bold text-sm text-[#11201b] cursor-pointer"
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
                className="pointer-events-none absolute top-1/2 -translate-y-1/2 end-3.5 text-[#65756f]"
              />
            </div>
          </div>

          {/* Search Input */}
          <div>
            <label
              htmlFor="quran-surah-search"
              className="block text-xs font-bold text-[#43534d] mb-1.5"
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
                className="w-full min-h-[46px] bg-[#f7f6f1] border border-[#e3e0d6] rounded-xl ps-10 pe-10 py-2.5 focus:outline-none focus:border-[#065f46] font-medium text-sm text-[#11201b] placeholder:text-[#65756f]"
              />
              <Search
                size={17}
                className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-[#65756f]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="مسح البحث"
                  className="w-8 h-8 flex items-center justify-center absolute end-2 top-1/2 -translate-y-1/2 text-[#65756f] hover:text-[#11201b] cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Featured Reciters */}
        <div className="pt-1">
          <p className="text-xs font-bold text-[#65756f] mb-2">القراء المميزون</p>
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
                  className={`min-h-[40px] px-2.5 py-2 rounded-xl border text-center text-xs font-bold transition-colors truncate cursor-pointer ${
                    isSelected
                      ? 'bg-[#064e3b] text-white border-[#064e3b]'
                      : 'bg-[#f7f6f1] text-[#43534d] hover:bg-[#eef7f3] hover:text-[#064e3b] border-[#e3e0d6]'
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
        <div className="bg-[#fbf7ec] border border-[#ead49f] rounded-2xl p-4 text-[#11201b] flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#f5ebd1] text-[#875e20] flex items-center justify-center shrink-0">
            <Mic2 size={19} />
          </div>
          <div className="text-xs sm:text-sm leading-relaxed">
            <span className="font-bold block text-[#875e20] mb-0.5">
              تسجيلات الشيخ محمد رفعت التاريخية الأصلية
            </span>
            تلاوات نادرة بصوت قيثارة السماء الحقيقي (٣١ سورة مسجلة وموثقة) من أرشيف الإذاعة المصرية بجودة نقية دون أي تعديل للأصوات.
          </div>
        </div>
      )}

      {selectedReciter.id === 25 && (
        <div className="bg-[#eef7f3] border border-[#d5ebe1] rounded-2xl p-4 text-[#11201b] flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#d5ebe1] text-[#064e3b] flex items-center justify-center shrink-0">
            <Mic2 size={19} />
          </div>
          <div className="text-xs sm:text-sm leading-relaxed">
            <span className="font-bold block text-[#064e3b] mb-0.5">
              المصحف المجود للشيخ شعبان الصياد
            </span>
            تلاوات مجودة نادرة وموثقة (٦٥ سورة بصوته الأصيل الخاشع) بجودة صوتية عالية.
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="flex items-center justify-between px-0.5 text-xs text-[#65756f]">
        <span className="font-semibold text-[#11201b]">{selectedReciter.name}</span>
        <span className="tabular-nums">{filteredSurahs.length} سورة</span>
      </div>

      {/* Surahs Grid — 1 col on narrow phones for zero clipping, scaling cleanly to 4 cols */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filteredSurahs.map(({ name: surahName, index }) => {
          const isCurrentActive = playingSurah === index;
          const isCurrentPlaying = isCurrentActive && isQuranPlaying;
          const isCurrentLoading = isCurrentActive && isQuranLoading;
          const dlUrl = getSurahAudioUrl(selectedReciter, index);

          return (
            <div
              key={index}
              className={`p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                isCurrentActive
                  ? 'border-[#064e3b] bg-[#eef7f3]'
                  : 'border-[#e3e0d6] bg-white hover:border-[#065f46]/45'
              }`}
            >
              <button
                type="button"
                onClick={() => playSurah(index)}
                className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
              >
                <span
                  className={`w-10 h-10 flex items-center justify-center rounded-xl text-xs font-extrabold tabular-nums shrink-0 transition-colors ${
                    isCurrentActive
                      ? 'bg-[#064e3b] text-[#ead49f]'
                      : 'bg-[#f7f6f1] text-[#43534d]'
                  }`}
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <span
                    className={`text-sm sm:text-base font-bold block truncate ${
                      isCurrentActive ? 'text-[#064e3b]' : 'text-[#11201b]'
                    }`}
                  >
                    سورة {surahName}
                  </span>
                  <span className="text-[11px] text-[#65756f] block mt-0.5">
                    {index < 86 ? 'مكية' : 'مدنية'}
                  </span>
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => playSurah(index)}
                  className={`w-10 h-10 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                    isCurrentActive
                      ? 'bg-[#064e3b] text-white'
                      : 'bg-[#eef7f3] text-[#064e3b] hover:bg-[#d5ebe1]'
                  }`}
                  aria-label={isCurrentPlaying ? `إيقاف سورة ${surahName}` : `تشغيل سورة ${surahName}`}
                >
                  {isCurrentLoading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : isCurrentPlaying ? (
                    <Pause size={17} className="fill-current" />
                  ) : (
                    <Play size={17} className="fill-current" />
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
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#f7f6f1] border border-[#e3e0d6] text-[#43534d] hover:text-[#11201b] hover:bg-[#efeee7] transition-colors"
                >
                  {downloadingSurah === index ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Download size={16} />
                  )}
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {filteredSurahs.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-[#e3e0d6] px-4">
          <p className="text-[#43534d] font-bold text-base">
            لم يتم العثور على سورة تطابق «{searchQuery}»
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-4 min-h-[42px] px-5 bg-[#064e3b] text-white text-sm font-bold rounded-xl hover:bg-[#065f46] transition-colors cursor-pointer"
          >
            عرض جميع السور
          </button>
        </div>
      )}

      {/* Docked Audio Player */}
      <AnimatePresence>
        {playingSurah !== null && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="fixed bottom-[68px] lg:bottom-5 inset-x-3 sm:inset-x-6 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:w-full lg:max-w-3xl bg-[#042b21]/97 backdrop-blur-xl text-white rounded-2xl shadow-2xl border border-[#d9b66a]/30 z-40 overflow-hidden"
          >
            {/* Top Progress Line */}
            <div className="w-full bg-white/10 h-1 relative overflow-hidden">
              <div
                className="h-full bg-white/20 transition-all duration-300 absolute top-0 start-0 pointer-events-none"
                style={{ width: `${bufferedProgress || 0}%` }}
              />
              <div
                className="h-full bg-[#d9b66a] transition-all duration-150 relative z-10"
                style={{ width: `${quranProgress || 0}%` }}
              />
            </div>

            <div className="p-3 sm:p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-white/10 text-[#ead49f] flex items-center justify-center shrink-0">
                    <Volume2 size={19} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-bold text-white truncate">
                      سورة {SURAHS[playingSurah]}
                    </span>
                    <span className="text-xs text-emerald-100/80 truncate">
                      {selectedReciter.name}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={playPrevSurah}
                    disabled={!hasPrevSurah()}
                    className="w-10 h-10 flex items-center justify-center text-emerald-100/80 hover:text-white disabled:opacity-30 transition-colors cursor-pointer"
                    aria-label="السورة السابقة"
                  >
                    <SkipForward size={19} />
                  </button>

                  <button
                    type="button"
                    onClick={() => playSurah(playingSurah)}
                    className="w-11 h-11 bg-[#d9b66a] hover:bg-[#ead49f] rounded-xl flex items-center justify-center text-[#042b21] transition-colors active:scale-95 cursor-pointer"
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
                    className="w-10 h-10 flex items-center justify-center text-emerald-100/80 hover:text-white disabled:opacity-30 transition-colors cursor-pointer"
                    aria-label="السورة التالية"
                  >
                    <SkipBack size={19} />
                  </button>

                  <button
                    type="button"
                    onClick={stopQuran}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-emerald-200/70 hover:text-white hover:bg-white/10 transition-colors ms-1 cursor-pointer"
                    aria-label="إغلاق المشغل"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs">
                <span className="font-mono text-emerald-100/80 shrink-0 w-10 text-end tabular-nums text-[11px]" dir="ltr">
                  {formatTime(quranCurrentTime)}
                </span>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={quranProgress || 0}
                  onChange={handleSeek}
                  aria-label="شريط تقدم التلاوة"
                  className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-[#d9b66a]"
                />

                <span className="font-mono text-emerald-100/80 shrink-0 w-10 text-start tabular-nums text-[11px]" dir="ltr">
                  {formatTime(quranDuration)}
                </span>

                <div className="hidden sm:flex items-center gap-1 shrink-0 border-s border-white/15 ps-2">
                  <button
                    type="button"
                    onClick={toggleQuranMute}
                    className="w-8 h-8 flex items-center justify-center text-emerald-100/80 hover:text-white transition-colors cursor-pointer"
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
                    className="w-8 h-8 flex items-center justify-center text-emerald-100/80 hover:text-white transition-colors"
                  >
                    {downloadingSurah === playingSurah ? (
                      <Loader2 size={16} className="animate-spin text-[#d9b66a]" />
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
