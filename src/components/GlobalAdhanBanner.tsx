import React from 'react';
import { Volume2, X, Loader2, Play, Square } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAdhan } from '../context/AdhanContext';
import { AFTER_ADHAN_DUA } from '../lib/adhanData';

export const GlobalAdhanBanner: React.FC = () => {
  const {
    isAdhanPlaying,
    isAdhanLoading,
    playingMuezzin,
    currentAlertTitle,
    isAutoAlertActive,
    adhanError,
    playAdhan,
    stopAdhan,
  } = useAdhan();

  const shouldShow =
    isAdhanPlaying || isAdhanLoading || (isAutoAlertActive && Boolean(currentAlertTitle));

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.aside
          initial={{ y: -32, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -32, opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          dir="rtl"
          role="alert"
          aria-live="assertive"
          className="fixed top-4 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-lg z-[90] bg-emerald-950 text-white border border-amber-300/40 rounded-2xl shadow-2xl p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-300/20 text-amber-200 flex items-center justify-center shrink-0">
                {isAdhanLoading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Volume2 size={20} />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-white truncate">
                  {currentAlertTitle || 'جاري رفع الأذان'}
                </h3>
                {playingMuezzin && (
                  <p className="text-xs text-emerald-200/90 truncate mt-0.5">
                    {playingMuezzin.nameAr} · {playingMuezzin.originAr}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {adhanError && playingMuezzin ? (
                <button
                  type="button"
                  onClick={() => playAdhan(playingMuezzin.id, currentAlertTitle || undefined, false)}
                  className="min-h-[38px] px-3 bg-amber-300 hover:bg-amber-200 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Play size={14} className="fill-current" />
                  <span>تشغيل</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopAdhan}
                  className="min-h-[38px] px-3 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  title="إيقاف الأذان"
                >
                  <Square size={12} className="fill-current" />
                  <span>إيقاف</span>
                </button>
              )}

              <button
                type="button"
                onClick={stopAdhan}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="إغلاق تنبيه الأذان"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {adhanError && (
            <p className="text-xs text-amber-200 mt-2.5 leading-relaxed">{adhanError}</p>
          )}

          {isAutoAlertActive && (
            <p className="text-xs text-emerald-100/85 mt-3 pt-3 border-t border-white/10 leading-relaxed">
              {AFTER_ADHAN_DUA}
            </p>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
