import React, { useState, useEffect } from 'react';
import { useData } from '../services/dataService';
import { COLOR_PRESETS } from '../constants';
import { Moon, Sun, Check, Camera, User, Mail, Briefcase, Save, Lock, Image as ImageIcon, Globe, LifeBuoy, MessageCircle, FileText, HelpCircle } from 'lucide-react';
import { Button } from '../components/ui';

export const Settings = () => {
  const { theme, setThemeMode, setPrimaryColor, setSystemLanguage, userProfile, updateUserProfile, hasPower, isLandingPageEnabled, setLandingPageEnabled } = useData();
  const [showToggleToast, setShowToggleToast] = useState(false);
  const [formData, setFormData] = useState(userProfile);
  const [isSaved, setIsSaved] = useState(false);

  // Security Check: Only Administrators (MANAGEMENT power) can change registry identity (Name/Email)
  const canEditIdentityMetadata = hasPower('MANAGEMENT');

  useEffect(() => {
    setFormData(userProfile);
  }, [userProfile]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Simulate file upload with ObjectURL for demo purposes
      const url = URL.createObjectURL(file);
      setFormData(prev => ({ ...prev, avatarUrl: url }));
    }
  };


  const handleToggleLanding = () => {
    if (!hasPower('MANAGEMENT')) return;
    setLandingPageEnabled(!isLandingPageEnabled);
    setShowToggleToast(true);
    setTimeout(() => setShowToggleToast(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const languages = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'so', label: 'Somali', native: 'Soomaali' },
    { code: 'ar', label: 'Arabic', native: 'العربية' },
    { code: 'am', label: 'Amharic', native: 'አማርኛ' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Profile & Identity Section */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-slate-700">
        <div className="flex justify-between items-center mb-8">
           <div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Identity Management</h3>
              <p className="text-xs text-gray-500 font-medium italic">Configure your institutional presence</p>
           </div>
           {!canEditIdentityMetadata && (
              <div className="flex items-center gap-2 px-3 py-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/40 rounded-full">
                 <Lock size={12} className="text-amber-600" />
                 <span className="text-[9px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-400">Identity Verified</span>
              </div>
           )}
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Profile Picture Section - ALLOWED FOR USER */}
          <div className="flex flex-col sm:flex-row items-center gap-8 p-6 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
            <div className="relative group cursor-pointer">
              <div className="w-28 h-28 rounded-3xl overflow-hidden border-4 border-white dark:border-slate-800 shadow-xl transition-transform group-hover:scale-105 duration-300">
                <img src={formData.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
              </div>
              <label className="absolute inset-0 flex flex-col items-center justify-center bg-indigo-600/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all cursor-pointer rounded-3xl text-white">
                <Camera size={28} className="mb-1" />
                <span className="text-[9px] font-black uppercase tracking-widest">Update Photo</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
            </div>
            <div className="flex-1 text-center sm:text-left space-y-2">
               <div className="flex items-center justify-center sm:justify-start gap-2">
                  <ImageIcon size={14} className="text-indigo-500" />
                  <h4 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider">Visual Branding</h4>
               </div>
               <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed max-w-sm">
                  Customize your system avatar. This photo will be visible to students and fellow administrators. 
                  <span className="block mt-1 font-bold text-indigo-600 dark:text-indigo-400">Square images (1:1) recommended.</span>
               </p>
            </div>
          </div>

          {/* Identity Fields - LOCKED UNLESS ADMIN */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Full Legal Name</label>
                <div className="relative group">
                   <User className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${canEditIdentityMetadata ? 'text-gray-400 group-focus-within:text-indigo-500' : 'text-slate-300'}`} size={18} />
                   <input 
                      type="text" 
                      value={formData.name}
                      readOnly={!canEditIdentityMetadata}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      placeholder="Display Name"
                      className={`w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 outline-none transition-all text-sm font-bold ${
                        canEditIdentityMetadata 
                          ? "border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500" 
                          : "border-transparent bg-gray-50 dark:bg-slate-900/30 text-gray-500 dark:text-gray-400 cursor-not-allowed italic"
                      }`}
                   />
                </div>
             </div>
             <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Institutional Role</label>
                <div className="relative">
                   <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                   <input 
                      type="text" 
                      value={formData.role}
                      readOnly
                      className="w-full pl-12 pr-4 py-3.5 border-2 border-transparent rounded-2xl bg-gray-50 dark:bg-slate-900/30 text-gray-500 dark:text-gray-400 cursor-not-allowed outline-none text-sm font-bold italic"
                   />
                </div>
             </div>
             <div className="md:col-span-2 space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Primary Email Address</label>
                <div className="relative group">
                   <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${canEditIdentityMetadata ? 'text-gray-400 group-focus-within:text-indigo-500' : 'text-slate-300'}`} size={18} />
                   <input 
                      type="email" 
                      value={formData.email}
                      readOnly={!canEditIdentityMetadata}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      placeholder="Institutional Email"
                      className={`w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 outline-none transition-all text-sm font-bold ${
                        canEditIdentityMetadata 
                          ? "border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500" 
                          : "border-transparent bg-gray-50 dark:bg-slate-900/30 text-gray-500 dark:text-gray-400 cursor-not-allowed italic"
                      }`}
                   />
                </div>
                {!canEditIdentityMetadata && (
                   <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter mt-1 px-1">
                      Identity metadata is synchronized with the HR registry. Contact IT to update official details.
                   </p>
                )}
             </div>
          </div>

          <div className="flex justify-end pt-6 border-t dark:border-slate-700">
            <Button 
               type="submit" 
               disabled={isSaved}
               className="h-12 px-10 rounded-2xl shadow-xl shadow-indigo-600/20 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest transition-all active:scale-95"
            >
              {isSaved ? (
                <>
                  <Check size={18} className="mr-2" strokeWidth={3} />
                  Registry Synchronized
                </>
              ) : (
                <>
                  <Save size={18} className="mr-2" />
                  Save Visual Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* Appearance Section */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-slate-700">
        <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-8">System Aesthetics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
           <div className="space-y-4">
             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Theme Mode</label>
             <div className="flex gap-4">
               <button
                 onClick={() => setThemeMode('light')}
                 className={`flex-1 p-5 rounded-3xl border-2 flex flex-col items-center justify-center gap-3 transition-all ${
                   theme.mode === 'light' 
                     ? 'border-indigo-500 bg-indigo-50/50 text-indigo-600 shadow-lg' 
                     : 'border-gray-50 dark:border-slate-700 text-gray-400 bg-gray-50/50 dark:bg-slate-900/50'
                 }`}
               >
                 <Sun size={32} />
                 <span className="text-[10px] font-black uppercase tracking-widest">Day Mode</span>
               </button>
               <button
                 onClick={() => setThemeMode('dark')}
                 className={`flex-1 p-5 rounded-3xl border-2 flex flex-col items-center justify-center gap-3 transition-all ${
                   theme.mode === 'dark' 
                     ? 'border-indigo-500 bg-indigo-900/20 text-indigo-400 shadow-lg' 
                     : 'border-gray-50 dark:border-slate-700 text-gray-400 bg-gray-50/50 dark:bg-slate-900/50'
                 }`}
               >
                 <Moon size={32} />
                 <span className="text-[10px] font-black uppercase tracking-widest">Midnight</span>
               </button>
             </div>
           </div>

           <div className="space-y-4">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Accent Calibration</label>
              <div className="grid grid-cols-4 gap-3">
                 {COLOR_PRESETS.map((preset) => (
                   <button
                     key={preset.name}
                     onClick={() => setPrimaryColor(preset.color)}
                     className="group relative h-12 rounded-2xl transition-all hover:scale-110 focus:outline-none shadow-sm active:scale-95"
                     style={{ backgroundColor: preset.color }}
                     title={preset.name}
                   >
                     {theme.primaryColor === preset.color && (
                       <span className="absolute inset-0 flex items-center justify-center text-white">
                         <Check size={20} strokeWidth={4} />
                       </span>
                     )}
                   </button>
                 ))}
              </div>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mt-2">
                Active Preset: <span className="text-indigo-600 dark:text-indigo-400">{COLOR_PRESETS.find(p => p.color === theme.primaryColor)?.name}</span>
              </p>
           </div>
        </div>
      </div>

      {/* Localization & Support Section */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-slate-700">
        <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-8">Localization & Support</h3>
        
        <div className="space-y-10">
           {/* Language */}
           <div className="space-y-4">
             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2"><Globe size={14} /> System Language</label>
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
               {languages.map(lang => (
                 <button
                   key={lang.code}
                   onClick={() => setSystemLanguage(lang.code as any)}
                   className={`flex flex-col items-center justify-center gap-1 px-2 py-4 rounded-2xl border-2 transition-all active:scale-95 ${
                     theme.language === lang.code
                       ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 shadow-md'
                       : 'border-transparent bg-gray-50 dark:bg-slate-900 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800'
                   }`}
                 >
                   <span className="text-xs font-black uppercase tracking-widest">{lang.label}</span>
                   <span className="text-[9px] text-gray-400 font-medium">{lang.native}</span>
                 </button>
               ))}
             </div>
           </div>

           {/* Support Grid */}
           <div className="space-y-4">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2"><LifeBuoy size={14} /> Help Resources</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <button className="flex items-center gap-4 p-5 bg-blue-50 dark:bg-blue-900/10 rounded-3xl border border-blue-100 dark:border-blue-900/30 group hover:shadow-lg hover:border-blue-200 transition-all text-left">
                    <div className="p-3 bg-white dark:bg-slate-800 text-blue-600 rounded-2xl shadow-sm group-hover:scale-110 transition-transform">
                       <FileText size={20} />
                    </div>
                    <div>
                       <p className="text-xs font-black uppercase tracking-tight text-blue-900 dark:text-blue-100">Documentation</p>
                       <p className="text-[10px] font-bold text-blue-600/70 dark:text-blue-400/70 mt-0.5">System Guides & API</p>
                    </div>
                 </button>
                 
                 <button className="flex items-center gap-4 p-5 bg-emerald-50 dark:bg-emerald-900/10 rounded-3xl border border-emerald-100 dark:border-emerald-900/30 group hover:shadow-lg hover:border-emerald-200 transition-all text-left">
                    <div className="p-3 bg-white dark:bg-slate-800 text-emerald-600 rounded-2xl shadow-sm group-hover:scale-110 transition-transform">
                       <MessageCircle size={20} />
                    </div>
                    <div>
                       <p className="text-xs font-black uppercase tracking-tight text-emerald-900 dark:text-emerald-100">Live Support</p>
                       <p className="text-[10px] font-bold text-emerald-600/70 dark:text-emerald-400/70 mt-0.5">Chat with Agent</p>
                    </div>
                 </button>

                 <button className="flex items-center gap-4 p-5 bg-purple-50 dark:bg-purple-900/10 rounded-3xl border border-purple-100 dark:border-purple-900/30 group hover:shadow-lg hover:border-purple-200 transition-all text-left">
                    <div className="p-3 bg-white dark:bg-slate-800 text-purple-600 rounded-2xl shadow-sm group-hover:scale-110 transition-transform">
                       <HelpCircle size={20} />
                    </div>
                    <div>
                       <p className="text-xs font-black uppercase tracking-tight text-purple-900 dark:text-purple-100">Ticket Center</p>
                       <p className="text-[10px] font-bold text-purple-600/70 dark:text-purple-400/70 mt-0.5">Report Issues</p>
                    </div>
                 </button>

                 <button className="flex items-center gap-4 p-5 bg-amber-50 dark:bg-amber-900/10 rounded-3xl border border-amber-100 dark:border-amber-900/30 group hover:shadow-lg hover:border-amber-200 transition-all text-left">
                    <div className="p-3 bg-white dark:bg-slate-800 text-amber-600 rounded-2xl shadow-sm group-hover:scale-110 transition-transform">
                       <Lock size={20} />
                    </div>
                    <div>
                       <p className="text-xs font-black uppercase tracking-tight text-amber-900 dark:text-amber-100">Security Audit</p>
                       <p className="text-[10px] font-bold text-amber-600/70 dark:text-amber-400/70 mt-0.5">View Login Logs</p>
                    </div>
                 </button>
              </div>
           </div>
        </div>
      </div>

      {/* Advanced System Prefs (Read Only for non-mgmt) */}
      <div className={`bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-slate-700 transition-opacity ${!hasPower('MANAGEMENT') ? 'opacity-40' : ''}`}>
        <div className="flex justify-between items-center mb-6">
           <div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">System Preferences</h3>
              <p className="text-xs text-gray-500 font-medium italic">Advanced operational settings</p>
           </div>
           {!hasPower('MANAGEMENT') && <Lock size={16} className="text-gray-400" />}
        </div>
        
        
        <div className="space-y-4">
            {/* Real Interactive Toggle */}
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900/50 rounded-2xl cursor-pointer" onClick={handleToggleLanding}>
                <div className="flex flex-col">
                   <span className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                       Enable Landing / Home Page
                       {showToggleToast && <span className="text-[9px] font-black uppercase text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full animate-in fade-in duration-300">Updated</span>}
                   </span>
                   <span className="text-[9px] font-black uppercase text-gray-400 mt-1">When disabled, root traffic bypasses the home page and lands directly on the login page</span>
                </div>
                <div className={`w-11 h-6 rounded-full relative transition-colors ${isLandingPageEnabled ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-slate-700'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${isLandingPageEnabled ? 'right-1' : 'left-1'}`}></div>
                </div>
            </div>

            <div className="space-y-4 pointer-events-none opacity-60">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900/50 rounded-2xl">
                  <div className="flex flex-col">
                     <span className="text-sm font-bold text-gray-800 dark:text-gray-200">Continuous Registry Backups</span>
                     <span className="text-[9px] font-black uppercase text-gray-400">Hourly encrypted redundancy</span>
                  </div>
                  <div className="w-11 h-6 bg-emerald-500 rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow"></div></div>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900/50 rounded-2xl">
                  <div className="flex flex-col">
                     <span className="text-sm font-bold text-gray-800 dark:text-gray-200">Push Alert Notifications</span>
                     <span className="text-[9px] font-black uppercase text-gray-400">Desktop & Mobile triggers</span>
                  </div>
                  <div className="w-11 h-6 bg-gray-200 dark:bg-slate-700 rounded-full relative"><div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow"></div></div>
              </div>
            </div>
        </div>

      </div>
    </div>
  );
};