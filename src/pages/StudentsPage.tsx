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
    },
    {
      title: 'موقع الامتحان التعليمي',
      url: 'https://www.exam-eg.com/',
      desc: 'مراجعات وملخصات وكتب لجميع المراحل.',
      icon: Book,
    },
    {
      title: 'بنك المعرفة المصري',
      url: 'https://www.ekb.eg/',
      desc: 'المنصة الرسمية للمناهج والمصادر العلمية.',
      icon: Library,
    },
    {
      title: 'منصة نفهم التعليمية',
      url: 'https://www.nafham.com/',
      desc: 'فيديوهات مبسطة تشرح المناهج خطوة بخطوة.',
      icon: Sparkles,
    },
  ];

  const aiTools = [
    {
      name: 'Google Gemini',
      desc: 'أبحاث عميقة ومنطق متقدم ومساعدة في العلوم والبرمجة.',
      icon: Sparkles,
      url: 'https://gemini.google.com/',
    },
    {
      name: 'ChatGPT',
      desc: 'مساعد شامل للكتابة وشرح الدروس والتفاعل المباشر.',
      icon: MessageSquare,
      url: 'https://chatgpt.com/',
    },
    {
      name: 'Claude AI',
      desc: 'متميز في النصوص الطويلة والتلخيص الدقيق والبرمجة.',
      icon: Brain,
      url: 'https://claude.ai/',
    },
    {
      name: 'Perplexity',
      desc: 'محرك بحث ذكي يقدم الإجابات مع توثيق المصادر.',
      icon: Search,
      url: 'https://www.perplexity.ai/',
    },
    {
      name: 'Gamma App',
      desc: 'تحويل النصوص إلى عروض تقديمية احترافية في ثوانٍ.',
      icon: Presentation,
      url: 'https://gamma.app/',
    },
    {
      name: 'Canva Magic',
      desc: 'تصميم الخرائط الذهنية والملصقات التعليمية بسهولة.',
      icon: Palette,
      url: 'https://www.canva.com/magic-home/',
    },
  ];

  return (
    <div className="space-y-6 pb-8 max-w-7xl mx-auto" dir="rtl">
      {/* Header */}
      <section className="rounded-2xl sm:rounded-3xl bg-[#042b21] islamic-geo-surface border border-[#065f46]/50 p-5 sm:p-8 text-white">
        <div className="space-y-3">
          <p className="text-xs font-medium text-[#ead49f] inline-flex items-center gap-1.5">
            <GraduationCap size={15} />
            <span>منصة الطالب الذكي</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold leading-snug">
            أدواتك للتميز الدراسي <span className="text-[#ead49f]">بالذكاء الاصطناعي</span>
          </h1>
          <p className="text-emerald-100/80 text-xs sm:text-sm max-w-2xl leading-relaxed">
            حل المسائل، تبسيط العلوم، مولد الأوامر التعليمية، وأفضل مصادر المذاكرة في مكان واحد.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs text-emerald-100/75 font-medium me-1">المرحلة:</span>
            {(['ابتدائي', 'إعدادي', 'ثانوي', 'جامعي'] as StudyLevel[]).map((l) => (
              <button
                type="button"
                key={l}
                onClick={() => setLevel(l)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  level === l
                    ? 'bg-[#d9b66a] text-[#042b21]'
                    : 'bg-white/10 text-emerald-100 hover:bg-white/20'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* NotebookLM Feature */}
      <section className="space-y-4">
        <div className="bg-white rounded-2xl p-5 sm:p-7 border border-[#e3e0d6] flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-14 h-14 bg-[#eef7f3] text-[#064e3b] border border-[#d5ebe1] rounded-2xl flex items-center justify-center shrink-0">
            <Library size={28} />
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <p className="text-xs font-semibold text-[#875e20]">شريك المذاكرة من Google</p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#11201b]">
              Google NotebookLM
            </h2>
            <p className="text-[#43534d] text-xs sm:text-sm leading-relaxed max-w-3xl">
              ارفع كتبك ومذكراتك ليحوّلها إلى ملخصات، أسئلة تدريبية، وحوار صوتي تعليمي مبسط مبني على منهجك فقط.
            </p>
            <a
              href="https://notebooklm.google.com/"
              target="_blank"
              rel="noreferrer"
              className="mt-1 min-h-[42px] inline-flex items-center gap-2 bg-[#064e3b] hover:bg-[#065f46] text-white px-5 rounded-xl font-bold text-xs sm:text-sm transition-colors"
            >
              <span>افتح الأداة</span>
              <ExternalLink size={15} />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {[
            {
              step: '01',
              title: 'ارفع ملفاتك',
              desc: 'ملفات PDF أو مذكرات وروابط تعليمية ليفهمها النظام.',
            },
            {
              step: '02',
              title: 'توليد البودكاست',
              desc: 'استمع لشرح صوتي مبسط يلخص أفكار مذكراتك.',
            },
            {
              step: '03',
              title: 'اسأل بذكاء',
              desc: 'إجابات دقيقة مستخرجة حصراً من مقرراتك المرفوعة.',
            },
            {
              step: '04',
              title: 'اختبر نفسك',
              desc: 'توليد أسئلة ومقارنات سريعة لمراجعة الامتحان.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white p-4 sm:p-5 rounded-2xl border border-[#e3e0d6] text-start"
            >
              <span className="text-xs font-extrabold text-[#c5943c] tabular-nums block mb-2">
                {item.step}
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-[#11201b] mb-1">
                {item.title}
              </h3>
              <p className="text-[#43534d] text-xs leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Main Split: Subject AI Chat + Resources */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* AI Subject Chat */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#e3e0d6] overflow-hidden flex flex-col h-[500px] sm:h-[580px]">
          <div className="p-4 bg-[#f7f6f1] border-b border-[#e3e0d6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#064e3b] rounded-xl flex items-center justify-center text-[#ead49f] shrink-0">
                <Bot size={21} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#11201b]">
                  شات المواد والمسائل
                </h3>
                <p className="text-[#65756f] text-[11px]">اسأل وافهم خطوة بخطوة</p>
              </div>
            </div>
            <select
              value={chatSubject}
              onChange={(e) => {
                setChatSubject(e.target.value);
                setMessages([]);
              }}
              aria-label="اختر المادة الدراسية"
              className="min-h-[40px] bg-white border border-[#e3e0d6] rounded-xl px-3 font-bold text-xs text-[#064e3b] focus:outline-none focus:border-[#065f46] cursor-pointer"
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

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 subtle-scrollbar bg-[#fdfcf9]">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-3 text-[#65756f] px-4">
                <BrainCircuit size={44} className="text-[#add8c6]" />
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
                          ? 'bg-[#efeee7] text-[#11201b]'
                          : 'bg-[#064e3b] text-[#ead49f]'
                      }`}
                    >
                      {msg.role === 'user' ? <User size={15} /> : <Bot size={15} />}
                    </div>
                    <div
                      className={`p-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-[#efeee7] text-[#11201b]'
                          : 'bg-white border border-[#e3e0d6] text-[#11201b]'
                      }`}
                    >
                      {msg.content}
                      {msg.role === 'assistant' && (
                        <div className="mt-2 pt-2 border-t border-[#efeee7] flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              playTTS(
                                msg.content,
                                chatSubject === 'اللغة الإنجليزية' ? 'en-US' : 'ar-SA'
                              )
                            }
                            className="text-[#065f46] hover:text-[#042b21] flex items-center gap-1 text-xs font-bold cursor-pointer"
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
                <div className="bg-[#eef7f3] text-[#064e3b] px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-bold">
                  <Loader2 size={15} className="animate-spin" />
                  <span>جاري إعداد الإجابة...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="p-3 sm:p-4 bg-white border-t border-[#e3e0d6]">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={!chatSubject || isTyping}
                placeholder={chatSubject ? 'اكتب سؤالك هنا...' : 'اختر المادة أولاً...'}
                className="flex-1 min-h-[46px] bg-[#f7f6f1] border border-[#e3e0d6] rounded-xl px-4 focus:outline-none focus:border-[#065f46] text-sm text-[#11201b] disabled:opacity-60"
              />
              <button
                type="submit"
                aria-label="إرسال السؤال"
                disabled={!chatSubject || isTyping || !input.trim()}
                className="w-12 min-h-[46px] bg-[#064e3b] text-white rounded-xl flex items-center justify-center hover:bg-[#065f46] transition-colors disabled:opacity-40 shrink-0 cursor-pointer"
              >
                <Send size={18} />
              </button>
            </div>
          </form>
        </section>

        {/* Resources */}
        <section className="lg:col-span-5 bg-white p-5 sm:p-6 rounded-2xl border border-[#e3e0d6] space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#eef7f3] text-[#064e3b] flex items-center justify-center shrink-0">
              <Download size={18} />
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#11201b]">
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
                  className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#f7f6f1] border border-[#e3e0d6] hover:border-[#065f46]/45 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#e3e0d6] flex items-center justify-center text-[#064e3b] shrink-0">
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#11201b] text-sm truncate">{link.title}</p>
                    <p className="text-xs text-[#65756f] line-clamp-1 mt-0.5">{link.desc}</p>
                  </div>
                  <ChevronLeft
                    size={16}
                    className="text-[#65756f] group-hover:text-[#064e3b] shrink-0"
                  />
                </a>
              );
            })}
          </div>
        </section>
      </div>

      {/* AI Tools Directory */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#11201b]">
            صندوق أدوات الذكاء الاصطناعي
          </h2>
          <span className="text-xs text-[#65756f] tabular-nums">{aiTools.length} أدوات</span>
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
                className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#e3e0d6] hover:border-[#065f46]/45 transition-colors flex flex-col justify-between gap-3 sm:gap-4 group"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#eef7f3] text-[#064e3b] border border-[#d5ebe1] flex items-center justify-center mb-2.5 sm:mb-3.5">
                    <Icon size={19} />
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#11201b] mb-1 truncate">
                    {tool.name}
                  </h3>
                  <p className="text-[#43534d] text-[11px] sm:text-sm leading-relaxed line-clamp-2">
                    {tool.desc}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-[#065f46] font-bold text-[11px] sm:text-xs pt-2.5 sm:pt-3 border-t border-[#efeee7]">
                  <span>زيارة الموقع</span>
                  <ExternalLink size={12} className="shrink-0" />
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Prompt Generator */}
      <section className="bg-[#042b21] islamic-geo-surface rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white border border-[#065f46]/50 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="max-w-xl space-y-1.5">
            <p className="text-xs font-medium text-[#ead49f] inline-flex items-center gap-1.5">
              <Sparkles size={14} />
              <span>مولد الأوامر التعليمية</span>
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              احصل على أفضل إجابة من أدوات الذكاء الاصطناعي
            </h2>
            <p className="text-emerald-100/80 text-xs sm:text-sm leading-relaxed">
              أدخل اسم الدرس واختر نوع المساعدة لإنشاء أمر جاهز للنسخ والاستخدام فوراً.
            </p>
          </div>
          <div className="hidden md:flex w-14 h-14 bg-white/10 border border-[#d9b66a]/30 rounded-2xl items-center justify-center text-[#ead49f] shrink-0">
            <BrainCircuit size={28} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="student-subject-input"
                className="block text-xs font-semibold text-emerald-100/85 mb-1.5"
              >
                الموضوع أو المادة
              </label>
              <input
                id="student-subject-input"
                type="text"
                placeholder="مثال: قوانين نيوتن، البناء الضوئي..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full min-h-[46px] bg-white/10 border border-white/20 rounded-xl px-4 focus:outline-none focus:border-[#d9b66a] text-sm text-white placeholder:text-emerald-100/50"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-emerald-100/85 mb-1.5">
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
                          ? 'bg-[#d9b66a] border-[#d9b66a] text-[#042b21]'
                          : 'bg-white/8 border-white/15 text-emerald-100 hover:bg-white/15'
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
              className="w-full min-h-[46px] bg-white text-[#042b21] rounded-xl font-extrabold hover:bg-[#efeee7] transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
            >
              <span>توليد الأمر</span>
              <ChevronLeft size={17} />
            </button>
          </div>

          <div className="bg-white/8 rounded-2xl p-5 border border-white/15 flex flex-col justify-center min-h-[220px]">
            {generatedPrompt ? (
              <div className="space-y-4">
                <p className="text-emerald-50 text-sm leading-relaxed text-start">
                  {generatedPrompt}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(generatedPrompt);
                    toast.success('تم نسخ الأمر التعليمي بنجاح');
                  }}
                  className="w-full min-h-[44px] bg-[#d9b66a] text-[#042b21] rounded-xl font-bold text-sm hover:bg-[#ead49f] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Copy size={16} />
                  <span>نسخ الأمر</span>
                </button>
              </div>
            ) : (
              <div className="text-center text-emerald-100/60 space-y-2">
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
