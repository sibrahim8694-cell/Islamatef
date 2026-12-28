import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  ReactNode,
} from 'react';
import { toast } from 'sonner';
import {
  ADHAN_LAST_FIRED_STORAGE_KEY,
  AdhanSettings,
  Muezzin,
  OBLIGATORY_PRAYERS,
  getMuezzinById,
  loadAdhanSettings,
  saveAdhanSettings,
} from '../lib/adhanData';
import {
  PRAYER_LABELS,
  PrayerKey,
  fetchDailyPrayerTimes,
  getCairoNowParts,
  loadSavedLocation,
  loadSavedMadhab,
  parseTimeToMinutes,
} from '../lib/egyptPrayer';

interface AdhanContextValue {
  settings: AdhanSettings;
  updateSettings: (partial: Partial<AdhanSettings>) => void;
  togglePrayerAlert: (key: Exclude<PrayerKey, 'Sunrise'>) => void;
  isAdhanPlaying: boolean;
  isAdhanLoading: boolean;
  playingMuezzin: Muezzin | null;
  currentAlertTitle: string | null;
  isAutoAlertActive: boolean;
  adhanError: string | null;
  playAdhan: (muezzinId?: string, title?: string, isAuto?: boolean) => Promise<void>;
  stopAdhan: () => void;
  requestNotificationPermission: () => Promise<boolean>;
}

const AdhanContext = createContext<AdhanContextValue | undefined>(undefined);

export const AdhanProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AdhanSettings>(() => loadAdhanSettings());
  const [isAdhanPlaying, setIsAdhanPlaying] = useState(false);
  const [isAdhanLoading, setIsAdhanLoading] = useState(false);
  const [playingMuezzin, setPlayingMuezzin] = useState<Muezzin | null>(null);
  const [currentAlertTitle, setCurrentAlertTitle] = useState<string | null>(null);
  const [isAutoAlertActive, setIsAutoAlertActive] = useState(false);
  const [adhanError, setAdhanError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const attemptRef = useRef(0);
  const volumeRef = useRef(settings.volume);
  volumeRef.current = settings.volume;

  // Initialize persistent Audio instance once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.volume = settings.volume;
    audioRef.current = audio;

    audio.onplaying = () => {
      setIsAdhanLoading(false);
      setIsAdhanPlaying(true);
      setAdhanError(null);
    };
    audio.onended = () => {
      setIsAdhanPlaying(false);
      setIsAdhanLoading(false);
      setPlayingMuezzin(null);
      setCurrentAlertTitle(null);
      setIsAutoAlertActive(false);
    };
    audio.onpause = () => {
      if (audio.ended || !audio.src) return;
      setIsAdhanPlaying(false);
    };

    return () => {
      audio.pause();
      audio.removeAttribute('src');
    };
  }, []);

  // Keep audio volume synced
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = Math.min(1, Math.max(0, settings.volume));
    }
  }, [settings.volume]);

  const stopAdhan = useCallback(() => {
    attemptRef.current += 1;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setIsAdhanPlaying(false);
    setIsAdhanLoading(false);
    setPlayingMuezzin(null);
    setCurrentAlertTitle(null);
    setIsAutoAlertActive(false);
    setAdhanError(null);
  }, []);

  const playAdhan = useCallback(
    async (muezzinId?: string, title?: string, isAuto = false) => {
      const audio = audioRef.current;
      if (!audio) return;

      const target = getMuezzinById(muezzinId || settings.selectedMuezzinId);

      // Toggle off if user clicks the exact same preview button while playing
      if (!isAuto && isAdhanPlaying && playingMuezzin?.id === target.id && !title) {
        stopAdhan();
        return;
      }

      const attemptId = ++attemptRef.current;
      setIsAdhanLoading(true);
      setAdhanError(null);
      setPlayingMuezzin(target);
      setCurrentAlertTitle(title || `أذان بصوت ${target.nameAr}`);
      setIsAutoAlertActive(isAuto);

      const tryPlayUrl = async (url: string): Promise<boolean> => {
        try {
          audio.pause();
          audio.src = url;
          audio.volume = Math.min(1, Math.max(0, volumeRef.current));
          audio.load();
          const p = audio.play();
          if (p !== undefined) await p;
          return true;
        } catch (err: any) {
          if (err?.name === 'AbortError') return false;
          return false;
        }
      };

      const okPrimary = await tryPlayUrl(target.primaryUrl);
      if (attemptId !== attemptRef.current) return;

      if (okPrimary) {
        setIsAdhanLoading(false);
        setIsAdhanPlaying(true);
        return;
      }

      // Automatic fallback to GitHub Raw mirror
      const okFallback = await tryPlayUrl(target.fallbackUrl);
      if (attemptId !== attemptRef.current) return;

      if (okFallback) {
        setIsAdhanLoading(false);
        setIsAdhanPlaying(true);
        return;
      }

      setIsAdhanLoading(false);
      setIsAdhanPlaying(false);
      if (isAuto) {
        // Auto-play may be blocked by browser policy until user interacts; keep banner visible with play button
        setAdhanError('انقر تشغيل للاستماع إلى الأذان (قام المتصفح بتأجيل التشغيل التلقائي)');
      } else {
        setAdhanError('تعذر تشغيل صوت الأذان حالياً، يرجى التحقق من الاتصال بالإنترنت.');
        toast.error('تعذر تحميل صوت المؤذن حالياً، حاول مرة أخرى.');
      }
    },
    [isAdhanPlaying, playingMuezzin?.id, settings.selectedMuezzinId, stopAdhan]
  );

  const updateSettings = useCallback((partial: Partial<AdhanSettings>) => {
    setSettings(prev => {
      const next: AdhanSettings = {
        ...prev,
        ...partial,
        prayers: partial.prayers ? { ...prev.prayers, ...partial.prayers } : prev.prayers,
      };
      saveAdhanSettings(next);
      return next;
    });
  }, []);

  const togglePrayerAlert = useCallback((key: Exclude<PrayerKey, 'Sunrise'>) => {
    setSettings(prev => {
      const next: AdhanSettings = {
        ...prev,
        prayers: {
          ...prev.prayers,
          [key]: !prev.prayers[key],
        },
      };
      saveAdhanSettings(next);
      return next;
    });
  }, []);

  const requestNotificationPermission = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      toast.info('متصفحك الحالي لا يدعم إشعارات سطح المكتب/الهاتف');
      return false;
    }
    if (Notification.permission === 'granted') {
      updateSettings({ notificationsEnabled: true });
      toast.success('إشعارات الأذان مفعّلة بنجاح');
      return true;
    }
    if (Notification.permission === 'denied') {
      toast.error('تم رفض الإشعارات مسبقاً، يرجى تفعيلها من إعدادات المتصفح');
      return false;
    }
    const perm = await Notification.requestPermission();
    const granted = perm === 'granted';
    updateSettings({ notificationsEnabled: granted });
    if (granted) {
      toast.success('تم تفعيل إشعارات الأذان بنجاح');
    } else {
      toast.info('يمكنك تشغيل الأذان داخل التطبيق حتى بدون الإشعارات');
    }
    return granted;
  }, [updateSettings]);

  // Automatic Adhan scheduler running across the whole app
  useEffect(() => {
    if (!settings.enabled) return;

    const checkSchedule = async () => {
      try {
        const location = loadSavedLocation();
        const madhab = loadSavedMadhab();
        const now = new Date();
        const cairo = getCairoNowParts(now);
        const daily = await fetchDailyPrayerTimes(location, madhab, now);

        const nowMinutes = cairo.hour * 60 + cairo.minute;

        for (const key of OBLIGATORY_PRAYERS) {
          if (!settings.prayers[key]) continue;
          const prayerMin = parseTimeToMinutes(daily.times[key]);

          // Match exact prayer minute (0 to 1 minute tolerance)
          if (nowMinutes === prayerMin) {
            const stamp = `${cairo.dateKey}_${key}`;
            let lastFired = '';
            try {
              lastFired = localStorage.getItem(ADHAN_LAST_FIRED_STORAGE_KEY) || '';
            } catch {
              // ignore
            }
            if (lastFired === stamp) return;

            try {
              localStorage.setItem(ADHAN_LAST_FIRED_STORAGE_KEY, stamp);
            } catch {
              // ignore
            }

            const title = `حان الآن وقت صلاة ${PRAYER_LABELS[key]} في ${location.nameAr}`;
            const chosenMuezzinId =
              key === 'Fajr' ? settings.fajrMuezzinId : settings.selectedMuezzinId;

            if (
              settings.notificationsEnabled &&
              typeof window !== 'undefined' &&
              'Notification' in window &&
              Notification.permission === 'granted'
            ) {
              try {
                new Notification(title, {
                  body: `الأذان بصوت ${getMuezzinById(chosenMuezzinId).nameAr}`,
                  lang: 'ar',
                  dir: 'rtl',
                });
              } catch {
                // ignore
              }
            }

            toast.info(title);
            playAdhan(chosenMuezzinId, title, true);
            break;
          }
        }
      } catch {
        // silent fail on background tick
      }
    };

    checkSchedule();
    const timer = setInterval(checkSchedule, 12000);
    return () => clearInterval(timer);
  }, [settings, playAdhan]);

  return (
    <AdhanContext.Provider
      value={{
        settings,
        updateSettings,
        togglePrayerAlert,
        isAdhanPlaying,
        isAdhanLoading,
        playingMuezzin,
        currentAlertTitle,
        isAutoAlertActive,
        adhanError,
        playAdhan,
        stopAdhan,
        requestNotificationPermission,
      }}
    >
      {children}
    </AdhanContext.Provider>
  );
};

export const useAdhan = () => {
  const ctx = useContext(AdhanContext);
  if (!ctx) {
    throw new Error('useAdhan must be used within an AdhanProvider');
  }
  return ctx;
};
