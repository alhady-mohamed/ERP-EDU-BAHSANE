import React, { useState } from 'react';
import { useData } from '../services/dataService';
import { 
    BookOpen, Users, GraduationCap, ArrowRight, ShieldCheck, 
    Zap, LineChart, Globe, ChevronRight, Play, Star, ChevronDown, CheckCircle2, Moon, Sun, Monitor, Search, X, Download, AlertCircle, FileText
} from 'lucide-react';

export const Landing = ({ onLogin, onAcademics }: { onLogin: () => void, onAcademics?: () => void }) => {
    const { theme, setThemeMode, students, examResults, behaviorRecords, faculties, exams } = useData();
    const [isLookupModalOpen, setIsLookupModalOpen] = useState(false);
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
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 font-sans selection:bg-indigo-500/30">
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-500/30">
                            E
                        </div>
                        <span className="font-black text-xl tracking-tight">EduBahsane</span>
                    </div>
                    <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600 dark:text-slate-300">
                        <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Features</a>
                        <a href="#solutions" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Solutions</a>
                        <a href="#testimonials" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Testimonials</a>
                        {onAcademics && (
                            <button onClick={onAcademics} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Academics</button>
                        )}
                    </div>
                    <div className="flex items-center gap-4">

                        <div className="hidden sm:flex bg-slate-100 dark:bg-slate-800 p-1 rounded-full items-center">
                            <button 
                                onClick={() => setThemeMode('light')} 
                                className={`p-1.5 rounded-full transition-all ${theme.mode === 'light' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                title="Light Mode"
                            >
                                <Sun size={14} />
                            </button>
                            <button 
                                onClick={() => setThemeMode('dark')} 
                                className={`p-1.5 rounded-full transition-all ${theme.mode === 'dark' ? 'bg-slate-700 text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                                title="Dark Mode"
                            >
                                <Moon size={14} />
                            </button>
                            <button 
                                onClick={() => setThemeMode('system')} 
                                className={`p-1.5 rounded-full transition-all ${theme.mode === 'system' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                                title="System Preference"
                            >
                                <Monitor size={14} />
                            </button>
                        </div>

                        <button onClick={onLogin} className="text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-indigo-600 transition-colors px-4 py-2">
                            Sign In
                        </button>
                        <button onClick={onLogin} className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-2.5 rounded-full text-sm font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center gap-2 group">
                            Get Started
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/10 dark:bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />
                
                <div className="max-w-7xl mx-auto flex flex-col items-center text-center relative z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-widest mb-8 border border-indigo-100 dark:border-indigo-800/50 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <Star size={14} className="fill-indigo-600 dark:fill-indigo-400" />
                        The Future of Education Management
                    </div>
                    
                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[1.1] mb-8 max-w-5xl animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100 text-slate-900 dark:text-white">
                        Manage your institution with <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-500">absolute precision.</span>
                    </h1>
                    
                    <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-12 max-w-2xl leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
                        A unified platform to orchestrate students, faculty, academics, and administrative workflows. Built for high-performance educational ecosystems.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row items-center gap-4 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
                        <button onClick={() => setIsLookupModalOpen(true)} className="h-14 px-8 rounded-full bg-indigo-600 text-white font-bold text-sm shadow-xl shadow-indigo-600/20 hover:shadow-2xl hover:shadow-indigo-600/40 hover:-translate-y-1 transition-all flex items-center gap-2 group w-full sm:w-auto justify-center">
                            Access Portal
                            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                        <button onClick={onLogin} className="h-14 px-8 rounded-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-sm shadow-md border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-lg transition-all flex items-center gap-2 w-full sm:w-auto justify-center group">
                            <Play size={18} className="text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform" />
                            Watch Demo
                        </button>
                    </div>

                    {/* Dashboard Preview Mockup */}
                    <div className="mt-20 w-full max-w-6xl relative animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-50 dark:from-slate-900 to-transparent z-10 bottom-0 h-1/2 pointer-events-none translate-y-1/2" />
                        <div className="rounded-[2rem] border border-slate-200/50 dark:border-slate-700/50 bg-white/50 dark:bg-slate-800/50 p-2 shadow-2xl backdrop-blur-xl ring-1 ring-slate-900/5 dark:ring-white/10">
                            <img 
                                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=2000" 
                                alt="Platform Dashboard Preview" 
                                className="rounded-[1.5rem] border border-slate-100 dark:border-slate-700 w-full object-cover aspect-[16/9] opacity-90 sepia-[.1] hue-rotate-15 contrast-[1.05]"
                            />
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
            <section className="py-24 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
                        <div className="max-w-2xl">
                            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-6">World-class academic programs.</h2>
                            <p className="text-lg text-slate-500 dark:text-slate-400">Discover our certified degree programs across various disciplines, designed to shape the leaders of tomorrow.</p>
                        </div>
                        {onAcademics && (
                            <button onClick={onAcademics} className="shrink-0 h-12 px-6 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold text-sm shadow-sm hover:shadow-md transition-all flex items-center gap-2 group">
                                View All Academics
                                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {faculties.slice(0, 3).map((fac) => {
                            const facPrograms = fac.programs || [];
                            return (
                                <div key={fac.id} className="p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex flex-col h-full hover:shadow-xl hover:-translate-y-1 transition-all">
                                    <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-6">
                                        <BookOpen size={20} />
                                    </div>
                                    <h3 className="text-2xl font-bold mb-2">{fac.name}</h3>
                                    <p className="text-sm font-bold text-indigo-500 uppercase tracking-widest mb-6">{fac.code} Faculty</p>
                                    
                                    <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-700">
                                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{facPrograms.length} active programs</p>
                                        <div className="space-y-3">
                                            {facPrograms.slice(0, 2).map((prog: any, idx: number) => (
                                                <div key={idx} className="flex items-start gap-3">
                                                    <div className="mt-1"><GraduationCap size={14} className="text-slate-400" /></div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{prog.name}</p>
                                                        <p className="text-xs text-slate-500">{prog.durationYears} Years &bull; Degree</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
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
            <section className="py-32 relative overflow-hidden">
                <div className="absolute inset-0 bg-indigo-600" />
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
                <div className="max-w-4xl mx-auto px-6 text-center relative z-10 text-white">
                    <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-6">Ready to transform your campus?</h2>
                    <p className="text-xl text-indigo-100 mb-10 max-w-2xl mx-auto">Get access to the most powerful educational management platform today.</p>
                    <button onClick={onLogin} className="h-16 px-10 rounded-full bg-white text-indigo-900 font-black text-lg shadow-2xl hover:scale-105 transition-all flex items-center gap-3 mx-auto group">
                        Enter the Portal
                        <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform text-indigo-500" />
                    </button>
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
