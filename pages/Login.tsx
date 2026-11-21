import React, { useState } from 'react';
import { useData } from '../services/dataService';
import { 
  ShieldCheck, 
  Lock, 
  User, 
  ArrowRight, 
  GraduationCap, 
  AlertCircle,
  Loader2,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  Headphones
} from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';
import { ThemeDropdown } from '../components/ThemeDropdown';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { getUniversityDisplayName } from '../types';
import campusHeroImg from '../src/assets/images/university_campus_hero_1795034785966.jpg';

interface LoginProps {
  onBack?: () => void;
}

export const Login: React.FC<LoginProps> = ({ onBack }) => {
  const { login, theme, universityInfo } = useData();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showHelpModal, setShowHelpModal] = useState(false);

  const institutionName = getUniversityDisplayName(universityInfo, theme.language);
  const institutionLogo = universityInfo?.logoUrl?.trim() || null;

  const lang = theme.language || 'so';
  const isRTL = lang === 'ar';

  const t = {
    so: {
      backHome: 'Ku noqo Bogga Hore',
      portalTitle: 'Xarunta Maamulka & Tacliinta Sare',
      subTitle: 'Nidaamka Isku-dhafan ee Maamulka Jaamacadda',
      institutionDesc: 'EduBahsane waa nidaam heer sare ah oo isku xidha maamulka ardayda, diiwaangelinta, xisaabaadka, iyo kuliyadaha jaamacadda.',
      feature1Title: 'Diiwaan Sugan & Shahaadooyin',
      feature1Desc: 'Nidaam diiwaangelineed oo sugan, kana hortagaya wax-is-daba-marinta.',
      feature2Title: 'Maamulka Kulliyadaha & Imtixaanaadka',
      feature2Desc: 'Jadwalka duruusta, qiimaynta xilliyada imtixaannada, iyo xisaabinta GPA.',
      feature3Title: 'Amniga Heerka Hay\'adaha',
      feature3Desc: 'Ilaalinta xogta ardayda iyo shaqaalaha oo leh sir-wareejin sare.',
      academicYear: 'Sannad-Dugsiyeedka',
      semester: 'Simistarka 2-aad',
      systemOnline: 'Nidaamku Wuu Shaqaynayaa',
      gatewayBadge: 'Gelitaanka Shaqaalaha & Maamulka',
      portalBadge: 'Albaabka Rasmiga ah ee Maamulka',
      signInTitle: 'Ku Soo Dhawoow',
      signInDesc: 'Geli magacaaga isticmaalaha iyo furaha sirta ah si aad u gasho bartaada shaqada.',
      quickDemo: 'Dooro Aqoonsi Tijaabo:',
      adminRole: 'Maamule Guud (Admin)',
      registrarRole: 'Diiwaangeliye (Registrar)',
      usernameLabel: 'Magaca Isticmaalaha',
      usernamePlaceholder: 'Geli magacaaga isticmaalaha',
      passwordLabel: 'Furaha Sirta ah',
      passwordPlaceholder: 'Geli furahaaga sirta ah',
      showPass: 'Muuji furaha',
      hidePass: 'Qari furaha',
      rememberMe: 'I xasuuso markaan soo laabto',
      forgotPass: 'Furaha ma illowday?',
      loginBtn: 'Soo Gal Nidaamka',
      authenticating: 'Waa la xaqiijinayaa...',
      restrictedNotice: 'Xogtaadu si ammaan ah ayaa loo ilaaliyaa',
      supportTitle: 'Taageerada Farsamada (IT Support)',
      supportDesc: 'Haddii aad dhibaato kala kulanto gelitaanka, la xiriir Waaxda IT-ga ama Maamulka Jaamacadda.',
      close: 'Xidh',
      errorInvalid: 'Magaca ama furaha sirta ah ma saxna. Fadlan hubi oo dib u tijaabi.',
      errorLocked: 'Koontadan waa la xiray (Locked). Fadlan la xiriir Maamulka Nidaamka.',
      errorDisabled: 'Koontadan waa la joojiyay (Disabled).',
      errorOutsideShift: 'Gelitaanka waa la diiday! Nidaamka masoo gali kartid xilligan. Fadlan soo gal kaliya saacadaha shift-ka laguu cayimay:',
      errorSystem: 'Khalad farsamo ayaa dhacay. Fadlan dib u tijaabi daqiiqado kadib.',
      autoFilledNotice: 'Xogta tijaabada si toos ah ayaa loo geliyay!'
    },
    en: {
      backHome: 'Back to Campus Home',
      portalTitle: 'Higher Education Management System',
      subTitle: 'Institutional Governance & Academic Registry',
      institutionDesc: 'EduBahsane powers end-to-end academic management, student registrar systems, multi-faculty operations, and certified credential validation.',
      feature1Title: 'Tamper-Evident Academic Records',
      feature1Desc: 'Cryptographically secured student records and institutional ledgers.',
      feature2Title: 'Faculty & Curriculum Governance',
      feature2Desc: 'Streamlined syllabus mapping, exams, and multi-tier GPA calculation.',
      feature3Title: 'Enterprise Compliance & Security',
      feature3Desc: 'Role-based access control with comprehensive immutable audit trails.',
      academicYear: 'Academic Year',
      semester: 'Semester II',
      systemOnline: 'Gateway Operational',
      gatewayBadge: 'Staff & Faculty Sign In',
      portalBadge: 'Official Faculty & Staff Gate',
      signInTitle: 'Welcome back',
      signInDesc: 'Enter your account details to continue to your workspace.',
      quickDemo: 'Quick Demo Access:',
      adminRole: 'System Admin',
      registrarRole: 'Chief Registrar',
      usernameLabel: 'Username',
      usernamePlaceholder: 'Enter your username',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      showPass: 'Show password',
      hidePass: 'Hide password',
      rememberMe: 'Keep me signed in',
      forgotPass: 'Forgot password?',
      loginBtn: 'Sign In',
      authenticating: 'Signing you in...',
      restrictedNotice: 'Protected by encrypted session security',
      supportTitle: 'Institutional IT Support',
      supportDesc: 'If you have forgotten your password or username, contact the University Systems Administrator.',
      close: 'Close',
      errorInvalid: 'Incorrect username or password. Please check and try again.',
      errorLocked: 'This account is locked. Please contact your System Administrator.',
      errorDisabled: 'This account has been disabled.',
      errorOutsideShift: 'Access denied outside your assigned shift hours. You can only sign in during:',
      errorSystem: 'A connection error occurred. Please try again in a moment.',
      autoFilledNotice: 'Demo credentials loaded!'
    },
    ar: {
      backHome: 'العودة للرئيسية',
      portalTitle: 'بوابة الإدارة الأكاديمية والجامعية العليا',
      subTitle: 'نظام إدارة التعليم العالي الموحد',
      institutionDesc: 'نظام إيدوبحسان لإدارة العمليات الأكاديمية، سجلات الطلاب، وشؤون هيئة التدريس وفق أعلى معايير الجودة والاعتماد.',
      feature1Title: 'سجلات أكاديمية موثقة ومعتمدة',
      feature1Desc: 'حماية متكاملة للوثائق والسجلات تمنع أي تلاعب أو تغيير.',
      feature2Title: 'إدارة الكليات والمناهج والاختبارات',
      feature2Desc: 'تنظيم الجداول، رصد الدرجات، وحساب المعدلات التراكمية بدقة.',
      feature3Title: 'أمن البيانات والامتثال المؤسسي',
      feature3Desc: 'بنية أمنية فائقة مع تشفير البيانات وتسجيل كافة الأنشطة.',
      academicYear: 'العام الجامعي',
      semester: 'الفصل الدراسي الثاني',
      systemOnline: 'النظام متاح ونشط',
      gatewayBadge: 'تسجيل دخول الموظفين والهيئة',
      portalBadge: 'البوابة الإدارية المعتمدة',
      signInTitle: 'مرحباً بعودتك',
      signInDesc: 'أدخل بيانات حسابك للمتابعة إلى لوحة التحكم الخاصة بك.',
      quickDemo: 'بيانات تجريبية سريعة:',
      adminRole: 'مدير النظام (Admin)',
      registrarRole: 'مسجل عام (Registrar)',
      usernameLabel: 'اسم المستخدم',
      usernamePlaceholder: 'أدخل اسم المستخدم',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: 'أدخل كلمة المرور',
      showPass: 'إظهار كلمة المرور',
      hidePass: 'إخفاء كلمة المرور',
      rememberMe: 'تذكرني على هذا الجهاز',
      forgotPass: 'نسيت كلمة المرور؟',
      loginBtn: 'تسجيل الدخول',
      authenticating: 'جاري تسجيل الدخول...',
      restrictedNotice: 'جلستك محمية بتشفير آمن ومعتمد',
      supportTitle: 'الدعم الفني للمنظومة',
      supportDesc: 'إذا واجهت أي صعوبة في الدخول، يرجى التواصل مع عمادة تقنية المعلومات بالجامعة.',
      close: 'إغلاق',
      errorInvalid: 'اسم المستخدم أو كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.',
      errorLocked: 'تم قفل هذا الحساب. يرجى التواصل مع مسؤول النظام.',
      errorDisabled: 'تم تعطيل هذا الحساب.',
      errorOutsideShift: 'غير مسموح بالدخول خارج أوقات الوردية المخصصة لك. يمكنك تسجيل الدخول فقط خلال:',
      errorSystem: 'حدث خطأ في الاتصال، يرجى المحاولة لاحقاً.',
      autoFilledNotice: 'تم ملء بيانات الدخول التجريبية!'
    },
    am: {
      backHome: 'ወደ ዋናው ገጽ ተመለስ',
      portalTitle: 'የከፍተኛ ትምህርት አስተዳደር ስርዓት',
      subTitle: 'የዩኒቨርሲቲ አመራር እና የተማሪዎች መዝገብ ቤት',
      institutionDesc: 'ኤዱባህሳኔ የተማሪዎችን ምዝገባ፣ የፈተና ውጤቶችን እና የኮሌጅ ስራዎችን በአስተማማኝ ሁኔታ የሚያስተዳድር ዘመናዊ ስርዓት ነው።',
      feature1Title: 'የተረጋገጠ የተማሪዎች ማህደር',
      feature1Desc: 'ምንም አይነት ማጭበርበር የማይቻልበት ደህንነቱ የተጠበቀ መዝገብ።',
      feature2Title: 'የኮሌጆች እና የፈተና አስተዳደር',
      feature2Desc: 'የትምህርት መርሃ ግብሮች እና የGPA ስሌት በአግባቡ ማስተዳደር።',
      feature3Title: 'ከፍተኛ ደረጃ ያለው የውሂብ ደህንነት',
      feature3Desc: 'ሚስጥራዊ የተጠቃሚ መረጃዎች በሙሉ በከፍተኛ ደረጃ የተጠበቁ ናቸው።',
      academicYear: 'የትምህርት ዘመን',
      semester: '2ኛ ሴሚስተር',
      systemOnline: 'ስርዓቱ ንቁ ነው',
      gatewayBadge: 'የሰራተኞች እና መምህራን መግቢያ',
      portalBadge: 'ኦፊሴላዊ መግቢያ',
      signInTitle: 'እንኳን በደህና ተመለሱ',
      signInDesc: 'ወደ ስራ ቦታዎ ለመግባት የመለያ መረጃዎን ያስገቡ።',
      quickDemo: 'የሙከራ መለያዎች:',
      adminRole: 'ዋና አስተዳዳሪ (Admin)',
      registrarRole: 'ሬጅስትራር (Registrar)',
      usernameLabel: 'የተጠቃሚ ስም',
      usernamePlaceholder: 'የተጠቃሚ ስም ያስገቡ',
      passwordLabel: 'የይለፍ ቃል',
      passwordPlaceholder: 'የይለፍ ቃል ያስገቡ',
      showPass: 'የይለፍ ቃል አሳይ',
      hidePass: 'የይለፍ ቃል ደብቅ',
      rememberMe: 'በዚህ መሳሪያ ላይ አስታውሰኝ',
      forgotPass: 'የይለፍ ቃል ረሱ?',
      loginBtn: 'ወደ ስርዓቱ ግባ',
      authenticating: 'በማረጋገጥ ላይ...',
      restrictedNotice: 'መረጃዎ በከፍተኛ የደህንነት ጥበቃ የተጠበቀ ነው',
      supportTitle: 'የቴክኒክ ድጋፍ',
      supportDesc: 'የመግቢያ ችግር ካጋጠመዎት እባክዎ የዩኒቨርሲቲውን የIT ክፍል ያነጋግሩ።',
      close: 'ዝጋ',
      errorInvalid: 'የተሳሳተ የተጠቃሚ ስም ወይም የይለፍ ቃል። እባክዎ እንደገና ይሞክሩ።',
      errorLocked: 'ይህ መለያ ተቆልፏል። እባክዎ የሲስተም አስተዳዳሪውን ያነጋግሩ።',
      errorDisabled: 'ይህ መለያ ተሰናክሏል።',
      errorOutsideShift: 'ከተመደበልዎ የፈረቃ ሰዓት ውጭ መግባት አይችሉም። መግባት የሚችሉት በዚህ ሰዓት ብቻ ነው፡',
      errorSystem: 'የስርዓት ስህተት ተከስቷል። እባክዎ ትንሽ ቆይተው እንደገና ይሞክሩ።',
      autoFilledNotice: 'የሙከራ መረጃ ተሞልቷል!'
    }
  };

  const curr = t[lang as keyof typeof t] || t.so;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const result = await login(username, password);
      if (!result.success) {
        if (result.reason === 'outside_shift') {
          setError(`${curr.errorOutsideShift} ${result.allowedShiftsLabel || ''}`.trim());
        } else if (result.reason === 'locked') {
          setError(curr.errorLocked);
        } else if (result.reason === 'disabled') {
          setError(curr.errorDisabled);
        } else {
          setError(curr.errorInvalid);
        }
      }
    } catch {
      setError(curr.errorSystem);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className={`min-h-screen w-full relative flex flex-col justify-between overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 ${isRTL ? 'font-arabic' : 'font-sans'}`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Dynamic Background Mesh */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div 
          className="absolute top-[-15%] left-[-10%] w-[55vw] h-[55vw] rounded-full blur-[130px] opacity-40 dark:opacity-100 animate-pulse"
          style={{ backgroundColor: `${theme.primaryColor}18` }}
        />
        <div 
          className="absolute bottom-[-15%] right-[-10%] w-[50vw] h-[50vw] rounded-full blur-[140px] opacity-35 dark:opacity-100 animate-pulse delay-1000" 
          style={{ backgroundColor: `${theme.primaryColor}15` }}
        />
        <div 
          className="absolute top-[40%] right-[20%] w-[25vw] h-[25vw] rounded-full blur-[90px] opacity-30 dark:opacity-100" 
          style={{ backgroundColor: `${theme.primaryColor}10` }}
        />
        
        {/* Architectural Grid Overlay */}
        <div 
          className="absolute inset-0 opacity-[0.04] dark:opacity-[0.05]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
            backgroundSize: '36px 36px'
          }}
        />
      </div>

      {/* Top Utility Header */}
      <header className="relative z-20 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between transition-colors">
        {/* Back to Home / Campus button */}
        {onBack ? (
          <button 
            onClick={onBack}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 font-semibold text-xs transition-all shadow-2xs group cursor-pointer"
          >
            <ArrowLeft size={14} className={`${isRTL ? 'rotate-180 group-hover:translate-x-1' : 'group-hover:-translate-x-1'} transition-transform`} />
            <span>{curr.backHome}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <div 
              className="w-7 h-7 rounded-xl flex items-center justify-center text-white overflow-hidden shadow-2xs shrink-0 border border-white/20"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {institutionLogo ? (
                <img src={institutionLogo} alt={institutionName} className="w-full h-full object-cover" />
              ) : (
                <GraduationCap size={15} className="text-white" />
              )}
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-200">{institutionName}</span>
          </div>
        )}

        {/* Center / Status */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" />
          <span>{curr.systemOnline}</span>
          <span className="text-slate-300 dark:text-slate-600">·</span>
          <span>SSL 256-Bit</span>
        </div>

        {/* Quick Language & Theme Controls */}
        <div className="flex items-center gap-2">
          <PWAInstallButton lang={lang} />
          <LanguageSelector />
          <ThemeDropdown />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
        {/* Subtle Restrained Ambient Radial Wash */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] sm:w-[760px] h-[420px] sm:h-[520px] rounded-full blur-[130px] pointer-events-none -z-10 opacity-35 dark:opacity-50"
          style={{ background: `radial-gradient(circle, ${theme.primaryColor}20 0%, transparent 72%)` }}
        />

        <div className="relative w-full max-w-5xl mx-auto rounded-[28px] overflow-hidden border border-white/75 dark:border-white/15 ring-1 ring-slate-900/5 dark:ring-white/10 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.2)] dark:shadow-[0_28px_70px_-12px_rgba(0,0,0,0.75)] backdrop-blur-2xl backdrop-saturate-150 bg-white/55 dark:bg-slate-900/50 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Subtle Top Specular Glass Reflection */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 dark:via-white/30 to-transparent z-30" />

          {/* Left Pane: Seamless Institutional Showcase & Campus Backdrop */}
          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[560px] flex flex-col justify-between p-6 sm:p-8 lg:p-10 overflow-hidden bg-slate-900/90 text-start">
            {/* Edge-to-Edge Campus Photography */}
            <img
              src={campusHeroImg}
              alt={institutionName}
              className="absolute inset-0 w-full h-full object-cover scale-[1.01] transition-transform duration-700 hover:scale-105"
            />
            {/* Multi-Stop Editorial Scrim for Crisp Typography */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/30 to-slate-950/90 pointer-events-none" />
            <div
              className="absolute inset-0 opacity-20 mix-blend-soft-light pointer-events-none"
              style={{ backgroundColor: theme.primaryColor }}
            />

            {/* Top: Institutional Identity Lockup */}
            <div className="relative z-10 flex items-center gap-3.5">
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shadow-xl border border-white/30 backdrop-blur-md overflow-hidden shrink-0"
                style={{
                  backgroundColor: theme.primaryColor,
                  boxShadow: `0 10px 24px -6px ${theme.primaryColor}85`
                }}
              >
                {institutionLogo ? (
                  <img src={institutionLogo} alt={institutionName} className="w-full h-full object-cover" />
                ) : (
                  <GraduationCap size={26} className="text-white" />
                )}
              </div>

              <div className="min-w-0 space-y-0.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-sky-300">
                  <ShieldCheck size={12} className="shrink-0" />
                  <span className="truncate">{curr.portalBadge}</span>
                </span>
                <h1 className="text-xl sm:text-2xl lg:text-[1.7rem] font-black tracking-tight text-white leading-tight drop-shadow-xs">
                  {institutionName}
                </h1>
              </div>
            </div>

            {/* Bottom: Frosted Glass Institutional Card & Verified Session Strip */}
            <div className="relative z-10 mt-10 lg:mt-auto p-4 sm:p-5 rounded-2xl bg-slate-950/45 backdrop-blur-xl border border-white/20 shadow-lg space-y-3.5">
              <div className="space-y-1.5">
                <p className="text-sm sm:text-base font-bold text-white leading-snug">
                  {curr.portalTitle}
                </p>
                <p className="text-xs sm:text-[13px] text-slate-200/90 leading-relaxed max-w-md">
                  {curr.institutionDesc}
                </p>
              </div>

              <div className="pt-3 border-t border-white/15 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] sm:text-xs text-slate-200 font-medium tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: theme.primaryColor }} />
                  <span>
                    {curr.academicYear}: <strong className="text-white">2025/2026</strong>
                  </span>
                </span>
                <span className="text-white/30">·</span>
                <span>{curr.semester}</span>
                <span className="text-white/30">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                  <CheckCircle2 size={13} className="shrink-0" />
                  <span>HEC Verified</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Pane: Frosted Glass Portal Authentication Form */}
          <div className="lg:col-span-6 bg-white/65 dark:bg-slate-900/55 backdrop-blur-2xl flex flex-col justify-between border-t lg:border-t-0 lg:border-s border-white/60 dark:border-white/10 transition-colors">
            {/* Crisp Subtle Top Brand Accent */}
            <div
              className="h-[3px] w-full shrink-0 opacity-90"
              style={{ background: `linear-gradient(90deg, ${theme.primaryColor}, #4f46e5, #0ea5e9)` }}
            />

            {/* Card Header */}
            <div className="px-6 sm:px-9 pt-7 pb-5 border-b border-slate-200/50 dark:border-white/10 bg-white/30 dark:bg-white/[0.02] text-center">
              <div className="flex flex-wrap items-center justify-center gap-2.5 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-600 dark:text-slate-300">
                  <Lock size={12} className="shrink-0" style={{ color: theme.primaryColor }} />
                  <span>{curr.gatewayBadge}</span>
                </span>
                <span className="text-slate-300 dark:text-white/20">·</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>SSL</span>
                </span>
              </div>
              <h2 className="text-2xl sm:text-[1.65rem] font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight text-center">
                {curr.signInTitle}
              </h2>
              <p className="text-[13px] text-slate-600 dark:text-slate-300 font-normal leading-relaxed mt-1.5 text-center max-w-sm mx-auto">
                {curr.signInDesc}
              </p>
            </div>

            {/* Card Body */}
            <div className="px-6 sm:px-9 py-7 flex-1 flex flex-col justify-center">
              {/* Error Banner */}
              {error && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-xl bg-rose-50/90 dark:bg-rose-500/15 backdrop-blur-md border border-rose-200/80 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in duration-200"
                >
                  <AlertCircle size={16} className="text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />
                  <p className="font-semibold leading-relaxed">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-start">
                {/* Username Input */}
                <div className="space-y-1.5">
                  <label htmlFor="username-input" className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                    {curr.usernameLabel}
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 start-0 ps-3.5 flex items-center pointer-events-none text-slate-500 dark:text-slate-400 group-focus-within:text-slate-800 dark:group-focus-within:text-slate-100 transition-colors">
                      <User size={16} />
                    </div>
                    <input
                      id="username-input"
                      type="text"
                      required
                      autoComplete="username"
                      placeholder={curr.usernamePlaceholder}
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      className="w-full h-11 sm:h-12 ps-10 pe-4 rounded-xl bg-white/75 dark:bg-slate-950/60 backdrop-blur-md border border-slate-200/80 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[var(--color-primary)] focus:bg-white/95 dark:focus:bg-slate-950/85 transition-all"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="password-input" className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      {curr.passwordLabel}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowHelpModal(true)}
                      className="text-xs font-semibold transition-colors hover:underline cursor-pointer"
                      style={{ color: theme.primaryColor }}
                    >
                      {curr.forgotPass}
                    </button>
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 start-0 ps-3.5 flex items-center pointer-events-none text-slate-500 dark:text-slate-400 group-focus-within:text-slate-800 dark:group-focus-within:text-slate-100 transition-colors">
                      <Lock size={16} />
                    </div>
                    <input
                      id="password-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder={curr.passwordPlaceholder}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full h-11 sm:h-12 ps-10 pe-11 rounded-xl bg-white/75 dark:bg-slate-950/60 backdrop-blur-md border border-slate-200/80 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[var(--color-primary)] focus:bg-white/95 dark:focus:bg-slate-950/85 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 end-0 pe-3.5 flex items-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors focus:outline-none cursor-pointer"
                      title={showPassword ? curr.hidePass : curr.showPass}
                      aria-label={showPassword ? curr.hidePass : curr.showPass}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950/80 cursor-pointer"
                      style={{ accentColor: theme.primaryColor }}
                    />
                    <span>{curr.rememberMe}</span>
                  </label>
                </div>

                {/* Submit CTA Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 mt-2 rounded-xl active:scale-[0.99] text-white font-bold text-sm tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer hover:brightness-105 border border-white/20"
                  style={{
                    backgroundColor: theme.primaryColor,
                    boxShadow: `0 10px 24px -6px ${theme.primaryColor}70`
                  }}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin" />
                      <span className="text-sm font-semibold">{curr.authenticating}</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <span>{curr.loginBtn}</span>
                      <ArrowRight size={16} className={`${isRTL ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'} transition-transform`} />
                    </span>
                  )}
                </button>
              </form>
            </div>

            {/* Card Footer Notice */}
            <div className="px-6 sm:px-9 py-3.5 border-t border-slate-200/50 dark:border-white/10 bg-white/30 dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                <ShieldCheck size={14} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{curr.restrictedNotice}</span>
              </span>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <Headphones size={13} className="shrink-0" />
                <span>{curr.supportTitle}</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Minimal Bar */}
      <footer className="mt-auto shrink-0 relative z-20 w-full border-t border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md px-4 sm:px-8 py-3 text-center text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2 transition-colors">
        <p className="select-none font-medium text-slate-600 dark:text-slate-400">
          © {new Date().getFullYear()} EduBahsane Higher Education System. All rights reserved.
        </p>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="hover:text-slate-800 dark:hover:text-slate-400 cursor-pointer transition-colors" onClick={() => setShowHelpModal(true)}>
            {curr.supportTitle}
          </span>
          <span>·</span>
          <span>Security Protocol v4.2</span>
        </div>
      </footer>

      {/* Help & Support Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-2xl text-start space-y-4">
            <div className="flex items-center gap-3" style={{ color: theme.primaryColor }}>
              <div className="p-2.5 rounded-2xl border" style={{ backgroundColor: `${theme.primaryColor}18`, borderColor: `${theme.primaryColor}33`, color: theme.primaryColor }}>
                <Headphones size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{curr.supportTitle}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">EduBahsane Support Desk</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {curr.supportDesc}
            </p>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <p><strong className="text-slate-800 dark:text-slate-200">Email:</strong> support@university.edu.so</p>
              <p><strong className="text-slate-800 dark:text-slate-200">Admin Line:</strong> +252 (63) 4944 558</p>
              <p><strong className="text-slate-800 dark:text-slate-200">Desk Hours:</strong> Sabti – Khamiis: 7:30 AM – 9:00 PM</p>
            </div>

            <button
              onClick={() => setShowHelpModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              {curr.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
