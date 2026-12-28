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
  Sparkles,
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
        colors: ['#c5943c', '#065f46', '#10b981', '#eab308'],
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
  const [drawingColor, setDrawingColor] = useState('#064e3b');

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
      {/* Warm Welcome Hero */}
      <section className="bg-[#042b21] islamic-geo-surface rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white border border-[#065f46]/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white/10 border border-[#d9b66a]/30 rounded-2xl flex items-center justify-center shrink-0 text-[#ead49f]">
            <Trophy size={30} />
          </div>
          <div>
            <p className="text-xs font-medium text-[#ead49f] mb-1">واحة الطفل المسلم</p>
            <h1 className="text-xl sm:text-3xl font-extrabold leading-snug">
              أهلاً بك يا بطل في <span className="text-[#ead49f]">عالم النور والمعرفة</span>
            </h1>
            <p className="text-emerald-100/80 text-xs sm:text-sm mt-1">
              رصيدك الحالي:{' '}
              <span className="font-extrabold text-[#ead49f] tabular-nums">{points}</span> نقطة خبرة
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('prophets')}
            className="flex-1 md:flex-none min-h-[44px] bg-[#d9b66a] hover:bg-[#ead49f] text-[#042b21] font-bold px-5 rounded-xl text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <BookOpen size={16} />
            <span>قصص الأنبياء</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quiz')}
            className="flex-1 md:flex-none min-h-[44px] bg-white/10 hover:bg-white/20 text-white font-bold px-4 rounded-xl text-xs sm:text-sm border border-white/20 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Trophy size={16} className="text-[#ead49f]" />
            <span>مسابقة البطل</span>
          </button>
        </div>
      </section>

      {/* Categories Grid */}
      <div className="space-y-4">
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="text-lg sm:text-2xl font-extrabold text-[#11201b]">أقسام واحة البراعم</h2>
          <span className="text-xs text-[#65756f]">٧ أنشطة تفاعلية</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {[
            {
              id: 'prophets' as KidsTab,
              title: 'قصص الأنبياء',
              desc: '١٠ قصص مباركة بالراوي الصوتي دون صور',
              icon: ShieldCheck,
              iconClass: 'bg-[#064e3b] text-[#ead49f]',
              meta: '١٠ قصص صوتية',
            },
            {
              id: 'animals' as KidsTab,
              title: 'حيوانات القرآن',
              desc: 'نملة سليمان والهدهد والحوت والفيل بالصوت',
              icon: BookOpen,
              iconClass: 'bg-[#fbf7ec] text-[#875e20] border border-[#ead49f]',
              meta: '١٠ حكايات',
            },
            {
              id: 'arabic' as KidsTab,
              title: 'أناشيد الحروف',
              desc: 'قطار الحروف التفاعلي ونطق الحركات',
              icon: Music,
              iconClass: 'bg-[#eef7f3] text-[#064e3b] border border-[#d5ebe1]',
              meta: '٢٨ حرفاً',
            },
            {
              id: 'manners' as KidsTab,
              title: 'آداب وأذكار',
              desc: 'الأذكار اليومية والسلوكيات الإسلامية الجميلة',
              icon: Heart,
              iconClass: 'bg-[#fbf7ec] text-[#a97a2b] border border-[#ead49f]',
              meta: 'نقاط ومكافآت',
            },
            {
              id: 'quiz' as KidsTab,
              title: 'مسابقة البطل',
              desc: 'أسئلة تفاعلية ممتعة مع مؤثرات صوتية',
              icon: HelpCircle,
              iconClass: 'bg-[#eef7f3] text-[#065f46] border border-[#d5ebe1]',
              meta: 'تحدي ونجوم',
            },
            {
              id: 'math' as KidsTab,
              title: 'سحر الأرقام',
              desc: 'تعلم الأرقام وتمارين العد والأشكال',
              icon: Calculator,
              iconClass: 'bg-[#efeee7] text-[#11201b] border border-[#e3e0d6]',
              meta: 'ذكاء وحساب',
            },
            {
              id: 'creative' as KidsTab,
              title: 'لوحة الإبداع',
              desc: 'مساحة رسم وتلوين حرة بألوان جميلة',
              icon: Pencil,
              iconClass: 'bg-[#fbf7ec] text-[#875e20] border border-[#ead49f]',
              meta: 'رسم حر',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="text-start bg-white border border-[#e3e0d6] hover:border-[#065f46]/50 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4 transition-colors touch-press cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5 mb-2.5 sm:mb-3.5">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 ${item.iconClass}`}
                    >
                      <Icon size={20} />
                    </div>
                    <span className="hidden sm:inline text-[11px] text-[#65756f] font-medium">
                      {item.meta}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#11201b] mb-1 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#43534d] leading-relaxed line-clamp-2">
                    {item.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-[#efeee7] text-[11px] sm:text-xs font-bold text-[#065f46]">
                  <span>هيا نبدأ</span>
                  <ChevronLeft size={14} className="shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prophet Highlights */}
      <section className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e3e0d6] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-extrabold text-[#11201b] flex items-center gap-2">
            <BookOpen className="text-[#065f46]" size={20} />
            <span>مختارات من قصص الأنبياء</span>
          </h3>
          <button
            type="button"
            onClick={() => setActiveTab('prophets')}
            className="text-[#065f46] font-bold text-xs sm:text-sm hover:underline cursor-pointer"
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
              className={`text-start p-4 sm:p-5 rounded-2xl bg-gradient-to-l ${pStory.color} text-white flex items-center justify-between gap-4 touch-press cursor-pointer`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-white/85 mb-1">{pStory.badge}</p>
                <h4 className="text-sm sm:text-base font-extrabold truncate">{pStory.title}</h4>
                <p className="text-xs text-white/80 line-clamp-1 mt-1">{pStory.summary}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white text-[#064e3b] flex items-center justify-center shrink-0">
                <Volume2 size={19} />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Badges */}
      <section className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e3e0d6]">
        <h2 className="text-base sm:text-lg font-extrabold text-[#11201b] mb-4 flex items-center gap-2">
          <Trophy className="text-[#c5943c]" size={20} />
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
              className={`flex flex-col items-center justify-center gap-1 p-3.5 rounded-2xl border text-center ${
                b.earned
                  ? 'border-[#d9b66a] bg-[#fbf7ec]'
                  : 'border-[#e3e0d6] bg-[#f7f6f1] opacity-45 grayscale'
              }`}
            >
              <span className="text-2xl">{b.icon}</span>
              <span className="font-bold text-xs text-[#11201b]">{b.label}</span>
              <span className="text-[10px] text-[#875e20] font-semibold">
                {b.earned ? 'مكتسب' : 'قريباً'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Islamic YouTube Channels */}
      <section className="bg-[#042b21] islamic-geo-surface rounded-2xl sm:rounded-3xl p-5 sm:p-7 text-white border border-[#065f46]/50 space-y-4">
        <h2 className="text-base sm:text-xl font-extrabold flex items-center gap-2">
          <Youtube className="text-[#ead49f]" size={22} />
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
              className="bg-white/10 hover:bg-white/16 border border-white/15 p-4 rounded-2xl flex flex-col justify-between gap-3 transition-colors"
            >
              <div>
                <h3 className="text-sm font-bold text-white mb-1">{channel.name}</h3>
                <p className="text-emerald-100/75 text-xs leading-relaxed">{channel.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-[#ead49f] text-xs font-bold">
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
      <section className="bg-[#042b21] islamic-geo-surface rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white border border-[#065f46]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <p className="text-xs font-medium text-[#ead49f] inline-flex items-center gap-1.5">
            <ShieldCheck size={14} />
            <span>قصص الأنبياء عليهم السلام · استماع صوتي دون صور</span>
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold">مكتبة قصص الأنبياء الصوتية</h2>
          <p className="text-emerald-100/80 text-xs sm:text-sm leading-relaxed">
            استمع لأجمل قصص أنبياء الله بصوت هادئ وتعلم معاني الصبر والشجاعة وحسن الخلق.
          </p>
        </div>
        <div className="bg-white/10 border border-white/15 px-5 py-3 rounded-2xl text-center shrink-0 self-start sm:self-center">
          <div className="text-2xl font-extrabold text-[#ead49f] tabular-nums">
            {PROPHET_STORIES.length}
          </div>
          <div className="text-xs text-emerald-100/85">قصص مباركة</div>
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
            className={`text-start bg-gradient-to-l ${pStory.color} rounded-2xl p-5 text-white flex flex-col justify-between gap-4 touch-press cursor-pointer border border-black/5`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-white/90">
                <span>{pStory.badge}</span>
                <span>{pStory.surah}</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold leading-snug">{pStory.title}</h3>
              <p className="text-white/85 text-xs sm:text-sm leading-relaxed">{pStory.summary}</p>
            </div>

            <div className="bg-black/20 p-3 rounded-xl text-xs text-amber-100 leading-relaxed">
              ﴿ {pStory.ayah} ﴾
            </div>

            <div className="flex items-center justify-between pt-1 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 size={15} />
                <span>احكِ لي القصة</span>
              </span>
              <span className="bg-white text-[#11201b] px-3 py-1.5 rounded-lg">بدء الاستماع</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // Quranic Animals Stories
  const renderAnimals = () => (
    <div className="space-y-5" dir="rtl">
      <section className="bg-[#875e20] islamic-geo-surface rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <p className="text-xs font-medium text-[#f5ebd1] inline-flex items-center gap-1.5">
            <BookOpen size={14} />
            <span>عجائب مخلوقات الله في الذكر الحكيم</span>
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold">قصص الحيوانات في القرآن الكريم</h2>
          <p className="text-amber-50/90 text-xs sm:text-sm leading-relaxed">
            تعرف على نملة سليمان وهدهده وحوت يونس وفيل أبرهة وناقة صالح بالصوت التفاعلي.
          </p>
        </div>
        <div className="bg-white/15 border border-white/20 px-5 py-3 rounded-2xl text-center shrink-0 self-start sm:self-center">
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
            className={`text-start bg-gradient-to-l ${aStory.color} rounded-2xl p-5 text-white flex flex-col justify-between gap-4 touch-press cursor-pointer border border-black/5`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-3xl">{aStory.icon}</span>
                <span className="text-xs font-semibold text-white/90">{aStory.surah}</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold leading-snug">{aStory.title}</h3>
              <p className="text-white/85 text-xs sm:text-sm leading-relaxed">{aStory.summary}</p>
            </div>

            <div className="bg-black/20 p-3 rounded-xl text-xs text-amber-50 leading-relaxed">
              العبرة: {aStory.moral}
            </div>

            <div className="flex items-center justify-between pt-1 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 size={15} />
                <span>استماع وتفاعل</span>
              </span>
              <span className="bg-white text-[#11201b] px-3 py-1.5 rounded-lg">تشغيل</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // Math Section
  const renderMathContent = () => (
    <div className="space-y-5" dir="rtl">
      <section className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-[#e3e0d6] space-y-6">
        <div className="text-center">
          <h2 className="text-xl sm:text-3xl font-extrabold text-[#11201b] inline-flex items-center gap-2.5">
            <Calculator size={26} className="text-[#065f46]" />
            <span>سحر الأرقام الممتع</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#65756f] mt-1">
            اضغط على أي رقم للاستماع إليه وكسب النقاط
          </p>
        </div>

        <div className="bg-[#fbf7ec] p-4 sm:p-6 rounded-2xl border border-[#ead49f]">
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
                className="bg-white p-3 rounded-xl border border-[#e3e0d6] hover:border-[#c5943c] flex flex-col items-center justify-center gap-1 transition-colors touch-press cursor-pointer"
              >
                <span className="text-2xl font-extrabold text-[#875e20] tabular-nums">{num.n}</span>
                <span className="text-[11px] font-bold text-[#43534d]">{num.word}</span>
                <span className="text-base">{num.icon}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-xl mx-auto bg-[#eef7f3] p-5 sm:p-8 rounded-2xl border border-[#d5ebe1] text-center space-y-5">
          <h3 className="text-lg sm:text-xl font-extrabold text-[#064e3b]">
            {currentExercise.title}
          </h3>

          {currentExercise.type === 'count' && (
            <div className="flex flex-wrap justify-center gap-3 min-h-[84px] items-center bg-white p-4 rounded-xl border border-[#d5ebe1]">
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
                  className="bg-white p-4 rounded-xl flex flex-col items-center gap-1.5 border border-[#d5ebe1]"
                >
                  <span className="text-4xl">{opt.icon}</span>
                  <span className="text-xs font-bold text-[#064e3b]">{opt.name}</span>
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
                  className="min-w-[68px] min-h-[56px] px-5 rounded-xl bg-white border-2 border-[#7abca3] hover:border-[#064e3b] text-2xl font-extrabold text-[#064e3b] transition-colors touch-press cursor-pointer"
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
      <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-[#e3e0d6] space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#11201b]">لوحة الإبداع والرسم</h2>
            <p className="text-[#65756f] text-xs sm:text-sm">ارسم الحروف ولون بأجمل الألوان</p>
          </div>
          <button
            type="button"
            onClick={() => {
              clearCanvas();
              addXP(10);
            }}
            className="min-h-[42px] bg-[#efeee7] hover:bg-[#e3e0d6] text-[#11201b] px-5 rounded-xl font-bold text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Eraser size={17} />
            <span>مسح اللوحة</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 bg-[#fdfcf9] rounded-2xl overflow-hidden border border-[#e3e0d6] h-[320px] sm:h-[420px] relative">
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

          <div className="w-full lg:w-20 bg-[#f7f6f1] border border-[#e3e0d6] rounded-2xl p-3 flex flex-row lg:flex-col gap-2.5 justify-center items-center overflow-x-auto">
            {[
              '#064e3b',
              '#c5943c',
              '#0f766e',
              '#be123c',
              '#1d4ed8',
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
                  drawingColor === c ? 'scale-115 border-[#11201b] ring-2 ring-[#d9b66a]' : 'border-white'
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
      <section className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-[#e3e0d6] space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-[#efeee7]">
          <div className="w-10 h-10 rounded-xl bg-[#eef7f3] text-[#064e3b] flex items-center justify-center">
            <User size={20} />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#11201b]">بوابة الآباء والمعلمين</h2>
            <p className="text-xs text-[#65756f]">متابعة تفاعل الطفل ومحتوى واحة البراعم</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="bg-[#eef7f3] p-5 rounded-2xl border border-[#d5ebe1] text-center">
            <div className="text-[#064e3b] font-extrabold text-3xl tabular-nums mb-1">{points}</div>
            <div className="text-[#065f46] font-bold text-xs">نقاط XP الكلية</div>
          </div>
          <div className="bg-[#fbf7ec] p-5 rounded-2xl border border-[#ead49f] text-center">
            <div className="text-[#875e20] font-extrabold text-3xl tabular-nums mb-1">
              {PROPHET_STORIES.length}
            </div>
            <div className="text-[#875e20] font-bold text-xs">قصص أنبياء متاحة</div>
          </div>
          <div className="bg-[#f7f6f1] p-5 rounded-2xl border border-[#e3e0d6] text-center">
            <div className="text-[#11201b] font-extrabold text-3xl tabular-nums mb-1">28</div>
            <div className="text-[#43534d] font-bold text-xs">حرفاً عربياً بنشيدها</div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-[#11201b]">
            توزيع المحتوى التعليمي
          </h3>
          {[
            { label: 'قصص الأنبياء والقرآن', val: 92, color: 'bg-[#064e3b]' },
            { label: 'الحروف العربية وأناشيدها', val: 88, color: 'bg-[#0f766e]' },
            { label: 'الآداب والأذكار اليومية', val: 80, color: 'bg-[#c5943c]' },
            { label: 'السور القرآنية القصيرة', val: 85, color: 'bg-[#267d62]' },
            { label: 'الرياضيات والإبداع', val: 75, color: 'bg-[#875e20]' },
          ].map((skill) => (
            <div key={skill.label} className="space-y-1.5">
              <div className="flex justify-between font-bold text-[#43534d] text-xs sm:text-sm">
                <span>{skill.label}</span>
                <span className="tabular-nums">{skill.val}%</span>
              </div>
              <div className="h-2.5 bg-[#efeee7] rounded-full overflow-hidden">
                <div className={`h-full ${skill.color}`} style={{ width: `${skill.val}%` }} />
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
      {/* Category Navigation Bar */}
      <div className="sticky top-14 lg:top-0 z-20 py-1.5 bg-[#f7f6f1]/92 backdrop-blur-md">
        <div
          className="bg-white border border-[#e3e0d6] rounded-2xl p-1 flex items-center gap-1 overflow-x-auto hide-scrollbar"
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
                className={`min-h-[40px] px-3.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#064e3b] text-white'
                    : 'text-[#43534d] hover:bg-[#efeee7] hover:text-[#11201b]'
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
