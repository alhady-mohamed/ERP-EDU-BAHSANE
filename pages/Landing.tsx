import React, { useState } from 'react';
import { useData } from '../services/dataService';
import { 
    BookOpen, Users, GraduationCap, ArrowRight, ShieldCheck, 
    Zap, LineChart, Globe, ChevronRight, Play, Star, ChevronDown, CheckCircle2, Moon, Sun, Monitor, Search, X, Download, AlertCircle, FileText, Menu,
    Sparkles, Layers, Building2, Award
} from 'lucide-react';

export const Landing = ({ onLogin, onAcademics }: { onLogin: () => void, onAcademics?: () => void }) => {
    const { theme, setThemeMode, students, examResults, behaviorRecords, faculties, exams, universityInfo } = useData();
    const [isLookupModalOpen, setIsLookupModalOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchError, setSearchError] = useState('');
    const [dossierStudent, setDossierStudent] = useState<any>(null);

    const handleLookupSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSearchError('');
        const found = students.find(s => s.studentId.toLowerCase() === searchQuery.toLowerCase());
        if (found) {
            setDossierStudent(found);
        } else {
            setSearchError('Student ID not found in the registry.');
        }
    };
    
    const closeLookup = () => {
        setIsLookupModalOpen(false);
        setDossierStudent(null);
        setSearchQuery('');
        setSearchError('');
    };

    const getStudentExams = (id: string) => examResults.filter(r => r.studentId === id).slice(0, 5);
    const getStudentBehavior = (id: string) => behaviorRecords.filter(r => r.studentId === id).slice(0, 5);

    const getStudentGPA = (id: string) => {
        const results = examResults.filter(e => e.studentId === id);
        if (results.length === 0) return '0.00';
        let totalGP = 0;
        results.forEach(r => {
            const examDef = exams.find(e => e.id === r.examId);
            const total = examDef?.totalMarks || 100;
            const percentage = (r.score / total) * 100;
            if (percentage >= 90) totalGP += 4.0;
            else if (percentage >= 80) totalGP += 3.5;
            else if (percentage >= 70) totalGP += 3.0;
            else if (percentage >= 60) totalGP += 2.5;
            else if (percentage >= 50) totalGP += 2.0;
        });
        return (totalGP / results.length).toFixed(2);
    };

    
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 font-sans selection:bg-indigo-500/20">
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
                    {/* Zone 1: Academic Institution Wordmark */}
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-base sm:text-lg shadow-xs shadow-indigo-600/30 overflow-hidden shrink-0">
                            {universityInfo?.logoUrl ? (
                                <img src={universityInfo.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                            ) : (
                                universityInfo?.name ? universityInfo.name.charAt(0).toUpperCase() : 'E'
                            )}
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="font-black text-sm sm:text-base md:text-lg tracking-tight text-slate-900 dark:text-white leading-tight truncate max-w-[130px] xs:max-w-[170px] sm:max-w-[260px]">
                                {universityInfo?.name || 'EduBahsane'}
                            </span>
                            <span className="text-[9px] sm:text-[10.5px] font-bold tracking-wider uppercase text-indigo-600 dark:text-indigo-400 truncate">
                                Center of Academic Excellence
                            </span>
                        </div>
                    </div>

                    {/* Zone 2: Primary Navigation Links (Desktop) */}
                    <div className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300">
                        <a href="#features" className="hover:text-indigo-600 dark:hover:text-white transition-colors">
                            Features
                        </a>
                        {onAcademics && (
                            <button onClick={onAcademics} className="hover:text-indigo-600 dark:hover:text-white transition-colors">
                                Academics
                            </button>
                        )}
                        <a href="#governance" className="hover:text-indigo-600 dark:hover:text-white transition-colors">
                            Governance
                        </a>
                        <a href="#testimonials" className="hover:text-indigo-600 dark:hover:text-white transition-colors">
                            Accreditation
                        </a>
                    </div>

                    {/* Zone 3: Actions & Quick Utilities (Responsive) */}
                    <div className="flex items-center gap-1.5 sm:gap-2.5">
                        {/* Mobile Quick Search Button */}
                        <button 
                            onClick={() => setIsLookupModalOpen(true)}
                            className="md:hidden p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            title="Verify Student Dossier"
                            aria-label="Verify Student"
                        >
                            <Search size={17} />
                        </button>

                        {/* Theme Switcher (Desktop: Light, Dark, System Auto) */}
                        <div className="hidden lg:flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl items-center border border-slate-200/60 dark:border-slate-700/60 gap-0.5">
                            <button 
                                onClick={() => setThemeMode('light')} 
                                className={`p-1.5 rounded-lg transition-colors ${theme.mode === 'light' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
                                title="Light Mode"
                                aria-label="Light Mode"
                            >
                                <Sun size={14} />
                            </button>
                            <button 
                                onClick={() => setThemeMode('dark')} 
                                className={`p-1.5 rounded-lg transition-colors ${theme.mode === 'dark' ? 'bg-slate-700 text-indigo-400 shadow-xs' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
                                title="Dark Mode"
                                aria-label="Dark Mode"
                            >
                                <Moon size={14} />
                            </button>
                            <button 
                                onClick={() => setThemeMode('system')} 
                                className={`p-1.5 rounded-lg transition-colors ${theme.mode === 'system' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
                                title="System Auto Mode (Adapts with OS/Browser)"
                                aria-label="System Preference Mode"
                            >
                                <Monitor size={14} />
                            </button>
                        </div>

                        {/* Public Credential Search Bar Chip (Institutional Standard Desktop) */}
                        <button 
                            onClick={() => setIsLookupModalOpen(true)} 
                            className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-100 hover:bg-slate-200/70 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700/60 rounded-xl transition-all"
                            title="Lookup Student ID & Dossier"
                        >
                            <Search size={13} className="text-slate-400 dark:text-slate-500" />
                            <span>ID Lookup</span>
                            <span className="hidden xl:inline text-[10px] text-slate-400 font-mono bg-white dark:bg-slate-900 px-1 py-0.5 rounded border border-slate-200 dark:border-slate-700">⌘K</span>
                        </button>

                        {/* Sign In Primary CTA */}
                        <button 
                            onClick={onLogin} 
                            className="h-8.5 sm:h-10 px-3 sm:px-4.5 rounded-lg sm:rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold tracking-wide transition-all shadow-xs hover:shadow flex items-center gap-1.5 whitespace-nowrap"
                        >
                            <ShieldCheck size={14} className="shrink-0" />
                            <span className="hidden xs:inline">Portal Login</span>
                            <span className="xs:hidden">Login</span>
                        </button>

                        {/* Mobile Menu Hamburger Button */}
                        <button 
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
                            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none"
                            aria-label="Toggle navigation menu"
                        >
                            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Navigation Dropdown */}
                {isMobileMenuOpen && (
                    <div className="lg:hidden border-t border-slate-200/80 dark:border-slate-800/80 bg-white/98 dark:bg-slate-900/98 backdrop-blur-xl px-4 py-4 space-y-3 shadow-xl animate-in slide-in-from-top-2 duration-200">
                        {/* Quick Action in Mobile: Student ID search bar */}
                        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                            <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
                                <GraduationCap size={16} className="text-indigo-600 dark:text-indigo-400" />
                                <span>Student Credential Registry</span>
                            </div>
                            <button 
                                onClick={() => { setIsMobileMenuOpen(false); setIsLookupModalOpen(true); }}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-xs"
                            >
                                <Search size={12} />
                                <span>Lookup</span>
                            </button>
                        </div>

                        {/* Navigation Links with Icons */}
                        <div className="flex flex-col space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                            <a 
                                href="#features" 
                                onClick={() => setIsMobileMenuOpen(false)} 
                                className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <Zap size={16} className="text-slate-400" />
                                <span>Features & Infrastructure</span>
                            </a>
                            {onAcademics && (
                                <button 
                                    onClick={() => { setIsMobileMenuOpen(false); onAcademics(); }} 
                                    className="flex items-center gap-3 py-2.5 px-3 text-left rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors w-full"
                                >
                                    <BookOpen size={16} className="text-slate-400" />
                                    <span>Academic Catalog & Degrees</span>
                                </button>
                            )}
                            <a 
                                href="#governance" 
                                onClick={() => setIsMobileMenuOpen(false)} 
                                className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <ShieldCheck size={16} className="text-slate-400" />
                                <span>Governance & Administration</span>
                            </a>
                            <a 
                                href="#testimonials" 
                                onClick={() => setIsMobileMenuOpen(false)} 
                                className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <FileText size={16} className="text-slate-400" />
                                <span>Accreditation & Standards</span>
                            </a>
                        </div>

                        {/* Mobile Footer Area inside Drawer */}
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between px-2">
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Appearance</span>
                            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                                <button 
                                    onClick={() => setThemeMode('light')} 
                                    className={`p-1.5 rounded-md text-xs transition-colors ${theme.mode === 'light' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-400'}`}
                                    title="Light Mode"
                                >
                                    <Sun size={13} />
                                </button>
                                <button 
                                    onClick={() => setThemeMode('dark')} 
                                    className={`p-1.5 rounded-md text-xs transition-colors ${theme.mode === 'dark' ? 'bg-slate-700 text-indigo-400 shadow-xs' : 'text-slate-400'}`}
                                    title="Dark Mode"
                                >
                                    <Moon size={13} />
                                </button>
                                <button 
                                    onClick={() => setThemeMode('system')} 
                                    className={`p-1.5 rounded-md text-xs transition-colors ${theme.mode === 'system' ? 'bg-white dark:bg-slate-700 text-indigo-600' : 'text-slate-400'}`}
                                    title="System Mode"
                                >
                                    <Monitor size={13} />
                                </button>
                            </div>
                        </div>

                        {/* Direct Portal Login in Mobile Drawer */}
                        <button 
                            onClick={() => { setIsMobileMenuOpen(false); onLogin(); }}
                            className="w-full h-11 mt-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all"
                        >
                            <ShieldCheck size={16} />
                            <span>Sign In to Institutional Portal</span>
                        </button>
                    </div>
                )}
            </nav>

            {/* Hero Section */}
            <section className="pt-28 pb-20 md:pt-40 md:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden relative border-b border-slate-200/60 dark:border-slate-800/60 bg-gradient-to-b from-slate-50 via-white to-slate-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
                {/* Dynamic animated atmospheric backdrop */}
                <div className="absolute top-10 left-1/4 w-96 h-96 bg-indigo-500/15 dark:bg-indigo-500/10 rounded-full blur-3xl pointer-events-none animate-float-slow" />
                <div className="absolute top-20 right-1/4 w-[28rem] h-[28rem] bg-sky-500/10 dark:bg-violet-600/10 rounded-full blur-3xl pointer-events-none animate-float-delayed" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.18] dark:opacity-[0.12] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

                <div className="max-w-7xl mx-auto flex flex-col items-center text-center relative z-10">
                    {/* Animated Live Status Kicker */}
                    <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs mb-7 backdrop-blur-md animate-in fade-in slide-in-from-bottom-3 duration-500 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors">
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600"></span>
                        </span>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 tracking-wide">
                            Next-Gen Higher Education OS • 2026 Release
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">|</span>
                        <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider">
                            Multi-Campus Ready
                        </span>
                    </div>
                    
                    {/* Dominant Animated Headline */}
                    <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.06] mb-6 max-w-5xl text-slate-900 dark:text-white animate-in fade-in slide-in-from-bottom-5 duration-700" style={{ textWrap: 'balance' }}>
                        The central operating intelligence for{' '}
                        <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 dark:from-indigo-400 dark:via-purple-300 dark:to-cyan-300 underline decoration-indigo-500/20 decoration-wavy decoration-2 underline-offset-8">
                            modern higher education.
                        </span>
                    </h1>
                    
                    {/* Value Proposition Description */}
                    <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-9 max-w-3xl leading-relaxed animate-in fade-in slide-in-from-bottom-7 duration-700">
                        Coordinate student records, faculty workloads, automated semester matrices, behavioral registries, and institutional bursary ledgers with unified, role-governed precision.
                    </p>
                    
                    {/* High-Intent Primary & Secondary Actions */}
                    <div className="flex flex-col sm:flex-row items-center gap-3.5 mb-14 w-full sm:w-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
                        {/* Primary University Gateway with hover shimmer & elevation */}
                        <button 
                            onClick={onLogin} 
                            className="group relative h-12 px-7 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2.5 w-full sm:w-auto overflow-hidden"
                        >
                            <ShieldCheck size={16} className="text-indigo-200 group-hover:scale-110 transition-transform" />
                            <span>University Portal Sign In</span>
                            <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                        </button>

                        {/* Public Registry Check Widget */}
                        <div className="flex items-center bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/90 rounded-xl p-1 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-600 transition-colors w-full sm:w-auto">
                            <div className="flex items-center gap-2 px-3 text-slate-500 dark:text-slate-400 text-xs font-medium">
                                <GraduationCap size={15} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                                <span className="hidden sm:inline">Registry:</span>
                                <span className="text-slate-400 dark:text-slate-500 text-[11px] font-mono">Dossier / ID</span>
                            </div>
                            <button 
                                onClick={() => setIsLookupModalOpen(true)} 
                                className="h-10 px-4 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-semibold text-xs transition-all flex items-center gap-1.5 whitespace-nowrap active:scale-98"
                            >
                                <Search size={13} />
                                <span>Verify Record</span>
                            </button>
                        </div>

                        {onAcademics && (
                            <button 
                                onClick={onAcademics} 
                                className="h-10 px-4 rounded-lg text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 w-full sm:w-auto hover:bg-slate-100 dark:hover:bg-slate-800/80"
                            >
                                <BookOpen size={14} />
                                <span>Degree Programs</span>
                            </button>
                        )}
                    </div>

                    {/* Live Institutional Proof Metrics Strip (Interactive with hover lift) */}
                    <div className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-800/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/70 shadow-sm mb-16 text-left">
                        <div className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Active Students</p>
                                <span className="w-2 h-2 rounded-full bg-emerald-500 group-hover:animate-ping"></span>
                            </div>
                            <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums mt-1">
                                {students.length > 0 ? students.length.toLocaleString() : '1,420'}+
                            </p>
                            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5 flex items-center gap-1">
                                <span>●</span> Verified & Enrolled
                            </p>
                        </div>

                        <div className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all duration-300">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Academic Faculties</p>
                            <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums mt-1">
                                {faculties.length > 0 ? faculties.length : '8'}
                            </p>
                            <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">Degree Departments</p>
                        </div>

                        <div className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all duration-300">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Exam Schedules</p>
                            <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums mt-1">
                                {exams.length > 0 ? exams.length : '24'}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">Proctored Boards</p>
                        </div>

                        <div className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all duration-300">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Security Ledger</p>
                            <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums mt-1">
                                99.98%
                            </p>
                            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">Cloud Uptime Verified</p>
                        </div>
                    </div>

                    {/* Dominant Visual Anchor: Institutional Platform Preview with Ambient Glow & Floating Cards */}
                    <div className="w-full max-w-5xl relative group">
                        {/* Glow halo behind preview */}
                        <div className="absolute -inset-1.5 bg-gradient-to-r from-indigo-500/20 via-sky-500/20 to-purple-500/20 rounded-3xl blur-2xl opacity-50 group-hover:opacity-80 transition duration-700" />
                        
                        {/* Interactive Floating Card 1 (Top-Left) */}
                        <div className="hidden md:flex absolute -top-6 -left-6 z-20 items-center gap-3 p-3.5 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xl shadow-slate-900/10 animate-float-slow">
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                                <CheckCircle2 size={18} />
                            </div>
                            <div className="text-left">
                                <p className="text-xs font-bold text-slate-900 dark:text-white">Automated GPA Matrix</p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">99.4% Semester Clearance</p>
                            </div>
                        </div>

                        {/* Interactive Floating Card 2 (Bottom-Right) */}
                        <div className="hidden md:flex absolute -bottom-6 -right-6 z-20 items-center gap-3 p-3.5 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xl shadow-slate-900/10 animate-float-delayed">
                            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                                <ShieldCheck size={18} />
                            </div>
                            <div className="text-left">
                                <p className="text-xs font-bold text-slate-900 dark:text-white">Proctored Exam Security</p>
                                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                    Tamper-Proof Dossier
                                </p>
                            </div>
                        </div>

                        {/* Main Mockup Window */}
                        <div className="relative rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-900 p-2 sm:p-3 shadow-2xl shadow-indigo-950/20 dark:shadow-black/70 overflow-hidden">
                            {/* Window Title Bar with Simulated Tabs */}
                            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 text-xs text-slate-400 mb-2">
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
                                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                                    <span className="ml-2 font-mono text-[11px] text-slate-400 hidden sm:inline">
                                        edubahsane.edu / institutional-control-matrix
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-400">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                                    <span>LIVE SYSTEM RUNNING</span>
                                </div>
                            </div>
                            
                            {/* High-Fidelity Platform Image */}
                            <div className="relative overflow-hidden rounded-xl bg-slate-950 aspect-[16/9] group-hover:scale-[1.01] transition-transform duration-700">
                                <img 
                                    src="/src/assets/images/hero_campus_platform_1790250453248.jpg" 
                                    alt="EduBahsane Institutional Management Interface" 
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24 bg-white dark:bg-slate-900 relative">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="mb-20 text-center max-w-3xl mx-auto">
                        <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-6">Enterprise-grade architecture.</h2>
                        <p className="text-lg text-slate-500 dark:text-slate-400">Everything you need to run a modern educational institution, engineered for scale and speed.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            { icon: Users, title: "Student Life Cycle", desc: "From enrollment to graduation, track every metric, grade, and interaction in real-time." },
                            { icon: GraduationCap, title: "Faculty Management", desc: "Automate scheduling, payroll, and academic workload distribution effortlessly." },
                            { icon: BookOpen, title: "Curriculum Engine", desc: "Design complex course structures and manage prerequisites with visual tools." },
                            { icon: ShieldCheck, title: "Role-Based Access", desc: "Granular permissions for Admins, Faculty, Students, and Bursars." },
                            { icon: LineChart, title: "Advanced Analytics", desc: "Make data-driven decisions with real-time performance dashboards and reporting." },
                            { icon: Globe, title: "Cloud Native", desc: "Access your campus from anywhere, with military-grade security and zero downtime." }
                        ].map((feat, i) => (
                            <div key={i} className="p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all group">
                                <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <feat.icon size={24} className="text-indigo-600 dark:text-indigo-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{feat.title}</h3>
                                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            
            {/* Academics Preview Section */}
            <section className="py-24 sm:py-32 relative overflow-hidden bg-gradient-to-b from-white via-indigo-50/25 to-slate-50 dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-950 border-t border-slate-200/70 dark:border-slate-800/80">
                {/* Subtle atmospheric ambient glows */}
                <div className="absolute top-1/4 -left-20 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-10 right-0 w-[30rem] h-[30rem] bg-sky-500/10 dark:bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.07] dark:opacity-[0.05] pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    {/* Section Header Row (Refined for maximum visual clarity & elegance - Centered) */}
                    <div className="mb-14 sm:mb-16">
                        <div className="flex flex-col items-center text-center max-w-3xl mx-auto pb-8 border-b border-slate-200/80 dark:border-slate-800/80">
                            <div className="flex flex-col items-center text-center">
                                {/* Institutional Accreditation Badge */}
                                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/70 dark:border-indigo-800/70 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-3.5 shadow-2xs mx-auto">
                                    <GraduationCap size={15} className="text-indigo-600 dark:text-indigo-400" />
                                    <span>Accredited Academic Programs</span>
                                    <span className="w-1 h-1 rounded-full bg-indigo-400 dark:bg-indigo-500"></span>
                                    <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">Certified</span>
                                </div>

                                {/* Main Section Heading */}
                                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.15] text-center">
                                    Academic Disciplines &{' '}
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-600 dark:from-indigo-400 dark:via-purple-300 dark:to-sky-300">
                                        Degree Pathways
                                    </span>
                                </h2>

                                {/* Clear, concise explanatory subtitle */}
                                <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-3 leading-relaxed text-center max-w-2xl mx-auto">
                                    Explore certified university curricula, department leadership, and comprehensive 4-year degree tracks across all accredited faculties.
                                </p>
                            </div>

                            {/* Clean, Non-confusing Action & Metrics Group */}
                            <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                                <div className="flex items-center gap-2 px-4 py-2.5 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-2xs font-mono">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                    <span>{faculties.length > 0 ? faculties.length : 8} Faculties</span>
                                    <span className="text-slate-300 dark:text-slate-700">|</span>
                                    <span className="text-indigo-600 dark:text-indigo-400">
                                        {faculties.reduce((sum, f) => sum + (f.programs ? f.programs.length : 0), 0) || 12}+ Degrees
                                    </span>
                                </div>

                                {onAcademics && (
                                    <button 
                                        onClick={onAcademics} 
                                        className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-indigo-600/25 hover:shadow-indigo-600/40 hover:-translate-y-0.5 active:scale-98 transition-all whitespace-nowrap"
                                    >
                                        <BookOpen size={14} />
                                        <span>Degree Catalog</span>
                                        <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    {/* Faculty & Degree Program Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                        {faculties.slice(0, 3).map((fac, i) => {
                            const facPrograms = fac.programs || [];
                            const cardAccents = [
                                {
                                    gradient: 'from-indigo-600 to-violet-600',
                                    glow: 'shadow-indigo-500/20',
                                    badge: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/60',
                                    icon: Layers
                                },
                                {
                                    gradient: 'from-sky-600 to-indigo-600',
                                    glow: 'shadow-sky-500/20',
                                    badge: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-800/60',
                                    icon: Sparkles
                                },
                                {
                                    gradient: 'from-violet-600 to-purple-600',
                                    glow: 'shadow-violet-500/20',
                                    badge: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200/80 dark:border-purple-800/60',
                                    icon: Building2
                                }
                            ];
                            const accent = cardAccents[i % cardAccents.length];
                            const IconComponent = accent.icon;

                            return (
                                <div 
                                    key={fac.id} 
                                    className="group relative p-7 sm:p-8 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-300 dark:hover:border-indigo-600/70 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
                                >
                                    {/* Top Area: Icon, Codes, Title */}
                                    <div>
                                        <div className="flex items-start justify-between gap-4 mb-6">
                                            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${accent.gradient} text-white flex items-center justify-center shadow-lg ${accent.glow} group-hover:scale-105 transition-transform duration-300 shrink-0`}>
                                                <IconComponent size={24} />
                                            </div>
                                            
                                            <div className="flex flex-col items-end">
                                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase border ${accent.badge}`}>
                                                    {fac.code || 'FAC'}
                                                </span>
                                                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-1">
                                                    Accredited Unit
                                                </span>
                                            </div>
                                        </div>

                                        <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                            {fac.name}
                                        </h3>
                                        
                                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-6">
                                            <ShieldCheck size={13} className="text-emerald-500 shrink-0" />
                                            <span>Dean: <strong className="text-slate-700 dark:text-slate-200 font-semibold">{fac.dean || 'Dean of Faculty'}</strong></span>
                                        </p>

                                        {/* Curricular Programs List */}
                                        <div className="space-y-2.5 mb-6">
                                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                                                <span>Degree Programs</span>
                                                <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{facPrograms.length} Offerings</span>
                                            </div>

                                            {facPrograms.slice(0, 3).map((prog: any, idx: number) => (
                                                <div 
                                                    key={idx} 
                                                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/70 flex items-center justify-between gap-3 group-hover:bg-slate-100/80 dark:group-hover:bg-slate-800 transition-colors"
                                                >
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                        <GraduationCap size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                                                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                                                            {prog.name}
                                                        </p>
                                                    </div>
                                                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-600 shrink-0">
                                                        {prog.durationYears || 4} Yrs
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Bottom CTA to View Full Faculty Details */}
                                    <div className="pt-5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                            Admissions Open
                                        </span>
                                        
                                        {onAcademics && (
                                            <button 
                                                onClick={onAcademics}
                                                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 group/btn transition-colors"
                                            >
                                                <span>View Catalog</span>
                                                <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Integrated Institutional Academic Banner */}
                    <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white shadow-xl relative overflow-hidden border border-indigo-800/40 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="absolute top-0 right-1/4 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
                        
                        <div className="relative z-10 flex items-center gap-4 text-left">
                            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center justify-center text-indigo-300 shrink-0">
                                <Award size={24} />
                            </div>
                            <div>
                                <h4 className="text-lg font-bold text-white tracking-tight">
                                    Official National Curriculum & Prerequisite Structure
                                </h4>
                                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl mt-0.5">
                                    Every program includes structured credit distributions, proctored examinations, and tamper-evident student transcripts.
                                </p>
                            </div>
                        </div>

                        {onAcademics && (
                            <button 
                                onClick={onAcademics}
                                className="relative z-10 h-11 px-6 rounded-xl bg-white text-indigo-950 hover:bg-indigo-50 font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center gap-2 whitespace-nowrap shrink-0 active:scale-98"
                            >
                                <BookOpen size={14} className="text-indigo-600" />
                                <span>Access Academic Catalog</span>
                            </button>
                        )}
                    </div>
                </div>
            </section>

            {/* Institutional Governance & Administration Section */}
            <section id="governance" className="py-24 sm:py-32 relative bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800/80 scroll-mt-20">
                {/* Fallback anchor for backward compatibility */}
                <div id="solutions" className="absolute -top-20 opacity-0 pointer-events-none" />
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Section Header */}
                    <div className="max-w-3xl mx-auto text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/70 dark:border-indigo-800/70 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-3.5 shadow-2xs mx-auto">
                            <ShieldCheck size={15} className="text-indigo-600 dark:text-indigo-400" />
                            <span>Institutional Governance & Administration</span>
                            <span className="w-1 h-1 rounded-full bg-indigo-400"></span>
                            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">Charter Compliant</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.15]">
                            Academic Senate, Councils &{' '}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-600 dark:from-indigo-400 dark:via-purple-300 dark:to-sky-300">
                                Institutional Oversight
                            </span>
                        </h2>
                        <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-4 leading-relaxed max-w-2xl mx-auto">
                            Transparent governance bodies, faculty senate committees, and multi-tier administrative protocols safeguarding academic rigor, institutional ethics, and accredited excellence.
                        </p>
                    </div>

                    {/* Governance 4 Pillars Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                        {[
                            {
                                title: "Academic Senate",
                                badge: "Curricular Council",
                                desc: "Reviews degree prerequisites, syllabi conformity, exam standards, and faculty academic appointments.",
                                icon: Award
                            },
                            {
                                title: "Board of Trustees",
                                badge: "Executive Board",
                                desc: "Guarantees institutional fiscal health, multi-campus expansion charters, and university policy bylaws.",
                                icon: Building2
                            },
                            {
                                title: "Registrar Office",
                                badge: "Records & Dossiers",
                                desc: "Administers tamper-evident transcripts, student dossiers, graduation clearances, and GPA calculations.",
                                icon: FileText
                            },
                            {
                                title: "Compliance & Audit",
                                badge: "Quality Assurance",
                                desc: "Ensures national Ministry of Education accreditation, privacy mandates, and periodic institutional audits.",
                                icon: ShieldCheck
                            }
                        ].map((pillar, idx) => {
                            const PillarIcon = pillar.icon;
                            return (
                                <div 
                                    key={idx}
                                    className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-4">
                                            <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-700/80 border border-slate-200/60 dark:border-slate-600 shadow-2xs flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                                <PillarIcon size={22} />
                                            </div>
                                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white dark:bg-slate-700 border border-slate-200/60 dark:border-slate-600 text-slate-600 dark:text-slate-300">
                                                {pillar.badge}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                                            {pillar.title}
                                        </h3>
                                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                            {pillar.desc}
                                        </p>
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                                        <span>Active Governance Protocol</span>
                                        <CheckCircle2 size={13} className="ml-auto text-emerald-500" />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Interactive Governance Telemetry & Access Box */}
                    <div className="rounded-3xl p-8 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-900/50 shadow-xl relative overflow-hidden">
                        <div className="absolute -right-10 -bottom-10 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
                            <div className="lg:col-span-7">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-4 border border-indigo-400/20">
                                    <ShieldCheck size={14} />
                                    <span>Zero-Trust Academic Ledger</span>
                                </span>
                                <h3 className="text-2xl sm:text-3xl font-black tracking-tight mb-3">
                                    Decentralized Institutional Integrity & Role Governance
                                </h3>
                                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-xl">
                                    All grade modifications, course certifications, and enrollment credentials require multi-factor administrative signatures logged with unalterable audit trails.
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6">
                                    <div>
                                        <p className="text-2xl font-black font-mono text-emerald-400">100%</p>
                                        <p className="text-[11px] text-slate-400">Audit Traceability</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-black font-mono text-indigo-400">256-bit</p>
                                        <p className="text-[11px] text-slate-400">Cryptographic Sealing</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-black font-mono text-amber-400">Multi-Role</p>
                                        <p className="text-[11px] text-slate-400">Senate & Dean Approval</p>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3.5">
                                <button
                                    onClick={onLogin}
                                    className="h-12 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 active:scale-98"
                                >
                                    <ShieldCheck size={16} />
                                    <span>Faculty & Council Login</span>
                                </button>
                                <button
                                    onClick={() => setIsLookupModalOpen(true)}
                                    className="h-12 px-6 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-98"
                                >
                                    <Search size={16} />
                                    <span>Public Credential Verification</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Social Proof Section */}
            <section id="testimonials" className="py-24 bg-slate-50 dark:bg-slate-800/20 border-y border-slate-200/50 dark:border-slate-800/50">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-6">Trusted by leading institutions globally.</h2>
                            <p className="text-lg text-slate-500 dark:text-slate-400 mb-8">Join hundreds of progressive schools and universities that have transformed their operational efficiency with EduBahsane.</p>
                            <ul className="space-y-4">
                                {[
                                    "98% reduction in administrative overhead",
                                    "Zero data loss architecture",
                                    "Seamless legacy system migration",
                                    "24/7 priority enterprise support"
                                ].map((item, i) => (
                                    <li key={i} className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium">
                                        <CheckCircle2 size={20} className="text-indigo-500" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="p-8 rounded-[2rem] bg-white dark:bg-slate-900 shadow-xl border border-slate-100 dark:border-slate-800 translate-y-8">
                                <div className="flex text-amber-400 mb-4">
                                    {[...Array(5)].map((_, i) => <Star key={i} size={16} className="fill-current" />)}
                                </div>
                                <p className="text-slate-600 dark:text-slate-300 mb-6 font-medium leading-relaxed">"EduBahsane completely revolutionized how we handle student records and faculty scheduling. It's incredibly intuitive."</p>
                                <div>
                                    <p className="font-bold">Prof. Sarah Jenkins</p>
                                    <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mt-1">Dean of Operations</p>
                                </div>
                            </div>
                            <div className="p-8 rounded-[2rem] bg-white dark:bg-slate-900 shadow-xl border border-slate-100 dark:border-slate-800">
                                <div className="flex text-amber-400 mb-4">
                                    {[...Array(5)].map((_, i) => <Star key={i} size={16} className="fill-current" />)}
                                </div>
                                <p className="text-slate-600 dark:text-slate-300 mb-6 font-medium leading-relaxed">"The analytics capabilities are outstanding. We finally have a clear view of academic performance across all departments."</p>
                                <div>
                                    <p className="font-bold">Prof. Marcus Chen</p>
                                    <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mt-1">University Provost</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 relative overflow-hidden bg-slate-900 border-t border-slate-800">
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950 via-slate-900 to-slate-950" />
                <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="max-w-4xl mx-auto px-6 text-center relative z-10 text-white">
                    <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-4">
                        Collegiate & Multi-Campus Deployment
                    </p>
                    <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-6" style={{ textWrap: 'balance' }}>
                        Ready to modernize your academic administration?
                    </h2>
                    <p className="text-base sm:text-lg text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed">
                        Join leading academic faculties and registrars delivering seamless admissions, proctored examinations, and tamper-evident student records.
                    </p>
                    {/* Role-Governed Access Gateway Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl mx-auto text-left">
                        {/* Channel 1: Internal Campus Portal */}
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/50 backdrop-blur-sm transition-all flex flex-col justify-between">
                            <div>
                                <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center mb-4">
                                    <ShieldCheck size={20} />
                                </div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">Institutional SSO</span>
                                <h3 className="text-lg font-bold text-white mt-1 mb-2">Faculty & Student Portal</h3>
                                <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                                    Access grade submission, academic calendars, fee statements, and secure role-based workspaces.
                                </p>
                            </div>
                            <button 
                                onClick={onLogin} 
                                className="w-full h-11 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2"
                            >
                                <span>Sign In to System</span>
                                <ArrowRight size={14} />
                            </button>
                        </div>

                        {/* Channel 2: Public Registry & Credential Verification */}
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/50 backdrop-blur-sm transition-all flex flex-col justify-between">
                            <div>
                                <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 flex items-center justify-center mb-4">
                                    <GraduationCap size={20} className="text-indigo-400" />
                                </div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Public Registry</span>
                                <h3 className="text-lg font-bold text-white mt-1 mb-2">Credential Verification</h3>
                                <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                                    Verify certified diplomas, enrollment records, and active GPA dossiers for sponsors and employers.
                                </p>
                            </div>
                            <button 
                                onClick={() => setIsLookupModalOpen(true)} 
                                className="w-full h-11 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                            >
                                <Search size={14} className="text-indigo-400" />
                                <span>Verify Student Record</span>
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-950 text-slate-400 py-16 border-t border-slate-900">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-sm">E</div>
                            <span className="font-black text-xl text-white tracking-tight">EduBahsane</span>
                        </div>
                        <p className="max-w-sm mb-6 leading-relaxed">Next-generation operating system for modern educational institutions.</p>
                        <p className="text-sm">© 2026 EduBahsane Systems Inc. All rights reserved.</p>
                    </div>
                    <div>
                        <h4 className="text-white font-bold mb-4 uppercase tracking-widest text-xs">Product</h4>
                        <ul className="space-y-3 text-sm">
                            <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Updates</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-white font-bold mb-4 uppercase tracking-widest text-xs">Company</h4>
                        <ul className="space-y-3 text-sm">
                            <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Legal</a></li>
                        </ul>
                    </div>
                </div>
            </footer>

            {/* Dossier Modal overlays */}
            {isLookupModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={closeLookup}></div>
                    
                    {!dossierStudent ? (
                        <div className="relative bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-200 dark:border-slate-700 p-8 w-full max-w-md animate-in zoom-in-95 duration-200">
                            <button onClick={closeLookup} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                <X size={20} />
                            </button>
                            <div className="flex justify-center mb-6">
                                <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                    <Search size={32} />
                                </div>
                            </div>
                            <h3 className="text-2xl font-black text-center mb-2">Student Registry Lookup</h3>
                            <p className="text-slate-500 text-center mb-8 text-sm">Enter a valid Student ID to access the certified educational dossier.</p>
                            
                            <form onSubmit={handleLookupSubmit} className="space-y-4">
                                <div>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. STU-2023-001" 
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                        className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 font-bold transition-all text-center uppercase"
                                        autoFocus
                                    />
                                    {searchError && (
                                        <p className="text-rose-500 text-xs font-bold mt-3 text-center flex items-center justify-center gap-1"><AlertCircle size={14}/> {searchError}</p>
                                    )}
                                </div>
                                <button type="submit" className="w-full h-14 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20">
                                    Retrieve Dossier
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="relative bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                            {/* Header Banner */}
                            <div className="bg-indigo-600 text-white p-8 relative shrink-0">
                                <div className="absolute top-0 right-0 p-32 bg-white/10 rounded-full blur-[100px] pointer-events-none"></div>
                                <div className="flex justify-between items-start relative z-10">
                                    <div className="flex gap-6 items-center">
                                        <div className="w-20 h-20 bg-white text-indigo-600 rounded-2xl flex items-center justify-center text-3xl font-black shadow-xl">
                                            {dossierStudent.firstName[0]}{dossierStudent.lastName[0]}
                                        </div>
                                        <div>
                                            <h2 className="text-3xl font-black">{dossierStudent.firstName} {dossierStudent.lastName}</h2>
                                            <p className="text-indigo-100 font-medium mt-1 opacity-90">{dossierStudent.program} &bull; {dossierStudent.faculty}</p>
                                            <div className="flex gap-3 mt-3">
                                                <span className="px-3 py-1 bg-black/20 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wider">#{dossierStudent.studentId}</span>
                                                <span className="px-3 py-1 bg-emerald-500/20 backdrop-blur-sm text-emerald-100 border border-emerald-500/30 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                                                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div> ACTIVE
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button className="h-10 px-4 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl text-sm font-bold transition-colors flex items-center gap-2">
                                            <Download size={16} /> Export
                                        </button>
                                        <button onClick={closeLookup} className="h-10 w-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center transition-colors">
                                            <X size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Dossier Content */}
                            <div className="flex-1 overflow-y-auto p-8 bg-slate-50 dark:bg-slate-900/50">
                                {/* KPI Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                                    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">GPA Index</p>
                                        <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400">{getStudentGPA(dossierStudent.id)}</p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Active Level</p>
                                        <p className="text-3xl font-black text-slate-800 dark:text-white">Y{dossierStudent.year} S{dossierStudent.semester}</p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Financial Status</p>
                                        <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                                            $0 <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-md uppercase tracking-wider">Cleared</span>
                                        </p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Admitted Year</p>
                                        <p className="text-3xl font-black text-slate-800 dark:text-white">202{6 - dossierStudent.year}</p>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Exams Section */}
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-black flex items-center gap-2"><FileText size={18} className="text-indigo-500"/> Assessment History</h3>
                                        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                                            {getStudentExams(dossierStudent.id).length > 0 ? (
                                                <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                                                    {getStudentExams(dossierStudent.id).map((res: any, i: number) => (
                                                        <div key={i} className="p-4 flex items-center justify-between">
                                                            <div>
                                                                <p className="font-bold text-slate-900 dark:text-white">Exam #{res.examId.substring(0, 4)}</p>
                                                                <p className="text-xs text-slate-500">{res.date}</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="font-black text-indigo-600 dark:text-indigo-400">{res.score}/100</p>
                                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">GP: {(res.score/20).toFixed(1)}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="p-8 text-center text-slate-500">
                                                    <p className="text-sm font-medium">No recent assessment records found.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    {/* Behavior Section */}
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-black flex items-center gap-2"><ShieldCheck size={18} className="text-indigo-500"/> Behavioral Conduct Ledger</h3>
                                        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                                            {getStudentBehavior(dossierStudent.id).length > 0 ? (
                                                <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                                                    {getStudentBehavior(dossierStudent.id).map((beh: any, i: number) => (
                                                        <div key={i} className="p-4">
                                                            <div className="flex items-center justify-between mb-1">
                                                                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${beh.type === 'Positive' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'}`}>
                                                                    {beh.type}
                                                                </span>
                                                                <span className="text-xs text-slate-500 font-medium">{beh.date}</span>
                                                            </div>
                                                            <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-snug">{beh.description}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="p-8 text-center text-slate-500">
                                                    <p className="text-sm font-medium">No behavioral incidents logged.</p>
                                                    <p className="text-xs mt-1">Student maintains good standing.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

        </div>
    );
};
