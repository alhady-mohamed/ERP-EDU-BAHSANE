import React from 'react';
import { useData } from '../services/dataService';
import { Building2, Layers, ArrowLeft, Moon, Sun, Monitor, ShieldCheck } from 'lucide-react';

export const PublicAcademics = ({ onBack }: { onBack: () => void }) => {
    const { faculties, theme, setThemeMode } = useData();

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 font-sans">
            {/* Nav Banner */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={onBack} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                            <ArrowLeft size={24} />
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-500/30">
                                E
                            </div>
                            <span className="font-black text-xl tracking-tight hidden sm:block">EduBahsane</span>
                            <span className="font-bold text-slate-400 mx-2 hidden sm:block">/</span>
                            <span className="font-bold text-indigo-600 dark:text-indigo-400">Academics</span>
                        </div>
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
                    </div>
                </div>
            </nav>

            <div className="pt-32 pb-24 max-w-7xl mx-auto px-6">
                <div className="text-center mb-16 animate-in slide-in-from-bottom-4 duration-700">
                    <h1 className="text-4xl md:text-5xl font-black mb-4">Academic Programs & Faculties</h1>
                    <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto text-lg">Explore our diverse range of faculties and the certified degree programs offered within our institution.</p>
                </div>

                <div className="grid grid-cols-1 gap-12">
                    {faculties.map((fac, i) => (
                        <div key={fac.id} className={`animate-in slide-in-from-bottom-8 duration-700 delay-${i * 100}`}>
                            <div className="flex items-center gap-4 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
                                <div className="w-14 h-14 bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                    <Building2 size={24} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black">{fac.name}</h2>
                                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{fac.code} Faculty</p>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {fac.programs.map((prog, idx) => (
                                    <div key={idx} className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all group">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl">
                                                <Layers size={20} />
                                            </div>
                                            <span className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full text-[10px] font-black uppercase tracking-widest">
                                                Degree Program
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-bold mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{prog.name}</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">A comprehensive ${prog.durationYears}-year program focusing on advanced concepts and practical applications in the field.</p>
                                        
                                        <div className="flex items-center justify-between text-xs font-medium text-slate-500 border-t border-slate-100 dark:border-slate-700/50 pt-4">
                                            <span>{prog.durationYears} Years Duration</span>
                                            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><ShieldCheck size={14}/> Certified</span>
                                        </div>
                                    </div>
                                ))}
                                {fac.programs.length === 0 && (
                                    <div className="col-span-full p-8 text-center text-slate-500 bg-slate-100 dark:bg-slate-800/50 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
                                        No active programs currently listed for this faculty.
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
