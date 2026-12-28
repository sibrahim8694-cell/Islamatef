import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  RotateCcw,
  CheckCircle2,
  Clock,
  Info,
  ArrowRight,
  ArrowLeft,
  Navigation,
} from 'lucide-react';
import { toast } from 'sonner';
import { EgyptLocationPicker } from '../components/EgyptLocationPicker';
import { QiblaCompass } from '../components/QiblaCompass';
import {
  LocationState,
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  getArabicCardinal,
  loadSavedLocation,
  shortestAngleDelta,
} from '../lib/egyptPrayer';

interface DeviceOrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface DeviceOrientationEventConstructorWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export default function QiblaPage() {
  const [location, setLocation] = useState<LocationState>(() => loadSavedLocation());
  const [liveActive, setLiveActive] = useState(false);
  const [sensorSupported, setSensorSupported] = useState<boolean>(true);
  const [sensorError, setSensorError] = useState<string | null>(null);
  const [heading, setHeading] = useState<number>(0); // degrees clockwise from North
  const [manualHeading, setManualHeading] = useState<number>(0);
  const lastAlignedRef = useRef<boolean>(false);
  const receivedEventRef = useRef<boolean>(false);

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(location.lat, location.lng),
    [location.lat, location.lng]
  );

  const distanceKm = useMemo(
    () => calculateDistanceToKaabaKm(location.lat, location.lng),
    [location.lat, location.lng]
  );

  const cardinalAr = useMemo(() => getArabicCardinal(qiblaBearing), [qiblaBearing]);

  const effectiveHeading = liveActive ? heading : manualHeading;
  const deltaToQibla = shortestAngleDelta(effectiveHeading, qiblaBearing);
  const absDelta = Math.abs(deltaToQibla);
  const isAligned = absDelta <= 5;

  // Subtle haptic confirmation on mobile devices when entering alignment
  useEffect(() => {
    if (isAligned && !lastAlignedRef.current && liveActive) {
      try {
        navigator.vibrate?.(45);
      } catch {
        // ignore vibration unsupported
      }
    }
    lastAlignedRef.current = isAligned;
  }, [isAligned, liveActive]);

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    const e = event as DeviceOrientationEventWithWebkit;
    let compassHeading: number | null = null;

    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) {
      // iOS Safari reports clockwise heading directly from magnetic North
      compassHeading = e.webkitCompassHeading;
    } else if (typeof e.alpha === 'number' && !isNaN(e.alpha)) {
      // Standard Android Chrome: alpha goes counter-clockwise from North
      compassHeading = (360 - e.alpha) % 360;
    }

    if (compassHeading !== null) {
      receivedEventRef.current = true;
      setSensorError(null);
      setHeading(((compassHeading % 360) + 360) % 360);
    }
  }, []);

  useEffect(() => {
    if (!liveActive) return;

    const useAbsolute = 'ondeviceorientationabsolute' in window;
    const eventName = useAbsolute ? 'deviceorientationabsolute' : 'deviceorientation';

    window.addEventListener(eventName, handleOrientation as EventListener, true);
    if (!useAbsolute) {
      window.addEventListener('deviceorientation', handleOrientation as EventListener, true);
    }

    // If no sensor events arrive after 2.2s, inform desktop/unsupported users gracefully
    const timeoutId = setTimeout(() => {
      if (!receivedEventRef.current) {
        setSensorSupported(false);
        setLiveActive(false);
        setSensorError(
          'لم يُرصد حساس بوصلة في هذا الجهاز (معتاد على الحواسيب). يمكنك تدوير القرص يدوياً أو استخدام زاوية القبلة الموضحة من الشمال.'
        );
      }
    }, 2200);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener(eventName, handleOrientation as EventListener, true);
      window.removeEventListener('deviceorientation', handleOrientation as EventListener, true);
    };
  }, [liveActive, handleOrientation]);

  const enableLiveCompass = async () => {
    setSensorError(null);
    receivedEventRef.current = false;

    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setSensorSupported(false);
      setSensorError('متصفحك الحالي لا يدعم مستشعر البوصلة. استخدم الشريط اليدوي أو البوصلة العادية مع الزاوية المحددة.');
      return;
    }

    const DOE = DeviceOrientationEvent as unknown as DeviceOrientationEventConstructorWithPermission;
    if (typeof DOE.requestPermission === 'function') {
      try {
        const permission = await DOE.requestPermission();
        if (permission !== 'granted') {
          setSensorError('تم رفض صلاحية مستشعر الحركة والبوصلة. يمكنك السماح بها من إعدادات المتصفح.');
          return;
        }
      } catch {
        setSensorError('تعذر طلب صلاحية البوصلة على هذا الجهاز.');
        return;
      }
    }

    setSensorSupported(true);
    setLiveActive(true);
    toast.success('تم تفعيل البوصلة الحية — أمسك الهاتف أفقياً وأدر جسمك نحو الكعبة');
  };

  const stopLiveCompass = () => {
    setLiveActive(false);
  };

  const alignPreviewToQibla = () => {
    setLiveActive(false);
    setManualHeading(Math.round(qiblaBearing));
  };

  return (
    <div className="space-y-6 pb-16" dir="rtl">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
            اتجاه القبلة الشريفة
          </h1>
          <p className="text-sm text-slate-600 mt-1 flex flex-wrap items-center gap-x-2">
            <span>حساب فلكي دقيق نحو الكعبة المشرفة</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>{location.nameAr}</span>
          </p>
        </div>

        <EgyptLocationPicker location={location} onChange={setLocation} compact />
      </div>

      {/* Main 2-Column Balanced Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Primary Visual Column: Interactive Astronomical Compass */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-between gap-6">
          {/* Live Direction Status Line */}
          <div className="text-center space-y-1.5 w-full">
            {isAligned ? (
              <div className="inline-flex items-center gap-2 text-emerald-700 font-extrabold text-lg sm:text-xl">
                <CheckCircle2 size={22} className="shrink-0" />
                <span>أنت الآن متجه نحو القبلة المشرفة</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 text-slate-900 font-extrabold text-lg sm:text-xl">
                {deltaToQibla > 0 ? (
                  <>
                    <ArrowRight size={20} className="text-amber-600 shrink-0" />
                    <span>
                      أدر الهاتف لليمين{' '}
                      <span className="font-mono tabular-nums text-emerald-800">
                        {Math.round(absDelta)}°
                      </span>
                    </span>
                  </>
                ) : (
                  <>
                    <ArrowLeft size={20} className="text-amber-600 shrink-0" />
                    <span>
                      أدر الهاتف لليسار{' '}
                      <span className="font-mono tabular-nums text-emerald-800">
                        {Math.round(absDelta)}°
                      </span>
                    </span>
                  </>
                )}
              </div>
            )}
            <p className="text-xs text-slate-500">
              {liveActive
                ? 'البوصلة الحية نشطة · ضع الهاتف أفقياً بشكل مستوٍ'
                : `القبلة عند الزاوية ${qiblaBearing.toFixed(1)}° (${cardinalAr}) من الشمال الحقيقي`}
            </p>
          </div>

          {/* Crisp SVG Compass Rose */}
          <div className="w-full py-2">
            <QiblaCompass
              qiblaBearing={qiblaBearing}
              deviceHeading={effectiveHeading}
              isLiveActive={liveActive}
              isAligned={isAligned}
            />
          </div>

          {/* Interactive Controls */}
          <div className="w-full max-w-md space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {liveActive ? (
                <button
                  type="button"
                  onClick={stopLiveCompass}
                  className="min-h-[44px] px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-press"
                >
                  <RotateCcw size={16} />
                  <span>إيقاف البوصلة الحية</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={enableLiveCompass}
                  className="min-h-[44px] px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-press"
                >
                  <Compass size={17} />
                  <span>تفعيل البوصلة الحية</span>
                </button>
              )}

              <button
                type="button"
                onClick={alignPreviewToQibla}
                className="min-h-[44px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-press"
              >
                <Navigation size={15} />
                <span>معاينة اتجاه القبلة</span>
              </button>
            </div>

            {sensorError && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3 text-center leading-relaxed">
                {sensorError}
              </p>
            )}

            {/* Manual Dial Slider (Always available when live sensor is off) */}
            {!liveActive && (
              <div className="pt-2 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <label htmlFor="manual-heading-range">
                    {sensorSupported ? 'محاكاة زاوية الهاتف يدوياً' : 'التحكم اليدوي بزاوية البوصلة'}
                  </label>
                  <span className="font-mono tabular-nums font-bold text-slate-800" dir="ltr">
                    {Math.round(manualHeading)}°
                  </span>
                </div>
                <input
                  id="manual-heading-range"
                  type="range"
                  min={0}
                  max={359}
                  step={1}
                  value={manualHeading}
                  onChange={e => setManualHeading(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-700"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                  <span>شمال 0°</span>
                  <span>شرق 90°</span>
                  <span>جنوب 180°</span>
                  <span>غرب 270°</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Secondary Info & Calibration Column */}
        <aside className="lg:col-span-5 flex flex-col justify-between gap-6">
          {/* Exact Astronomical Readings */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 divide-y divide-slate-100">
            <h2 className="text-base font-extrabold text-slate-900 pb-4">
              البيانات الفلكية للموقع
            </h2>

            <div className="py-4 flex items-baseline justify-between gap-4">
              <span className="text-sm text-slate-600">زاوية القبلة من الشمال</span>
              <span className="text-2xl font-extrabold font-mono tabular-nums text-emerald-800" dir="ltr">
                {qiblaBearing.toFixed(1)}°
              </span>
            </div>

            <div className="py-4 flex items-baseline justify-between gap-4">
              <span className="text-sm text-slate-600">الاتجاه الجغرافي</span>
              <span className="text-lg font-bold text-slate-900">{cardinalAr}</span>
            </div>

            <div className="py-4 flex items-baseline justify-between gap-4">
              <span className="text-sm text-slate-600">المسافة إلى الكعبة المشرفة</span>
              <span className="text-xl font-extrabold font-mono tabular-nums text-slate-900" dir="ltr">
                {Math.round(distanceKm).toLocaleString('en-US')}{' '}
                <span className="text-xs font-sans font-semibold text-slate-500">كم</span>
              </span>
            </div>

            <div className="pt-4 flex items-baseline justify-between gap-4">
              <span className="text-sm text-slate-600">إحداثيات موقعك</span>
              <span className="text-sm font-mono tabular-nums text-slate-700" dir="ltr">
                {location.lat.toFixed(3)}° N · {location.lng.toFixed(3)}° E
              </span>
            </div>
          </div>

          {/* Calibration Guide */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2.5">
              <Info size={18} className="text-amber-300 shrink-0" />
              <h2 className="text-base font-bold">إرشادات للحصول على أدق نتيجة</h2>
            </div>

            <ol className="space-y-3 text-sm text-slate-300 leading-relaxed list-decimal list-inside">
              <li>أمسك الهاتف أفقياً بشكل مستوٍ موازٍ للأرض بعيداً عن المعادن والمغناطيس.</li>
              <li>إن لاحظت تذبذباً في المؤشر، حرّك الهاتف على شكل رقم (8) بالهواء لمعايرة الحساس.</li>
              <li>استخدم زر «موقعي الدقيق» في الأعلى لحساب زاوية القبلة لمكانك الفعلي.</li>
            </ol>

            <div className="pt-3 border-t border-white/10">
              <Link
                to="/prayer-times"
                className="min-h-[44px] w-full px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors touch-press"
              >
                <Clock size={16} />
                <span>عرض مواقيت الصلاة في {location.nameAr}</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
