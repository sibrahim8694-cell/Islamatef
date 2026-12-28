import { PrayerKey } from './egyptPrayer';

export interface Muezzin {
  id: string;
  nameAr: string;
  originAr: string;
  styleAr: string;
  isFajr?: boolean;
  primaryUrl: string;
  fallbackUrl: string;
}

const makeUrls = (filename: string) => {
  const encoded = encodeURIComponent(filename);
  return {
    primaryUrl: `https://cdn.jsdelivr.net/gh/Kiwifu/adhan-mp3@main/${encoded}`,
    fallbackUrl: `https://raw.githubusercontent.com/Kiwifu/adhan-mp3/main/${encoded}`,
  };
};

export const MUEZZINS: Muezzin[] = [
  {
    id: 'refaat',
    nameAr: 'الشيخ محمد رفعت',
    originAr: 'القاهرة · مصر',
    styleAr: 'تسجيل إذاعي نادر',
    ...makeUrls('Muhammad_Refaat_-_Cairo_(محمد_رفعت_-_القاهرة).mp3'),
  },
  {
    id: 'abdulbasit-cairo',
    nameAr: 'الشيخ عبد الباسط عبد الصمد',
    originAr: 'القاهرة · مصر',
    styleAr: 'أذان مصري خاشع',
    ...makeUrls('Abdulbasit_Abdusamad_5_-_Cairo_(عبد_الباسط_عبد_الصمد_-_القاهرة).mp3'),
  },
  {
    id: 'husary',
    nameAr: 'الشيخ محمود خليل الحصري',
    originAr: 'القاهرة · مصر',
    styleAr: 'أداء هادئ ومتقن',
    ...makeUrls('Mahmoud_Khalil_Al_Hussary_-_Cairo_(محمود_خليل_الحصري_-_القاهرة).mp3'),
  },
  {
    id: 'minshawi',
    nameAr: 'الشيخ محمد صديق المنشاوي',
    originAr: 'مصر',
    styleAr: 'الصوت الباكي الخاشع',
    ...makeUrls('Mohamed_Siddiq_El-Minshawi_-_Egypt_1_(محمد_صديق_المنشاوي_-_مصر).mp3'),
  },
  {
    id: 'mustafa-ismail',
    nameAr: 'الشيخ مصطفى إسماعيل',
    originAr: 'مصر',
    styleAr: 'تسجيل مصري أصيل',
    ...makeUrls('Mustafa_Ismail_-_Egypt_(مصطفى_إسماعيل_-_مصر).mp3'),
  },
  {
    id: 'banna',
    nameAr: 'الشيخ محمود علي البنا',
    originAr: 'القاهرة · مصر',
    styleAr: 'نبرة رخيمة ومؤثرة',
    ...makeUrls('Mahmoud_Ali_Al_Banna_-_Cairo_(محمود_علي_البنا_-_القاهرة).mp3'),
  },
  {
    id: 'naqshbandi',
    nameAr: 'الشيخ سيد النقشبندي',
    originAr: 'مصر',
    styleAr: 'أذان روحاني بديع',
    ...makeUrls('Sheikh_Al_Naqshbandi_(الشيخ_النقشبندى).mp3'),
  },
  {
    id: 'nuinaa',
    nameAr: 'الشيخ أحمد نعينع',
    originAr: 'القاهرة · مصر',
    styleAr: 'أذان الإذاعة المصرية',
    ...makeUrls('Ahmed_Nuinaa_2_-_Cairo_(أحمد_نعينع_-_القاهرة).mp3'),
  },
  {
    id: 'makkah-mala',
    nameAr: 'علي بن أحمد ملا',
    originAr: 'الحرم المكي · مكة',
    styleAr: 'أذان مكة المكرمة',
    ...makeUrls('Ali_Ibn_Ahmad_Mala_-_HQ_(علي_بن_أحمد_ملا).mp3'),
  },
  {
    id: 'madinah',
    nameAr: 'أذان الحرم المدني',
    originAr: 'المدينة المنورة',
    styleAr: 'المسجد النبوي الشريف',
    ...makeUrls('Adhan_Al_Haram_Al_Madani_-_Al_Madinah_1_(أذان_الحرم_المدني_-_المدينة_المنورة).mp3'),
  },
  {
    id: 'aqsa',
    nameAr: 'أذان المسجد الأقصى',
    originAr: 'القدس الشريف',
    styleAr: 'أداء مقدسي مؤثر',
    ...makeUrls('Adhan_Al_Aqsa_-_Jerusalem_(أذان_المسجد_الأقصى_-_القدس).mp3'),
  },
  {
    id: 'alafasy',
    nameAr: 'الشيخ مشاري راشد العفاسي',
    originAr: 'الكويت',
    styleAr: 'أداء نقي وعذب',
    ...makeUrls('Mishary_Rashid_Alafasy_1_-_Kuwait_(مشاري_راشد_العفاسي_-_الكويت).mp3'),
  },
  {
    id: 'abdulbasit-fajr',
    nameAr: 'الشيخ عبد الباسط (أذان الفجر)',
    originAr: 'مصر',
    styleAr: 'الصلاة خير من النوم',
    isFajr: true,
    ...makeUrls('Abdulbasit_Abdusamad_6_-_Fajr_Egypt_(عبد_الباسط_عبد_الصمد_-_فجر_مصر).mp3'),
  },
  {
    id: 'cairo-fajr',
    nameAr: 'أذان الفجر — القاهرة',
    originAr: 'القاهرة · مصر',
    styleAr: 'الصلاة خير من النوم',
    isFajr: true,
    ...makeUrls('Adhan_Fajr_Cairo_Egypt_(أذان_الفجر_القاهرة_مصر).mp3'),
  },
];

export const OBLIGATORY_PRAYERS: Array<Exclude<PrayerKey, 'Sunrise'>> = [
  'Fajr',
  'Dhuhr',
  'Asr',
  'Maghrib',
  'Isha',
];

export const AFTER_ADHAN_DUA =
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ، إِنَّكَ لَا تُخْلِفُ الْمِيعَادَ.';

export interface AdhanSettings {
  enabled: boolean;
  selectedMuezzinId: string;
  fajrMuezzinId: string;
  volume: number; // 0..1
  notificationsEnabled: boolean;
  prayers: Record<Exclude<PrayerKey, 'Sunrise'>, boolean>;
}

export const ADHAN_SETTINGS_STORAGE_KEY = 'islamic_portal_adhan_settings_v1';
export const ADHAN_LAST_FIRED_STORAGE_KEY = 'islamic_portal_adhan_last_fired_v1';

export const DEFAULT_ADHAN_SETTINGS: AdhanSettings = {
  enabled: false,
  selectedMuezzinId: 'refaat',
  fajrMuezzinId: 'abdulbasit-fajr',
  volume: 0.95,
  notificationsEnabled: false,
  prayers: {
    Fajr: true,
    Dhuhr: true,
    Asr: true,
    Maghrib: true,
    Isha: true,
  },
};

export function loadAdhanSettings(): AdhanSettings {
  try {
    const raw = localStorage.getItem(ADHAN_SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdhanSettings>;
      return {
        ...DEFAULT_ADHAN_SETTINGS,
        ...parsed,
        prayers: {
          ...DEFAULT_ADHAN_SETTINGS.prayers,
          ...(parsed.prayers || {}),
        },
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_ADHAN_SETTINGS;
}

export function saveAdhanSettings(settings: AdhanSettings): void {
  try {
    localStorage.setItem(ADHAN_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function getMuezzinById(id: string): Muezzin {
  return MUEZZINS.find(m => m.id === id) || MUEZZINS[0];
}
