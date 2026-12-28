import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  BookText,
  GraduationCap,
  Baby,
  Home,
  Heart,
  Smartphone,
  MoreHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Share2,
  Sparkles,
  SunMedium,
  Radio,
  Clock,
  Compass,
} from 'lucide-react';
import { toast, Toaster } from 'sonner';

import HomePage from './pages/HomePage';
import QuranPage from './pages/QuranPage';
import RadioPage from './pages/RadioPage';
import EnglishPage from './pages/EnglishPage';
import StudentsPage from './pages/StudentsPage';
import KidsPage from './pages/KidsPage';
import AzkarPage from './pages/AzkarPage';
import PrayerTimesPage from './pages/PrayerTimesPage';
import QiblaPage from './pages/QiblaPage';
import { SplashScreen } from './components/SplashScreen';
import { GlobalAudioProvider } from './context/GlobalAudioContext';
import { AdhanProvider } from './context/AdhanContext';
import { GlobalMiniPlayer } from './components/GlobalMiniPlayer';
import { GlobalAdhanBanner } from './components/GlobalAdhanBanner';

const APK_DOWNLOAD_URL = 'https://median.co/share/mbeybbz#apk';

const NAV_LINKS = [
  { path: '/', label: 'الرئيسية', icon: Home },
  { path: '/prayer-times', label: 'مواقيت الصلاة', icon: Clock },
  { path: '/qibla', label: 'اتجاه القبلة', icon: Compass },
  { path: '/quran', label: 'القرآن الكريم', icon: BookOpen },
  { path: '/radio', label: 'إذاعة القرآن الكريم', icon: Radio },
  { path: '/azkar', label: 'الأذكار اليومية', icon: SunMedium },
  { path: '/english', label: 'تعلم الإنجليزية', icon: BookText },
  { path: '/students', label: 'قسم الطلاب', icon: GraduationCap },
  { path: '/kids', label: 'ركن الأطفال', icon: Baby },
];

const PAGE_TITLES: Record<string, string> = {
  '/': 'بوابة إسلام',
  '/prayer-times': 'مواقيت الصلاة',
  '/qibla': 'اتجاه القبلة',
  '/quran': 'القرآن الكريم',
  '/radio': 'إذاعة القرآن الكريم',
  '/azkar': 'الأذكار اليومية',
  '/english': 'تعلم الإنجليزية',
  '/students': 'قسم الطلاب',
  '/kids': 'ركن الأطفال',
};

function sharePortal() {
  if (navigator.share) {
    navigator
      .share({
        title: 'بوابة إسلام للعلم والإيمان - صدقة جارية',
        text: 'منصة إسلامية وتعليمية شاملة صدقة جارية على روح إسلام عاطف حسن.',
        url: window.location.origin,
      })
      .catch(() => {});
  } else {
    navigator.clipboard.writeText(window.location.origin);
    toast.success('تم نسخ الرابط لمشاركته كصدقة جارية');
  }
}

function DesktopSidebar() {
  const location = useLocation();

  return (
    <aside className="w-72 bg-[#fdfcf9] border-e border-[#e3e0d6] flex-col hidden lg:flex shrink-0 z-30 select-none">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-[#e3e0d6]">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 bg-[#064e3b] rounded-xl flex items-center justify-center text-[#ead49f] shrink-0 transition-transform group-hover:scale-[1.02]">
            <BookOpen size={22} strokeWidth={2.1} />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-extrabold text-[#11201b] tracking-tight leading-snug">
              بوابة إسلام
            </h1>
            <p className="text-xs text-[#065f46] font-semibold">للعلم والإيمان</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto subtle-scrollbar" aria-label="التنقل الرئيسي">
        <p className="text-[11px] font-semibold text-[#65756f] px-3.5 pb-2">الأقسام</p>
        {NAV_LINKS.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm transition-colors ${
                isActive
                  ? 'bg-[#eef7f3] text-[#064e3b] font-bold'
                  : 'text-[#43534d] hover:bg-[#efeee7] hover:text-[#11201b] font-medium'
              }`}
            >
              <Icon
                size={19}
                strokeWidth={isActive ? 2.2 : 1.8}
                className={isActive ? 'text-[#064e3b]' : 'text-[#65756f] group-hover:text-[#064e3b]'}
              />
              <span className="truncate">{link.label}</span>
              {isActive && (
                <span className="ms-auto w-1.5 h-5 rounded-full bg-[#c5943c]" aria-hidden="true" />
              )}
            </Link>
          );
        })}

        <div className="pt-5">
          <p className="text-[11px] font-semibold text-[#65756f] px-3.5 pb-2">تطبيق الجوال</p>
          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 px-3.5 py-3 rounded-xl bg-[#f7f6f1] hover:bg-[#efeee7] border border-[#e3e0d6] text-[#11201b] transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-[#064e3b] text-white flex items-center justify-center shrink-0">
              <Smartphone size={18} />
            </div>
            <div className="min-w-0 text-start">
              <span className="text-sm font-bold block truncate">تطبيق أندرويد</span>
              <span className="text-[11px] text-[#65756f] block truncate">تحميل ملف APK مباشر</span>
            </div>
          </a>
        </div>
      </nav>

      {/* Memorial Card */}
      <div className="p-4 border-t border-[#e3e0d6]">
        <div className="bg-[#042b21] islamic-geo-surface p-4 rounded-2xl text-white text-start">
          <p className="text-[11px] font-semibold text-[#d9b66a] mb-1">صدقة جارية</p>
          <p className="font-bold text-sm text-white">إسلام عاطف حسن</p>
          <p className="text-xs text-emerald-100/80 mt-1 leading-relaxed">
            اللهم اغفر له وارحمه واجعله في عليين
          </p>
        </div>
      </div>
    </aside>
  );
}

function MobileHeader() {
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';
  const currentTitle = PAGE_TITLES[location.pathname] || 'بوابة إسلام';

  return (
    <header className="h-14 bg-[#fdfcf9]/95 backdrop-blur-md border-b border-[#e3e0d6] flex items-center px-3.5 justify-between shrink-0 sticky top-0 z-30 pt-safe">
      <div className="flex items-center gap-2 min-w-0">
        {!isHome && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="الرجوع للصفحة السابقة"
            className="w-10 h-10 rounded-xl bg-[#efeee7] flex items-center justify-center text-[#11201b] active:bg-[#e3e0d6] transition-colors shrink-0 cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>
        )}
        <Link to="/" className="flex items-center gap-2 min-w-0">
          {isHome && (
            <div className="w-9 h-9 bg-[#064e3b] rounded-xl flex items-center justify-center text-[#ead49f] shrink-0">
              <BookOpen size={18} />
            </div>
          )}
          <div className="flex flex-col min-w-0">
            <span className="font-display font-extrabold text-[#11201b] text-sm sm:text-base leading-tight truncate">
              {currentTitle}
            </span>
            <span className="text-[10px] text-[#065f46] font-semibold leading-none mt-0.5">
              صدقة جارية
            </span>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={sharePortal}
          aria-label="مشاركة التطبيق"
          className="w-10 h-10 rounded-xl bg-[#eef7f3] text-[#064e3b] flex items-center justify-center active:bg-[#d5ebe1] transition-colors cursor-pointer"
          title="مشاركة الأجر"
        >
          <Share2 size={17} />
        </button>
        <a
          href={APK_DOWNLOAD_URL}
          target="_blank"
          rel="noreferrer"
          className="min-h-[38px] flex items-center gap-1.5 px-3 rounded-xl bg-[#064e3b] text-white text-xs font-bold active:bg-[#053b2e] transition-colors whitespace-nowrap"
        >
          <Smartphone size={14} />
          <span>تطبيق</span>
        </a>
      </div>
    </header>
  );
}

function MobileBottomNav({ onOpenMore }: { onOpenMore: () => void }) {
  const location = useLocation();
  const isMoreActive = ['/qibla', '/radio', '/english', '/students', '/kids'].includes(
    location.pathname
  );

  const tabs = [
    { path: '/', label: 'الرئيسية', icon: Home },
    { path: '/quran', label: 'القرآن', icon: BookOpen },
    { path: '/prayer-times', label: 'الصلاة', icon: Clock },
    { path: '/azkar', label: 'الأذكار', icon: SunMedium },
  ];

  return (
    <nav
      aria-label="شريط التنقل السفلي"
      className="lg:hidden fixed bottom-0 inset-x-0 bg-[#fdfcf9]/95 backdrop-blur-md border-t border-[#e3e0d6] z-40 pb-safe"
    >
      <div className="grid grid-cols-5 items-center h-15 max-w-lg mx-auto px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center h-full min-h-[48px] rounded-xl transition-colors touch-press ${
                isActive ? 'text-[#064e3b] font-bold' : 'text-[#65756f] hover:text-[#11201b]'
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-[#c5943c]"
                  aria-hidden="true"
                />
              )}
              <Icon size={20} strokeWidth={isActive ? 2.3 : 1.8} />
              <span className="text-[11px] mt-1 whitespace-nowrap">{tab.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={onOpenMore}
          className={`relative flex flex-col items-center justify-center h-full min-h-[48px] rounded-xl transition-colors touch-press cursor-pointer ${
            isMoreActive ? 'text-[#064e3b] font-bold' : 'text-[#65756f] hover:text-[#11201b]'
          }`}
          aria-label="المزيد من الأقسام"
        >
          {isMoreActive && (
            <span
              className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-[#c5943c]"
              aria-hidden="true"
            />
          )}
          <MoreHorizontal size={20} strokeWidth={isMoreActive ? 2.3 : 1.8} />
          <span className="text-[11px] mt-1 whitespace-nowrap">المزيد</span>
        </button>
      </div>
    </nav>
  );
}

function MoreDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="المزيد من الأقسام">
      <div
        className="fixed inset-0 bg-[#042b21]/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <div className="relative bg-[#fdfcf9] rounded-t-3xl p-5 z-10 max-w-lg mx-auto w-full border-t border-[#e3e0d6] shadow-2xl pb-safe max-h-[88vh] overflow-y-auto">
        {/* Handle */}
        <div className="w-10 h-1 bg-[#cfcbb9] rounded-full mx-auto mb-4" />

        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-extrabold text-[#11201b]">أقسام بوابة إسلام</h3>
            <p className="text-xs text-[#65756f]">صدقة جارية على روح إسلام عاطف حسن</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="w-10 h-10 rounded-xl bg-[#efeee7] flex items-center justify-center text-[#43534d] active:bg-[#e3e0d6] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Radio Feature */}
        <Link
          to="/radio"
          onClick={onClose}
          className="flex items-center justify-between p-4 rounded-2xl bg-[#042b21] islamic-geo-surface text-white mb-3 active:opacity-95"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white/15 text-[#ead49f] flex items-center justify-center shrink-0">
              <Radio size={21} />
            </div>
            <div className="text-start min-w-0">
              <p className="font-bold text-sm truncate">إذاعة القرآن الكريم من القاهرة</p>
              <p className="text-xs text-emerald-100/80 truncate mt-0.5">
                بث مباشر 98.2 FM على مدار ٢٤ ساعة
              </p>
            </div>
          </div>
          <ChevronLeft size={19} className="text-[#ead49f] shrink-0" />
        </Link>

        {/* Prayer & Qibla */}
        <div className="grid grid-cols-2 gap-2.5 mb-3">
          <Link
            to="/qibla"
            onClick={onClose}
            className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#eef7f3] border border-[#d5ebe1] text-[#064e3b] active:bg-[#d5ebe1] transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-[#064e3b] text-white flex items-center justify-center shrink-0">
              <Compass size={19} />
            </div>
            <div className="text-start min-w-0">
              <p className="font-bold text-xs truncate">اتجاه القبلة</p>
              <p className="text-[11px] text-[#43534d] truncate">بوصلة دقيقة</p>
            </div>
          </Link>

          <Link
            to="/prayer-times"
            onClick={onClose}
            className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#fbf7ec] border border-[#ead49f] text-[#11201b] active:bg-[#f5ebd1] transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-[#a97a2b] text-white flex items-center justify-center shrink-0">
              <Clock size={19} />
            </div>
            <div className="text-start min-w-0">
              <p className="font-bold text-xs truncate">مواقيت الصلاة</p>
              <p className="text-[11px] text-[#65756f] truncate">٢٧ محافظة</p>
            </div>
          </Link>
        </div>

        {/* Education Links */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <Link
            to="/english"
            onClick={onClose}
            className="p-3 rounded-xl bg-white border border-[#e3e0d6] text-center hover:border-[#065f46]/40 transition-colors"
          >
            <BookText size={20} className="mx-auto text-[#065f46] mb-1.5" />
            <span className="text-xs font-bold text-[#11201b] block truncate">الإنجليزية</span>
          </Link>
          <Link
            to="/students"
            onClick={onClose}
            className="p-3 rounded-xl bg-white border border-[#e3e0d6] text-center hover:border-[#065f46]/40 transition-colors"
          >
            <GraduationCap size={20} className="mx-auto text-[#065f46] mb-1.5" />
            <span className="text-xs font-bold text-[#11201b] block truncate">الطلاب</span>
          </Link>
          <Link
            to="/kids"
            onClick={onClose}
            className="p-3 rounded-xl bg-white border border-[#e3e0d6] text-center hover:border-[#065f46]/40 transition-colors"
          >
            <Baby size={20} className="mx-auto text-[#a97a2b] mb-1.5" />
            <span className="text-xs font-bold text-[#11201b] block truncate">الأطفال</span>
          </Link>
        </div>

        {/* APK Banner */}
        <a
          href={APK_DOWNLOAD_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between p-3.5 rounded-2xl bg-[#efeee7] border border-[#e3e0d6] text-[#11201b] mb-3 active:bg-[#e3e0d6]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#064e3b] text-white flex items-center justify-center shrink-0">
              <Smartphone size={19} />
            </div>
            <div className="text-start min-w-0">
              <p className="font-bold text-sm truncate">تحميل تطبيق أندرويد (APK)</p>
              <p className="text-[11px] text-[#65756f] truncate">تثبيت مباشر وتجربة كاملة</p>
            </div>
          </div>
          <ChevronLeft size={18} className="text-[#65756f] shrink-0" />
        </a>

        {/* Memorial Dua */}
        <div className="bg-white p-4 rounded-2xl border border-[#e3e0d6] mb-4 text-center">
          <p className="text-[11px] text-[#65756f] mb-1 font-semibold">دعاء لأخينا المرحوم</p>
          <p className="text-sm font-semibold text-[#11201b] leading-relaxed">
            «اللهم اغفر له وارحمه وعافه واعف عنه، وأكرم نزله ووسّع مدخله، واجعل قبره روضة من رياض الجنة»
          </p>
          <p className="text-xs text-[#065f46] font-bold mt-2">إسلام عاطف حسن</p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              sharePortal();
              onClose();
            }}
            className="min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#064e3b] text-white text-sm font-bold active:bg-[#053b2e] cursor-pointer"
          >
            <Share2 size={16} />
            <span>مشاركة</span>
          </button>

          <button
            type="button"
            onClick={() => {
              toast.info('بوابة إسلام منصة مجانية تعمل كتطبيق ويب متكامل (PWA)');
              onClose();
            }}
            className="min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#efeee7] text-[#11201b] text-sm font-bold active:bg-[#e3e0d6] cursor-pointer"
          >
            <Sparkles size={16} />
            <span>عن البوابة</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f7f6f1] text-[#11201b] font-sans flex relative overflow-x-clip" dir="rtl">
      {/* Sidebar for Desktop */}
      <DesktopSidebar />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen lg:h-screen lg:overflow-hidden min-w-0 relative">
        {/* Desktop Header */}
        <header className="hidden lg:flex h-16 bg-[#fdfcf9]/90 backdrop-blur-md border-b border-[#e3e0d6] items-center px-8 justify-between shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-2 text-xs text-[#65756f] font-medium min-w-0">
            <span className="font-bold text-[#11201b]">بوابة إسلام للعلم والإيمان</span>
            <span aria-hidden="true" className="text-[#c5943c]">·</span>
            <span className="truncate">صدقة جارية على روح إسلام عاطف حسن</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={sharePortal}
              className="min-h-[38px] flex items-center gap-1.5 px-3.5 rounded-xl text-[#43534d] hover:bg-[#efeee7] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Share2 size={14} />
              <span>مشاركة الأجر</span>
            </button>
            <a
              href={APK_DOWNLOAD_URL}
              target="_blank"
              rel="noreferrer"
              className="min-h-[38px] flex items-center gap-2 px-4 rounded-xl bg-[#064e3b] hover:bg-[#065f46] text-white text-xs font-bold transition-colors whitespace-nowrap"
            >
              <Smartphone size={14} />
              <span>تحميل التطبيق (APK)</span>
            </a>
          </div>
        </header>

        {/* Mobile Header */}
        <div className="lg:hidden">
          <MobileHeader />
        </div>

        {/* Scrollable Content Container */}
        <div className="px-3.5 py-4 sm:p-6 lg:p-8 flex-1 flex flex-col gap-6 lg:overflow-y-auto subtle-scrollbar pb-28 lg:pb-10">
          <div className="flex-1 max-w-7xl mx-auto w-full min-w-0">{children}</div>

          {/* Footer */}
          <footer className="mt-6 bg-white border border-[#e3e0d6] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0 max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-3.5 text-center sm:text-start">
              <div className="w-10 h-10 bg-[#eef7f3] rounded-xl flex items-center justify-center text-[#064e3b] shrink-0">
                <Heart size={18} className="fill-[#d5ebe1]" />
              </div>
              <div>
                <p className="text-sm text-[#11201b] font-bold">
                  «اللهم اغفر له وارحمه وعافه واعف عنه وأكرم نزله»
                </p>
                <p className="text-xs text-[#65756f] mt-0.5">
                  صدقة جارية على روح إسلام عاطف حسن
                </p>
              </div>
            </div>
            <div className="flex flex-col items-center sm:items-end text-xs text-[#65756f] shrink-0">
              <span className="font-bold text-[#11201b]">بوابة إسلام للعلم والإيمان</span>
              <span>مفتوحة مجاناً لكل مسلم ينتفع بها</span>
            </div>
          </footer>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav onOpenMore={() => setMoreDrawerOpen(true)} />

      {/* More Drawer */}
      <MoreDrawer isOpen={moreDrawerOpen} onClose={() => setMoreDrawerOpen(false)} />

      <Toaster position="top-center" richColors />
    </div>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(true);

  return (
    <GlobalAudioProvider>
      <AdhanProvider>
        <BrowserRouter>
          {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
          <GlobalAdhanBanner />
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/prayer-times" element={<PrayerTimesPage />} />
              <Route path="/qibla" element={<QiblaPage />} />
              <Route path="/quran" element={<QuranPage />} />
              <Route path="/radio" element={<RadioPage />} />
              <Route path="/azkar" element={<AzkarPage />} />
              <Route path="/english" element={<EnglishPage />} />
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/kids" element={<KidsPage />} />
            </Routes>
          </Layout>
          <GlobalMiniPlayer />
        </BrowserRouter>
      </AdhanProvider>
    </GlobalAudioProvider>
  );
}
