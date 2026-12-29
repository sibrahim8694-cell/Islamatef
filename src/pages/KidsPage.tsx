import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Pencil,
  Music,
  Eraser,
  Volume2,
  BookOpen,
  Calculator,
  Trophy,
  Heart,
  User,
  Youtube,
  ExternalLink,
  ShieldCheck,
  HelpCircle,
  ChevronLeft,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { kidsSound } from '../lib/kidsSoundFX';
import {
  PROPHET_STORIES,
  QURAN_ANIMAL_STORIES,
  ProphetStory,
  QuranAnimalStory,
} from '../data/kidsIslamicData';
import { StoryModal } from '../components/kids/StoryModal';
import { AlphabetNasheedPlayer } from '../components/kids/AlphabetNasheedPlayer';
import { KidsMannersAzkar } from '../components/kids/KidsMannersAzkar';
import { KidsQuizGame } from '../components/kids/KidsQuizGame';
import { speakArabicText, stopTTS } from '../lib/tts';

type KidsTab =
  | 'home'
  | 'prophets'
  | 'animals'
  | 'arabic'
  | 'manners'
  | 'quiz'
  | 'math'
  | 'creative'
  | 'parent';

export default function KidsPage() {
  const [activeTab, setActiveTab] = useState<KidsTab>('home');
  const [activeStory, setActiveStory] = useState<{
    data: ProphetStory | QuranAnimalStory;
    type: 'prophet' | 'animal';
  } | null>(null);

  const [points, setPoints] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('kids_xp');
      return saved ? parseInt(saved) : 150;
    } catch {
      return 150;
    }
  });

  const [badges] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('kids_badges');
      return saved ? JSON.parse(saved) : ['first_step'];
    } catch {
      return ['first_step'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('kids_xp', points.toString());
      localStorage.setItem('kids_badges', JSON.stringify(badges));
    } catch {
      // ignore storage errors
    }
  }, [points, badges]);

  const addXP = (amount: number) => {
    setPoints((prev) => prev + amount);
    if (amount >= 30) {
      kidsSound.playSuccess();
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.65 },
        colors: ['#f59e0b', '#059669', '#ec4899', '#6366f1'],
      });
    }
  };

  // Math interactive states
  const arabicNumbers = [
    { n: 0, word: 'صفر', icon: '⚪' },
    { n: 1, word: 'واحد', icon: '🍎' },
    { n: 2, word: 'اثنان', icon: '🍦' },
    { n: 3, word: 'ثلاثة', icon: '🎈' },
    { n: 4, word: 'أربعة', icon: '🍀' },
    { n: 5, word: 'خمسة', icon: '🖐️' },
    { n: 6, word: 'ستة', icon: '🎲' },
    { n: 7, word: 'سبعة', icon: '🌈' },
    { n: 8, word: 'ثمانية', icon: '⭐' },
    { n: 9, word: 'تسعة', icon: '🎈' },
    { n: 10, word: 'عشرة', icon: '🌟' },
  ];

  const [mathExerciseIdx, setMathExerciseIdx] = useState(0);
  const mathExercises = [
    {
      type: 'count',
      title: 'كم نجمة منيرة في السماء؟',
      items: ['⭐', '⭐', '⭐', '⭐', '⭐'],
      options: [3, 4, 5, 6],
      correct: 5,
    },
    {
      type: 'count',
      title: 'كم حمامة تطير حول الحرم؟',
      items: ['🕊️', '🕊️', '🕊️', '🕊️'],
      options: [2, 3, 4, 5],
      correct: 4,
    },
    {
      type: 'shape',
      title: 'أين هو شكل الهلال المبارك؟',
      options: [
        { name: 'هلال', icon: '🌙' },
        { name: 'شمس', icon: '☀️' },
        { name: 'سحابة', icon: '☁️' },
      ],
      correct: 'هلال',
    },
    {
      type: 'count',
      title: 'كم نخلة على مائدة الإفطار؟',
      items: ['🌴', '🌴', '🌴'],
      options: [1, 2, 3, 4],
      correct: 3,
    },
  ];

  const currentExercise = mathExercises[mathExerciseIdx % mathExercises.length];

  const handleMathAnswer = (answer: any) => {
    if (answer === currentExercise.correct) {
      kidsSound.playSuccess();
      addXP(30);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      setTimeout(() => {
        setMathExerciseIdx((prev) => prev + 1);
      }, 1400);
    } else {
      kidsSound.playTryAgain();
    }
  };

  // Canvas drawing states
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingColor, setDrawingColor] = useState('#059669');

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    ctx.beginPath();
    ctx.moveTo(x * scaleX, y * scaleY);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = drawingColor;
    ctx.lineTo(x * scaleX, y * scaleY);
    ctx.stroke();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      kidsSound.playStoryChime();
    }
  };

  // Main Hub
  const renderHub = () => (
    <div className="space-y-6" dir="rtl">
      {/* Restored Cheerful Emerald-Teal-Indigo Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-teal-700 to-indigo-900 rounded-3xl p-5 sm:p-8 text-white shadow-xl border border-teal-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -end-16 w-64 h-64 rounded-full bg-amber-400/20 blur-3xl"
        />
        <div className="relative z-10 flex items-start sm:items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-amber-400/20 border-2 border-amber-300/40 rounded-2xl flex items-center justify-center shrink-0 text-amber-300">
            <Trophy size={30} />
          </div>
          <div>
            <p className="text-xs font-bold text-amber-300 mb-1">واحة الطفل المسلم</p>
            <h1 className="text-xl sm:text-3xl font-extrabold leading-snug">
              أهلاً بك يا بطل في <span className="text-amber-300">عالم النور والمعرفة</span>
            </h1>
            <p className="text-emerald-50/90 text-xs sm:text-sm mt-1">
              رصيدك الحالي:{' '}
              <span className="font-extrabold text-amber-300 tabular-nums">{points}</span> نقطة خبرة
            </p>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('prophets')}
            className="flex-1 md:flex-none min-h-[44px] bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-5 rounded-xl text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer shadow-md"
          >
            <BookOpen size={16} />
            <span>قصص الأنبياء</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quiz')}
            className="flex-1 md:flex-none min-h-[44px] bg-white/15 hover:bg-white/25 text-white font-bold px-4 rounded-xl text-xs sm:text-sm border border-white/25 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Trophy size={16} className="text-amber-300" />
            <span>مسابقة البطل</span>
          </button>
        </div>
      </section>

      {/* Restored Bright Pastel Categories Grid — 2 columns side-by-side on mobile */}
      <div className="space-y-4">
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900">أقسام واحة البراعم</h2>
          <span className="text-xs text-slate-500 font-bold">٧ أنشطة تفاعلية</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {[
            {
              id: 'prophets' as KidsTab,
              title: 'قصص الأنبياء',
              desc: '١٠ قصص مباركة بالراوي الصوتي دون صور',
              icon: ShieldCheck,
              cardClass: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400',
              iconClass: 'bg-emerald-600 text-white',
              textClass: 'text-emerald-800',
              meta: '١٠ قصص صوتية',
            },
            {
              id: 'animals' as KidsTab,
              title: 'حيوانات القرآن',
              desc: 'نملة سليمان والهدهد والحوت والفيل بالصوت',
              icon: BookOpen,
              cardClass: 'bg-amber-50 border-amber-200 hover:border-amber-400',
              iconClass: 'bg-amber-500 text-white',
              textClass: 'text-amber-800',
              meta: '١٠ حكايات',
            },
            {
              id: 'arabic' as KidsTab,
              title: 'أناشيد الحروف',
              desc: 'قطار الحروف التفاعلي ونطق الحركات',
              icon: Music,
              cardClass: 'bg-rose-50 border-rose-200 hover:border-rose-400',
              iconClass: 'bg-rose-500 text-white',
              textClass: 'text-rose-800',
              meta: '٢٨ حرفاً',
            },
            {
              id: 'manners' as KidsTab,
              title: 'آداب وأذكار',
              desc: 'الأذكار اليومية والسلوكيات الإسلامية الجميلة',
              icon: Heart,
              cardClass: 'bg-teal-50 border-teal-200 hover:border-teal-400',
              iconClass: 'bg-teal-600 text-white',
              textClass: 'text-teal-800',
              meta: 'نقاط ومكافآت',
            },
            {
              id: 'quiz' as KidsTab,
              title: 'مسابقة البطل',
              desc: 'أسئلة تفاعلية ممتعة مع مؤثرات صوتية',
              icon: HelpCircle,
              cardClass: 'bg-indigo-50 border-indigo-200 hover:border-indigo-400',
              iconClass: 'bg-indigo-600 text-white',
              textClass: 'text-indigo-800',
              meta: 'تحدي ونجوم',
            },
            {
              id: 'math' as KidsTab,
              title: 'سحر الأرقام',
              desc: 'تعلم الأرقام وتمارين العد والأشكال',
              icon: Calculator,
              cardClass: 'bg-purple-50 border-purple-200 hover:border-purple-400',
              iconClass: 'bg-purple-600 text-white',
              textClass: 'text-purple-800',
              meta: 'ذكاء وحساب',
            },
            {
              id: 'creative' as KidsTab,
              title: 'لوحة الإبداع',
              desc: 'مساحة رسم وتلوين حرة بألوان جميلة',
              icon: Pencil,
              cardClass: 'bg-orange-50 border-orange-200 hover:border-orange-400',
              iconClass: 'bg-orange-500 text-white',
              textClass: 'text-orange-800',
              meta: 'رسم حر',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`text-start border-2 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4 transition-all hover:-translate-y-0.5 shadow-sm cursor-pointer ${item.cardClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5 mb-2.5 sm:mb-3.5">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${item.iconClass}`}
                    >
                      <Icon size={20} />
                    </div>
                    <span className="hidden sm:inline text-[11px] text-slate-600 font-bold">
                      {item.meta}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mb-1 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {item.desc}
                  </p>
                </div>

                <div
                  className={`flex items-center justify-between pt-2.5 border-t border-black/5 text-[11px] sm:text-xs font-extrabold ${item.textClass}`}
                >
                  <span>هيا نبدأ</span>
                  <ChevronLeft size={14} className="shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prophet Highlights */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpen className="text-emerald-600" size={20} />
            <span>مختارات من قصص الأنبياء</span>
          </h3>
          <button
            type="button"
            onClick={() => setActiveTab('prophets')}
            className="text-emerald-700 font-bold text-xs sm:text-sm hover:underline cursor-pointer"
          >
            كل القصص ({PROPHET_STORIES.length})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PROPHET_STORIES.slice(0, 2).map((pStory) => (
            <button
              type="button"
              key={pStory.id}
              onClick={() => setActiveStory({ data: pStory, type: 'prophet' })}
              className={`text-start p-4 sm:p-5 rounded-2xl bg-gradient-to-l ${pStory.color} text-white flex items-center justify-between gap-4 shadow-md cursor-pointer`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-white/90 mb-1">{pStory.badge}</p>
                <h4 className="text-sm sm:text-base font-extrabold truncate">{pStory.title}</h4>
                <p className="text-xs text-white/85 line-clamp-1 mt-1">{pStory.summary}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white text-emerald-700 flex items-center justify-center shrink-0 shadow-sm">
                <Volume2 size={19} />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Badges */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
          <Trophy className="text-amber-500" size={20} />
          <span>لوحة الأوسمة والإنجازات</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { id: 'first_step', label: 'بداية البطل', icon: '🌟', earned: true },
            { id: 'prophet_listener', label: 'مستمع الأنبياء', icon: '🕋', earned: points >= 200 },
            { id: 'animal_reader', label: 'عالم الحيوان', icon: '🪶', earned: points >= 250 },
            { id: 'alphabet_star', label: 'فصيح اللسان', icon: '🚂', earned: points >= 300 },
            { id: 'dhikr_keeper', label: 'حافظ الأذكار', icon: '📿', earned: points >= 350 },
            { id: 'quiz_champion', label: 'بطل المسابقات', icon: '👑', earned: points >= 400 },
          ].map((b) => (
            <div
              key={b.id}
              className={`flex flex-col items-center justify-center gap-1 p-3.5 rounded-2xl border-2 text-center ${
                b.earned
                  ? 'border-amber-300 bg-amber-50'
                  : 'border-slate-200 bg-slate-50 opacity-45 grayscale'
              }`}
            >
              <span className="text-2xl">{b.icon}</span>
              <span className="font-bold text-xs text-slate-800">{b.label}</span>
              <span className="text-[10px] text-amber-700 font-bold">
                {b.earned ? 'مكتسب' : 'قريباً'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Islamic YouTube Channels */}
      <section className="bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 rounded-3xl p-5 sm:p-7 text-white border border-indigo-700/40 shadow-xl space-y-4">
        <h2 className="text-base sm:text-xl font-extrabold flex items-center gap-2">
          <Youtube className="text-rose-400" size={22} />
          <span>قنوات إسلامية وتربوية موثوقة للأطفال</span>
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {[
            {
              name: 'عدنان معلم القرآن',
              desc: 'تعليم سور القرآن والأذكار وحروف الهجاء للصغار.',
              url: 'https://www.youtube.com/@adnanquran',
            },
            {
              name: 'تعلم مع زكريا',
              desc: 'الحروف والقراءة والوضوء والصلاة والسور القصيرة.',
              url: 'https://www.youtube.com/c/Learnwithzakaria',
            },
            {
              name: 'سراج التعليمي',
              desc: 'مغامرات هادفة لاستكشاف الحروف والقيم الإسلامية.',
              url: 'https://www.youtube.com/@SirajShow',
            },
            {
              name: 'طيور بيبي الإسلامية',
              desc: 'أناشيد هادفة لتعليم الآداب والأخلاق.',
              url: 'https://www.youtube.com/user/toyoraljannah',
            },
          ].map((channel) => (
            <a
              key={channel.name}
              href={channel.url}
              target="_blank"
              rel="noreferrer"
              className="bg-white/10 hover:bg-white/20 border border-white/15 p-4 rounded-2xl flex flex-col justify-between gap-3 transition-colors"
            >
              <div>
                <h3 className="text-sm font-bold text-white mb-1">{channel.name}</h3>
                <p className="text-indigo-100/80 text-xs leading-relaxed">{channel.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-amber-300 text-xs font-bold">
                <span>زيارة القناة</span>
                <ExternalLink size={12} />
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );

  // Prophets Stories (No portraits — strict Islamic compliance)
  const renderProphets = () => (
    <div className="space-y-5" dir="rtl">
      <section className="bg-gradient-to-br from-emerald-800 via-teal-700 to-emerald-900 rounded-3xl p-5 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <p className="text-xs font-bold text-amber-300 inline-flex items-center gap-1.5">
            <ShieldCheck size={14} />
            <span>قصص الأنبياء عليهم السلام · استماع صوتي دون صور</span>
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold">مكتبة قصص الأنبياء الصوتية</h2>
          <p className="text-emerald-50/90 text-xs sm:text-sm leading-relaxed">
            استمع لأجمل قصص أنبياء الله بصوت هادئ وتعلم معاني الصبر والشجاعة وحسن الخلق.
          </p>
        </div>
        <div className="bg-white/15 border border-white/25 px-5 py-3 rounded-2xl text-center shrink-0 self-start sm:self-center">
          <div className="text-2xl font-extrabold text-amber-300 tabular-nums">
            {PROPHET_STORIES.length}
          </div>
          <div className="text-xs text-emerald-50">قصص مباركة</div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {PROPHET_STORIES.map((pStory) => (
          <button
            type="button"
            key={pStory.id}
            onClick={() => {
              setActiveStory({ data: pStory, type: 'prophet' });
              addXP(15);
            }}
            className={`text-start bg-gradient-to-l ${pStory.color} rounded-2xl p-5 text-white flex flex-col justify-between gap-4 shadow-md cursor-pointer border border-white/10`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-white/90">
                <span>{pStory.badge}</span>
                <span>{pStory.surah}</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold leading-snug">{pStory.title}</h3>
              <p className="text-white/90 text-xs sm:text-sm leading-relaxed">{pStory.summary}</p>
            </div>

            <div className="bg-black/20 p-3 rounded-xl text-xs text-amber-100 leading-relaxed">
              ﴿ {pStory.ayah} ﴾
            </div>

            <div className="flex items-center justify-between pt-1 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 size={15} />
                <span>احكِ لي القصة</span>
              </span>
              <span className="bg-white text-slate-900 px-3 py-1.5 rounded-lg">بدء الاستماع</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // Quranic Animals Stories
  const renderAnimals = () => (
    <div className="space-y-5" dir="rtl">
      <section className="bg-gradient-to-br from-amber-600 via-orange-500 to-amber-700 rounded-3xl p-5 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <p className="text-xs font-bold text-amber-100 inline-flex items-center gap-1.5">
            <BookOpen size={14} />
            <span>عجائب مخلوقات الله في الذكر الحكيم</span>
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold">قصص الحيوانات في القرآن الكريم</h2>
          <p className="text-amber-50/90 text-xs sm:text-sm leading-relaxed">
            تعرف على نملة سليمان وهدهده وحوت يونس وفيل أبرهة وناقة صالح بالصوت التفاعلي.
          </p>
        </div>
        <div className="bg-white/20 border border-white/25 px-5 py-3 rounded-2xl text-center shrink-0 self-start sm:self-center">
          <div className="text-2xl font-extrabold tabular-nums">{QURAN_ANIMAL_STORIES.length}</div>
          <div className="text-xs text-amber-50">حكايات صوتية</div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {QURAN_ANIMAL_STORIES.map((aStory) => (
          <button
            type="button"
            key={aStory.id}
            onClick={() => {
              setActiveStory({ data: aStory, type: 'animal' });
              addXP(15);
            }}
            className={`text-start bg-gradient-to-l ${aStory.color} rounded-2xl p-5 text-white flex flex-col justify-between gap-4 shadow-md cursor-pointer border border-white/10`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-3xl">{aStory.icon}</span>
                <span className="text-xs font-bold text-white/90">{aStory.surah}</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold leading-snug">{aStory.title}</h3>
              <p className="text-white/90 text-xs sm:text-sm leading-relaxed">{aStory.summary}</p>
            </div>

            <div className="bg-black/20 p-3 rounded-xl text-xs text-amber-50 leading-relaxed">
              العبرة: {aStory.moral}
            </div>

            <div className="flex items-center justify-between pt-1 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 size={15} />
                <span>استماع وتفاعل</span>
              </span>
              <span className="bg-white text-slate-900 px-3 py-1.5 rounded-lg">تشغيل</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // Math Section
  const renderMathContent = () => (
    <div className="space-y-5" dir="rtl">
      <section className="bg-white rounded-3xl p-5 sm:p-8 border-2 border-purple-100 shadow-sm space-y-6">
        <div className="text-center">
          <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 inline-flex items-center gap-2.5">
            <Calculator size={26} className="text-purple-600" />
            <span>سحر الأرقام الممتع</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            اضغط على أي رقم للاستماع إليه وكسب النقاط
          </p>
        </div>

        <div className="bg-purple-50 p-4 sm:p-6 rounded-2xl border-2 border-purple-200">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2">
            {arabicNumbers.map((num) => (
              <button
                type="button"
                key={num.n}
                onClick={() => {
                  kidsSound.playNote(300 + num.n * 50, 'sine', 0.3);
                  addXP(5);
                  speakArabicText(`${num.n} ... ${num.word}`);
                }}
                className="bg-white p-3 rounded-xl border-2 border-purple-100 hover:border-purple-400 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer shadow-xs"
              >
                <span className="text-2xl font-extrabold text-purple-700 tabular-nums">{num.n}</span>
                <span className="text-[11px] font-bold text-slate-600">{num.word}</span>
                <span className="text-base">{num.icon}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-xl mx-auto bg-emerald-50 p-5 sm:p-8 rounded-2xl border-2 border-emerald-200 text-center space-y-5">
          <h3 className="text-lg sm:text-xl font-extrabold text-emerald-900">
            {currentExercise.title}
          </h3>

          {currentExercise.type === 'count' && (
            <div className="flex flex-wrap justify-center gap-3 min-h-[84px] items-center bg-white p-4 rounded-xl border border-emerald-200">
              {currentExercise.items?.map((item, i) => (
                <span key={i} className="text-4xl sm:text-5xl">
                  {item}
                </span>
              ))}
            </div>
          )}

          {currentExercise.type === 'shape' && (
            <div className="grid grid-cols-3 gap-2.5">
              {currentExercise.options?.map((opt: any, i: number) => (
                <div
                  key={i}
                  className="bg-white p-4 rounded-xl flex flex-col items-center gap-1.5 border border-emerald-200"
                >
                  <span className="text-4xl">{opt.icon}</span>
                  <span className="text-xs font-bold text-emerald-900">{opt.name}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-center gap-2.5 flex-wrap">
            {currentExercise.options?.map((opt: any, i: number) => {
              const val = typeof opt === 'object' ? opt.name : opt;
              const label = typeof opt === 'object' ? opt.icon : opt;
              return (
                <button
                  type="button"
                  key={i}
                  onClick={() => handleMathAnswer(val)}
                  className="min-w-[68px] min-h-[56px] px-5 rounded-xl bg-white border-2 border-emerald-400 hover:bg-emerald-600 hover:text-white text-2xl font-extrabold text-emerald-700 transition-colors cursor-pointer"
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );

  // Creative Board
  const renderCreativeBoard = () => (
    <div className="space-y-4" dir="rtl">
      <section className="bg-white rounded-3xl p-4 sm:p-6 border-2 border-orange-100 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">لوحة الإبداع والرسم</h2>
            <p className="text-slate-500 text-xs sm:text-sm">ارسم الحروف ولون بأجمل الألوان</p>
          </div>
          <button
            type="button"
            onClick={() => {
              clearCanvas();
              addXP(10);
            }}
            className="min-h-[42px] bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-800 px-5 rounded-xl font-bold text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Eraser size={17} />
            <span>مسح اللوحة</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 bg-slate-50 rounded-2xl overflow-hidden border-2 border-slate-200 h-[320px] sm:h-[420px] relative">
            <canvas
              ref={canvasRef}
              width={1000}
              height={700}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={() => setIsDrawing(false)}
              onMouseOut={() => setIsDrawing(false)}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={() => setIsDrawing(false)}
              className="w-full h-full cursor-crosshair touch-none"
            />
          </div>

          <div className="w-full lg:w-20 bg-slate-50 border border-slate-200 rounded-2xl p-3 flex flex-row lg:flex-col gap-2.5 justify-center items-center overflow-x-auto">
            {[
              '#059669',
              '#f59e0b',
              '#0d9488',
              '#e11d48',
              '#2563eb',
              '#1e293b',
              '#7c3aed',
              '#ea580c',
            ].map((c) => (
              <button
                type="button"
                key={c}
                aria-label={`اختر اللون ${c}`}
                onClick={() => {
                  setDrawingColor(c);
                  kidsSound.playNote(400, 'sine', 0.1);
                }}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-transform shrink-0 cursor-pointer ${
                  drawingColor === c ? 'scale-115 border-slate-900 ring-2 ring-amber-400' : 'border-white'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );

  // Parent Portal
  const renderParentView = () => (
    <div className="max-w-4xl mx-auto space-y-5 text-start" dir="rtl">
      <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
            <User size={20} />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">بوابة الآباء والمعلمين</h2>
            <p className="text-xs text-slate-500">متابعة تفاعل الطفل ومحتوى واحة البراعم</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-200 text-center">
            <div className="text-emerald-700 font-extrabold text-3xl tabular-nums mb-1">{points}</div>
            <div className="text-emerald-800 font-bold text-xs">نقاط XP الكلية</div>
          </div>
          <div className="bg-amber-50 p-5 rounded-2xl border border-amber-200 text-center">
            <div className="text-amber-700 font-extrabold text-3xl tabular-nums mb-1">
              {PROPHET_STORIES.length}
            </div>
            <div className="text-amber-800 font-bold text-xs">قصص أنبياء متاحة</div>
          </div>
          <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-200 text-center">
            <div className="text-indigo-700 font-extrabold text-3xl tabular-nums mb-1">28</div>
            <div className="text-indigo-800 font-bold text-xs">حرفاً عربياً بنشيدها</div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            توزيع المحتوى التعليمي
          </h3>
          {[
            { label: 'قصص الأنبياء والقرآن', val: 92, color: 'bg-emerald-600' },
            { label: 'الحروف العربية وأناشيدها', val: 88, color: 'bg-rose-500' },
            { label: 'الآداب والأذكار اليومية', val: 80, color: 'bg-teal-600' },
            { label: 'السور القرآنية القصيرة', val: 85, color: 'bg-indigo-600' },
            { label: 'الرياضيات والإبداع', val: 75, color: 'bg-amber-500' },
          ].map((skill) => (
            <div key={skill.label} className="space-y-1.5">
              <div className="flex justify-between font-bold text-slate-600 text-xs sm:text-sm">
                <span>{skill.label}</span>
                <span className="tabular-nums">{skill.val}%</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full ${skill.color} rounded-full`} style={{ width: `${skill.val}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const kidsTabs: { id: KidsTab; label: string }[] = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'prophets', label: 'قصص الأنبياء' },
    { id: 'animals', label: 'حيوانات القرآن' },
    { id: 'arabic', label: 'الحروف' },
    { id: 'manners', label: 'آداب وأذكار' },
    { id: 'quiz', label: 'المسابقة' },
    { id: 'math', label: 'الأرقام' },
    { id: 'creative', label: 'الرسم' },
    { id: 'parent', label: 'بوابة الأهل' },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-8 space-y-5">
      <div className="sticky top-14 lg:top-0 z-20 py-1.5 bg-slate-50/92 backdrop-blur-md">
        <div
          className="bg-white border border-slate-200 shadow-sm rounded-2xl p-1 flex items-center gap-1 overflow-x-auto hide-scrollbar"
          dir="rtl"
        >
          {kidsTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  kidsSound.playNote(480, 'sine', 0.08);
                  stopTTS();
                }}
                className={`min-h-[40px] px-3.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'home' && renderHub()}
          {activeTab === 'prophets' && renderProphets()}
          {activeTab === 'animals' && renderAnimals()}
          {activeTab === 'arabic' && <AlphabetNasheedPlayer onAddXP={addXP} />}
          {activeTab === 'manners' && <KidsMannersAzkar onAddXP={addXP} />}
          {activeTab === 'quiz' && <KidsQuizGame onAddXP={addXP} />}
          {activeTab === 'math' && renderMathContent()}
          {activeTab === 'creative' && renderCreativeBoard()}
          {activeTab === 'parent' && renderParentView()}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {activeStory && (
          <StoryModal
            story={activeStory.data}
            storyType={activeStory.type}
            onClose={() => setActiveStory(null)}
            onComplete={(earnedXP) => addXP(earnedXP)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
