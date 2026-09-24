import React, { useState, useMemo } from 'react';
import { useData } from '../services/dataService';
import { 
    Building2, Layers, ArrowLeft, Moon, Sun, Monitor, ShieldCheck, 
    Search, X, GraduationCap, ArrowRight, Download, AlertCircle, 
    FileText, CheckCircle2, BookOpen, Clock, Calendar, Users, 
    Sparkles, Compass, Menu, HelpCircle, Mail, Phone, Zap
} from 'lucide-react';

interface PublicAcademicsProps {
    onBack: () => void;
    onLogin?: () => void;
}

export const PublicAcademics: React.FC<PublicAcademicsProps> = ({ onBack, onLogin }) => {
    const { faculties, courses, students, exams, examResults, behaviorRecords, theme, setThemeMode, universityInfo } = useData();

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFacultyId, setSelectedFacultyId] = useState<string>('all');
    const [selectedProgram, setSelectedProgram] = useState<any | null>(null);

    // ID Lookup Modal States
    const [isLookupModalOpen, setIsLookupModalOpen] = useState(false);
    const [idSearchQuery, setIdSearchQuery] = useState('');
    const [idSearchError, setIdSearchError] = useState('');
    const [dossierStudent, setDossierStudent] = useState<any>(null);

    // Total degree programs count across all faculties
    const totalProgramsCount = useMemo(() => {
        return faculties.reduce((acc, f) => acc + (f.programs ? f.programs.length : 0), 0);
    }, [faculties]);

    // Filtered faculties and programs based on search and selected faculty
    const filteredFaculties = useMemo(() => {
        return faculties.map(fac => {
            const matchesFacultyFilter = selectedFacultyId === 'all' || fac.id === selectedFacultyId;
            if (!matchesFacultyFilter) return null;

            const filteredPrograms = (fac.programs || []).filter(prog => {
                if (!searchQuery.trim()) return true;
                const query = searchQuery.toLowerCase();
                return prog.name.toLowerCase().includes(query) ||
                    fac.name.toLowerCase().includes(query) ||
                    fac.code.toLowerCase().includes(query);
            });

            // If filtering by search query and no programs match, but faculty name matches, show all programs
            if (filteredPrograms.length === 0 && searchQuery.trim() && fac.name.toLowerCase().includes(searchQuery.toLowerCase())) {
                return fac;
            }

            if (filteredPrograms.length === 0 && searchQuery.trim()) {
                return null;
            }

            return {
                ...fac,
                programs: filteredPrograms
            };
        }).filter(Boolean) as typeof faculties;
    }, [faculties, selectedFacultyId, searchQuery]);

    // Student Lookup Functions
    const handleLookupSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIdSearchError('');
        const found = students.find(s => s.studentId.toLowerCase() === idSearchQuery.toLowerCase().trim());
        if (found) {
            setDossierStudent(found);
        } else {
            setIdSearchError('Student ID not found in the institutional registry.');
        }
    };
    
    const closeLookup = () => {
        setIsLookupModalOpen(false);
        setDossierStudent(null);
        setIdSearchQuery('');
        setIdSearchError('');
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
            {/* Navigation Header (Synchronized with Landing Portal) */}
            <nav className="fixed top-0 w-full z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
                    {/* Zone 1: Academic Institution Wordmark */}
                    <div 
                        onClick={onBack}
                        className="flex items-center gap-2.5 sm:gap-3 min-w-0 cursor-pointer group"
                        title="Return to Main Portal"
                        role="button"
                        tabIndex={0}
                    >
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-base sm:text-lg shadow-xs shadow-indigo-600/30 overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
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
                        <button onClick={onBack} className="hover:text-indigo-600 dark:hover:text-white transition-colors">
                            Features
                        </button>
                        <button 
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
                            className="text-indigo-600 dark:text-white font-semibold transition-colors"
                        >
                            Academics
                        </button>
                        <button 
                            onClick={() => {
                                onBack();
                                setTimeout(() => {
                                    const el = document.getElementById('governance');
                                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                                }, 50);
                            }} 
                            className="hover:text-indigo-600 dark:hover:text-white transition-colors"
                        >
                            Governance
                        </button>
                        <button onClick={onBack} className="hover:text-indigo-600 dark:hover:text-white transition-colors">
                            Accreditation
                        </button>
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
                        {onLogin && (
                            <button 
                                onClick={onLogin} 
                                className="h-8.5 sm:h-10 px-3 sm:px-4.5 rounded-lg sm:rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold tracking-wide transition-all shadow-xs hover:shadow flex items-center gap-1.5 whitespace-nowrap"
                            >
                                <ShieldCheck size={14} className="shrink-0" />
                                <span className="hidden xs:inline">Portal Login</span>
                                <span className="xs:hidden">Login</span>
                            </button>
                        )}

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
                        {/* Quick Action: Student ID Search */}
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
                            <button 
                                onClick={() => { setIsMobileMenuOpen(false); onBack(); }} 
                                className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left w-full"
                            >
                                <Zap size={16} className="text-slate-400" />
                                <span>Features & Infrastructure</span>
                            </button>
                            <button 
                                onClick={() => { setIsMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
                                className="flex items-center gap-3 py-2.5 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold text-left w-full"
                            >
                                <BookOpen size={16} className="text-indigo-600 dark:text-indigo-400" />
                                <span>Academic Catalog & Degrees</span>
                            </button>
                            <button 
                                onClick={() => { 
                                    setIsMobileMenuOpen(false); 
                                    onBack(); 
                                    setTimeout(() => {
                                        const el = document.getElementById('governance');
                                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                                    }, 50);
                                }} 
                                className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left w-full"
                            >
                                <ShieldCheck size={16} className="text-slate-400" />
                                <span>Governance & Administration</span>
                            </button>
                            <button 
                                onClick={() => { setIsMobileMenuOpen(false); onBack(); }} 
                                className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left w-full"
                            >
                                <FileText size={16} className="text-slate-400" />
                                <span>Accreditation & Standards</span>
                            </button>
                        </div>

                        {/* Appearance Switcher */}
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

                        {/* Sign in Button */}
                        {onLogin && (
                            <button 
                                onClick={() => { setIsMobileMenuOpen(false); onLogin(); }}
                                className="w-full h-11 mt-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all"
                            >
                                <ShieldCheck size={16} />
                                <span>Sign In to Institutional Portal</span>
                            </button>
                        )}
                    </div>
                )}
            </nav>

            {/* Academic Hero Banner */}
            <div className="relative pt-28 pb-16 md:pt-40 md:pb-20 border-b border-slate-200/70 dark:border-slate-800/80 bg-gradient-to-b from-slate-100/80 via-white to-slate-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 overflow-hidden">
                {/* Background atmospheric blobs */}
                <div className="absolute top-10 right-1/4 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-5 left-1/4 w-96 h-96 bg-sky-500/10 dark:bg-sky-600/5 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.12] dark:opacity-[0.08] pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    {/* Live Kicker */}
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs mb-6 backdrop-blur-md">
                        <GraduationCap size={15} className="text-indigo-600 dark:text-indigo-400" />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Certified Curriculum Directory • 2026/2027 Academic Year
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">|</span>
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                            Accredited
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-slate-900 dark:text-white mb-5 leading-tight" style={{ textWrap: 'balance' }}>
                        Academic Faculties & <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-sky-600 dark:from-indigo-400 dark:to-sky-300">Degree Programs</span>
                    </h1>
                    
                    <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-base sm:text-lg mb-10 leading-relaxed">
                        Explore certified degree disciplines, department faculty chairmanships, and structured graduation requirements approved under the national academic standard.
                    </p>

                    {/* Integrated Search and Filter Controls */}
                    <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 p-2 sm:p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-indigo-950/5 dark:shadow-black/40 flex flex-col sm:flex-row items-center gap-2 mb-8">
                        <div className="relative flex-1 w-full">
                            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input 
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by degree title, faculty, or code (e.g. Computer Science, CS, BBA)..."
                                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 border border-slate-200/70 dark:border-slate-700/60 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                            />
                            {searchQuery && (
                                <button 
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md"
                                >
                                    <X size={15} />
                                </button>
                            )}
                        </div>

                        {selectedFacultyId !== 'all' && (
                            <button 
                                onClick={() => setSelectedFacultyId('all')} 
                                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline px-3 py-2 shrink-0"
                            >
                                Reset Filters
                            </button>
                        )}
                    </div>

                    {/* Faculty Quick Filter Pills */}
                    <div className="flex flex-wrap items-center justify-center gap-2 max-w-4xl mx-auto">
                        <button
                            onClick={() => setSelectedFacultyId('all')}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                                selectedFacultyId === 'all'
                                    ? 'bg-indigo-600 text-white shadow-xs'
                                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                            }`}
                        >
                            All Faculties ({faculties.length})
                        </button>
                        {faculties.map(fac => (
                            <button
                                key={fac.id}
                                onClick={() => setSelectedFacultyId(fac.id)}
                                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                                    selectedFacultyId === fac.id
                                        ? 'bg-indigo-600 text-white shadow-xs'
                                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                                }`}
                            >
                                <span>{fac.code}</span>
                                <span className="opacity-70 text-[10px]">({fac.programs ? fac.programs.length : 0})</span>
                            </button>
                        ))}
                    </div>

                    {/* Academic Performance Strip */}
                    <div className="mt-12 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 p-4 bg-white/70 dark:bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-200/70 dark:border-slate-700/60 shadow-xs text-left">
                        <div className="p-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Faculties</span>
                            <p className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-0.5">{faculties.length}</p>
                            <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">Autonomous Boards</span>
                        </div>
                        <div className="p-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Degree Programs</span>
                            <p className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-0.5">{totalProgramsCount}</p>
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Bachelors & Masters</span>
                        </div>
                        <div className="p-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Curriculum Units</span>
                            <p className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-0.5">{courses.length || '38'}+</p>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Accredited Modules</span>
                        </div>
                        <div className="p-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Accreditation</span>
                            <p className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-0.5">Grade A+</p>
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">HEC Certified</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Academic Content Area */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {filteredFaculties.length === 0 ? (
                    <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 max-w-xl mx-auto">
                        <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-950/50 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto mb-4">
                            <HelpCircle size={26} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Matching Degree Programs</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                            We couldn't find any programs matching "{searchQuery}". Please check your spelling or reset the faculty filters.
                        </p>
                        <button 
                            onClick={() => { setSearchQuery(''); setSelectedFacultyId('all'); }}
                            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition-colors"
                        >
                            View All Programs
                        </button>
                    </div>
                ) : (
                    <div className="space-y-16">
                        {filteredFaculties.map((fac) => {
                            const facultyCoursesCount = courses.filter(c => c.faculty === fac.name || c.faculty === fac.code).length;

                            return (
                                <div key={fac.id} className="scroll-mt-28" id={`faculty-${fac.id}`}>
                                    {/* Faculty Division Card Banner */}
                                    <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                                                <Building2 size={30} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-[10px] font-mono font-bold tracking-wider uppercase">
                                                        {fac.code}
                                                    </span>
                                                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                        <ShieldCheck size={13} /> Active Division
                                                    </span>
                                                </div>
                                                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                                                    {fac.name}
                                                </h2>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-3">
                                                    <span><strong>Dean:</strong> {fac.dean || 'Office of Academic Dean'}</span>
                                                    <span>•</span>
                                                    <span><strong>Curriculum Units:</strong> {facultyCoursesCount > 0 ? facultyCoursesCount : 'Modular'} Subjects</span>
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 self-stretch md:self-auto justify-between md:justify-end border-t md:border-t-0 border-slate-100 dark:border-slate-800 pt-4 md:pt-0">
                                            <div className="text-right">
                                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Offered Programs</p>
                                                <p className="text-xl font-black text-indigo-600 dark:text-indigo-400 font-mono">
                                                    {fac.programs.length} Degrees
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Programs Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {fac.programs.map((prog, idx) => {
                                            const totalSemesters = (prog.durationYears || 4) * (prog.semestersPerYear || 2);

                                            return (
                                                <div 
                                                    key={idx} 
                                                    className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-xl hover:border-indigo-300 dark:hover:border-indigo-600 transition-all flex flex-col justify-between group"
                                                >
                                                    <div>
                                                        <div className="flex justify-between items-start mb-4">
                                                            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                                                                <Layers size={18} />
                                                            </div>
                                                            <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-[10px] font-bold uppercase tracking-wider border border-slate-200/60 dark:border-slate-700/60">
                                                                Bachelor's Degree
                                                            </span>
                                                        </div>

                                                        <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">
                                                            {prog.name}
                                                        </h3>

                                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                                                            A comprehensive {prog.durationYears}-year undergraduate curriculum designed with rigorous theoretical grounding, laboratory research, and practical industrial exposure.
                                                        </p>

                                                        {/* Program Highlights */}
                                                        <div className="space-y-2 mb-6 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                                                            <div className="flex items-center justify-between">
                                                                <span className="flex items-center gap-1.5 text-slate-400">
                                                                    <Clock size={13} /> Duration
                                                                </span>
                                                                <span className="font-bold text-slate-800 dark:text-slate-200">{prog.durationYears} Academic Years</span>
                                                            </div>
                                                            <div className="flex items-center justify-between">
                                                                <span className="flex items-center gap-1.5 text-slate-400">
                                                                    <Calendar size={13} /> Structure
                                                                </span>
                                                                <span className="font-bold text-slate-800 dark:text-slate-200">{totalSemesters} Semesters</span>
                                                            </div>
                                                            <div className="flex items-center justify-between">
                                                                <span className="flex items-center gap-1.5 text-slate-400">
                                                                    <ShieldCheck size={13} /> Accreditation
                                                                </span>
                                                                <span className="font-bold text-emerald-600 dark:text-emerald-400">Tamper-Proof Ledger</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                                                        <button 
                                                            onClick={() => setSelectedProgram({ ...prog, facultyName: fac.name, facultyCode: fac.code, dean: fac.dean })}
                                                            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                                                        >
                                                            <span>Curriculum Matrix</span>
                                                            <ArrowRight size={13} />
                                                        </button>

                                                        {onLogin && (
                                                            <button 
                                                                onClick={onLogin}
                                                                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold text-[11px] transition-colors"
                                                            >
                                                                Portal Apply
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        {fac.programs.length === 0 && (
                                            <div className="col-span-full p-8 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800">
                                                No active degree programs currently enrolled under this faculty board.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Program Details Modal */}
            {selectedProgram && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedProgram(null)} />
                    <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 w-full max-w-xl animate-in zoom-in-95 duration-200 z-10 max-h-[90vh] overflow-y-auto">
                        <button 
                            onClick={() => setSelectedProgram(null)}
                            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            <X size={20} />
                        </button>

                        <div className="flex items-center gap-2 mb-3">
                            <span className="px-2.5 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono font-bold text-xs uppercase">
                                {selectedProgram.facultyCode}
                            </span>
                            <span className="text-xs text-slate-500">{selectedProgram.facultyName}</span>
                        </div>

                        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
                            {selectedProgram.name}
                        </h3>

                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                            This bachelor's curriculum follows a rigorous {selectedProgram.durationYears}-year matrix ({selectedProgram.durationYears * (selectedProgram.semestersPerYear || 2)} semesters), preparing candidates for industry leadership, scientific research, and professional licensure.
                        </p>

                        <div className="grid grid-cols-2 gap-3 mb-6">
                            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Duration</span>
                                <p className="text-base font-black text-slate-900 dark:text-white">{selectedProgram.durationYears} Academic Years</p>
                            </div>
                            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Graduation Semesters</span>
                                <p className="text-base font-black text-slate-900 dark:text-white">{selectedProgram.durationYears * (selectedProgram.semestersPerYear || 2)} Semesters</p>
                            </div>
                            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Faculty Chair / Dean</span>
                                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{selectedProgram.dean || 'Academic Board'}</p>
                            </div>
                            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Degree Certification</span>
                                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">National Accreditation</p>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <button 
                                onClick={() => setSelectedProgram(null)}
                                className="px-4 py-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-white text-xs font-bold"
                            >
                                Close Window
                            </button>
                            {onLogin && (
                                <button 
                                    onClick={() => { setSelectedProgram(null); onLogin(); }}
                                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
                                >
                                    <ShieldCheck size={14} />
                                    <span>Access Admissions via Portal</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Admissions & Governance Fast-Track Banner */}
            <section className="py-20 bg-slate-900 border-t border-slate-800 relative overflow-hidden text-white">
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950 via-slate-900 to-slate-950" />
                <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-indigo-300 text-xs font-semibold mb-6 border border-white/10">
                        <Sparkles size={14} />
                        <span>Admissions, Transfer Credits & Academic Advising</span>
                    </div>

                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-5" style={{ textWrap: 'balance' }}>
                        Ready to begin your academic journey with {universityInfo?.name || 'EduBahsane'}?
                    </h2>

                    <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base mb-10 leading-relaxed">
                        Submit online applications, review course syllabi, verify enrollment clearances, or sign in to your departmental student workspace.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        {onLogin && (
                            <button 
                                onClick={onLogin} 
                                className="h-12 px-7 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 w-full sm:w-auto justify-center"
                            >
                                <ShieldCheck size={16} />
                                <span>Sign In to Student Portal</span>
                                <ArrowRight size={14} />
                            </button>
                        )}
                        <button 
                            onClick={() => setIsLookupModalOpen(true)}
                            className="h-12 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 w-full sm:w-auto justify-center"
                        >
                            <Search size={14} className="text-indigo-400" />
                            <span>Verify Graduate Record</span>
                        </button>
                        <button 
                            onClick={onBack}
                            className="h-12 px-5 rounded-xl text-slate-400 hover:text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                        >
                            <span>Back to Campus Overview</span>
                        </button>
                    </div>
                </div>
            </section>

            {/* Institutional Standard Footer */}
            <footer className="bg-slate-950 text-slate-400 py-16 border-t border-slate-900">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-sm">
                                {universityInfo?.name ? universityInfo.name.charAt(0).toUpperCase() : 'E'}
                            </div>
                            <span className="font-black text-xl text-white tracking-tight">
                                {universityInfo?.name || 'EduBahsane'}
                            </span>
                        </div>
                        <p className="max-w-sm mb-6 leading-relaxed text-sm">
                            Next-generation operating system for modern educational institutions, accrediting multi-campus faculties, academic boards, and tamper-evident student registries.
                        </p>
                        <p className="text-xs text-slate-500">
                            © {new Date().getFullYear()} {universityInfo?.name || 'EduBahsane Systems'}. All institutional rights reserved.
                        </p>
                    </div>
                    <div>
                        <h4 className="text-white font-bold mb-4 uppercase tracking-widest text-xs">Academic Governance</h4>
                        <ul className="space-y-3 text-sm">
                            <li><button onClick={onBack} className="hover:text-white transition-colors text-left">Campus Overview</button></li>
                            <li><a href="#faculties" className="hover:text-white transition-colors">Degree Catalog</a></li>
                            <li><button onClick={() => setIsLookupModalOpen(true)} className="hover:text-white transition-colors text-left">Student Verification</button></li>
                            <li>{onLogin && <button onClick={onLogin} className="hover:text-white transition-colors text-left">Faculty Portal Login</button>}</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-white font-bold mb-4 uppercase tracking-widest text-xs">Compliance & Standards</h4>
                        <ul className="space-y-3 text-sm">
                            <li><span className="text-slate-400">HEC Accreditation Grade A+</span></li>
                            <li><span className="text-slate-400">ISO 27001 Certified Security</span></li>
                            <li><span className="text-slate-400">Tamper-Proof Dossier Ledger</span></li>
                            <li><span className="text-slate-400">Data Protection Framework</span></li>
                        </ul>
                    </div>
                </div>
            </footer>

            {/* Dossier Modal Overlay (Synchronized with Landing verification) */}
            {isLookupModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={closeLookup} />
                    
                    {!dossierStudent ? (
                        <div className="relative bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-200 dark:border-slate-700 p-8 w-full max-w-md animate-in zoom-in-95 duration-200 z-10">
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
                                        value={idSearchQuery}
                                        onChange={e => setIdSearchQuery(e.target.value)}
                                        className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 font-bold transition-all text-center uppercase"
                                        autoFocus
                                    />
                                    {idSearchError && (
                                        <p className="text-rose-500 text-xs font-bold mt-3 text-center flex items-center justify-center gap-1">
                                            <AlertCircle size={14}/> {idSearchError}
                                        </p>
                                    )}
                                </div>
                                <button type="submit" className="w-full h-14 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20">
                                    Retrieve Dossier
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="relative bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 z-10">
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
                                                    {getStudentBehavior(dossierStudent.id).map((rec: any, i: number) => (
                                                        <div key={i} className="p-4 flex items-center justify-between">
                                                            <div>
                                                                <p className="font-bold text-slate-900 dark:text-white">{rec.title}</p>
                                                                <p className="text-xs text-slate-500">{rec.date}</p>
                                                            </div>
                                                            <div>
                                                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                                                                    rec.severity === 'Critical' ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' :
                                                                    rec.severity === 'Major' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                                                                    'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
                                                                }`}>
                                                                    {rec.severity}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="p-8 text-center text-slate-500">
                                                    <p className="text-sm font-medium">Clear behavioral record. Zero violations.</p>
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
