import React, { useState, useEffect, useRef } from 'react';
import { playTTS } from '../lib/tts';
import { motion, AnimatePresence } from 'motion/react';
import {
  PlayCircle,
  CheckCircle2,
  X,
  Volume2,
  Bot,
  Send,
  Award,
  ArrowRight,
  ArrowLeft,
  Check,
  Trophy,
  BookOpen,
  Zap,
  MessageSquare,
  GraduationCap,
  Search,
  Mic,
  MicOff,
  Youtube,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import { curriculum, Level, Lesson } from '../data/englishCurriculum';
import { phraseBank } from '../data/englishPhrases';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
const modelName = 'gemini-3-flash-preview';

type AppState = 'levels' | 'lessons' | 'session' | 'chat' | 'phrasebank' | 'dashboard';
type FilterTab = 'all' | 'kids' | 'students' | 'professional';

export default function EnglishPage() {
  const [appState, setAppState] = useState<AppState>('levels');
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [phraseSearch, setPhraseSearch] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Chat state
  const [chatMessage, setChatMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    { role: 'bot', text: 'Hello! I am your AI English tutor. How can I help you practice today?' },
  ]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('english_progress');
      if (saved) setProgress(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const saveProgress = (lessonId: string) => {
    const newProgress = { ...progress, [lessonId]: true };
    setProgress(newProgress);
    try {
      localStorage.setItem('english_progress', JSON.stringify(newProgress));
    } catch {
      // ignore storage errors
    }
  };

  const getLevelProgress = (level: Level) => {
    const total = level.lessons.length;
    const completed = level.lessons.filter((l) => progress[l.id]).length;
    return { total, completed, percentage: total > 0 ? (completed / total) * 100 : 0 };
  };

  const getTotalStats = () => {
    let totalLessons = 0;
    let completedLessons = 0;
    curriculum.forEach((level) => {
      totalLessons += level.lessons.length;
      completedLessons += level.lessons.filter((l) => progress[l.id]).length;
    });
    return {
      totalLessons,
      completedLessons,
      percentage: totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0,
    };
  };

  const startLessonSequence = (lesson: Lesson, level: Level) => {
    if (level.id === 9 && lesson.id === 'phrases_intro') {
      setAppState('phrasebank');
      return;
    }
    setSelectedLevel(level);
    setSelectedLesson(lesson);
    setAppState('session');
  };

  const speak = (text: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    playTTS(text, 'en-US', { rate: 0.94 });
  };

  async function handleChat(e?: React.FormEvent, manualMessage?: string) {
    if (e) e.preventDefault();
    const finalMsg = manualMessage || chatMessage.trim();
    if (!finalMsg) return;

    setChatHistory((prev) => [...prev, { role: 'user', text: finalMsg }]);
    setChatMessage('');

    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: finalMsg,
        config: {
          systemInstruction:
            'You are a helpful and encouraging English tutoring partner. Keep your responses simple, educational, and suitable for English learners. Responses should be in English.',
        },
      });
      const botText = response.text || "Sorry, I couldn't generate a response.";
      setChatHistory((prev) => [...prev, { role: 'bot', text: botText }]);
      speak(botText);
    } catch (error: any) {
      console.warn('Chat error:', error?.message || String(error));
      setChatHistory((prev) => [
        ...prev,
        { role: 'bot', text: "Sorry, I'm having trouble connecting right now." },
      ]);
    }
  }

  async function toggleListening() {
    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      }
    } catch {
      toast.error('الرجاء السماح بصلاحية الميكروفون من إعدادات المتصفح أو التطبيق.');
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('متصفحك لا يدعم التعرف على الصوت. يرجى استخدام Chrome أو Safari الحديث.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setChatMessage(transcript);
      handleChat(undefined, transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        toast.error('تم رفض صلاحية الميكروفون. يرجى تفعيلها من إعدادات النظام.');
      } else if (event.error !== 'no-speech') {
        toast.error('حدث خطأ في النظام الصوتي، يرجى المحاولة مرة أخرى.');
      }
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  }

  const renderDashboard = () => {
    const stats = getTotalStats();
    return (
      <div className="space-y-5" dir="rtl">
        <button
          type="button"
          onClick={() => setAppState('levels')}
          className="min-h-[42px] inline-flex items-center gap-2 text-[#43534d] hover:text-[#064e3b] font-bold text-sm transition-colors cursor-pointer"
        >
          <ArrowRight size={18} />
          <span>العودة للمسار التعليمي</span>
        </button>

        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-[#e3e0d6]">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#11201b]">تقرير الأداء الدراسي</h2>
            <p className="text-[#65756f] text-sm mt-1">أنت تقوم بعمل رائع، واصل التقدم بثبات</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            <div className="bg-[#eef7f3] p-6 rounded-2xl text-center border border-[#d5ebe1]">
              <div className="text-[#064e3b] font-extrabold text-4xl tabular-nums mb-1">
                {stats.completedLessons}
              </div>
              <div className="text-[#065f46] text-sm font-bold">دروس مكتملة</div>
            </div>
            <div className="bg-[#f7f6f1] p-6 rounded-2xl text-center border border-[#e3e0d6]">
              <div className="text-[#11201b] font-extrabold text-4xl tabular-nums mb-1">
                {Math.round(stats.percentage)}%
              </div>
              <div className="text-[#43534d] text-sm font-bold">نسبة التقدم الكلية</div>
            </div>
            <div className="bg-[#fbf7ec] p-6 rounded-2xl text-center border border-[#ead49f]">
              <div className="text-[#875e20] font-extrabold text-4xl tabular-nums mb-1">
                {Object.keys(progress).length * 10}
              </div>
              <div className="text-[#875e20] text-sm font-bold">نقاط الخبرة (XP)</div>
            </div>
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold text-[#11201b] mb-4">الأوسمة والجوائز</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {curriculum.map((level) => {
              const isEarned = getLevelProgress(level).percentage === 100;
              return (
                <div
                  key={level.id}
                  className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl border text-center transition-all ${
                    isEarned
                      ? 'bg-[#fbf7ec] border-[#d9b66a]'
                      : 'bg-[#f7f6f1] border-[#e3e0d6] opacity-45 grayscale'
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-[#064e3b] flex items-center justify-center text-[#ead49f]">
                    <Award size={24} />
                  </div>
                  <span className="font-bold text-xs text-[#11201b]">{level.badge}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderLevels = () => {
    const filteredCurriculum = curriculum.filter((level) =>
      activeTab === 'all'
        ? true
        : activeTab === 'professional'
          ? level.category === 'students' && (level as any).level_type === 'advanced'
          : level.category === activeTab
    );

    return (
      <div className="space-y-5 sm:space-y-6" dir="rtl">
        {/* Hero */}
        <section className="bg-[#042b21] islamic-geo-surface rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-[#065f46]/50 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-medium text-[#ead49f] flex items-center gap-1.5">
              <Bot size={14} />
              <span>مسار تعليمي تفاعلي ذكي</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-snug">
              أكاديمية اللغة <span className="text-[#ead49f]">الإنجليزية</span>
            </h1>
            <p className="text-emerald-100/80 text-xs sm:text-sm leading-relaxed">
              منهج متدرج لكل الأعمار والمستويات من التأسيس وحتى المحادثة اليومية والطلاقة.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAppState('dashboard')}
            className="w-full md:w-auto bg-white/10 hover:bg-white/18 border border-white/20 px-5 py-3.5 rounded-2xl transition-colors flex md:flex-col items-center justify-between md:justify-center gap-2 shrink-0 cursor-pointer"
          >
            <div className="text-start md:text-center">
              <div className="text-[#ead49f] font-extrabold text-2xl tabular-nums leading-none mb-1">
                {Object.keys(progress).length}
              </div>
              <div className="text-emerald-100/80 text-xs font-semibold">دروس منجزة</div>
            </div>
            <Award size={20} className="text-[#ead49f]" />
          </button>
        </section>

        {/* ZAmericanEnglish Banner */}
        <a
          href="https://www.youtube.com/@zAmericanEnglish"
          target="_blank"
          rel="noreferrer"
          className="bg-white hover:border-[#065f46]/50 rounded-2xl p-4 sm:p-5 border border-[#e3e0d6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors"
        >
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-700 border border-rose-100 flex items-center justify-center shrink-0">
              <Youtube size={24} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-[#11201b]">
                كورس ZAmericanEnglish على يوتيوب
              </h3>
              <p className="text-[#43534d] text-xs sm:text-sm leading-relaxed mt-0.5 line-clamp-2">
                أشهر قناة مجانية لتعلم اللغة الإنجليزية من الصفر حتى الاحتراف للأستاذ إبراهيم عادل.
              </p>
            </div>
          </div>

          <span className="min-h-[40px] px-4 bg-[#efeee7] hover:bg-[#e3e0d6] text-[#11201b] rounded-xl font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
            <span>زيارة القناة</span>
            <ExternalLink size={14} />
          </span>
        </a>

        {/* Filter Tabs */}
        <div className="flex overflow-x-auto hide-scrollbar gap-1.5 pb-1">
          {[
            { id: 'all' as FilterTab, label: 'الكل', icon: Zap },
            { id: 'kids' as FilterTab, label: 'الأطفال', icon: Trophy },
            { id: 'students' as FilterTab, label: 'الطلاب', icon: BookOpen },
            { id: 'professional' as FilterTab, label: 'إنجليزي أعمال', icon: GraduationCap },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] flex items-center gap-1.5 px-4 rounded-xl font-bold transition-colors text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#064e3b] text-white'
                    : 'bg-white border border-[#e3e0d6] text-[#43534d] hover:bg-[#efeee7]'
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Core Tools + Levels Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {/* Phrase Bank Card */}
          <button
            type="button"
            onClick={() => setAppState('phrasebank')}
            className="text-start rounded-2xl p-3.5 sm:p-5 border border-[#ead49f] bg-[#fbf7ec] hover:border-[#c5943c] transition-colors flex flex-col justify-between gap-3 sm:gap-4 cursor-pointer"
          >
            <div>
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#a97a2b] text-white flex items-center justify-center mb-2.5 sm:mb-3.5">
                <MessageSquare size={20} />
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#11201b] mb-1 leading-snug">
                بنك العبارات والمواقف
              </h3>
              <p className="text-[#43534d] text-[11px] sm:text-sm leading-relaxed line-clamp-2">
                أكثر من 1000 جملة وموقف يومي مترجمة ومنطوقة بالصوت لإتقان التحدث.
              </p>
            </div>
            <div className="flex items-center justify-between pt-2.5 sm:pt-3 border-t border-[#ead49f]/60 text-[11px] sm:text-xs font-bold text-[#875e20]">
              <span>تصفح البنك</span>
              <ArrowLeft size={14} className="shrink-0" />
            </div>
          </button>

          {/* AI Tutor Card */}
          <button
            type="button"
            onClick={() => setAppState('chat')}
            className="text-start rounded-2xl p-3.5 sm:p-5 bg-[#042b21] islamic-geo-surface border border-[#065f46]/50 text-white hover:opacity-95 transition-opacity flex flex-col justify-between gap-3 sm:gap-4 cursor-pointer"
          >
            <div>
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/15 text-[#ead49f] flex items-center justify-center mb-2.5 sm:mb-3.5">
                <Bot size={20} />
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-white mb-1 leading-snug">
                المعلم الذكي
              </h3>
              <p className="text-emerald-100/80 text-[11px] sm:text-sm leading-relaxed line-clamp-2">
                تدرب على المحادثة الحرة بالصوت أو الكتابة مع تصحيح وتوجيه فوري.
              </p>
            </div>
            <div className="flex items-center justify-between pt-2.5 sm:pt-3 border-t border-white/15 text-[11px] sm:text-xs font-bold text-[#ead49f]">
              <span>ابدأ المحادثة</span>
              <ArrowLeft size={14} className="shrink-0" />
            </div>
          </button>

          {/* Curriculum Levels */}
          {filteredCurriculum
            .filter((l) => l.category !== 'general')
            .map((level) => {
              const stats = getLevelProgress(level);
              return (
                <button
                  type="button"
                  key={level.id}
                  onClick={() => {
                    setSelectedLevel(level);
                    setAppState('lessons');
                  }}
                  className="text-start rounded-2xl p-3.5 sm:p-5 border border-[#e3e0d6] bg-white hover:border-[#065f46]/45 transition-colors flex flex-col justify-between gap-3 sm:gap-4 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5 mb-2.5 sm:mb-3.5">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#eef7f3] text-[#064e3b] border border-[#d5ebe1] flex items-center justify-center shrink-0">
                        {level.icon}
                      </div>
                      {stats.percentage === 100 && (
                        <Trophy size={16} className="text-[#c5943c] shrink-0" />
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#11201b] mb-1 leading-snug">
                      {level.title}
                    </h3>
                    <p className="text-[#43534d] text-[11px] sm:text-sm leading-relaxed line-clamp-2">
                      {level.description}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="h-1.5 w-full bg-[#efeee7] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#064e3b] rounded-full transition-all duration-500"
                        style={{ width: `${stats.percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] sm:text-xs font-semibold tabular-nums">
                      <span className="text-[#65756f]">
                        {stats.completed} / {stats.total} دروس
                      </span>
                      <span className="text-[#065f46]">{Math.round(stats.percentage)}%</span>
                    </div>
                  </div>
                </button>
              );
            })}
        </div>
      </div>
    );
  };

  const renderLessons = () => {
    if (!selectedLevel) return null;
    return (
      <div className="max-w-4xl mx-auto space-y-5" dir="rtl">
        <button
          type="button"
          onClick={() => setAppState('levels')}
          className="min-h-[42px] inline-flex items-center gap-2 text-[#43534d] hover:text-[#064e3b] font-bold text-sm transition-colors cursor-pointer"
        >
          <ArrowRight size={18} />
          <span>العودة للمسار التعليمي</span>
        </button>

        <section className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-[#042b21] islamic-geo-surface border border-[#065f46]/50 text-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/15 rounded-2xl flex items-center justify-center text-[#ead49f] shrink-0">
              {selectedLevel.icon}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#ead49f] mb-0.5">{selectedLevel.badge}</p>
              <h2 className="text-xl sm:text-3xl font-extrabold leading-snug">
                {selectedLevel.title}
              </h2>
            </div>
          </div>
          <p className="text-emerald-100/80 mt-3 text-xs sm:text-sm max-w-2xl leading-relaxed">
            {selectedLevel.description}
          </p>
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {selectedLevel.lessons.map((lesson, idx) => {
            const isCompleted = progress[lesson.id];
            return (
              <button
                type="button"
                key={lesson.id}
                onClick={() => startLessonSequence(lesson, selectedLevel)}
                className={`text-start p-4 sm:p-5 rounded-2xl border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isCompleted
                    ? 'bg-[#eef7f3] border-[#7abca3]'
                    : 'bg-white border-[#e3e0d6] hover:border-[#065f46]/50'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm tabular-nums shrink-0 ${
                      isCompleted
                        ? 'bg-[#064e3b] text-white'
                        : 'bg-[#f7f6f1] text-[#43534d] border border-[#e3e0d6]'
                    }`}
                  >
                    {isCompleted ? <Check size={18} strokeWidth={2.5} /> : idx + 1}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#11201b] text-sm sm:text-base truncate">
                      {lesson.title}
                    </h3>
                    <p className="text-[#65756f] text-xs mt-0.5 tabular-nums">
                      {lesson.steps.length} أنشطة تفاعلية
                    </p>
                  </div>
                </div>
                <PlayCircle size={22} className="text-[#065f46] shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  function renderPhraseBank() {
    const scrollToCategory = (id: string) => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    return (
      <div className="space-y-5 pb-10" dir="rtl">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={() => setAppState('levels')}
            className="min-h-[42px] inline-flex items-center gap-2 text-[#43534d] hover:text-[#064e3b] font-bold text-sm transition-colors cursor-pointer self-start"
          >
            <ArrowRight size={18} />
            <span>العودة للمسار التعليمي</span>
          </button>

          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="ابحث عن جملة أو موقف..."
              value={phraseSearch}
              onChange={(e) => setPhraseSearch(e.target.value)}
              className="w-full min-h-[44px] bg-white border border-[#e3e0d6] rounded-xl ps-10 pe-4 text-sm text-[#11201b] placeholder:text-[#65756f] focus:outline-none focus:border-[#065f46]"
            />
            <Search
              className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#65756f] pointer-events-none"
              size={17}
            />
          </div>
        </div>

        <section className="bg-[#042b21] islamic-geo-surface rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white border border-[#065f46]/50">
          <p className="text-xs font-medium text-[#ead49f] mb-1.5">
            {phraseBank.length} موقفاً حياتياً
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mb-2">بنك المواقف والعبارات اليومية</h1>
          <p className="text-emerald-100/80 text-xs sm:text-sm max-w-2xl leading-relaxed">
            مئات الجمل والتعبيرات المرتبة مع النطق الصوتي والترجمة العربية لتسهيل الحفظ والممارسة اليومية.
          </p>
        </section>

        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {/* Desktop Category Sidebar */}
          <aside className="lg:w-72 shrink-0 sticky top-4 max-h-[calc(100vh-140px)] overflow-y-auto subtle-scrollbar bg-white p-3 rounded-2xl border border-[#e3e0d6] hidden lg:block">
            <p className="text-[11px] font-bold text-[#65756f] px-3 py-2">أقسام المواقف</p>
            <div className="space-y-0.5">
              {phraseBank.map((cat, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => scrollToCategory(`cat-${i}`)}
                  className="w-full px-3 py-2.5 rounded-xl text-start flex items-center gap-3 text-xs font-semibold text-[#43534d] hover:bg-[#eef7f3] hover:text-[#064e3b] transition-colors cursor-pointer"
                >
                  <span className="text-base shrink-0">{cat.icon}</span>
                  <span className="flex-1 truncate">{cat.title}</span>
                </button>
              ))}
            </div>
          </aside>

          {/* Phrases Stream */}
          <div className="flex-1 space-y-10 min-w-0 w-full">
            {phraseBank.map((category, catIdx) => {
              const filteredPhrases = category.phrases.filter(
                (p) =>
                  p.eng.toLowerCase().includes(phraseSearch.toLowerCase()) ||
                  p.ar.includes(phraseSearch)
              );

              if (phraseSearch && filteredPhrases.length === 0) return null;

              return (
                <div key={catIdx} id={`cat-${catIdx}`} className="scroll-mt-20 space-y-3.5">
                  <div className="flex items-center gap-3.5 bg-white p-4 rounded-2xl border border-[#e3e0d6]">
                    <div className="w-12 h-12 bg-[#f7f6f1] rounded-xl flex items-center justify-center text-2xl border border-[#e3e0d6] shrink-0">
                      {category.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#11201b] truncate">
                        {category.title}
                      </h3>
                      <p className="text-xs text-[#065f46] font-semibold tabular-nums">
                        {category.phrases.length} جملة وموقف
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredPhrases.map((phrase, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-2xl bg-white border border-[#e3e0d6] hover:border-[#065f46]/45 transition-colors flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span
                              className="text-sm sm:text-base font-bold text-[#11201b] leading-snug"
                              dir="ltr"
                            >
                              {phrase.eng}
                            </span>
                          </div>
                          {phrase.phonetic && (
                            <p className="text-xs text-[#65756f] font-medium" dir="ltr">
                              {phrase.phonetic}
                            </p>
                          )}
                          <p className="text-xs sm:text-sm text-[#43534d] font-medium leading-relaxed pt-1 border-t border-[#efeee7]">
                            {phrase.ar}
                          </p>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => speak(phrase.eng)}
                            className="min-h-[38px] px-3.5 bg-[#eef7f3] text-[#064e3b] hover:bg-[#064e3b] hover:text-white rounded-xl flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer"
                            title="استماع للنطق"
                          >
                            <Volume2 size={14} />
                            <span>استماع</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  function renderChatInfo() {
    return (
      <div className="space-y-4" dir="rtl">
        <button
          type="button"
          onClick={() => setAppState('levels')}
          className="min-h-[42px] inline-flex items-center gap-2 text-[#43534d] hover:text-[#064e3b] font-bold text-sm transition-colors cursor-pointer"
        >
          <ArrowRight size={18} />
          <span>العودة للمستويات</span>
        </button>

        <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#e3e0d6] overflow-hidden flex flex-col lg:flex-row min-h-[520px] lg:h-[600px]">
          <div className="bg-[#042b21] islamic-geo-surface text-white p-6 sm:p-8 lg:w-1/3 flex flex-col justify-center shrink-0">
            <div className="w-14 h-14 bg-white/10 border border-[#d9b66a]/30 rounded-2xl flex items-center justify-center text-[#ead49f] mb-4">
              <Bot size={28} />
            </div>
            <h2 className="text-2xl font-extrabold mb-2">المعلم الذكي (AI Tutor)</h2>
            <p className="text-emerald-100/80 leading-relaxed text-sm">
              تدرب على التحدث والكتابة بالإنجليزية بحرية. اسأل أو اكتب أي جملة وسيقوم المعلم بالرد ومساعدتك على التحسن.
            </p>
          </div>

          <div className="flex-1 bg-[#f7f6f1] flex flex-col min-h-[400px] min-w-0">
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto subtle-scrollbar flex flex-col gap-3.5" dir="ltr">
              {chatHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[75%] p-3.5 sm:p-4 rounded-2xl text-sm font-medium leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#064e3b] text-white'
                        : 'bg-white border border-[#e3e0d6] text-[#11201b]'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.role === 'bot' && (
                      <button
                        type="button"
                        onClick={() => speak(msg.text)}
                        className="mt-2 pt-2 border-t border-[#efeee7] text-xs font-bold text-[#065f46] hover:text-[#042b21] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 size={14} />
                        <span>Listen</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 sm:p-4 bg-white border-t border-[#e3e0d6] shrink-0">
              <form onSubmit={handleChat} className="flex gap-2" dir="ltr">
                <div className="relative flex-1 min-w-0">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder="Type your message in English..."
                    className="w-full min-h-[46px] bg-[#f7f6f1] border border-[#e3e0d6] rounded-xl pl-4 pr-12 py-2.5 text-sm text-[#11201b] focus:outline-none focus:border-[#065f46]"
                  />
                  <button
                    type="button"
                    onClick={toggleListening}
                    aria-label={isListening ? 'Stop listening' : 'Voice input'}
                    className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                      isListening
                        ? 'bg-rose-600 text-white'
                        : 'bg-[#efeee7] text-[#43534d] hover:bg-[#e3e0d6]'
                    }`}
                  >
                    {isListening ? <MicOff size={17} /> : <Mic size={17} />}
                  </button>
                </div>
                <button
                  type="submit"
                  aria-label="Send message"
                  className="w-12 min-h-[46px] bg-[#064e3b] text-white rounded-xl hover:bg-[#065f46] transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-8 h-full">
      <audio ref={audioRef} playsInline />
      {appState === 'levels' && renderLevels()}
      {appState === 'lessons' && renderLessons()}
      {appState === 'phrasebank' && renderPhraseBank()}
      {appState === 'dashboard' && renderDashboard()}
      {appState === 'session' && selectedLesson && selectedLevel && (
        <LessonSession
          lesson={selectedLesson}
          level={selectedLevel}
          onClose={() => setAppState('lessons')}
          onComplete={() => {
            saveProgress(selectedLesson.id);
            confetti({ particleCount: 160, spread: 75, origin: { y: 0.6 } });

            const currentLessonIdx = selectedLevel.lessons.findIndex(
              (l) => l.id === selectedLesson.id
            );
            if (currentLessonIdx !== -1 && currentLessonIdx < selectedLevel.lessons.length - 1) {
              const nextLesson = selectedLevel.lessons[currentLessonIdx + 1];
              setTimeout(() => {
                setSelectedLesson(nextLesson);
                setAppState('session');
              }, 1600);
            } else {
              setAppState('lessons');
            }
          }}
        />
      )}
      {appState === 'chat' && renderChatInfo()}
    </div>
  );
}

// ----------------------------------------------------------------------------
// Interactive Lesson Session Modal
// ----------------------------------------------------------------------------
function LessonSession({
  lesson,
  level,
  onClose,
  onComplete,
}: {
  lesson: Lesson;
  level: Level;
  onClose: () => void;
  onComplete: () => void;
}) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [isListening, setIsListening] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const step = lesson.steps[currentStepIdx];
  const progressPercent = (currentStepIdx / lesson.steps.length) * 100;

  async function toggleListening() {
    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      }
    } catch {
      toast.error('الرجاء السماح بصلاحية الميكروفون من إعدادات المتصفح أو التطبيق.');
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('متصفحك لا يدعم التعرف على الصوت. يرجى استخدام Chrome أو Safari الحديث.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setUserAnswer(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        toast.error('تم رفض صلاحية الميكروفون. يرجى تفعيلها من إعدادات النظام.');
      } else if (event.error !== 'no-speech') {
        toast.error('حدث خطأ في النظام الصوتي، يرجى المحاولة مرة أخرى.');
      }
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  }

  const speak = (text: string) => {
    playTTS(text, 'en-US', { rate: 0.94 });
  };

  const handleNext = () => {
    if (currentStepIdx < lesson.steps.length - 1) {
      setCurrentStepIdx((prev) => prev + 1);
      setUserAnswer('');
      setFeedback('idle');
    } else {
      onComplete();
    }
  };

  const checkAnswerChoice = (choice: string) => {
    if (feedback !== 'idle') return;
    if (choice.toLowerCase().trim() === step.correctAnswer?.toLowerCase().trim()) {
      setFeedback('correct');
      setTimeout(handleNext, 1300);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback('idle'), 1300);
    }
  };

  const checkWriting = () => {
    if (!userAnswer.trim()) return;
    if (userAnswer.trim().toLowerCase() === step.correctAnswer?.toLowerCase().trim()) {
      setFeedback('correct');
      setTimeout(handleNext, 1300);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback('idle'), 1300);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#f7f6f1] flex flex-col" dir="rtl">
      <audio ref={audioRef} playsInline />
      {/* Top Bar */}
      <div className="bg-white border-b border-[#e3e0d6] px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 shrink-0 pt-safe">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق الدرس"
          className="w-10 h-10 rounded-xl bg-[#efeee7] flex items-center justify-center text-[#43534d] hover:bg-[#e3e0d6] transition-colors shrink-0 cursor-pointer"
        >
          <X size={19} />
        </button>
        <div className="flex-1 max-w-md">
          <div className="h-2.5 w-full bg-[#efeee7] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#064e3b] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
        <div className="font-bold text-[#11201b] text-sm tabular-nums shrink-0" dir="ltr">
          {currentStepIdx + 1} / {lesson.steps.length}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStepIdx}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-10 border border-[#e3e0d6]"
          >
            {step.type === 'info' && (
              <div className="text-center space-y-6">
                <button
                  type="button"
                  onClick={() => speak(step.eng!)}
                  aria-label="Listen to pronunciation"
                  className="inline-flex items-center justify-center w-20 h-20 bg-[#eef7f3] text-[#064e3b] border border-[#d5ebe1] rounded-2xl hover:bg-[#064e3b] hover:text-white transition-colors cursor-pointer"
                >
                  <Volume2 size={36} />
                </button>
                <div className="space-y-2">
                  <h1
                    className="text-3xl sm:text-5xl font-extrabold text-[#11201b] tracking-tight break-words"
                    dir="ltr"
                  >
                    {step.eng}
                  </h1>
                  <p className="text-xl sm:text-2xl text-[#43534d] font-bold">{step.ar}</p>
                  {step.phonetic && (
                    <p
                      className="text-[#875e20] font-semibold text-sm sm:text-base pt-1"
                      dir="ltr"
                    >
                      {step.phonetic}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step.type === 'multiple_choice' && (
              <div className="space-y-6">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#11201b] text-center leading-snug">
                  {step.questionText}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {step.options?.map((opt, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => checkAnswerChoice(opt)}
                      className={`min-h-[56px] p-4 rounded-2xl border-2 text-base sm:text-lg font-bold transition-colors cursor-pointer ${
                        feedback === 'idle'
                          ? 'border-[#e3e0d6] bg-[#f7f6f1] hover:border-[#064e3b] hover:bg-[#eef7f3] text-[#11201b]'
                          : opt === step.correctAnswer && feedback === 'correct'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : 'border-[#e3e0d6] opacity-45 bg-[#f7f6f1]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step.type === 'writing' && (
              <div className="space-y-6">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#11201b] text-center leading-snug">
                  {step.questionText}
                </h2>
                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type="text"
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && checkWriting()}
                      placeholder="Type your answer..."
                      readOnly={feedback === 'correct'}
                      dir="ltr"
                      className={`w-full min-h-[60px] px-4 pr-14 text-lg sm:text-2xl border-2 rounded-2xl focus:outline-none font-bold text-center transition-colors ${
                        feedback === 'wrong'
                          ? 'border-rose-500 text-rose-700 bg-rose-50'
                          : feedback === 'correct'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : 'border-[#e3e0d6] focus:border-[#064e3b] text-[#11201b] bg-[#f7f6f1]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={toggleListening}
                      disabled={feedback === 'correct'}
                      aria-label="Speak answer"
                      className={`absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                        isListening
                          ? 'bg-rose-600 text-white'
                          : 'bg-[#eef7f3] text-[#064e3b] hover:bg-[#d5ebe1]'
                      } ${feedback === 'correct' ? 'opacity-0 pointer-events-none' : ''}`}
                    >
                      {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                    </button>
                  </div>
                  {feedback === 'idle' && (
                    <button
                      type="button"
                      onClick={checkWriting}
                      className="w-full min-h-[48px] rounded-xl bg-[#064e3b] text-white font-bold text-base hover:bg-[#065f46] transition-colors cursor-pointer"
                    >
                      تحقق من الإجابة
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Bar */}
      <div
        className={`border-t p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 shrink-0 pb-safe transition-colors ${
          feedback === 'correct'
            ? 'bg-[#eef7f3] border-[#7abca3]'
            : feedback === 'wrong'
              ? 'bg-rose-50 border-rose-200'
              : 'bg-white border-[#e3e0d6]'
        }`}
      >
        <div className="flex-1 min-h-[24px]">
          {feedback === 'correct' && (
            <div className="flex items-center gap-2.5 text-[#064e3b] text-sm sm:text-base font-bold">
              <CheckCircle2 size={22} className="shrink-0" />
              <span>أحسنت! إجابة صحيحة، واصل التقدم.</span>
            </div>
          )}
          {feedback === 'wrong' && (
            <div className="flex items-center gap-2.5 text-rose-700 text-sm sm:text-base font-bold">
              <X size={22} className="shrink-0" />
              <span>إجابة غير صحيحة، حاول مرة أخرى.</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={step.type !== 'info' && feedback !== 'correct'}
          className={`min-h-[48px] px-8 rounded-xl font-bold text-sm sm:text-base transition-colors cursor-pointer ${
            step.type === 'info' || feedback === 'correct'
              ? 'bg-[#064e3b] text-white hover:bg-[#065f46]'
              : 'bg-[#efeee7] text-[#65756f] cursor-not-allowed'
          }`}
        >
          {currentStepIdx === lesson.steps.length - 1 ? 'إنهاء الدرس' : 'متابعة'}
        </button>
      </div>
    </div>
  );
}
