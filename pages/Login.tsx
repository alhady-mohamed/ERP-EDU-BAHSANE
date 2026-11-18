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
      gatewayBadge: 'Albaabka Amniga ee Maamulka',
      portalBadge: 'Albaabka Rasmiga ah ee Maamulka',
      signInTitle: 'Galitaanka Nidaamka',
      signInDesc: 'Geli magacaaga isticmaalaha iyo furahaaga sirta ah.',
      quickDemo: 'Dooro Aqoonsi Tijaabo:',
      adminRole: 'Maamule Guud (Admin)',
      registrarRole: 'Diiwaangeliye (Registrar)',
      usernameLabel: 'Magaca Isticmaalaha (Username)',
      usernamePlaceholder: 'Geli magacaaga isticmaalaha (tusaale: admin)',
      passwordLabel: 'Furaha Sirta ah (Password)',
      passwordPlaceholder: 'Geli furahaaga sirta ah',
      showPass: 'Muuji furaha',
      hidePass: 'Qari furaha',
      rememberMe: 'I xasuuso qalabkan',
      forgotPass: 'Ma illowday furahaagii?',
      loginBtn: 'ACCESS LOGIN',
      authenticating: 'Waa la xaqiijinayaa...',
      restrictedNotice: 'Enterprise Grade Security Active',
      supportTitle: 'Taageerada Farsamada (IT Support)',
      supportDesc: 'Haddii aad dhibaato kala kulanto gelitaanka, la xiriir Waaxda IT-ga ama Maamulka Jaamacadda.',
      close: 'Xidh',
      errorInvalid: 'Magaca ama furaha sirta ah ma saxna. Fadlan hubi xogtaada oo dib u tijaabi.',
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
      gatewayBadge: 'Authorized Staff Access Portal',
      portalBadge: 'Official Faculty & Staff Gate',
      signInTitle: 'Portal Authorization',
      signInDesc: 'Enter your institutional credentials to access your administrative dashboard.',
      quickDemo: 'Quick Demo Access:',
      adminRole: 'System Admin',
      registrarRole: 'Chief Registrar',
      usernameLabel: 'Username / Workstation ID',
      usernamePlaceholder: 'e.g., admin or registrar',
      passwordLabel: 'Security Passphrase',
      passwordPlaceholder: '••••••••••••',
      showPass: 'Show password',
      hidePass: 'Hide password',
      rememberMe: 'Remember this terminal',
      forgotPass: 'Help / Reset Access',
      loginBtn: 'ACCESS LOGIN',
      authenticating: 'Signing in, please wait...',
      restrictedNotice: 'Enterprise Grade Security Active',
      supportTitle: 'Institutional IT Support',
      supportDesc: 'If you have forgotten your password or workstation ID, contact the University Systems Administrator.',
      close: 'Close',
      errorInvalid: 'Invalid authorization credentials. Access denied.',
      errorSystem: 'A system synchronization error occurred. Please try again.',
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
      gatewayBadge: 'بوابة الدخول المعتمدة للموظفين',
      portalBadge: 'البوابة الإدارية المعتمدة',
      signInTitle: 'تسجيل الدخول للمنظومة',
      signInDesc: 'يرجى إدخال اسم المستخدم وكلمة المرور للوصول إلى لوحة التحكم.',
      quickDemo: 'بيانات تجريبية سريعة:',
      adminRole: 'مدير النظام (Admin)',
      registrarRole: 'مسجل عام (Registrar)',
      usernameLabel: 'اسم المستخدم',
      usernamePlaceholder: 'أدخل اسم المستخدم',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: '••••••••••••',
      showPass: 'إظهار كلمة المرور',
      hidePass: 'إخفاء كلمة المرور',
      rememberMe: 'تذكر هذا الجهاز',
      forgotPass: 'نسيت كلمة المرور؟',
      loginBtn: 'تسجيل الدخول',
      authenticating: 'جاري تسجيل الدخول...',
      restrictedNotice: 'Enterprise Grade Security Active',
      supportTitle: 'الدعم الفني للمنظومة',
      supportDesc: 'إذا واجهت أي صعوبة في الدخول، يرجى التواصل مع عمادة تقنية المعلومات بالجامعة.',
      close: 'إغلاق',
      errorInvalid: 'بيانات الاعتماد غير صحيحة. تم رفض تسجيل الدخول.',
      errorSystem: 'حدث خطأ في مزامنة النظام، يرجى المحاولة لاحقاً.',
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
      gatewayBadge: 'የተፈቀደላቸው ሰራተኞች መግቢያ',
      portalBadge: 'ኦፊሴላዊ መግቢያ',
      signInTitle: 'ወደ ስርዓቱ ግባ',
      signInDesc: 'እባክዎ የተጠቃሚ ስምዎን እና የይለፍ ቃልዎን ያስገቡ።',
      quickDemo: 'የሙከራ መለያዎች:',
      adminRole: 'ዋና አስተዳዳሪ (Admin)',
      registrarRole: 'ሬጅስትራር (Registrar)',
      usernameLabel: 'የተጠቃሚ ስም',
      usernamePlaceholder: 'የተጠቃሚ ስም ያስገቡ',
      passwordLabel: 'የይለፍ ቃል',
      passwordPlaceholder: '••••••••••••',
      showPass: 'የይለፍ ቃል አሳይ',
      hidePass: 'የይለፍ ቃል ደብቅ',
      rememberMe: 'በዚህ መሳሪያ ላይ አስታውሰኝ',
      forgotPass: 'እርዳታ ይፈልጋሉ?',
      loginBtn: 'ግባ',
      authenticating: 'በማረጋገጥ ላይ...',
      restrictedNotice: 'Enterprise Grade Security Active',
      supportTitle: 'የቴክኒክ ድጋፍ',
      supportDesc: 'የመግቢያ ችግር ካጋጠመዎት እባክዎ የዩኒቨርሲቲውን የIT ክፍል ያነጋግሩ።',
      close: 'ዝጋ',
      errorInvalid: 'የተሳሳተ የተጠቃሚ ስም ወይም የይለፍ ቃል።',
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
      const success = await login(username, password);
      if (!success) {
        setError(curr.errorInvalid);
      }
    } catch {
      setError(curr.errorSystem);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className={`min-h-screen w-full relative flex flex-col justify-between overflow-x-hidden bg-slate-950 text-slate-100 transition-colors duration-300 ${isRTL ? 'font-arabic' : 'font-sans'}`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Full-Screen Motion Video Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-slate-950">
        <video
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          className="w-full h-full object-cover scale-[1.01]"
          src="/assets/aistudio/motionsites-background-9c9750ac_751b87b1.mp4"
        />
        {/* Atmospheric Vignette & Brand Accent Scrim for Crisp Text Legibility */}
        <div className="absolute inset-0 bg-slate-950/40" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/65 via-slate-950/25 to-slate-950/75" />
        <div
          className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[55vw] h-[55vw] rounded-full blur-[140px] opacity-25"
          style={{ backgroundColor: theme.primaryColor }}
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
        <div className="w-full max-w-5xl mx-auto rounded-[28px] overflow-hidden border border-white/20 dark:border-slate-800 shadow-2xl shadow-black/60 backdrop-blur-xl bg-slate-950/60 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Pane: Seamless Institutional Showcase & Campus Backdrop */}
          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[560px] flex flex-col justify-between p-6 sm:p-8 lg:p-10 overflow-hidden bg-slate-900 text-start">
            {/* Edge-to-Edge Campus Photography */}
            <img
              src={campusHeroImg}
              alt={institutionName}
              className="absolute inset-0 w-full h-full object-cover scale-[1.01] transition-transform duration-700 hover:scale-105"
            />
            {/* Multi-Stop Editorial Scrim for Crisp Typography */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/40 to-slate-950/95 pointer-events-none" />
            <div
              className="absolute inset-0 opacity-20 mix-blend-soft-light pointer-events-none"
              style={{ backgroundColor: theme.primaryColor }}
            />

            {/* Top: Institutional Identity Lockup */}
            <div className="relative z-10 flex items-center gap-3.5">
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shadow-xl border border-white/25 overflow-hidden shrink-0"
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

            {/* Bottom: Institutional Title, Summary & Verified Session Strip */}
            <div className="relative z-10 mt-10 lg:mt-auto space-y-4">
              <div className="space-y-1.5">
                <p className="text-sm sm:text-base font-bold text-white leading-snug">
                  {curr.portalTitle}
                </p>
                <p className="text-xs sm:text-[13px] text-slate-200/90 leading-relaxed max-w-md">
                  {curr.institutionDesc}
                </p>
              </div>

              <div className="pt-3.5 border-t border-white/15 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] sm:text-xs text-slate-200 font-medium tabular-nums">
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

          {/* Right Pane: Seamlessly Joined Portal Authentication Form */}
          <div className="lg:col-span-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl flex flex-col justify-between border-t lg:border-t-0 lg:border-s border-white/15 dark:border-slate-800 transition-colors">
            {/* Crisp 1px-level Top Brand Accent */}
            <div
              className="h-1 w-full shrink-0"
              style={{ background: `linear-gradient(90deg, ${theme.primaryColor}, #4f46e5, #0ea5e9)` }}
            />

            {/* Card Header */}
            <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-slate-100 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-950/50">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  <Lock size={12} style={{ color: theme.primaryColor }} />
                  <span>{curr.gatewayBadge}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>SSL</span>
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {curr.signInTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed mt-1">
                {curr.signInDesc}
              </p>
            </div>

            {/* Card Body */}
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-center">
              {/* Error Banner */}
              {error && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in duration-200"
                >
                  <AlertCircle size={16} className="text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />
                  <p className="font-semibold leading-relaxed">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-start">
                {/* Username Input */}
                <div className="space-y-1.5">
                  <label htmlFor="username-input" className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                    {lang === 'so' ? (
                      <>
                        <span>Magaca Isticmaalaha</span>
                        <span className="hidden sm:inline text-slate-400 font-semibold"> (Username)</span>
                      </>
                    ) : (
                      curr.usernameLabel
                    )}
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 start-0 ps-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-slate-700 dark:group-focus-within:text-slate-200 transition-colors">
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
                      className="w-full h-11 ps-10 pe-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-700/90 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[var(--color-primary)] focus:bg-white dark:focus:bg-slate-950 transition-all"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="password-input" className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                      {lang === 'so' ? (
                        <>
                          <span>Furaha Sirta ah</span>
                          <span className="hidden sm:inline text-slate-400 font-semibold"> (Password)</span>
                        </>
                      ) : (
                        curr.passwordLabel
                      )}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowHelpModal(true)}
                      className="text-[11px] font-semibold transition-colors hover:underline cursor-pointer"
                      style={{ color: theme.primaryColor }}
                    >
                      {curr.forgotPass}
                    </button>
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 start-0 ps-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-slate-700 dark:group-focus-within:text-slate-200 transition-colors">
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
                      className="w-full h-11 ps-10 pe-11 rounded-xl bg-slate-50/80 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-700/90 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[var(--color-primary)] focus:bg-white dark:focus:bg-slate-950 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 end-0 pe-3.5 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors focus:outline-none cursor-pointer"
                      title={showPassword ? curr.hidePass : curr.showPass}
                      aria-label={showPassword ? curr.hidePass : curr.showPass}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 cursor-pointer"
                      style={{ accentColor: theme.primaryColor }}
                    />
                    <span>{curr.rememberMe}</span>
                  </label>
                </div>

                {/* Submit CTA Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 mt-2 rounded-xl active:scale-[0.99] text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer hover:brightness-105"
                  style={{
                    backgroundColor: theme.primaryColor,
                    boxShadow: `0 10px 22px -6px ${theme.primaryColor}66`
                  }}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin" />
                      <span className="text-xs uppercase tracking-wider font-semibold">{curr.authenticating}</span>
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
            <div className="px-6 sm:px-8 py-3.5 border-t border-slate-100 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-center gap-2 text-center">
              <ShieldCheck size={14} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
              <p className="text-[11px] font-semibold tracking-wide text-slate-600 dark:text-slate-300">
                {curr.restrictedNotice}
              </p>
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
