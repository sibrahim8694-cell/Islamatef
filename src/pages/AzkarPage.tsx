import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Sun, Moon, CheckCircle2, RotateCcw, Volume2 } from 'lucide-react';
import { AZKAR } from '../lib/azkarData';
import { playTTS } from '../lib/tts';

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

  useEffect(() => {
    try {
      localStorage.setItem(getTodayStorageKey(), JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const azkarList = activeTab === 'morning' ? AZKAR.morning : AZKAR.evening;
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
    <div className="max-w-5xl mx-auto space-y-5 sm:space-y-6 pb-8" dir="rtl">
      {/* Sanctuary Header */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#042b21] islamic-geo-surface border border-[#065f46]/50 px-5 py-6 sm:px-8 sm:py-8 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-medium text-[#ead49f]">حصن المسلم اليومي</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-snug tracking-tight">
              أذكار الصباح <span className="text-[#ead49f]">والمساء</span>
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              ألا بذكر الله تطمئن القلوب · اضغط على أي بطاقة لتسجيل الذكر وحفظ تقدمك اليومي تلقائياً.
            </p>
          </div>

          <div className="bg-white/10 border border-white/15 px-5 py-4 rounded-2xl flex items-center gap-4 shrink-0 self-start sm:self-center">
            <div>
              <p className="text-2xl font-extrabold tabular-nums leading-none">
                <span className="text-[#ead49f]">{completedCount}</span>
                <span className="text-emerald-200/70 text-base font-semibold">
                  {' '}
                  / {azkarList.length}
                </span>
              </p>
              <p className="text-xs text-emerald-100/80 mt-1">الأذكار المكتملة اليوم</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#d9b66a]/20 border border-[#d9b66a]/30 flex items-center justify-center text-sm font-extrabold text-[#ead49f] tabular-nums">
              {completionPct}%
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-5">
          <div
            className="h-full bg-[#d9b66a] transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </section>

      {/* Tabs + Reset Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex bg-[#efeee7] p-1 rounded-2xl border border-[#e3e0d6] w-full sm:w-auto sm:min-w-[320px]">
          <button
            type="button"
            onClick={() => setActiveTab('morning')}
            className={`flex-1 min-h-[44px] px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'morning'
                ? 'bg-[#064e3b] text-white'
                : 'text-[#43534d] hover:text-[#11201b]'
            }`}
          >
            <Sun size={17} />
            <span>أذكار الصباح</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('evening')}
            className={`flex-1 min-h-[44px] px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'evening'
                ? 'bg-[#064e3b] text-white'
                : 'text-[#43534d] hover:text-[#11201b]'
            }`}
          >
            <Moon size={17} />
            <span>أذكار المساء</span>
          </button>
        </div>

        <button
          type="button"
          onClick={resetProgress}
          className="min-h-[42px] px-4 rounded-xl border border-[#e3e0d6] bg-white hover:bg-[#efeee7] flex items-center justify-center gap-2 text-[#43534d] hover:text-[#11201b] text-xs sm:text-sm font-semibold transition-colors cursor-pointer self-end sm:self-auto"
        >
          <RotateCcw size={16} />
          <span>تصفير العداد</span>
        </button>
      </div>

      {/* Azkar Grid — 1 col on mobile for serene reading of long Arabic supplications */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        {azkarList.map((zikr, index) => {
          const key = `${activeTab}-${index}`;
          const currentCount = progress[key] || 0;
          const isDone = currentCount >= zikr.count;

          return (
            <motion.article
              key={`${activeTab}-${index}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(index, 8) * 0.025 }}
              onClick={() => handleZikrClick(index, zikr.count)}
              className={`relative overflow-hidden cursor-pointer select-none rounded-2xl p-5 sm:p-6 border transition-colors touch-press flex flex-col justify-between gap-4 ${
                isDone
                  ? 'bg-[#eef7f3] border-[#7abca3]'
                  : 'bg-white border-[#e3e0d6] hover:border-[#065f46]/50'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-bold text-[#65756f] tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {isDone && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#064e3b]">
                    <CheckCircle2 size={16} />
                    <span>مكتمل</span>
                  </span>
                )}
              </div>

              <p
                className={`text-base sm:text-[1.0625rem] leading-[2] font-medium text-start ${
                  isDone ? 'text-[#053b2e]' : 'text-[#11201b]'
                }`}
              >
                {zikr.text}
              </p>

              <div className="flex items-center gap-2.5 pt-2 border-t border-[#efeee7]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playTTS(zikr.text, 'ar-SA');
                  }}
                  aria-label="الاستماع للذكر"
                  title="استمع للذكر"
                  className="w-11 h-11 rounded-xl bg-[#f7f6f1] border border-[#e3e0d6] hover:bg-[#fbf7ec] hover:border-[#ead49f] text-[#43534d] hover:text-[#875e20] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <Volume2 size={18} />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleZikrClick(index, zikr.count);
                  }}
                  className={`flex-1 min-h-[44px] px-4 rounded-xl font-bold text-sm tabular-nums transition-colors text-center cursor-pointer ${
                    isDone
                      ? 'bg-[#064e3b] text-white'
                      : 'bg-[#eef7f3] text-[#064e3b] border border-[#d5ebe1] hover:bg-[#d5ebe1]'
                  }`}
                >
                  {isDone ? 'تم الإكمال' : `${currentCount} / ${zikr.count}`}
                </button>
              </div>

              {!isDone && currentCount > 0 && (
                <div
                  className="absolute bottom-0 start-0 h-1 bg-[#c5943c] transition-all duration-300"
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
