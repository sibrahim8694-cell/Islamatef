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

const LEVEL_GRADIENTS = [
  'from-indigo-600 to-blue-600',
  'from-emerald-600 to-teal-600',
  'from-violet-600 to-purple-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-cyan-600 to-sky-600',
];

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
          className="min-h-[42px] inline-flex items-center gap-2 text-slate-600 hover:text-indigo-700 font-bold text-sm transition-colors cursor-pointer"
        >
          <ArrowRight size={18} />
          <span>العودة للمسار التعليمي</span>
        </button>

        <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-sm">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">تقرير الأداء الدراسي</h2>
            <p className="text-slate-500 text-sm mt-1">أنت تقوم بعمل رائع، واصل التقدم بثبات</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            <div className="bg-indigo-50 p-6 rounded-2xl text-center border border-indigo-200">
              <div className="text-indigo-700 font-extrabold text-4xl tabular-nums mb-1">
                {stats.completedLessons}
              </div>
              <div className="text-indigo-800 text-sm font-bold">دروس مكتملة</div>
            </div>
            <div className="bg-emerald-50 p-6 rounded-2xl text-center border border-emerald-200">
              <div className="text-emerald-700 font-extrabold text-4xl tabular-nums mb-1">
                {Math.round(stats.percentage)}%
              </div>
              <div className="text-emerald-800 text-sm font-bold">نسبة التقدم الكلية</div>
            </div>
            <div className="bg-amber-50 p-6 rounded-2xl text-center border border-amber-200">
              <div className="text-amber-700 font-extrabold text-4xl tabular-nums mb-1">
                {Object.keys(progress).length * 10}
              </div>
              <div className="text-amber-800 text-sm font-bold">نقاط الخبرة (XP)</div>
            </div>
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-4">الأوسمة والجوائز</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {curriculum.map((level) => {
              const isEarned = getLevelProgress(level).percentage === 100;
              return (
                <div
                  key={level.id}
                  className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl border text-center transition-all ${
                    isEarned
                      ? 'bg-amber-50 border-amber-300'
                      : 'bg-slate-50 border-slate-200 opacity-45 grayscale'
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-sm">
                    <Award size={24} />
                  </div>
                  <span className="font-bold text-xs text-slate-800">{level.badge}</span>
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
        {/* Restored Vibrant Slate-900 + Indigo Hero (CSS gradient, no broken external photo) */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-5 sm:p-8 border border-indigo-800/40 shadow-xl text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -end-16 w-72 h-72 rounded-full bg-indigo-500/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -start-16 w-64 h-64 rounded-full bg-rose-500/20 blur-3xl"
          />

          <div className="relative z-10 max-w-xl space-y-2">
            <p className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
              <Bot size={14} />
              <span>مسار تعليمي تفاعلي ذكي</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-snug">
              أكاديمية اللغة{' '}
              <span className="bg-gradient-to-l from-indigo-300 to-sky-300 bg-clip-text text-transparent">
                الإنجليزية
              </span>
            </h1>
            <p className="text-indigo-100/80 text-xs sm:text-sm leading-relaxed">
              منهج متدرج لكل الأعمار والمستويات من التأسيس وحتى المحادثة اليومية والطلاقة.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAppState('dashboard')}
            className="relative z-10 w-full md:w-auto bg-white/10 hover:bg-white/20 border border-white/20 px-5 py-3.5 rounded-2xl transition-colors flex md:flex-col items-center justify-between md:justify-center gap-2 shrink-0 cursor-pointer backdrop-blur-sm"
          >
            <div className="text-start md:text-center">
              <div className="text-amber-300 font-extrabold text-2xl tabular-nums leading-none mb-1">
                {Object.keys(progress).length}
              </div>
              <div className="text-indigo-100/85 text-xs font-semibold">دروس منجزة</div>
            </div>
            <Award size={20} className="text-amber-300" />
          </button>
        </section>

        {/* Restored Vibrant Red YouTube Banner */}
        <a
          href="https://www.youtube.com/@zAmericanEnglish"
          target="_blank"
          rel="noreferrer"
          className="bg-gradient-to-l from-red-600 via-rose-600 to-red-700 hover:brightness-105 rounded-2xl p-4 sm:p-5 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all"
        >
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm text-white flex items-center justify-center shrink-0">
              <Youtube size={26} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                كورس ZAmericanEnglish على يوتيوب
              </h3>
              <p className="text-red-50/90 text-xs sm:text-sm leading-relaxed mt-0.5 line-clamp-2">
                أشهر قناة مجانية لتعلم اللغة الإنجليزية من الصفر حتى الاحتراف للأستاذ إبراهيم عادل.
              </p>
            </div>
          </div>

          <span className="min-h-[40px] px-4 bg-white text-red-700 rounded-xl font-extrabold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm">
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
                className={`min-h-[42px] flex items-center gap-1.5 px-4 rounded-xl font-bold transition-all text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Core Tools + Levels Grid — 2 columns side-by-side on mobile */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {/* Restored Rose-Pink Phrase Bank Card */}
          <button
            type="button"
            onClick={() => setAppState('phrasebank')}
            className="text-start rounded-2xl p-3.5 sm:p-5 bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3 sm:gap-4 cursor-pointer"
          >
            <div>
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/20 backdrop-blur-sm text-white flex items-center justify-center mb-2.5 sm:mb-3.5">
                <MessageSquare size={20} />
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-white mb-1 leading-snug">
                بنك العبارات والمواقف
              </h3>
              <p className="text-rose-50/90 text-[11px] sm:text-sm leading-relaxed line-clamp-2">
                أكثر من 1000 جملة وموقف يومي مترجمة ومنطوقة بالصوت لإتقان التحدث.
              </p>
            </div>
            <div className="flex items-center justify-between pt-2.5 sm:pt-3 border-t border-white/20 text-[11px] sm:text-xs font-extrabold text-white">
              <span>تصفح البنك</span>
              <ArrowLeft size={14} className="shrink-0" />
            </div>
          </button>

          {/* Restored Indigo AI Tutor Card */}
          <button
            type="button"
            onClick={() => setAppState('chat')}
            className="text-start rounded-2xl p-3.5 sm:p-5 bg-gradient-to-br from-slate-900 via-indigo-900 to-indigo-700 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3 sm:gap-4 cursor-pointer"
          >
            <div>
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/15 text-amber-300 flex items-center justify-center mb-2.5 sm:mb-3.5">
                <Bot size={20} />
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-white mb-1 leading-snug">
                المعلم الذكي
              </h3>
              <p className="text-indigo-100/85 text-[11px] sm:text-sm leading-relaxed line-clamp-2">
                تدرب على المحادثة الحرة بالصوت أو الكتابة مع تصحيح وتوجيه فوري.
              </p>
            </div>
            <div className="flex items-center justify-between pt-2.5 sm:pt-3 border-t border-white/15 text-[11px] sm:text-xs font-extrabold text-amber-300">
              <span>ابدأ المحادثة</span>
              <ArrowLeft size={14} className="shrink-0" />
            </div>
          </button>

          {/* Colorful Curriculum Levels */}
          {filteredCurriculum
            .filter((l) => l.category !== 'general')
            .map((level, idx) => {
              const stats = getLevelProgress(level);
              const gradient = LEVEL_GRADIENTS[idx % LEVEL_GRADIENTS.length];
              return (
                <button
                  type="button"
                  key={level.id}
                  onClick={() => {
                    setSelectedLevel(level);
                    setAppState('lessons');
                  }}
                  className="text-start rounded-2xl p-3.5 sm:p-5 border border-slate-200 bg-white shadow-sm hover:shadow-md hover:border-indigo-300 transition-all flex flex-col justify-between gap-3 sm:gap-4 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5 mb-2.5 sm:mb-3.5">
                      <div
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center shrink-0 shadow-sm`}
                      >
                        {level.icon}
                      </div>
                      {stats.percentage === 100 && (
                        <Trophy size={16} className="text-amber-500 shrink-0" />
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mb-1 leading-snug">
                      {level.title}
                    </h3>
                    <p className="text-slate-600 text-[11px] sm:text-sm leading-relaxed line-clamp-2">
                      {level.description}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-l ${gradient} rounded-full transition-all duration-500`}
                        style={{ width: `${stats.percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] sm:text-xs font-bold tabular-nums">
                      <span className="text-slate-500">
                        {stats.completed} / {stats.total} دروس
                      </span>
                      <span className="text-indigo-700">{Math.round(stats.percentage)}%</span>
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
          className="min-h-[42px] inline-flex items-center gap-2 text-slate-600 hover:text-indigo-700 font-bold text-sm transition-colors cursor-pointer"
        >
          <ArrowRight size={18} />
          <span>العودة للمسار التعليمي</span>
        </button>

        <section className="p-5 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 border border-indigo-800/40 text-white shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/15 rounded-2xl flex items-center justify-center text-amber-300 shrink-0">
              {selectedLevel.icon}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-indigo-300 mb-0.5">{selectedLevel.badge}</p>
              <h2 className="text-xl sm:text-3xl font-extrabold leading-snug">
                {selectedLevel.title}
              </h2>
            </div>
          </div>
          <p className="text-indigo-100/85 mt-3 text-xs sm:text-sm max-w-2xl leading-relaxed">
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
                className={`text-start p-4 sm:p-5 rounded-2xl border flex items-center justify-between gap-3 transition-all cursor-pointer shadow-sm ${
                  isCompleted
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-white border-slate-200 hover:border-indigo-400'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm tabular-nums shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    }`}
                  >
                    {isCompleted ? <Check size={18} strokeWidth={2.5} /> : idx + 1}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base truncate">
                      {lesson.title}
                    </h3>
                    <p className="text-slate-500 text-xs mt-0.5 tabular-nums">
                      {lesson.steps.length} أنشطة تفاعلية
                    </p>
                  </div>
                </div>
                <PlayCircle size={22} className="text-indigo-600 shrink-0" />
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
            className="min-h-[42px] inline-flex items-center gap-2 text-slate-600 hover:text-rose-600 font-bold text-sm transition-colors cursor-pointer self-start"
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
              className="w-full min-h-[44px] bg-white border border-slate-200 rounded-xl ps-10 pe-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-rose-500 shadow-sm"
            />
            <Search
              className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              size={17}
            />
          </div>
        </div>

        <section className="bg-gradient-to-br from-rose-600 via-pink-600 to-rose-700 rounded-3xl p-5 sm:p-8 text-white shadow-xl">
          <p className="text-xs font-bold text-rose-100 mb-1.5">
            {phraseBank.length} موقفاً حياتياً
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mb-2">بنك المواقف والعبارات اليومية</h1>
          <p className="text-rose-50/90 text-xs sm:text-sm max-w-2xl leading-relaxed">
            مئات الجمل والتعبيرات المرتبة مع النطق الصوتي والترجمة العربية لتسهيل الحفظ والممارسة اليومية.
          </p>
        </section>

        <div className="flex flex-col lg:flex-row gap-5 items-start">
          <aside className="lg:w-72 shrink-0 sticky top-4 max-h-[calc(100vh-140px)] overflow-y-auto subtle-scrollbar bg-white p-3 rounded-2xl border border-slate-200 shadow-sm hidden lg:block">
            <p className="text-[11px] font-bold text-slate-500 px-3 py-2">أقسام المواقف</p>
            <div className="space-y-0.5">
              {phraseBank.map((cat, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => scrollToCategory(`cat-${i}`)}
                  className="w-full px-3 py-2.5 rounded-xl text-start flex items-center gap-3 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                >
                  <span className="text-base shrink-0">{cat.icon}</span>
                  <span className="flex-1 truncate">{cat.title}</span>
                </button>
              ))}
            </div>
          </aside>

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
                  <div className="flex items-center gap-3.5 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-2xl border border-rose-100 shrink-0">
                      {category.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 truncate">
                        {category.title}
                      </h3>
                      <p className="text-xs text-rose-600 font-bold tabular-nums">
                        {category.phrases.length} جملة وموقف
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredPhrases.map((phrase, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-rose-300 shadow-sm transition-colors flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <span
                            className="text-sm sm:text-base font-bold text-slate-900 leading-snug block"
                            dir="ltr"
                          >
                            {phrase.eng}
                          </span>
                          {phrase.phonetic && (
                            <p className="text-xs text-slate-500 font-medium" dir="ltr">
                              {phrase.phonetic}
                            </p>
                          )}
                          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed pt-1 border-t border-slate-100">
                            {phrase.ar}
                          </p>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => speak(phrase.eng)}
                            className="min-h-[38px] px-3.5 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white rounded-xl flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer"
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
          className="min-h-[42px] inline-flex items-center gap-2 text-slate-600 hover:text-indigo-700 font-bold text-sm transition-colors cursor-pointer"
        >
          <ArrowRight size={18} />
          <span>العودة للمستويات</span>
        </button>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden flex flex-col lg:flex-row min-h-[520px] lg:h-[600px]">
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 text-white p-6 sm:p-8 lg:w-1/3 flex flex-col justify-center shrink-0">
            <div className="w-14 h-14 bg-white/15 border border-indigo-300/30 rounded-2xl flex items-center justify-center text-amber-300 mb-4">
              <Bot size={28} />
            </div>
            <h2 className="text-2xl font-extrabold mb-2">المعلم الذكي (AI Tutor)</h2>
            <p className="text-indigo-100/85 leading-relaxed text-sm">
              تدرب على التحدث والكتابة بالإنجليزية بحرية. اسأل أو اكتب أي جملة وسيقوم المعلم بالرد ومساعدتك على التحسن.
            </p>
          </div>

          <div className="flex-1 bg-slate-50 flex flex-col min-h-[400px] min-w-0">
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto subtle-scrollbar flex flex-col gap-3.5" dir="ltr">
              {chatHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[75%] p-3.5 sm:p-4 rounded-2xl text-sm font-medium leading-relaxed shadow-xs ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-900'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.role === 'bot' && (
                      <button
                        type="button"
                        onClick={() => speak(msg.text)}
                        className="mt-2 pt-2 border-t border-slate-100 text-xs font-bold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 size={14} />
                        <span>Listen</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 sm:p-4 bg-white border-t border-slate-200 shrink-0">
              <form onSubmit={handleChat} className="flex gap-2" dir="ltr">
                <div className="relative flex-1 min-w-0">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder="Type your message in English..."
                    className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={toggleListening}
                    aria-label={isListening ? 'Stop listening' : 'Voice input'}
                    className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                      isListening
                        ? 'bg-rose-600 text-white'
                        : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                    }`}
                  >
                    {isListening ? <MicOff size={17} /> : <Mic size={17} />}
                  </button>
                </div>
                <button
                  type="submit"
                  aria-label="Send message"
                  className="w-12 min-h-[46px] bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer shadow-sm"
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
    <div className="fixed inset-0 z-50 bg-slate-50 flex flex-col" dir="rtl">
      <audio ref={audioRef} playsInline />
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 shrink-0 pt-safe">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق الدرس"
          className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors shrink-0 cursor-pointer"
        >
          <X size={19} />
        </button>
        <div className="flex-1 max-w-md">
          <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-indigo-600 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
        <div className="font-bold text-slate-900 text-sm tabular-nums shrink-0" dir="ltr">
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
            className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-lg"
          >
            {step.type === 'info' && (
              <div className="text-center space-y-6">
                <button
                  type="button"
                  onClick={() => speak(step.eng!)}
                  aria-label="Listen to pronunciation"
                  className="inline-flex items-center justify-center w-20 h-20 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-2xl hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                >
                  <Volume2 size={36} />
                </button>
                <div className="space-y-2">
                  <h1
                    className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight break-words"
                    dir="ltr"
                  >
                    {step.eng}
                  </h1>
                  <p className="text-xl sm:text-2xl text-slate-600 font-bold">{step.ar}</p>
                  {step.phonetic && (
                    <p
                      className="text-indigo-600 font-semibold text-sm sm:text-base pt-1"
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
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 text-center leading-snug">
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
                          ? 'border-slate-200 bg-slate-50 hover:border-indigo-500 hover:bg-indigo-50 text-slate-900'
                          : opt === step.correctAnswer && feedback === 'correct'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 opacity-45 bg-slate-50'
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
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 text-center leading-snug">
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
                            : 'border-slate-200 focus:border-indigo-500 text-slate-900 bg-slate-50'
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
                          : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                      } ${feedback === 'correct' ? 'opacity-0 pointer-events-none' : ''}`}
                    >
                      {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                    </button>
                  </div>
                  {feedback === 'idle' && (
                    <button
                      type="button"
                      onClick={checkWriting}
                      className="w-full min-h-[48px] rounded-xl bg-indigo-600 text-white font-bold text-base hover:bg-indigo-700 transition-colors cursor-pointer"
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
            ? 'bg-emerald-50 border-emerald-300'
            : feedback === 'wrong'
              ? 'bg-rose-50 border-rose-200'
              : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex-1 min-h-[24px]">
          {feedback === 'correct' && (
            <div className="flex items-center gap-2.5 text-emerald-700 text-sm sm:text-base font-bold">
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
              ? 'bg-indigo-600 text-white hover:bg-indigo-700'
              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        >
          {currentStepIdx === lesson.steps.length - 1 ? 'إنهاء الدرس' : 'متابعة'}
        </button>
      </div>
    </div>
  );
}
