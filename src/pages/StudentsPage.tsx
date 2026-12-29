import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  ExternalLink,
  Library,
  Lightbulb,
  Copy,
  Sparkles,
  BrainCircuit,
  ChevronLeft,
  GraduationCap,
  Zap,
  HelpCircle,
  Download,
  Send,
  User,
  Loader2,
  FileText,
  Book,
  Palette,
  Presentation,
  Search,
  MessageSquare,
  Brain,
  Volume2,
} from 'lucide-react';
import { toast } from 'sonner';
import { GoogleGenAI } from '@google/genai';
import { playTTS } from '../lib/tts';

type StudyLevel = 'ابتدائي' | 'إعدادي' | 'ثانوي' | 'جامعي';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function StudentsPage() {
  const [level, setLevel] = useState<StudyLevel>('ثانوي');
  const [subject, setSubject] = useState('');
  const [goal, setGoal] = useState('تبسيط المفاهيم');
  const [generatedPrompt, setGeneratedPrompt] = useState('');

  // Chat State
  const [chatSubject, setChatSubject] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !chatSubject) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          ...messages.map((m) => ({ role: m.role, parts: [{ text: m.content }] })),
          { role: 'user', parts: [{ text: input }] },
        ],
        config: {
          systemInstruction: `أنت مساعد تعليمي ذكي (معلم خبير) لطلاب مستوى ${level} في مادة ${chatSubject}. هدفك هو تبسيط العلوم، حل المسائل خطوة بخطوة، والإجابة على تساؤلات الطلاب بدقة وباللغة العربية بأسلوب مشجع.`,
        },
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.text || 'عذراً، حدث خطأ في معالجة طلبك.',
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('AI Error:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: 'error',
          role: 'assistant',
          content: 'عذراً، واجهت مشكلة في الاتصال بالذكاء الاصطناعي.',
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const generatePrompt = () => {
    if (!subject.trim()) {
      toast.info('يرجى كتابة اسم المادة أو الموضوع أولاً');
      return;
    }
    const prompts: Record<string, string> = {
      'تبسيط المفاهيم': `أنت معلم خبير في ${subject}. اشرح لي هذا الموضوع وكأني طالب في المستوى ${level}، استخدم أمثلة من الحياة اليومية وتجنب المصطلحات المعقدة.`,
      تلخيص: `قم بتلخيص أهم النقاط الأساسية في مادة ${subject}. رتبها في نقاط قصيرة ومباشرة يسهل حفظها.`,
      'عمل اختبار': `ضع لي 5 أسئلة اختيارات متعددة (MCQ) لمستوى ${level} في ${subject}، مع تزويدي بالإجابات الصحيحة في النهاية.`,
      'خطة مذاكرة': `ساعدني في وضع خطة مذاكرة مكثفة لمادة ${subject} على مدار 7 أيام القادمة، بمعدل ساعتين يومياً.`,
    };
    setGeneratedPrompt(prompts[goal] || prompts['تبسيط المفاهيم']);
  };

  const resourceLinks = [
    {
      title: 'ملزمتي التعليمي',
      url: 'https://www.mlzamty.com',
      desc: 'مذكرات ومراجعات نهائية للتحميل المباشر.',
      icon: Download,
      gradient: 'from-blue-600 to-indigo-600',
    },
    {
      title: 'موقع الامتحان التعليمي',
      url: 'https://www.exam-eg.com/',
      desc: 'مراجعات وملخصات وكتب لجميع المراحل.',
      icon: Book,
      gradient: 'from-emerald-600 to-teal-600',
    },
    {
      title: 'بنك المعرفة المصري',
      url: 'https://www.ekb.eg/',
      desc: 'المنصة الرسمية للمناهج والمصادر العلمية.',
      icon: Library,
      gradient: 'from-amber-500 to-orange-600',
    },
    {
      title: 'منصة نفهم التعليمية',
      url: 'https://www.nafham.com/',
      desc: 'فيديوهات مبسطة تشرح المناهج خطوة بخطوة.',
      icon: Sparkles,
      gradient: 'from-purple-600 to-pink-600',
    },
  ];

  const aiTools = [
    {
      name: 'Google Gemini',
      desc: 'أبحاث عميقة ومنطق متقدم ومساعدة في العلوم والبرمجة.',
      icon: Sparkles,
      url: 'https://gemini.google.com/',
      gradient: 'from-blue-600 to-indigo-600',
    },
    {
      name: 'ChatGPT',
      desc: 'مساعد شامل للكتابة وشرح الدروس والتفاعل المباشر.',
      icon: MessageSquare,
      url: 'https://chatgpt.com/',
      gradient: 'from-emerald-600 to-teal-600',
    },
    {
      name: 'Claude AI',
      desc: 'متميز في النصوص الطويلة والتلخيص الدقيق والبرمجة.',
      icon: Brain,
      url: 'https://claude.ai/',
      gradient: 'from-amber-500 to-orange-600',
    },
    {
      name: 'Perplexity',
      desc: 'محرك بحث ذكي يقدم الإجابات مع توثيق المصادر.',
      icon: Search,
      url: 'https://www.perplexity.ai/',
      gradient: 'from-cyan-600 to-blue-600',
    },
    {
      name: 'Gamma App',
      desc: 'تحويل النصوص إلى عروض تقديمية احترافية في ثوانٍ.',
      icon: Presentation,
      url: 'https://gamma.app/',
      gradient: 'from-violet-600 to-purple-600',
    },
    {
      name: 'Canva Magic',
      desc: 'تصميم الخرائط الذهنية والملصقات التعليمية بسهولة.',
      icon: Palette,
      url: 'https://www.canva.com/magic-home/',
      gradient: 'from-rose-500 to-pink-600',
    },
  ];

  return (
    <div className="space-y-6 pb-8 max-w-7xl mx-auto" dir="rtl">
      {/* Restored Vibrant Slate-900 Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800/40 shadow-xl p-5 sm:p-8 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-20 w-72 h-72 rounded-full bg-indigo-500/25 blur-3xl"
        />
        <div className="relative z-10 space-y-3">
          <p className="text-xs font-bold text-indigo-300 inline-flex items-center gap-1.5">
            <GraduationCap size={15} />
            <span>منصة الطالب الذكي</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold leading-snug">
            أدواتك للتميز الدراسي{' '}
            <span className="bg-gradient-to-l from-indigo-300 to-amber-300 bg-clip-text text-transparent">
              بالذكاء الاصطناعي
            </span>
          </h1>
          <p className="text-indigo-100/80 text-xs sm:text-sm max-w-2xl leading-relaxed">
            حل المسائل، تبسيط العلوم، مولد الأوامر التعليمية، وأفضل مصادر المذاكرة في مكان واحد.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs text-indigo-200 font-semibold me-1">المرحلة:</span>
            {(['ابتدائي', 'إعدادي', 'ثانوي', 'جامعي'] as StudyLevel[]).map((l) => (
              <button
                type="button"
                key={l}
                onClick={() => setLevel(l)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  level === l
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50'
                    : 'bg-white/10 text-indigo-100 hover:bg-white/20'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Restored Indigo-900 NotebookLM Feature */}
      <section className="space-y-4">
        <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-5 sm:p-7 border border-indigo-700/50 shadow-xl text-white flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-14 h-14 bg-white/15 text-amber-300 border border-indigo-400/30 rounded-2xl flex items-center justify-center shrink-0">
            <Library size={28} />
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <p className="text-xs font-bold text-indigo-200">شريك المذاكرة من Google</p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Google NotebookLM
            </h2>
            <p className="text-indigo-100/85 text-xs sm:text-sm leading-relaxed max-w-3xl">
              ارفع كتبك ومذكراتك ليحوّلها إلى ملخصات، أسئلة تدريبية، وحوار صوتي تعليمي مبسط مبني على منهجك فقط.
            </p>
            <a
              href="https://notebooklm.google.com/"
              target="_blank"
              rel="noreferrer"
              className="mt-1 min-h-[42px] inline-flex items-center gap-2 bg-white hover:bg-indigo-50 text-indigo-900 px-5 rounded-xl font-extrabold text-xs sm:text-sm transition-colors shadow-sm"
            >
              <span>افتح الأداة</span>
              <ExternalLink size={15} />
            </a>
          </div>
        </div>

        {/* 2 columns side-by-side on mobile */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {[
            {
              step: '01',
              title: 'ارفع ملفاتك',
              desc: 'ملفات PDF أو مذكرات وروابط تعليمية ليفهمها النظام.',
              color: 'text-indigo-600',
            },
            {
              step: '02',
              title: 'توليد البودكاست',
              desc: 'استمع لشرح صوتي مبسط يلخص أفكار مذكراتك.',
              color: 'text-emerald-600',
            },
            {
              step: '03',
              title: 'اسأل بذكاء',
              desc: 'إجابات دقيقة مستخرجة حصراً من مقرراتك المرفوعة.',
              color: 'text-amber-600',
            },
            {
              step: '04',
              title: 'اختبر نفسك',
              desc: 'توليد أسئلة ومقارنات سريعة لمراجعة الامتحان.',
              color: 'text-rose-600',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm text-start"
            >
              <span className={`text-sm font-extrabold ${item.color} tabular-nums block mb-2`}>
                {item.step}
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mb-1">
                {item.title}
              </h3>
              <p className="text-slate-600 text-xs leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Main Split: Subject AI Chat + Colorful Resources */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[500px] sm:h-[580px]">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm">
                <Bot size={21} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  شات المواد والمسائل
                </h3>
                <p className="text-slate-500 text-[11px]">اسأل وافهم خطوة بخطوة</p>
              </div>
            </div>
            <select
              value={chatSubject}
              onChange={(e) => {
                setChatSubject(e.target.value);
                setMessages([]);
              }}
              aria-label="اختر المادة الدراسية"
              className="min-h-[40px] bg-white border border-slate-200 rounded-xl px-3 font-bold text-xs text-indigo-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="">اختر المادة...</option>
              <option value="الرياضيات">الرياضيات</option>
              <option value="الفيزياء">الفيزياء</option>
              <option value="الكيمياء">الكيمياء</option>
              <option value="الأحياء">الأحياء</option>
              <option value="اللغة الإنجليزية">اللغة الإنجليزية</option>
              <option value="اللغة العربية">اللغة العربية</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 subtle-scrollbar bg-slate-50/60">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-3 text-slate-500 px-4">
                <BrainCircuit size={44} className="text-indigo-300" />
                <p className="font-semibold text-sm max-w-xs leading-relaxed">
                  {chatSubject
                    ? `ابدأ الدردشة في مادة ${chatSubject}.. اطلب حل مسألة أو شرح أي مفهوم.`
                    : 'اختر المادة الدراسية من الأعلى لبدء المساعدة الذكية.'}
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[90%] sm:max-w-[82%] flex gap-2.5 ${
                      msg.role === 'user' ? 'flex-row' : 'flex-row-reverse'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        msg.role === 'user'
                          ? 'bg-slate-200 text-slate-800'
                          : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {msg.role === 'user' ? <User size={15} /> : <Bot size={15} />}
                    </div>
                    <div
                      className={`p-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-xs ${
                        msg.role === 'user'
                          ? 'bg-slate-200/80 text-slate-900'
                          : 'bg-white border border-slate-200 text-slate-900'
                      }`}
                    >
                      {msg.content}
                      {msg.role === 'assistant' && (
                        <div className="mt-2 pt-2 border-t border-slate-100 flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              playTTS(
                                msg.content,
                                chatSubject === 'اللغة الإنجليزية' ? 'en-US' : 'ar-SA'
                              )
                            }
                            className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-xs font-bold cursor-pointer"
                          >
                            <Volume2 size={14} />
                            <span>استماع</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
            {isTyping && (
              <div className="flex justify-end">
                <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-bold">
                  <Loader2 size={15} className="animate-spin" />
                  <span>جاري إعداد الإجابة...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="p-3 sm:p-4 bg-white border-t border-slate-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={!chatSubject || isTyping}
                placeholder={chatSubject ? 'اكتب سؤالك هنا...' : 'اختر المادة أولاً...'}
                className="flex-1 min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-4 focus:outline-none focus:border-indigo-500 text-sm text-slate-900 disabled:opacity-60"
              />
              <button
                type="submit"
                aria-label="إرسال السؤال"
                disabled={!chatSubject || isTyping || !input.trim()}
                className="w-12 min-h-[46px] bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 transition-colors disabled:opacity-40 shrink-0 cursor-pointer"
              >
                <Send size={18} />
              </button>
            </div>
          </form>
        </section>

        {/* Colorful Resources */}
        <section className="lg:col-span-5 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Download size={18} />
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              مصادر المذكرات والكتب
            </h3>
          </div>
          <div className="space-y-2.5">
            {resourceLinks.map((link, idx) => {
              const Icon = link.icon;
              return (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-white transition-all group"
                >
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${link.gradient} text-white flex items-center justify-center shrink-0 shadow-sm`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 text-sm truncate">{link.title}</p>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{link.desc}</p>
                  </div>
                  <ChevronLeft
                    size={16}
                    className="text-slate-400 group-hover:text-indigo-600 shrink-0"
                  />
                </a>
              );
            })}
          </div>
        </section>
      </div>

      {/* Colorful AI Tools Directory — 2 columns side-by-side on mobile */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            صندوق أدوات الذكاء الاصطناعي
          </h2>
          <span className="text-xs text-slate-500 tabular-nums font-bold">{aiTools.length} أدوات</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
          {aiTools.map((tool, idx) => {
            const Icon = tool.icon;
            return (
              <a
                key={idx}
                href={tool.url}
                target="_blank"
                rel="noreferrer"
                className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3 sm:gap-4 group"
              >
                <div>
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br ${tool.gradient} text-white flex items-center justify-center mb-2.5 sm:mb-3.5 shadow-sm`}
                  >
                    <Icon size={19} />
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mb-1 truncate">
                    {tool.name}
                  </h3>
                  <p className="text-slate-600 text-[11px] sm:text-sm leading-relaxed line-clamp-2">
                    {tool.desc}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-indigo-600 font-bold text-[11px] sm:text-xs pt-2.5 sm:pt-3 border-t border-slate-100">
                  <span>زيارة الموقع</span>
                  <ExternalLink size={12} className="shrink-0" />
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Restored Slate-900 + Indigo Prompt Generator */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-5 sm:p-8 text-white border border-indigo-800/40 shadow-xl space-y-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -start-16 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl"
        />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="max-w-xl space-y-1.5">
            <p className="text-xs font-bold text-amber-300 inline-flex items-center gap-1.5">
              <Sparkles size={14} />
              <span>مولد الأوامر التعليمية</span>
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              احصل على أفضل إجابة من أدوات الذكاء الاصطناعي
            </h2>
            <p className="text-indigo-100/80 text-xs sm:text-sm leading-relaxed">
              أدخل اسم الدرس واختر نوع المساعدة لإنشاء أمر جاهز للنسخ والاستخدام فوراً.
            </p>
          </div>
          <div className="hidden md:flex w-14 h-14 bg-white/10 border border-indigo-400/30 rounded-2xl items-center justify-center text-amber-300 shrink-0">
            <BrainCircuit size={28} />
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="student-subject-input"
                className="block text-xs font-semibold text-indigo-100 mb-1.5"
              >
                الموضوع أو المادة
              </label>
              <input
                id="student-subject-input"
                type="text"
                placeholder="مثال: قوانين نيوتن، البناء الضوئي..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full min-h-[46px] bg-white/10 border border-white/20 rounded-xl px-4 focus:outline-none focus:border-amber-300 text-sm text-white placeholder:text-indigo-200/50"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-indigo-100 mb-1.5">
                نوع المساعدة
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'تبسيط المفاهيم', label: 'شرح مبسط', icon: Lightbulb },
                  { id: 'تلخيص', label: 'تلخيص شامل', icon: FileText },
                  { id: 'عمل اختبار', label: 'توليد اختبار', icon: HelpCircle },
                  { id: 'خطة مذاكرة', label: 'خطة دراسية', icon: Zap },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = goal === opt.id;
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setGoal(opt.id)}
                      className={`min-h-[42px] flex items-center justify-center gap-1.5 px-3 rounded-xl font-bold text-xs transition-colors border cursor-pointer ${
                        active
                          ? 'bg-indigo-600 border-indigo-400 text-white'
                          : 'bg-white/10 border-white/15 text-indigo-100 hover:bg-white/20'
                      }`}
                    >
                      <Icon size={15} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={generatePrompt}
              className="w-full min-h-[46px] bg-white text-slate-900 rounded-xl font-extrabold hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
            >
              <span>توليد الأمر</span>
              <ChevronLeft size={17} />
            </button>
          </div>

          <div className="bg-white/10 rounded-2xl p-5 border border-white/15 flex flex-col justify-center min-h-[220px]">
            {generatedPrompt ? (
              <div className="space-y-4">
                <p className="text-indigo-50 text-sm leading-relaxed text-start">
                  {generatedPrompt}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(generatedPrompt);
                    toast.success('تم نسخ الأمر التعليمي بنجاح');
                  }}
                  className="w-full min-h-[44px] bg-amber-400 text-slate-950 rounded-xl font-extrabold text-sm hover:bg-amber-300 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Copy size={16} />
                  <span>نسخ الأمر</span>
                </button>
              </div>
            ) : (
              <div className="text-center text-indigo-200/70 space-y-2">
                <Sparkles size={32} className="mx-auto opacity-60" />
                <p className="font-semibold text-sm">أدخل الموضوع واضغط «توليد الأمر»</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
