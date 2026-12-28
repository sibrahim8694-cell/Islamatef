import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Play, Pause, X, RadioTower, BookOpen, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useGlobalAudio } from '../context/GlobalAudioContext';
import { SURAHS } from '../lib/quranData';

export const GlobalMiniPlayer: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    activeSource,
    isRadioPlaying,
    isRadioLoading,
    radioStreamHealth,
    toggleRadio,
    stopRadio,
    playingSurah,
    selectedReciter,
    isQuranPlaying,
    isQuranLoading,
    quranProgress,
    toggleQuran,
    stopQuran,
  } = useGlobalAudio();

  const isOnRadioPage = location.pathname === '/radio';
  const isOnQuranPage = location.pathname === '/quran';

  const hasActiveRadio = activeSource === 'radio' && (isRadioPlaying || isRadioLoading);
  const hasActiveQuran = activeSource === 'quran' && playingSurah !== null;

  if (!hasActiveRadio && !hasActiveQuran) {
    return null;
  }

  if (hasActiveRadio && isOnRadioPage) return null;
  if (hasActiveQuran && isOnQuranPage) return null;

  return (
    <AnimatePresence>
      <motion.aside
        initial={{ y: 72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 72, opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 240 }}
        className="fixed bottom-[68px] lg:bottom-5 inset-x-3 sm:inset-x-6 max-w-xl mx-auto z-40 bg-[#042b21]/95 backdrop-blur-xl border border-[#d9b66a]/30 text-white p-2.5 sm:p-3 rounded-2xl shadow-xl select-none"
        dir="rtl"
        aria-label="مشغل الصوت العائم"
      >
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(hasActiveRadio ? '/radio' : '/quran')}
            className="flex items-center gap-3 min-w-0 flex-1 text-start hover:opacity-95 transition-opacity cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 text-[#ead49f] flex items-center justify-center shrink-0">
              {hasActiveRadio ? <RadioTower size={20} /> : <BookOpen size={20} />}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-xs sm:text-sm font-bold text-white truncate">
                  {hasActiveRadio
                    ? 'إذاعة القرآن الكريم من القاهرة'
                    : `سورة ${SURAHS[playingSurah || 0]}`}
                </span>
              </div>
              <p className="text-[11px] text-emerald-100/80 truncate mt-0.5">
                {hasActiveRadio
                  ? radioStreamHealth === 'buffering'
                    ? 'جاري الاتصال بالبث...'
                    : '98.2 FM · بث مباشر'
                  : `${selectedReciter.name} · اضغط للعرض`}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={hasActiveRadio ? toggleRadio : toggleQuran}
              className="w-10 h-10 rounded-xl bg-[#c5943c] hover:bg-[#d9b66a] text-[#042b21] flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
              aria-label={
                hasActiveRadio
                  ? isRadioPlaying
                    ? 'إيقاف البث مؤقتاً'
                    : 'تشغيل البث'
                  : isQuranPlaying
                    ? 'إيقاف السورة مؤقتاً'
                    : 'متابعة التلاوة'
              }
            >
              {(hasActiveRadio && isRadioLoading) || (hasActiveQuran && isQuranLoading) ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (hasActiveRadio ? isRadioPlaying : isQuranPlaying) ? (
                <Pause size={18} className="fill-current" />
              ) : (
                <Play size={18} className="fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={hasActiveRadio ? stopRadio : stopQuran}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-emerald-200/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="إغلاق المشغل"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {hasActiveQuran && (
          <div className="w-full bg-white/15 h-1 rounded-full overflow-hidden mt-2.5">
            <div
              className="bg-[#d9b66a] h-full transition-all duration-200"
              style={{ width: `${quranProgress}%` }}
            />
          </div>
        )}
      </motion.aside>
    </AnimatePresence>
  );
};
