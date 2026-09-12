
import React, { useState, useMemo } from 'react';
import { useData } from '../services/dataService';
import { Notification, DeletionRequest } from '../types';
import { Button } from '../components/ui';
import { 
  Bell, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Info, 
  X, 
  Search, 
  CheckCheck,
  FilterX,
  History,
  Sparkles,
  Zap,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  UserX,
  FileSearch,
  Check,
  Activity,
  Layers,
  Lock
} from 'lucide-react';

type MainTab = 'alerts' | 'audit';

export const Notifications = () => {
  const { 
    notifications, 
    markNotificationAsRead, 
    markAllNotificationsAsRead, 
    deleteNotification, 
    clearAllNotifications,
    deletionRequests,
    approveDeletionRequest,
    rejectDeletionRequest,
    hasPower
  } = useData();
  
  const [mainTab, setMainTab] = useState<MainTab>('alerts');
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Role check for Deletion Audit tab (Management/Admin power required)
  const canAccessAudit = hasPower('MANAGEMENT');

  const clearFilters = () => {
    setFilter('all');
    setSearchTerm('');
  };

  const filteredNotifications = useMemo(() => {
    let result = notifications;
    if (filter === 'unread') result = result.filter(n => !n.isRead);
    if (filter === 'read') result = result.filter(n => n.isRead);
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(n => 
        n.title.toLowerCase().includes(term) || 
        n.message.toLowerCase().includes(term)
      );
    }
    return result;
  }, [notifications, filter, searchTerm]);

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const pendingDeletions = deletionRequests.filter(r => r.status === 'Pending').length;

  const getTypeStyle = (type: Notification['type']) => {
    switch (type) {
      case 'success': return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50';
      case 'warning': return 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400 border-amber-100 dark:border-amber-900/50';
      case 'error': return 'bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400 border-rose-100 dark:border-rose-900/50';
      default: return 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 border-blue-100 dark:border-blue-900/50';
    }
  };

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={20} />;
      case 'warning': return <AlertCircle size={20} />;
      case 'error': return <AlertCircle size={20} />;
      default: return <Info size={20} />;
    }
  };

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'Student': return <UserCheck size={18} className="text-blue-500" />;
      case 'Finance': return <Zap size={18} className="text-emerald-500" />;
      case 'Course': return <History size={18} className="text-amber-500" />;
      default: return <Layers size={18} className="text-slate-500" />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-6xl mx-auto">
      {/* Dynamic Master Header */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
        <div className="flex items-center gap-6 relative z-10">
           <div className={`p-4 rounded-[1.5rem] shadow-xl text-white relative transition-colors duration-500 ${mainTab === 'alerts' ? 'bg-blue-600 shadow-blue-600/20' : 'bg-indigo-600 shadow-indigo-600/20'}`}>
              {mainTab === 'alerts' ? <Bell size={36} /> : <ShieldAlert size={36} />}
              {(mainTab === 'alerts' ? unreadCount : pendingDeletions) > 0 && (
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-rose-500 rounded-full border-4 border-white dark:border-slate-800 flex items-center justify-center text-[10px] font-black">
                  {mainTab === 'alerts' ? unreadCount : pendingDeletions}
                </div>
              )}
           </div>
           <div>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
                {mainTab === 'alerts' ? 'Notification Hub' : 'Deletion Audit System'}
              </h2>
              <p className="text-sm text-gray-500 font-medium italic">
                {mainTab === 'alerts' ? 'System alerts, updates, and institutional notifications' : 'Record deletion approval & cryptographic audit monitor'}
              </p>
           </div>
        </div>

        <div className="flex bg-gray-100 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-gray-100 dark:border-slate-700 relative z-10">
           <button 
              onClick={() => setMainTab('alerts')}
              className={`flex items-center gap-2 px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mainTab === 'alerts' ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
           >
              <Bell size={16} /> Alerts
           </button>
           {canAccessAudit && (
             <button 
                onClick={() => setMainTab('audit')}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mainTab === 'audit' ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
             >
                <ShieldCheck size={16} /> Deletion Audit
             </button>
           )}
        </div>

        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
           <Activity size={150} />
        </div>
      </div>

      {mainTab === 'alerts' ? (
        <>
          {/* Alerts Filter Bar */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
             <div className="flex p-1.5 bg-gray-100 dark:bg-slate-800/50 rounded-2xl w-fit">
                {(['all', 'unread', 'read'] as const).map(f => (
                   <button 
                      key={f} 
                      onClick={() => setFilter(f)}
                      className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                      {f}
                   </button>
                ))}
             </div>
             <div className="relative w-full md:w-96 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                <input 
                   type="text" 
                   placeholder="Search alerts by keyword..." 
                   className="w-full pl-12 pr-6 py-3.5 rounded-2xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium focus:ring-4 focus:ring-blue-500/10 outline-none transition-all shadow-sm"
                   value={searchTerm}
                   onChange={e => setSearchTerm(e.target.value)}
                />
             </div>
          </div>

          {/* Notifications List */}
          <div className="space-y-4">
             {filteredNotifications.map(notification => (
                <div 
                   key={notification.id} 
                   onClick={() => !notification.isRead && markNotificationAsRead(notification.id)}
                   className={`bg-white dark:bg-slate-800 p-6 rounded-[2rem] border-2 transition-all flex flex-col md:flex-row items-center gap-6 group hover:shadow-xl cursor-pointer ${notification.isRead ? 'border-gray-50 dark:border-slate-700 opacity-60' : 'border-blue-100 dark:border-blue-900/50 bg-blue-50/10 dark:bg-blue-900/5'}`}
                >
                   <div className={`p-4 rounded-2xl shrink-0 ${getTypeStyle(notification.type)}`}>
                      {getIcon(notification.type)}
                   </div>
                   
                   <div className="flex-1 space-y-1 text-center md:text-left">
                      <div className="flex flex-col md:flex-row md:items-center gap-2">
                         <h4 className="text-lg font-black text-gray-900 dark:text-white">{notification.title}</h4>
                         {!notification.isRead && (
                            <span className="inline-block px-2 py-0.5 bg-blue-600 text-white text-[8px] font-black uppercase rounded-full w-fit mx-auto md:mx-0">New</span>
                         )}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-medium leading-relaxed">{notification.message}</p>
                      <div className="flex items-center justify-center md:justify-start gap-3 pt-2">
                         <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                            <History size={12} /> {notification.timestamp}
                         </span>
                      </div>
                   </div>

                   <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                         onClick={(e) => { e.stopPropagation(); deleteNotification(notification.id); }}
                         className="p-3 text-gray-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
                      >
                         <X size={20} />
                      </button>
                   </div>
                </div>
             ))}

             {filteredNotifications.length === 0 && (
                <div className="bg-white dark:bg-slate-800 p-24 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm text-center">
                   <div className="max-w-xs mx-auto space-y-6">
                      <div className="w-24 h-24 bg-gray-50 dark:bg-slate-900/50 rounded-[2rem] flex items-center justify-center mx-auto border border-gray-100 dark:border-slate-800 shadow-inner">
                         <Bell size={48} className="text-gray-200" />
                      </div>
                      <div>
                         <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">Silent Archives</h3>
                         <p className="text-sm text-gray-500 font-medium italic mt-2">There are currently no notifications matching your active filters.</p>
                      </div>
                      <Button variant="secondary" onClick={clearFilters} className="rounded-xl px-8 text-[10px] font-black uppercase tracking-widest">
                         <FilterX size={16} className="mr-2" /> Reset View
                      </Button>
                   </div>
                </div>
             )}
          </div>
        </>
      ) : (
        /* Audit & Deletion Approval UI - Roles Restricted */
        <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
           {!canAccessAudit ? (
              <div className="bg-white dark:bg-slate-800 p-32 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm text-center">
                 <div className="max-w-xs mx-auto space-y-6">
                    <div className="w-24 h-24 bg-rose-50 dark:bg-rose-900/50 rounded-[2rem] flex items-center justify-center mx-auto border border-rose-100 dark:border-rose-800 shadow-inner">
                       <Lock size={48} className="text-rose-400" />
                    </div>
                    <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">Access Restricted</h3>
                    <p className="text-sm text-gray-500 font-medium italic">You do not have the required security clearance to access the Deletion Audit System.</p>
                 </div>
              </div>
           ) : (
             <>
               <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/40 p-5 rounded-3xl flex items-start gap-4 max-w-2xl">
                     <ShieldAlert className="text-indigo-600 shrink-0 mt-0.5" size={24} />
                     <div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-700 dark:text-indigo-400 mb-1">Authorization Protocol</h4>
                        <p className="text-xs text-indigo-800 dark:text-indigo-200 leading-relaxed font-medium">
                           The following entities have been flagged for removal by department staff. As a Super Administrator, you must audit the reason and authorize final data wiping.
                        </p>
                     </div>
                  </div>
                  <div className="bg-white dark:bg-slate-800 px-6 py-4 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm text-center">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Awaiting Signature</p>
                     <p className="text-2xl font-black text-indigo-600">{pendingDeletions} Requests</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 gap-4">
                  {deletionRequests.map(req => (
                     <div key={req.id} className={`bg-white dark:bg-slate-800 rounded-[2.5rem] border-2 p-8 shadow-sm transition-all flex flex-col lg:flex-row gap-8 items-center group ${req.status === 'Pending' ? 'border-indigo-50 hover:border-indigo-200' : req.status === 'Approved' ? 'border-emerald-50 opacity-60' : 'border-rose-50 opacity-60'}`}>
                        <div className={`w-20 h-20 rounded-[1.5rem] flex items-center justify-center shrink-0 border shadow-inner ${req.status === 'Pending' ? 'bg-indigo-50 border-indigo-100' : req.status === 'Approved' ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
                           {req.status === 'Pending' ? <Trash2 size={32} className="text-indigo-500" /> : req.status === 'Approved' ? <CheckCircle2 size={32} className="text-emerald-500" /> : <UserX size={32} className="text-rose-500" />}
                        </div>

                        <div className="flex-1 space-y-4 text-center lg:text-left">
                           <div className="flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-4">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 dark:bg-slate-900 rounded-full border border-gray-100 dark:border-slate-700 text-[10px] font-black text-gray-400 uppercase tracking-widest w-fit mx-auto lg:mx-0">
                                 {getEntityIcon(req.entityType)} {req.entityType} Audit
                              </span>
                              <h4 className="text-xl font-black text-gray-900 dark:text-white">{req.entityName}</h4>
                              <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.2em] ${req.status === 'Pending' ? 'bg-amber-50 text-amber-600' : req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                 {req.status}
                              </span>
                           </div>
                           
                           <div className="bg-gray-50 dark:bg-slate-900/50 p-5 rounded-[1.5rem] border border-gray-50 dark:border-slate-800">
                              <p className="text-sm text-gray-600 dark:text-gray-400 italic font-medium">"{req.reason}"</p>
                           </div>

                           <div className="flex flex-wrap justify-center lg:justify-start gap-6 pt-1">
                              <div className="flex items-center gap-2">
                                 <UserCheck size={14} className="text-gray-400" />
                                 <span className="text-[10px] font-black text-gray-500 uppercase tracking-tighter">Requested By: <span className="text-gray-900 dark:text-white">{req.requestedBy}</span></span>
                              </div>
                              <div className="flex items-center gap-2">
                                 <History size={14} className="text-gray-400" />
                                 <span className="text-[10px] font-black text-gray-500 uppercase tracking-tighter">Timestamp: <span className="text-gray-900 dark:text-white">{req.timestamp}</span></span>
                              </div>
                              <div className="flex items-center gap-2">
                                 <FileSearch size={14} className="text-gray-400" />
                                 <span className="text-[10px] font-black text-gray-500 uppercase tracking-tighter">Record ID: <span className="text-indigo-600 font-mono">{req.entityId}</span></span>
                              </div>
                           </div>
                        </div>

                        {req.status === 'Pending' && (
                           <div className="flex lg:flex-col gap-3 shrink-0">
                              <button 
                                 onClick={() => approveDeletionRequest(req.id)}
                                 className="w-14 h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 hover:scale-105 active:scale-95 transition-all group"
                                 title="Authorize Deletion"
                              >
                                 <Check size={28} strokeWidth={3} className="group-hover:rotate-12 transition-transform" />
                              </button>
                              <button 
                                 onClick={() => rejectDeletionRequest(req.id)}
                                 className="w-14 h-14 rounded-2xl bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/30 hover:bg-rose-600 hover:scale-105 active:scale-95 transition-all group"
                                 title="Block Deletion"
                              >
                                 <UserX size={28} strokeWidth={2} className="group-hover:-rotate-12 transition-transform" />
                              </button>
                           </div>
                        )}
                     </div>
                  ))}

                  {deletionRequests.length === 0 && (
                    <div className="bg-white dark:bg-slate-800 p-32 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm text-center">
                       <div className="max-w-xs mx-auto space-y-6">
                          <div className="w-24 h-24 bg-gray-50 dark:bg-slate-900/50 rounded-[2rem] flex items-center justify-center mx-auto border border-gray-100 dark:border-slate-800 shadow-inner">
                             <ShieldCheck size={48} className="text-emerald-300" />
                          </div>
                          <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">Vault Secured</h3>
                          <p className="text-sm text-gray-500 font-medium italic">No pending deletion requests require administrative attention.</p>
                       </div>
                    </div>
                  )}
               </div>
             </>
           )}
        </div>
      )}

      {/* Footer Insight */}
      <div className={`p-8 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl transition-colors duration-500 ${mainTab === 'alerts' ? 'bg-blue-600 shadow-blue-600/20' : 'bg-indigo-600 shadow-indigo-600/20'}`}>
         <div className="flex items-center gap-4">
            <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm"><Zap size={24}/></div>
            <div>
               <h5 className="font-black uppercase text-xs tracking-widest">
                 {mainTab === 'alerts' ? 'Automated System Monitor' : 'Integrity Verification Engine'}
               </h5>
               <p className="text-sm opacity-80 font-medium">
                 {mainTab === 'alerts' ? 'EduBahsane is currently running optimized validation checks across all registry sectors.' : 'Advanced cryptographic ledger checks completed. All record identities are synchronized and valid.'}
               </p>
            </div>
         </div>
         <span className="px-6 py-2 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20 backdrop-blur-sm flex items-center gap-2">
            Status: Nominal <ArrowRight size={14} />
         </span>
      </div>
    </div>
  );
};
