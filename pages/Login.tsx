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
  Building2,
  FileCheck,
  Headphones,
  Sparkles
} from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';
import { ThemeDropdown } from '../components/ThemeDropdown';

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

  const institutionName = (universityInfo?.name && universityInfo.name.trim() !== '' && universityInfo.name !== 'University Name')
    ? universityInfo.name
    : 'EduBahsane';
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
      forgotPass: 'Ma illowday furahaaga sirta ah?',
      loginBtn: 'ACCESS LOGIN',
      authenticating: 'Waa la xaqiijinayaa...',
      restrictedNotice: 'Nidaam sugan: Waxaa u fasaxan kaliya shaqaalaha iyo maamulka jaamacadda ee ogolaanshaha haysta.',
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
      restrictedNotice: 'Protected by national higher-education data compliance standards and 256-bit SSL encryption.',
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
      restrictedNotice: 'هذا النظام مخصص حصرياً للموظفين والكوادر الإدارية المصرح لهم.',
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
      restrictedNotice: 'ይህ ስርዓት ለተፈቀደላቸው የዩኒቨርሲቲ ሰራተኞች ብቻ የተዘጋጀ ነው።',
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
          <LanguageSelector />
          <ThemeDropdown />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 overflow-hidden">
        
        {/* Ambient Center Glow */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] sm:w-[580px] h-[380px] sm:h-[580px] rounded-full blur-[110px] pointer-events-none -z-10 animate-pulse duration-1000 opacity-60 dark:opacity-100" 
          style={{ background: `radial-gradient(circle, ${theme.primaryColor}25 0%, transparent 70%)` }}
        />

        {/* Decorative Constellation Stars (Exact match to portal reference) */}
        <div 
          className="absolute top-12 right-[8%] sm:right-[15%] pointer-events-none animate-pulse duration-700 opacity-50 dark:opacity-80"
          style={{ color: `${theme.primaryColor}55` }}
        >
          <svg className="w-16 h-16 sm:w-22 sm:h-22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
          </svg>
        </div>
        <div 
          className="absolute top-6 right-[5%] sm:right-[11%] pointer-events-none opacity-60 dark:opacity-80"
          style={{ color: `${theme.primaryColor}66` }}
        >
          <svg className="w-7 h-7 animate-ping" style={{ animationDuration: '4s' }} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
          </svg>
        </div>

        {/* Left Side Ambient Sparkle & Depth */}
        <div 
          className="absolute bottom-20 left-[7%] sm:left-[14%] pointer-events-none animate-pulse delay-500 opacity-40 dark:opacity-70"
          style={{ color: `${theme.primaryColor}40` }}
        >
          <svg className="w-12 h-12 sm:w-16 sm:h-16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
          </svg>
        </div>
        <div 
          className="absolute bottom-36 left-[5%] sm:left-[10%] pointer-events-none opacity-50 dark:opacity-75"
          style={{ color: `${theme.primaryColor}44` }}
        >
          <svg className="w-6 h-6 animate-pulse delay-1000" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
          </svg>
        </div>

        {/* Ambient Subtle Twinkling Dust */}
        <div 
          className="absolute top-1/4 left-[22%] w-2 h-2 rounded-full blur-[1px] animate-ping opacity-60 dark:opacity-100" 
          style={{ animationDuration: '4.5s', backgroundColor: theme.primaryColor }} 
        />
        <div 
          className="absolute top-2/3 right-[24%] w-2.5 h-2.5 rounded-full blur-[1px] animate-pulse delay-700 opacity-60 dark:opacity-100" 
          style={{ backgroundColor: theme.primaryColor }} 
        />
        <div 
          className="absolute top-1/3 right-[28%] w-1.5 h-1.5 rounded-full animate-ping opacity-60 dark:opacity-100" 
          style={{ animationDuration: '6s', backgroundColor: theme.primaryColor }} 
        />

        {/* Content Container */}
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center space-y-7 sm:space-y-8 relative z-10">
          
          {/* Top Header Section: Institutional Brand & Welcome (Headers Sare) */}
          <div className="text-center flex flex-col items-center space-y-3 max-w-xl px-4">
            {/* University Emblem Icon with Glow */}
            <div className="relative group">
              <div 
                className="absolute -inset-1.5 rounded-3xl blur-md opacity-40 dark:opacity-50 group-hover:opacity-85 transition-opacity duration-500 animate-pulse" 
                style={{ backgroundColor: theme.primaryColor }}
              />
              <div 
                className="relative w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl border border-white/20 overflow-hidden"
                style={{ backgroundColor: theme.primaryColor, boxShadow: `0 10px 25px -4px ${theme.primaryColor}66` }}
              >
                {institutionLogo ? (
                  <img src={institutionLogo} alt={institutionName} className="w-full h-full object-cover" />
                ) : (
                  <GraduationCap size={32} className="text-white" />
                )}
              </div>
            </div>

            {/* University Brand Title & Subtitle */}
            <div className="space-y-1">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white flex items-center justify-center gap-2">
                <span>{institutionName}</span>
              </h1>
              <p className="text-xs sm:text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5" style={{ color: theme.primaryColor }}>
                <Sparkles size={12} className="shrink-0" style={{ color: theme.primaryColor }} />
                <span>{curr.subTitle}</span>
                <Sparkles size={12} className="shrink-0" style={{ color: theme.primaryColor }} />
              </p>
            </div>
          </div>

          {/* Middle Section: Centered Secure Login Card with Ambient Aura (Qaybta Login ee Dhexe) */}
          <div className="w-full max-w-md mx-auto relative group">
            {/* Card Ambient Glow Aura */}
            <div 
              className="absolute -inset-1 rounded-[32px] blur-xl opacity-40 dark:opacity-60 group-hover:opacity-80 transition-opacity duration-500 -z-10" 
              style={{ background: `radial-gradient(ellipse at center, ${theme.primaryColor}40 0%, transparent 75%)` }}
            />

            <div className="relative rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-2xl shadow-slate-200/60 dark:shadow-slate-950/80 backdrop-blur-xl transition-colors">
              
              {/* Card Header: Clean & Centered */}
              <div className="mb-6 text-center space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {curr.signInTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
                  {curr.signInDesc}
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
                  <AlertCircle size={16} className="text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />
                  <p className="font-semibold leading-relaxed">{error}</p>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4 text-start">
                
                {/* Username Input */}
                <div className="space-y-1.5">
                  <label htmlFor="username-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {curr.usernameLabel}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 start-0 ps-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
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
                      className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:bg-white dark:focus:bg-slate-950 transition-all"
                    />
                  </div>
                </div>

                {/* Password Input with Show/Hide Toggle */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="password-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {curr.passwordLabel}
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
                  <div className="relative">
                    <div className="absolute inset-y-0 start-0 ps-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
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
                      className="w-full ps-10 pe-11 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:bg-white dark:focus:bg-slate-950 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 end-0 pe-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors focus:outline-none cursor-pointer"
                      title={showPassword ? curr.hidePass : curr.showPass}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors">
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

                {/* Quick Demo Credentials */}
                <div className="pt-2 pb-0.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 mb-1.5 font-semibold">
                    <span>{curr.quickDemo}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('admin');
                        setPassword('admin');
                        setError('');
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100/90 hover:bg-slate-200/90 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200/80 dark:border-slate-700/80 transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.primaryColor }} />
                      <span>{curr.adminRole}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('registrar');
                        setPassword('password');
                        setError('');
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100/90 hover:bg-slate-200/90 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200/80 dark:border-slate-700/80 transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                      <span>{curr.registrarRole}</span>
                    </button>
                  </div>
                </div>

                {/* Submit CTA Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 mt-3 rounded-2xl active:scale-[0.99] text-white font-bold text-xs sm:text-[13px] uppercase tracking-wider transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer hover:opacity-95"
                  style={{ 
                    backgroundColor: theme.primaryColor,
                    boxShadow: `0 10px 25px -4px ${theme.primaryColor}66`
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

              {/* Bottom Notice */}
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-center gap-2 text-center text-slate-500 dark:text-slate-400">
                <ShieldCheck size={14} className="shrink-0" style={{ color: theme.primaryColor }} />
                <p className="text-xs leading-normal">
                  {curr.restrictedNotice}
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Section: Trust & Operations Pillars (Cards Hoose) */}
          <div className="w-full max-w-3xl mx-auto space-y-3 sm:space-y-4">
            <div className="hidden sm:grid sm:grid-cols-3 gap-3.5">
              <div className="hidden sm:block p-4 rounded-2xl bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-sm shadow-2xs space-y-1.5 text-center sm:text-start transition-colors">
                <div className="w-8 h-8 mx-auto sm:mx-0 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${theme.primaryColor}18`, color: theme.primaryColor }}>
                  <FileCheck size={16} />
                </div>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">{curr.feature1Title}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">{curr.feature1Desc}</p>
              </div>

              <div className="hidden sm:block p-4 rounded-2xl bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-sm shadow-2xs space-y-1.5 text-center sm:text-start transition-colors">
                <div className="w-8 h-8 mx-auto sm:mx-0 rounded-xl bg-sky-500/15 flex items-center justify-center text-sky-600 dark:text-sky-400">
                  <Building2 size={16} />
                </div>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">{curr.feature2Title}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">{curr.feature2Desc}</p>
              </div>

              <div className="hidden sm:block p-4 rounded-2xl bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-sm shadow-2xs space-y-1.5 text-center sm:text-start transition-colors">
                <div className="w-8 h-8 mx-auto sm:mx-0 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck size={16} />
                </div>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">{curr.feature3Title}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">{curr.feature3Desc}</p>
              </div>
            </div>

            {/* Academic Session Meta Bar */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-1 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.primaryColor }} />
                <span>{curr.academicYear}: <strong className="text-slate-700 dark:text-slate-300">2025/2026</strong></span>
              </span>
              <span>·</span>
              <span>{curr.semester}</span>
              <span>·</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 size={13} /> HEC & ISO Verified
              </span>
            </div>
          </div>

        </div>
      </main>

      {/* Footer Minimal Bar */}
      <footer className="relative z-20 w-full border-t border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md px-4 sm:px-8 py-3 text-center text-xs text-slate-500 dark:text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 transition-colors">
        <p>© {new Date().getFullYear()} EduBahsane Higher Education System. All rights reserved.</p>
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
