import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Sun, Moon, CheckCircle2, RotateCcw, Volume2, Pause, Loader2, Play } from 'lucide-react';
import { toast } from 'sonner';
import { AZKAR, ZikrItem } from '../lib/azkarData';

function getTodayStorageKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `islam_portal_azkar_${y}-${m}-${d}`;
}

export default function AzkarPage() {
  const [activeTab, setActiveTab] = useState<'morning' | 'evening'>(() => {
    const hour = new Date().getHours();
    return hour >= 15 || hour < 4 ? 'evening' : 'morning';
  });

  const [progress, setProgress] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(getTodayStorageKey());
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const usedFallbackRef = useRef<boolean>(false);
  const activeKeyRef = useRef<string | null>(null);
  const isPlayingAllRef = useRef<boolean>(false);
  const currentTabListRef = useRef<{ tab: 'morning' | 'evening'; list: ZikrItem[] }>({
    tab: 'morning',
    list: AZKAR.morning,
  });

  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState<boolean>(false);

  const azkarList = activeTab === 'morning' ? AZKAR.morning : AZKAR.evening;
  currentTabListRef.current = { tab: activeTab, list: azkarList };

  useEffect(() => {
    try {
      localStorage.setItem(getTodayStorageKey(), JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const stopAudio = useCallback(() => {
    isPlayingAllRef.current = false;
    setIsPlayingAll(false);
    activeKeyRef.current = null;
    usedFallbackRef.current = false;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    setPlayingKey(null);
    setLoadingKey(null);
  }, []);

  const playZikrByIndex = useCallback(
    (index: number, continueAll: boolean) => {
      const { tab, list } = currentTabListRef.current;
      const zikr = list[index];
      if (!zikr) {
        stopAudio();
        return;
      }

      const key = `${tab}-${index}`;
      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.preload = 'auto';
      }

      const audio = audioRef.current;
      activeKeyRef.current = key;
      usedFallbackRef.current = false;
      isPlayingAllRef.current = continueAll;
      setIsPlayingAll(continueAll);
      setPlayingKey(key);
      setLoadingKey(key);

      audio.oncanplay = () => {
        if (activeKeyRef.current === key) {
          setLoadingKey(null);
        }
      };

      audio.onplaying = () => {
        if (activeKeyRef.current === key) {
          setLoadingKey(null);
          setPlayingKey(key);
        }
      };

      audio.onended = () => {
        if (activeKeyRef.current !== key) return;
        if (isPlayingAllRef.current && index + 1 < currentTabListRef.current.list.length) {
          playZikrByIndex(index + 1, true);
        } else {
          stopAudio();
        }
      };

      audio.onerror = () => {
        if (activeKeyRef.current !== key) return;
        if (!usedFallbackRef.current && zikr.fallbackAudioUrl) {
          usedFallbackRef.current = true;
          setLoadingKey(key);
          audio.src = zikr.fallbackAudioUrl;
          audio.load();
          audio.play().catch((err: unknown) => {
            const name = err instanceof DOMException ? err.name : '';
            if (name !== 'AbortError' && activeKeyRef.current === key) {
              toast.error('تعذر تشغيل الصوت، تحقق من الاتصال بالإنترنت');
              stopAudio();
            }
          });
        } else {
          toast.error('تعذر تشغيل الصوت، تحقق من الاتصال بالإنترنت');
          stopAudio();
        }
      };

      audio.src = zikr.audioUrl;
      audio.load();
      audio.play().catch((err: unknown) => {
        const name = err instanceof DOMException ? err.name : '';
        if (name !== 'AbortError' && activeKeyRef.current === key) {
          if (!usedFallbackRef.current && zikr.fallbackAudioUrl) {
            usedFallbackRef.current = true;
            audio.src = zikr.fallbackAudioUrl;
            audio.load();
            audio.play().catch(() => {
              if (activeKeyRef.current === key) {
                toast.error('تعذر تشغيل الصوت، تحقق من الاتصال بالإنترنت');
                stopAudio();
              }
            });
          } else {
            toast.error('تعذر تشغيل الصوت، تحقق من الاتصال بالإنترنت');
            stopAudio();
          }
        }
      });
    },
    [stopAudio]
  );

  const toggleZikrAudio = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const key = `${activeTab}-${index}`;
    if (playingKey === key) {
      stopAudio();
    } else {
      playZikrByIndex(index, false);
    }
  };

  const togglePlayAll = () => {
    if (isPlayingAll) {
      stopAudio();
    } else {
      playZikrByIndex(0, true);
    }
  };

  useEffect(() => {
    stopAudio();
  }, [activeTab, stopAudio]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
        audioRef.current = null;
      }
    };
  }, []);

  const completedCount = azkarList.filter(
    (_, i) => (progress[`${activeTab}-${i}`] || 0) >= azkarList[i].count
  ).length;
  const completionPct = azkarList.length
    ? Math.round((completedCount / azkarList.length) * 100)
    : 0;

  const handleZikrClick = (index: number, requiredCount: number) => {
    const key = `${activeTab}-${index}`;
    const current = progress[key] || 0;
    if (current < requiredCount) {
      setProgress((prev) => ({ ...prev, [key]: current + 1 }));
    }
  };

  const resetProgress = () => {
    setProgress((prev) => {
      const next = { ...prev };
      azkarList.forEach((_, index) => {
        delete next[`${activeTab}-${index}`];
      });
      return next;
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 sm:space-y-6 pb-10" dir="rtl">
      {/* Restored Vibrant Indigo Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 px-5 py-7 sm:px-9 sm:py-9 text-white shadow-xl border border-indigo-800/40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-20 w-72 h-72 rounded-full bg-amber-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -start-16 w-64 h-64 rounded-full bg-rose-500/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="max-w-xl space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              حصن المسلم · بصوت مشايخ معتمدين
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold leading-snug tracking-tight">
              أذكار{' '}
              <span className="bg-gradient-to-l from-amber-300 to-orange-400 bg-clip-text text-transparent">
                الصباح والمساء
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/85 leading-relaxed">
              تلاوة صوتية حقيقية بصوت الشيخ مشاري العفاسي والشيخ حمد الدريهم · اضغط على الذكر للعدّ وحفظ تقدمك اليومي تلقائياً.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm border border-white/15 px-5 py-4 rounded-2xl flex items-center gap-4 shrink-0 self-start sm:self-center">
            <div>
              <p className="text-2xl font-extrabold tabular-nums leading-none">
                <span className="text-amber-300">{completedCount}</span>
                <span className="text-indigo-200/80 text-base font-semibold">
                  {' '}
                  / {azkarList.length}
                </span>
              </p>
              <p className="text-xs text-indigo-100/80 mt-1">الأذكار المكتملة اليوم</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400/25 to-orange-500/25 border border-amber-300/35 flex items-center justify-center text-sm font-extrabold text-amber-200 tabular-nums">
              {completionPct}%
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative z-10 w-full h-2 bg-white/10 rounded-full overflow-hidden mt-5">
          <div
            className="h-full bg-gradient-to-l from-amber-300 to-orange-400 transition-all duration-300 rounded-full"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </section>

      {/* Tabs + Listen All + Reset */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm w-full sm:w-auto sm:min-w-[300px]">
          <button
            type="button"
            onClick={() => setActiveTab('morning')}
            className={`flex-1 min-h-[44px] px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'morning'
                ? 'bg-[#800020] text-white shadow-md shadow-[#800020]/20'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Sun size={17} />
            <span>أذكار الصباح</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('evening')}
            className={`flex-1 min-h-[44px] px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'evening'
                ? 'bg-[#800020] text-white shadow-md shadow-[#800020]/20'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Moon size={17} />
            <span>أذكار المساء</span>
          </button>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={togglePlayAll}
            className={`min-h-[42px] px-4 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shadow-sm ${
              isPlayingAll
                ? 'bg-[#800020] text-white'
                : 'bg-emerald-700 hover:bg-emerald-800 text-white'
            }`}
          >
            {isPlayingAll ? <Pause size={16} className="fill-current" /> : <Play size={16} className="fill-current" />}
            <span>{isPlayingAll ? 'إيقاف الاستماع' : 'استماع متواصل'}</span>
          </button>

          <button
            type="button"
            onClick={resetProgress}
            className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 flex items-center justify-center gap-1.5 text-slate-600 hover:text-[#800020] text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-sm"
          >
            <RotateCcw size={15} />
            <span>تصفير</span>
          </button>
        </div>
      </div>

      {/* Azkar Grid — 2 sections side-by-side on mobile */}
      <div className="grid grid-cols-2 sm:grid-cols-2 gap-2.5 sm:gap-4">
        {azkarList.map((zikr, index) => {
          const key = `${activeTab}-${index}`;
          const currentCount = progress[key] || 0;
          const isDone = currentCount >= zikr.count;
          const isThisPlaying = playingKey === key;
          const isThisLoading = loadingKey === key;

          return (
            <motion.article
              key={`${activeTab}-${index}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(index, 8) * 0.025 }}
              onClick={() => handleZikrClick(index, zikr.count)}
              className={`relative overflow-hidden cursor-pointer select-none rounded-2xl p-3 sm:p-6 border shadow-sm transition-all flex flex-col justify-between gap-3 ${
                isDone
                  ? 'bg-emerald-50 border-emerald-300'
                  : isThisPlaying
                    ? 'bg-rose-50/60 border-[#800020]/50 shadow-md'
                    : 'bg-white border-slate-200/90 hover:border-[#800020]/40'
              }`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <span
                  className={`text-[10px] sm:text-xs font-extrabold tabular-nums px-2 py-0.5 rounded-lg ${
                    isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                {isDone && (
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-emerald-700">
                    <CheckCircle2 size={14} />
                    <span className="hidden sm:inline">مكتمل</span>
                  </span>
                )}
              </div>

              <div className="space-y-2 flex-1">
                <p
                  className={`text-[12.5px] sm:text-[1.0625rem] leading-[1.85] sm:leading-[2] font-semibold text-start ${
                    isDone ? 'text-emerald-950' : 'text-slate-800'
                  }`}
                >
                  {zikr.text}
                </p>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500 truncate">
                  {zikr.reciter}
                </p>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={(e) => toggleZikrAudio(index, e)}
                  aria-label={isThisPlaying ? 'إيقاف صوت الشيخ' : 'الاستماع بصوت الشيخ'}
                  title={isThisPlaying ? 'إيقاف الصوت' : `استمع بصوت ${zikr.reciter}`}
                  className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer border ${
                    isThisPlaying
                      ? 'bg-[#800020] text-white border-[#800020]'
                      : 'bg-slate-50 border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-600 hover:text-[#800020]'
                  }`}
                >
                  {isThisLoading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : isThisPlaying ? (
                    <Pause size={16} className="fill-current" />
                  ) : (
                    <Volume2 size={16} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleZikrClick(index, zikr.count);
                  }}
                  className={`flex-1 min-h-[36px] sm:min-h-[44px] px-2 sm:px-4 rounded-xl font-extrabold text-xs sm:text-sm tabular-nums transition-colors text-center cursor-pointer ${
                    isDone
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-rose-50 text-[#800020] border border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  {isDone ? 'تم ✓' : `${currentCount} / ${zikr.count}`}
                </button>
              </div>

              {!isDone && currentCount > 0 && (
                <div
                  className="absolute bottom-0 start-0 h-1 bg-[#800020] transition-all duration-300"
                  style={{ width: `${(currentCount / zikr.count) * 100}%` }}
                />
              )}
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
