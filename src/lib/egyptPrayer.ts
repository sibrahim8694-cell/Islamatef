export interface EgyptGovernorate {
  id: string;
  nameAr: string;
  regionAr: string;
  lat: number;
  lng: number;
}

export type Madhab = 'shafi' | 'hanafi';
export type PrayerKey = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export interface PrayerTimeEntry {
  key: PrayerKey;
  nameAr: string;
  time24: string; // "HH:MM"
  minutesFromMidnight: number;
  isObligatory: boolean;
}

export interface DailyPrayerData {
  dateKey: string; // YYYY-MM-DD
  gregorianLabelAr: string;
  hijriLabelAr: string;
  hijriMonthAr: string;
  hijriDay: string;
  hijriYear: string;
  times: Record<PrayerKey, string>; // "HH:MM" 24-hour Cairo local time
  midnight: string; // "HH:MM"
  lastThird: string; // "HH:MM"
  duha: string; // "HH:MM" (~15 min after sunrise)
  source: 'api' | 'calculated';
  methodLabelAr: string;
  timezone: string;
}

export interface MonthlyPrayerDay {
  day: number;
  dateKey: string;
  weekdayAr: string;
  hijriDay: string;
  hijriMonthAr: string;
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface LocationState {
  mode: 'governorate' | 'gps';
  governorateId: string;
  nameAr: string;
  lat: number;
  lng: number;
}

export const KAABA_COORDS = {
  lat: 21.422487,
  lng: 39.826206,
};

export const EGYPT_TIMEZONE = 'Africa/Cairo';
export const LOCATION_STORAGE_KEY = 'islamic_portal_egypt_location_v1';
export const MADHAB_STORAGE_KEY = 'islamic_portal_madhab_v1';
export const TIME_FORMAT_STORAGE_KEY = 'islamic_portal_time_format_v1';

// All 27 Egyptian Governorates with official central coordinates
export const EGYPT_GOVERNORATES: EgyptGovernorate[] = [
  { id: 'cairo', nameAr: 'القاهرة', regionAr: 'القاهرة الكبرى', lat: 30.0444, lng: 31.2357 },
  { id: 'giza', nameAr: 'الجيزة', regionAr: 'القاهرة الكبرى', lat: 30.0131, lng: 31.2089 },
  { id: 'qalyubia', nameAr: 'القليوبية (بنها)', regionAr: 'القاهرة الكبرى', lat: 30.4660, lng: 31.1848 },
  { id: 'alexandria', nameAr: 'الإسكندرية', regionAr: 'الوجه البحري', lat: 31.2001, lng: 29.9187 },
  { id: 'dakahlia', nameAr: 'الدقهلية (المنصورة)', regionAr: 'الدلتا', lat: 31.0409, lng: 31.3785 },
  { id: 'sharqia', nameAr: 'الشرقية (الزقازيق)', regionAr: 'الدلتا', lat: 30.5877, lng: 31.5020 },
  { id: 'gharbia', nameAr: 'الغربية (طنطا)', regionAr: 'الدلتا', lat: 30.7865, lng: 31.0004 },
  { id: 'monufia', nameAr: 'المنوفية (شبين الكوم)', regionAr: 'الدلتا', lat: 30.5526, lng: 31.0101 },
  { id: 'beheira', nameAr: 'البحيرة (دمنهور)', regionAr: 'الدلتا', lat: 31.0425, lng: 30.4730 },
  { id: 'kafrelsheikh', nameAr: 'كفر الشيخ', regionAr: 'الدلتا', lat: 31.1107, lng: 30.9388 },
  { id: 'damietta', nameAr: 'دمياط', regionAr: 'الدلتا', lat: 31.4175, lng: 31.8144 },
  { id: 'portsaid', nameAr: 'بورسعيد', regionAr: 'مدن القناة', lat: 31.2653, lng: 32.3019 },
  { id: 'ismailia', nameAr: 'الإسماعيلية', regionAr: 'مدن القناة', lat: 30.5965, lng: 32.2715 },
  { id: 'suez', nameAr: 'السويس', regionAr: 'مدن القناة', lat: 29.9668, lng: 32.5498 },
  { id: 'northsinai', nameAr: 'شمال سيناء (العريش)', regionAr: 'سيناء', lat: 31.1321, lng: 33.8033 },
  { id: 'southsinai', nameAr: 'جنوب سيناء (شرم الشيخ)', regionAr: 'سيناء', lat: 27.9158, lng: 34.3300 },
  { id: 'faiyum', nameAr: 'الفيوم', regionAr: 'شمال الصعيد', lat: 29.3084, lng: 30.8428 },
  { id: 'benisuef', nameAr: 'بني سويف', regionAr: 'شمال الصعيد', lat: 29.0661, lng: 31.0994 },
  { id: 'minya', nameAr: 'المنيا', regionAr: 'شمال الصعيد', lat: 28.0871, lng: 30.7618 },
  { id: 'assiut', nameAr: 'أسيوط', regionAr: 'وسط الصعيد', lat: 27.1783, lng: 31.1859 },
  { id: 'sohag', nameAr: 'سوهاج', regionAr: 'وسط الصعيد', lat: 26.5569, lng: 31.6948 },
  { id: 'qena', nameAr: 'قنا', regionAr: 'جنوب الصعيد', lat: 26.1551, lng: 32.7160 },
  { id: 'luxor', nameAr: 'الأقصر', regionAr: 'جنوب الصعيد', lat: 25.6872, lng: 32.6396 },
  { id: 'aswan', nameAr: 'أسوان', regionAr: 'جنوب الصعيد', lat: 24.0889, lng: 32.8998 },
  { id: 'redsea', nameAr: 'البحر الأحمر (الغردقة)', regionAr: 'ساحل البحر الأحمر', lat: 27.2579, lng: 33.8116 },
  { id: 'newvalley', nameAr: 'الوادي الجديد (الخارجة)', regionAr: 'الصحراء الغربية', lat: 25.4390, lng: 30.5586 },
  { id: 'matrouh', nameAr: 'مطروح (مرسى مطروح)', regionAr: 'الساحل الشمالي الغربي', lat: 31.3543, lng: 27.2373 },
];

export const PRAYER_LABELS: Record<PrayerKey, string> = {
  Fajr: 'الفجر',
  Sunrise: 'الشروق',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

export const PRAYER_ORDER: PrayerKey[] = [
  'Fajr',
  'Sunrise',
  'Dhuhr',
  'Asr',
  'Maghrib',
  'Isha',
];

const HIJRI_MONTHS_AR: Record<number, string> = {
  1: 'محرم',
  2: 'صفر',
  3: 'ربيع الأول',
  4: 'ربيع الآخر',
  5: 'جمادى الأولى',
  6: 'جمادى الآخرة',
  7: 'رجب',
  8: 'شعبان',
  9: 'رمضان',
  10: 'شوال',
  11: 'ذو القعدة',
  12: 'ذو الحجة',
};

// -------------------- Storage Helpers --------------------

export function loadSavedLocation(): LocationState {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocationState;
      if (
        typeof parsed.lat === 'number' &&
        typeof parsed.lng === 'number' &&
        typeof parsed.nameAr === 'string'
      ) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  const cairo = EGYPT_GOVERNORATES[0];
  return {
    mode: 'governorate',
    governorateId: cairo.id,
    nameAr: cairo.nameAr,
    lat: cairo.lat,
    lng: cairo.lng,
  };
}

export function saveLocation(loc: LocationState): void {
  try {
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
  } catch {
    // ignore storage errors
  }
}

export function loadSavedMadhab(): Madhab {
  try {
    const v = localStorage.getItem(MADHAB_STORAGE_KEY);
    if (v === 'hanafi' || v === 'shafi') return v;
  } catch {
    // ignore
  }
  return 'shafi';
}

export function saveMadhab(madhab: Madhab): void {
  try {
    localStorage.setItem(MADHAB_STORAGE_KEY, madhab);
  } catch {
    // ignore
  }
}

export function loadSavedTimeFormat(): '12h' | '24h' {
  try {
    const v = localStorage.getItem(TIME_FORMAT_STORAGE_KEY);
    if (v === '12h' || v === '24h') return v;
  } catch {
    // ignore
  }
  return '12h';
}

export function saveTimeFormat(fmt: '12h' | '24h'): void {
  try {
    localStorage.setItem(TIME_FORMAT_STORAGE_KEY, fmt);
  } catch {
    // ignore
  }
}

// -------------------- Time & Timezone Helpers (Africa/Cairo) --------------------

export function getCairoNowParts(date: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  dateKey: string;
  secondsSinceMidnight: number;
} {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: EGYPT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const get = (type: string) => parts.find(p => p.type === type)?.value || '0';
  const year = parseInt(get('year'), 10);
  const month = parseInt(get('month'), 10);
  const day = parseInt(get('day'), 10);
  let hour = parseInt(get('hour'), 10);
  if (hour === 24) hour = 0;
  const minute = parseInt(get('minute'), 10);
  const second = parseInt(get('second'), 10);
  const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    dateKey,
    secondsSinceMidnight: hour * 3600 + minute * 60 + second,
  };
}

/**
 * Returns the exact UTC offset of Africa/Cairo (in hours, e.g. +2 in winter, +3 in summer DST)
 * for any given calendar date.
 */
export function getCairoUtcOffsetHours(year: number, month: number, day: number): number {
  const probeUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const cairoParts = getCairoNowParts(probeUtc);
  return cairoParts.hour - 12;
}

export function cleanTime24(raw: string): string {
  const match = raw.match(/(\d{1,2}):(\d{2})/);
  if (!match) return '00:00';
  const h = parseInt(match[1], 10) % 24;
  const m = parseInt(match[2], 10) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function parseTimeToMinutes(time24: string): number {
  const [h, m] = cleanTime24(time24).split(':').map(Number);
  return h * 60 + m;
}

export function formatMinutesTo24(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatDisplayTime(time24: string, format: '12h' | '24h'): { main: string; suffix: string } {
  const cleaned = cleanTime24(time24);
  const [hStr, mStr] = cleaned.split(':');
  const h = parseInt(hStr, 10);
  if (format === '24h') {
    return { main: `${String(h).padStart(2, '0')}:${mStr}`, suffix: '' };
  }
  const suffix = h >= 12 ? 'م' : 'ص';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { main: `${h12}:${mStr}`, suffix };
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getArabicGregorianDate(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      timeZone: EGYPT_TIMEZONE,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString('ar-EG');
  }
}

export function getArabicHijriFallback(date: Date = new Date()): {
  label: string;
  day: string;
  monthAr: string;
  year: string;
} {
  try {
    const fmt = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', {
      timeZone: EGYPT_TIMEZONE,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const parts = fmt.formatToParts(date);
    const day = parts.find(p => p.type === 'day')?.value || '';
    const monthAr = parts.find(p => p.type === 'month')?.value || '';
    const year = parts.find(p => p.type === 'year')?.value || '';
    return {
      label: `${day} ${monthAr} ${year} هـ`.trim(),
      day,
      monthAr,
      year,
    };
  } catch {
    return { label: '', day: '', monthAr: '', year: '' };
  }
}

// -------------------- Night & Optional Times --------------------

export function computeDerivedTimes(times: Record<PrayerKey, string>): {
  midnight: string;
  lastThird: string;
  duha: string;
} {
  const sunriseMin = parseTimeToMinutes(times.Sunrise);
  const maghribMin = parseTimeToMinutes(times.Maghrib);
  const fajrMin = parseTimeToMinutes(times.Fajr);

  // Night duration from Maghrib to next Fajr
  const nightDuration = (fajrMin + 1440 - maghribMin) % 1440;
  const midnightMin = maghribMin + nightDuration / 2;
  const lastThirdMin = maghribMin + (nightDuration * 2) / 3;
  const duhaMin = sunriseMin + 15;

  return {
    midnight: formatMinutesTo24(midnightMin),
    lastThird: formatMinutesTo24(lastThirdMin),
    duha: formatMinutesTo24(duhaMin),
  };
}

// -------------------- Next Prayer Resolution --------------------

export interface NextPrayerInfo {
  currentKey: PrayerKey;
  nextKey: PrayerKey;
  nextNameAr: string;
  nextTime24: string;
  remainingSeconds: number;
  progressPercent: number; // 0..100 between previous and next prayer
  isTomorrowFajr: boolean;
}

export function getNextPrayerInfo(
  times: Record<PrayerKey, string>,
  nowDate: Date = new Date()
): NextPrayerInfo {
  const nowParts = getCairoNowParts(nowDate);
  const nowSec = nowParts.secondsSinceMidnight;

  const schedule = PRAYER_ORDER.map(key => ({
    key,
    nameAr: PRAYER_LABELS[key],
    time24: times[key],
    sec: parseTimeToMinutes(times[key]) * 60,
  }));

  let nextIdx = schedule.findIndex(item => item.sec > nowSec);
  let isTomorrowFajr = false;

  if (nextIdx === -1) {
    nextIdx = 0;
    isTomorrowFajr = true;
  }

  const next = schedule[nextIdx];
  const prevIdx = (nextIdx - 1 + schedule.length) % schedule.length;
  const prev = schedule[prevIdx];

  const remainingSeconds = isTomorrowFajr
    ? 86400 - nowSec + next.sec
    : next.sec - nowSec;

  const spanSeconds = isTomorrowFajr
    ? 86400 - prev.sec + next.sec
    : next.sec - prev.sec;

  const elapsedSeconds = spanSeconds - remainingSeconds;
  const progressPercent = spanSeconds > 0 ? Math.min(100, Math.max(0, (elapsedSeconds / spanSeconds) * 100)) : 0;

  return {
    currentKey: prev.key,
    nextKey: next.key,
    nextNameAr: next.nameAr,
    nextTime24: next.time24,
    remainingSeconds,
    progressPercent,
    isTomorrowFajr,
  };
}

// -------------------- Astronomical Calculation Engine (Egyptian Method 5) --------------------
// Official Egyptian General Authority of Survey parameters:
// Fajr angle = 19.5°, Isha angle = 17.5°, Sunrise/Sunset = -0.833°, Shafi Asr factor = 1, Hanafi = 2

const d2r = (deg: number) => (deg * Math.PI) / 180;
const r2d = (rad: number) => (rad * 180) / Math.PI;
const sinD = (d: number) => Math.sin(d2r(d));
const cosD = (d: number) => Math.cos(d2r(d));
const tanD = (d: number) => Math.tan(d2r(d));
const asinD = (x: number) => r2d(Math.asin(Math.min(1, Math.max(-1, x))));
const acosD = (x: number) => r2d(Math.acos(Math.min(1, Math.max(-1, x))));
const acotD = (x: number) => r2d(Math.atan(1 / x));
const atan2D = (y: number, x: number) => r2d(Math.atan2(y, x));

function fixAngle(a: number): number {
  return ((a % 360) + 360) % 360;
}

function fixHour(h: number): number {
  return ((h % 24) + 24) % 24;
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): { declination: number; equation: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * sinD(g) + 0.020 * sinD(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = atan2D(cosD(e) * sinD(L), cosD(L)) / 15;
  const eqt = q / 15 - fixHour(RA);
  const decl = asinD(sinD(e) * sinD(L));
  return { declination: decl, equation: eqt };
}

function midDay(jd: number, timeFraction: number): number {
  const { equation } = sunPosition(jd + timeFraction);
  return fixHour(12 - equation);
}

function sunAngleTime(jd: number, lat: number, angle: number, timeFraction: number, ccw = false): number {
  const { declination } = sunPosition(jd + timeFraction);
  const noon = midDay(jd, timeFraction);
  const num = -sinD(angle) - sinD(declination) * sinD(lat);
  const den = cosD(declination) * cosD(lat);
  const t = acosD(num / den) / 15;
  return noon + (ccw ? -t : t);
}

function asrTime(jd: number, lat: number, factor: number, timeFraction: number): number {
  const { declination } = sunPosition(jd + timeFraction);
  const angle = -acotD(factor + tanD(Math.abs(lat - declination)));
  return sunAngleTime(jd, lat, angle, timeFraction, false);
}

export function calculateEgyptPrayerTimes(
  year: number,
  month: number,
  day: number,
  lat: number,
  lng: number,
  madhab: Madhab = 'shafi'
): Record<PrayerKey, string> {
  const tzOffset = getCairoUtcOffsetHours(year, month, day);
  const jd = julianDate(year, month, day) - lng / (15 * 24);
  const asrFactor = madhab === 'hanafi' ? 2 : 1;

  // Two-iteration refinement for sub-minute astronomical accuracy
  // Initial guesses are in hours (0..24); convert to day fractions (0..1) when evaluating sunPosition
  let fajr = 5;
  let sunrise = 6;
  let dhuhr = 12;
  let asr = 15;
  let maghrib = 18;
  let isha = 19.5;

  for (let i = 0; i < 2; i++) {
    fajr = sunAngleTime(jd, lat, 19.5, fajr / 24, true);
    sunrise = sunAngleTime(jd, lat, 0.833, sunrise / 24, true);
    dhuhr = midDay(jd, dhuhr / 24);
    asr = asrTime(jd, lat, asrFactor, asr / 24);
    maghrib = sunAngleTime(jd, lat, 0.833, maghrib / 24, false);
    isha = sunAngleTime(jd, lat, 17.5, isha / 24, false);
  }

  const adjust = (h: number) => formatMinutesTo24((h + tzOffset - lng / 15) * 60);

  return {
    Fajr: adjust(fajr),
    Sunrise: adjust(sunrise),
    Dhuhr: adjust(dhuhr),
    Asr: adjust(asr),
    Maghrib: adjust(maghrib),
    Isha: adjust(isha),
  };
}

// -------------------- Live API + Caching + Offline Fallback --------------------

function buildDailyCacheKey(dateKey: string, lat: number, lng: number, madhab: Madhab) {
  return `pray_daily_${dateKey}_${lat.toFixed(2)}_${lng.toFixed(2)}_${madhab}_m5`;
}

export async function fetchDailyPrayerTimes(
  location: LocationState,
  madhab: Madhab,
  targetDate: Date = new Date()
): Promise<DailyPrayerData> {
  const cairoParts = getCairoNowParts(targetDate);
  const dateKey = cairoParts.dateKey;
  const cacheKey = buildDailyCacheKey(dateKey, location.lat, location.lng, madhab);

  // Check localStorage cache first for instant load
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      return JSON.parse(cached) as DailyPrayerData;
    }
  } catch {
    // ignore
  }

  const dd = String(cairoParts.day).padStart(2, '0');
  const mm = String(cairoParts.month).padStart(2, '0');
  const yyyy = cairoParts.year;
  const school = madhab === 'hanafi' ? 1 : 0;

  const url = `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${location.lat}&longitude=${location.lng}&method=5&school=${school}&timezonestring=${encodeURIComponent(EGYPT_TIMEZONE)}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error('API response error');
    const json = await res.json();
    const data = json?.data;
    const t = data?.timings;
    if (!t?.Fajr || !t?.Dhuhr || !t?.Asr || !t?.Maghrib || !t?.Isha) {
      throw new Error('Incomplete API timings');
    }

    const times: Record<PrayerKey, string> = {
      Fajr: cleanTime24(t.Fajr),
      Sunrise: cleanTime24(t.Sunrise),
      Dhuhr: cleanTime24(t.Dhuhr),
      Asr: cleanTime24(t.Asr),
      Maghrib: cleanTime24(t.Maghrib),
      Isha: cleanTime24(t.Isha),
    };

    const derived = computeDerivedTimes(times);
    const hijri = data?.date?.hijri;
    const hijriMonthNum = parseInt(hijri?.month?.number || '0', 10);
    const hijriMonthAr = HIJRI_MONTHS_AR[hijriMonthNum] || hijri?.month?.ar || '';
    const hijriDay = hijri?.day || '';
    const hijriYear = hijri?.year || '';
    const hijriLabelAr = hijriDay && hijriMonthAr ? `${hijriDay} ${hijriMonthAr} ${hijriYear} هـ` : getArabicHijriFallback(targetDate).label;

    const result: DailyPrayerData = {
      dateKey,
      gregorianLabelAr: getArabicGregorianDate(targetDate),
      hijriLabelAr,
      hijriMonthAr,
      hijriDay,
      hijriYear,
      times,
      midnight: derived.midnight,
      lastThird: derived.lastThird,
      duha: derived.duha,
      source: 'api',
      methodLabelAr: 'الهيئة المصرية العامة للمساحة',
      timezone: EGYPT_TIMEZONE,
    };

    try {
      localStorage.setItem(cacheKey, JSON.stringify(result));
    } catch {
      // ignore quota
    }
    return result;
  } catch {
    // High-accuracy offline astronomical calculation fallback
    const times = calculateEgyptPrayerTimes(
      cairoParts.year,
      cairoParts.month,
      cairoParts.day,
      location.lat,
      location.lng,
      madhab
    );
    const derived = computeDerivedTimes(times);
    const hijriFallback = getArabicHijriFallback(targetDate);

    return {
      dateKey,
      gregorianLabelAr: getArabicGregorianDate(targetDate),
      hijriLabelAr: hijriFallback.label,
      hijriMonthAr: hijriFallback.monthAr,
      hijriDay: hijriFallback.day,
      hijriYear: hijriFallback.year,
      times,
      midnight: derived.midnight,
      lastThird: derived.lastThird,
      duha: derived.duha,
      source: 'calculated',
      methodLabelAr: 'الهيئة المصرية العامة للمساحة (حساب فلكي مباشر)',
      timezone: EGYPT_TIMEZONE,
    };
  }
}

export function getLocalMonthlyPrayerSchedule(
  year: number,
  month: number,
  location: LocationState,
  madhab: Madhab
): MonthlyPrayerDay[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const weekdayFmt = new Intl.DateTimeFormat('ar-EG', {
    timeZone: EGYPT_TIMEZONE,
    weekday: 'short',
  });
  const list: MonthlyPrayerDay[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const t = calculateEgyptPrayerTimes(year, month, d, location.lat, location.lng, madhab);
    const probe = new Date(Date.UTC(year, month - 1, d, 12, 0, 0));
    const hijri = getArabicHijriFallback(probe);
    list.push({
      day: d,
      dateKey: `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      weekdayAr: weekdayFmt.format(probe),
      hijriDay: hijri.day,
      hijriMonthAr: hijri.monthAr,
      ...t,
    });
  }
  return list;
}

export async function fetchMonthlyPrayerSchedule(
  year: number,
  month: number,
  location: LocationState,
  madhab: Madhab
): Promise<MonthlyPrayerDay[]> {
  const school = madhab === 'hanafi' ? 1 : 0;
  const cacheKey = `pray_month_${year}_${month}_${location.lat.toFixed(2)}_${location.lng.toFixed(2)}_${madhab}_m5`;

  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      return JSON.parse(cached) as MonthlyPrayerDay[];
    }
  } catch {
    // ignore
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const url = `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${location.lat}&longitude=${location.lng}&method=5&school=${school}&timezonestring=${encodeURIComponent(EGYPT_TIMEZONE)}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error('Monthly API failed');
    const json = await res.json();
    const arr = json?.data;
    if (!Array.isArray(arr) || arr.length === 0) throw new Error('Empty calendar');

    const weekdayFmt = new Intl.DateTimeFormat('ar-EG', {
      timeZone: EGYPT_TIMEZONE,
      weekday: 'short',
    });

    const parsed: MonthlyPrayerDay[] = arr.map((item: any, idx: number) => {
      const dayNum = parseInt(item?.date?.gregorian?.day || String(idx + 1), 10);
      const probe = new Date(Date.UTC(year, month - 1, dayNum, 12, 0, 0));
      const hijriMonthNum = parseInt(item?.date?.hijri?.month?.number || '0', 10);
      return {
        day: dayNum,
        dateKey: `${year}-${String(month).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`,
        weekdayAr: weekdayFmt.format(probe),
        hijriDay: item?.date?.hijri?.day || '',
        hijriMonthAr: HIJRI_MONTHS_AR[hijriMonthNum] || item?.date?.hijri?.month?.ar || '',
        Fajr: cleanTime24(item.timings.Fajr),
        Sunrise: cleanTime24(item.timings.Sunrise),
        Dhuhr: cleanTime24(item.timings.Dhuhr),
        Asr: cleanTime24(item.timings.Asr),
        Maghrib: cleanTime24(item.timings.Maghrib),
        Isha: cleanTime24(item.timings.Isha),
      };
    });

    try {
      localStorage.setItem(cacheKey, JSON.stringify(parsed));
    } catch {
      // ignore
    }
    return parsed;
  } catch {
    return getLocalMonthlyPrayerSchedule(year, month, location, madhab);
  }
}

// -------------------- Qibla & Distance Trigonometry --------------------

/**
 * Computes exact great-circle Qibla bearing in degrees clockwise from True North (0°–360°).
 */
export function calculateQiblaBearing(lat: number, lng: number): number {
  const phi1 = d2r(lat);
  const phi2 = d2r(KAABA_COORDS.lat);
  const dLambda = d2r(KAABA_COORDS.lng - lng);

  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  const bearing = r2d(Math.atan2(y, x));
  return ((bearing % 360) + 360) % 360;
}

/**
 * Computes exact Haversine distance in kilometers to the Holy Kaaba in Makkah.
 */
export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371.0088; // mean Earth radius in km
  const phi1 = d2r(lat);
  const phi2 = d2r(KAABA_COORDS.lat);
  const dPhi = d2r(KAABA_COORDS.lat - lat);
  const dLambda = d2r(KAABA_COORDS.lng - lng);

  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function getArabicCardinal(bearing: number): string {
  const normalized = ((bearing % 360) + 360) % 360;
  const directions = [
    'الشمال',
    'شمال شرق',
    'الشرق',
    'جنوب شرق',
    'الجنوب',
    'جنوب غرب',
    'الغرب',
    'شمال غرب',
  ];
  const idx = Math.round(normalized / 45) % 8;
  return directions[idx];
}

export function findNearestGovernorate(lat: number, lng: number): EgyptGovernorate {
  let nearest = EGYPT_GOVERNORATES[0];
  let bestDist = Infinity;
  for (const gov of EGYPT_GOVERNORATES) {
    const dLat = gov.lat - lat;
    const dLng = gov.lng - lng;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < bestDist) {
      bestDist = distSq;
      nearest = gov;
    }
  }
  return nearest;
}

/**
 * Computes shortest angular difference in degrees (-180..+180) from heading to target.
 * Positive = turn right (clockwise), Negative = turn left (counter-clockwise).
 */
export function shortestAngleDelta(currentHeading: number, targetBearing: number): number {
  let delta = ((targetBearing - currentHeading + 540) % 360) - 180;
  if (delta === -180) delta = 180;
  return delta;
}
