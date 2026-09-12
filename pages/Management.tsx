
import React, { useState, useMemo } from 'react';
import { useData } from '../services/dataService';
import { SystemUser, AuditLog, RoleDefinition } from '../types';
import { Button, Input, Modal, Select } from '../components/ui';
import { SYSTEM_PAGES } from '../constants';
import { 
  ShieldAlert, Plus, Trash2, Pencil, Search, Key, ShieldCheck, Lock, Unlock,
  UserPlus, Users, Eye, EyeOff, UserCog, History, LayoutGrid, Zap, Check,
  ChevronRight, Copy, Shield, Database, FileSearch, Clock, AlertCircle,
  Settings2, Activity, ListPlus, Terminal, Globe, MonitorCheck, X,
  Filter, Ban, UserCheck, Smartphone, Monitor, Info, ArrowRight,
  ShieldCheck as VerifiedIcon, MoreVertical, Copy as CloneIcon,
  Fingerprint, Mail, User as UserIcon, Calendar, BadgeCheck, Cpu, MapPin, Power, ShieldBan,
  ToggleLeft, ToggleRight, CheckSquare, Square, Building2
} from 'lucide-react';

export const Management = () => {
  const { 
    systemUsers, auditLogs, roleDefinitions, faculties,
    addSystemUser, updateSystemUser, deleteSystemUser, 
    addRoleDefinition, updateRoleDefinition, deleteRoleDefinition, cloneRoleDefinition,
    currentUser, logAction
  } = useData();
  
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'history' | 'audit'>('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [viewingUser, setViewingUser] = useState<SystemUser | null>(null);
  const [viewingLog, setViewingLog] = useState<AuditLog | null>(null);
  const [editingRole, setEditingRole] = useState<RoleDefinition | null>(null);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});

  const [formData, setFormData] = useState<Partial<SystemUser>>({
    username: '', fullName: '', email: '', password: '', role: 'Registrar', status: 'Active', assignedFacultyId: ''
  });

  const [roleFormData, setRoleFormData] = useState<Partial<RoleDefinition>>({
    name: '', capabilities: {}
  });

  const filteredUsers = systemUsers.filter(u => 
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredHistory = useMemo(() => {
    let results = auditLogs;
    if (historySearchTerm) {
      const term = historySearchTerm.toLowerCase();
      results = results.filter(log => 
        log.username.toLowerCase().includes(term) || 
        log.details.toLowerCase().includes(term) ||
        (log.affectedNode || '').toLowerCase().includes(term)
      );
    }
    if (actionFilter !== 'All') {
        results = results.filter(log => log.action === actionFilter);
    }
    return results;
  }, [auditLogs, historySearchTerm, actionFilter]);

  const securityLogs = useMemo(() => {
      return auditLogs.filter(log => 
        log.action === 'SECURITY_EVENT' || 
        log.action === 'PERMISSION_CHANGE' || 
        log.action === 'ACCOUNT_LOCK' ||
        log.action === 'LOGIN'
      );
  }, [auditLogs]);

  const handleOpenAdd = () => {
    setEditingUser(null);
    const defaultRole = roleDefinitions[1] || roleDefinitions[0];
    setFormData({ username: '', fullName: '', email: '', password: '', role: defaultRole.name, status: 'Active', assignedFacultyId: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (e: React.MouseEvent, user: SystemUser) => {
    e.stopPropagation();
    setEditingUser(user);
    setFormData(user);
    setIsModalOpen(true);
  };

  const toggleUserLock = (e: React.MouseEvent, user: SystemUser) => {
    e.stopPropagation();
    const newStatus = user.status === 'Locked' ? 'Active' : 'Locked';
    updateSystemUser({ ...user, status: newStatus });
    logAction(newStatus === 'Locked' ? 'ACCOUNT_LOCK' : 'UPDATE', 'User', `${newStatus === 'Locked' ? 'Locked' : 'Unlocked'} user: ${user.username}`, 'Management -> Users');
  };

  const handleDeleteUser = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (id === currentUser?.id) return;
    deleteSystemUser(id);
  };

  const handleOpenAddRole = () => {
    setEditingRole(null);
    setRoleFormData({ name: '', capabilities: {} });
    setIsRoleModalOpen(true);
  };

  const handleOpenEditRole = (role: RoleDefinition) => {
    setEditingRole(role);
    setRoleFormData(role);
    setIsRoleModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) updateSystemUser({ ...editingUser, ...formData } as SystemUser);
    else addSystemUser({ ...formData, id: crypto.randomUUID() } as SystemUser);
    setIsModalOpen(false);
  };

  const handleRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRole) updateRoleDefinition({ ...editingRole, ...roleFormData } as RoleDefinition);
    else addRoleDefinition({ ...roleFormData, id: crypto.randomUUID() } as RoleDefinition);
    setIsRoleModalOpen(false);
  };

  const toggleModuleAccess = (pageId: string, allTabs: string[]) => {
    const current = { ...(roleFormData.capabilities || {}) };
    const hasAccess = (current[pageId]?.length || 0) > 0;
    
    if (hasAccess) {
      // Logic: Deny Access (Clear all tabs for this page)
      current[pageId] = [];
    } else {
      // Logic: Grant Full Access (Add all tabs)
      current[pageId] = [...allTabs];
    }
    setRoleFormData({ ...roleFormData, capabilities: current });
  };

  const toggleTabCapability = (pageId: string, tabId: string) => {
    const current = { ...(roleFormData.capabilities || {}) };
    const pageTabs = (current[pageId] as string[]) || [];
    
    if (pageTabs.includes(tabId)) {
      current[pageId] = pageTabs.filter(t => t !== tabId);
    } else {
      current[pageId] = [...pageTabs, tabId];
    }
    setRoleFormData({ ...roleFormData, capabilities: current });
  };

  const getActionStyle = (action: AuditLog['action']) => {
    switch (action) {
      case 'CREATE': return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800';
      case 'UPDATE': return 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800';
      case 'DELETE': return 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-800';
      case 'LOGIN': return 'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-800';
      case 'PERMISSION_CHANGE': return 'bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800';
      case 'SECURITY_EVENT': return 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800';
      case 'ACCOUNT_LOCK': return 'bg-gray-800 text-white border-gray-600';
      default: return 'bg-gray-50 text-gray-700 border-gray-100 dark:bg-slate-800 dark:text-gray-300';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col xl:flex-row justify-between items-center gap-8 relative overflow-hidden">
        <div className="flex items-center gap-6 relative z-10">
           <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-indigo-600/20">
              <ShieldAlert size={36} />
           </div>
           <div>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Access Control Center</h2>
              <p className="text-sm text-gray-500 font-medium italic">Advanced institutional user governance and cryptographic audit</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-3 relative z-10">
           <Button variant="secondary" onClick={handleOpenAddRole} className="h-14 px-8 rounded-2xl text-indigo-600 font-black uppercase text-[10px] tracking-widest border-indigo-100 hover:bg-indigo-50 transition-all">
              <ListPlus size={18} className="mr-2" /> Define Role Preset
           </Button>
           <Button onClick={handleOpenAdd} className="h-14 px-10 rounded-2xl shadow-2xl shadow-indigo-600/20 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-xs tracking-[0.2em] transition-all active:scale-95 group">
              <UserPlus size={20} className="mr-3 group-hover:scale-110 transition-transform" /> Register Personnel
           </Button>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none transition-transform group-hover:scale-110"><Shield size={200} /></div>
      </div>

      <div className="flex flex-wrap gap-2 p-1.5 bg-gray-100 dark:bg-slate-900/50 rounded-[1.5rem] w-fit border border-gray-200 dark:border-slate-800">
          {[
            { id: 'users', label: 'System Users', icon: Users },
            { id: 'roles', label: 'Powers & Roles', icon: Shield },
            { id: 'history', label: 'History Actions', icon: History },
            { id: 'audit', label: 'Security Audit', icon: ShieldAlert }
          ].map(tab => (
            <button 
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as any); setSearchTerm(''); setHistorySearchTerm(''); }} 
                className={`flex items-center gap-2 px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-md border border-slate-100 dark:border-slate-700' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
            >
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
      </div>

      {activeTab === 'users' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4">
           {/* ... existing user table code ... */}
           <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-inner flex flex-wrap items-center gap-4">
              <div className="relative flex-1 min-w-[300px] group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                  <input 
                    type="text" 
                    placeholder="Search by name, ID or email..." 
                    className="w-full pl-12 pr-6 py-3.5 rounded-2xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
              </div>
              <div className="px-6 py-3.5 bg-white dark:bg-slate-800 rounded-2xl border dark:border-slate-700 shadow-sm flex items-center gap-3">
                 <VerifiedIcon size={18} className="text-emerald-500" />
                 <span className="text-[10px] font-black uppercase text-gray-500">Registry Count: {filteredUsers.length}</span>
              </div>
           </div>

           <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                 <table className="w-full text-left">
                    <thead className="bg-gray-50/50 dark:bg-slate-700/30 text-gray-500 font-bold text-[10px] uppercase tracking-[0.2em]">
                       <tr>
                          <th className="px-8 py-6">Identity Ref</th>
                          <th className="px-6 py-6">System ID</th>
                          <th className="px-6 py-6">Role Preset</th>
                          <th className="px-6 py-6 text-center">Account Status</th>
                          <th className="px-6 py-6 text-right pr-10">Administrative</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                       {filteredUsers.map(user => (
                          <tr key={user.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/20 group transition-colors cursor-pointer" onClick={() => setViewingUser(user)}>
                             <td className="px-8 py-5">
                                <div className="flex items-center gap-4">
                                   <div className="w-12 h-12 rounded-[1.25rem] bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center font-black text-lg border-2 border-white dark:border-slate-800 shadow-sm">
                                      {user.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full object-cover rounded-[1.25rem]" alt="" /> : user.fullName[0]}
                                   </div>
                                   <div>
                                      <p className="font-black text-gray-900 dark:text-white leading-tight">{user.fullName}</p>
                                      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">{user.email}</p>
                                   </div>
                                </div>
                             </td>
                             <td className="px-6 py-5"><span className="text-[11px] font-mono font-black text-gray-500">@{user.username}</span></td>
                             <td className="px-6 py-5">
                                <div className="flex flex-col gap-1">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 dark:bg-slate-700 rounded-lg text-[10px] font-black text-gray-500 uppercase tracking-widest border border-gray-200 dark:border-slate-600 w-fit">
                                       <Shield size={12} className="text-indigo-500" /> {user.role}
                                    </span>
                                    {user.assignedFacultyId && (
                                        <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 px-1">
                                            {faculties.find(f => f.id === user.assignedFacultyId)?.name}
                                        </span>
                                    )}
                                </div>
                             </td>
                             <td className="px-6 py-5 text-center">
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                                   user.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-800' : 
                                   user.status === 'Locked' ? 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-900/20 dark:border-amber-800' : 
                                   'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-900/20 dark:border-rose-800'
                                }`}>
                                   {user.status === 'Active' ? <UserCheck size={10} /> : <Ban size={10} />}
                                   {user.status}
                                </span>
                             </td>
                             <td className="px-6 py-5 text-right pr-6" onClick={e => e.stopPropagation()}>
                                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                   <button onClick={() => setViewingUser(user)} className="p-2.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded-xl transition-all" title="View Profile">
                                      <Eye size={18}/>
                                   </button>
                                   <button onClick={(e) => toggleUserLock(e, user)} className={`p-2.5 rounded-xl transition-all ${user.status === 'Locked' ? 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100' : 'text-amber-600 bg-amber-50 hover:bg-amber-100'}`} title={user.status === 'Locked' ? 'Unlock Account' : 'Lock Account'}>
                                      {user.status === 'Locked' ? <Unlock size={18}/> : <Lock size={18}/>}
                                   </button>
                                   <button onClick={(e) => handleOpenEdit(e, user)} className="p-2.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded-xl transition-all" title="Edit User"><Pencil size={18}/></button>
                                   <button onClick={(e) => handleDeleteUser(e, user.id)} className="p-2.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-700 rounded-xl transition-all" disabled={user.id === currentUser?.id} title="Delete User"><Trash2 size={18}/></button>
                                </div>
                             </td>
                          </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
           </div>
        </div>
      )}

      {/* ... roles, history, audit tabs ... */}
      {activeTab === 'roles' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4">
           <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {roleDefinitions.map(role => {
                 const totalPerms = Object.values(role.capabilities).flat().length;
                 const accessibleModules = Object.keys(role.capabilities).filter(k => role.capabilities[k].length > 0).length;
                 return (
                    <div key={role.id} className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden flex flex-col h-full">
                       <div className="flex justify-between items-start mb-6">
                          <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl group-hover:scale-110 transition-transform"><ShieldCheck size={28}/></div>
                          {role.isLocked && <Lock size={16} className="text-gray-400" />}
                       </div>
                       
                       <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight mb-2">{role.name}</h3>
                       <div className="flex gap-2 mb-6">
                          <span className="px-3 py-1 bg-gray-50 dark:bg-slate-900 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-500 border border-gray-100 dark:border-slate-700">{accessibleModules} Modules</span>
                          <span className="px-3 py-1 bg-gray-50 dark:bg-slate-900 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-500 border border-gray-100 dark:border-slate-700">{totalPerms} Actions</span>
                       </div>

                       <div className="mt-auto space-y-3">
                          <Button onClick={() => handleOpenEditRole(role)} variant="secondary" className="w-full justify-between h-12 rounded-xl text-xs font-black uppercase tracking-widest border border-gray-100 dark:border-slate-700">
                             Configure Powers <ChevronRight size={14}/>
                          </Button>
                          <div className="flex gap-2">
                             <Button onClick={() => cloneRoleDefinition(role.id)} className="flex-1 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 hover:bg-indigo-100 border-none">
                                <CloneIcon size={16}/>
                             </Button>
                             {!role.isLocked && (
                                <Button onClick={() => deleteRoleDefinition(role.id)} className="flex-1 h-12 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-600 hover:bg-rose-100 border-none">
                                   <Trash2 size={16}/>
                                </Button>
                             )}
                          </div>
                       </div>
                    </div>
                 );
              })}
           </div>
        </div>
      )}

      {activeTab === 'history' && (
         <div className="space-y-6 animate-in slide-in-from-bottom-4">
            <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-inner flex flex-wrap items-center gap-4">
               <div className="relative flex-1 min-w-[300px] group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                  <input 
                    type="text" 
                    placeholder="Search logs by user, action or details..." 
                    className="w-full pl-12 pr-6 py-3.5 rounded-2xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm"
                    value={historySearchTerm}
                    onChange={e => setHistorySearchTerm(e.target.value)}
                  />
               </div>
               <select className="h-[52px] pl-4 pr-10 rounded-2xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-black uppercase tracking-widest text-gray-500 outline-none cursor-pointer" value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
                  <option value="All">All Actions</option>
                  <option value="CREATE">Creates</option>
                  <option value="UPDATE">Updates</option>
                  <option value="DELETE">Deletes</option>
                  <option value="LOGIN">Logins</option>
               </select>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
               <div className="max-h-[600px] overflow-auto custom-scrollbar">
                  <table className="w-full text-left">
                     <thead className="bg-gray-50 dark:bg-slate-900/50 sticky top-0 z-10 border-b dark:border-slate-700">
                        <tr>
                           <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Timestamp</th>
                           <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Actor</th>
                           <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Action Type</th>
                           <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Target Node</th>
                           <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Details</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50 dark:divide-slate-800">
                        {filteredHistory.map(log => (
                           <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/20 transition-colors cursor-pointer" onClick={() => setViewingLog(log)}>
                              <td className="px-8 py-4 text-xs font-mono font-bold text-gray-500">{log.timestamp}</td>
                              <td className="px-6 py-4">
                                 <div className="flex items-center gap-2">
                                    <UserIcon size={14} className="text-indigo-400" />
                                    <span className="text-sm font-bold text-gray-900 dark:text-white">{log.username}</span>
                                 </div>
                              </td>
                              <td className="px-6 py-4 text-center">
                                 <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${getActionStyle(log.action)}`}>
                                    {log.action}
                                 </span>
                              </td>
                              <td className="px-6 py-4 text-xs font-bold text-gray-600 dark:text-gray-300">{log.affectedNode || 'System Root'}</td>
                              <td className="px-6 py-4 text-xs font-medium text-gray-500 max-w-xs truncate" title={log.details}>{log.details}</td>
                           </tr>
                        ))}
                        {filteredHistory.length === 0 && (
                           <tr><td colSpan={5} className="py-20 text-center opacity-40"><History size={48} className="mx-auto mb-4 text-gray-300"/><p className="text-sm font-black uppercase">No logs found</p></td></tr>
                        )}
                     </tbody>
                  </table>
               </div>
            </div>
         </div>
      )}

      {activeTab === 'audit' && (
         <div className="space-y-8 animate-in slide-in-from-right-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
               <div className="bg-gradient-to-br from-slate-800 to-black p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
                  <div className="relative z-10">
                     <h3 className="text-2xl font-black mb-2">Security Console</h3>
                     <p className="text-slate-400 text-xs font-medium mb-6">Real-time threat monitoring and cryptographic access logs.</p>
                     <div className="flex items-center gap-4">
                        <div className="px-4 py-2 bg-emerald-500/20 rounded-xl border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2"><Check size={14}/> System Secure</div>
                        <div className="px-4 py-2 bg-indigo-500/20 rounded-xl border border-indigo-500/30 text-indigo-400 text-xs font-bold flex items-center gap-2"><Activity size={14}/> Monitoring Active</div>
                     </div>
                  </div>
                  <div className="absolute top-0 right-0 p-8 opacity-10"><ShieldCheck size={150}/></div>
               </div>
               
               <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                     <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2"><Lock size={14} className="text-rose-500"/> High Priority Events</h4>
                  </div>
                  <div className="flex-1 overflow-auto max-h-[200px] custom-scrollbar space-y-3 pr-2">
                     {securityLogs.length > 0 ? securityLogs.map(log => (
                        <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-800 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors" onClick={() => setViewingLog(log)}>
                           <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${log.action === 'ACCOUNT_LOCK' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                                 <AlertCircle size={16}/>
                              </div>
                              <div>
                                 <p className="text-xs font-bold text-gray-900 dark:text-white">{log.details}</p>
                                 <p className="text-[9px] font-mono text-gray-400 uppercase">{log.timestamp} • {log.ipAddress}</p>
                              </div>
                           </div>
                        </div>
                     )) : (
                        <div className="text-center py-10 text-gray-400 text-xs font-bold italic">No critical security events recorded.</div>
                     )}
                  </div>
               </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
               <div className="px-8 py-6 border-b dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-500">Full Access Ledger</h4>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full text-left">
                     <thead className="bg-white dark:bg-slate-800 border-b dark:border-slate-700">
                        <tr>
                           <th className="px-8 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Time</th>
                           <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">User Identity</th>
                           <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Event</th>
                           <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest text-right">Device Fingerprint</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y dark:divide-slate-700">
                        {auditLogs.slice(0, 50).map(log => (
                           <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/20 cursor-pointer" onClick={() => setViewingLog(log)}>
                              <td className="px-8 py-3 text-xs font-mono text-gray-500">{log.timestamp}</td>
                              <td className="px-6 py-3 text-xs font-bold text-gray-800 dark:text-gray-200">{log.username}</td>
                              <td className="px-6 py-3">
                                 <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${getActionStyle(log.action)}`}>{log.action}</span>
                              </td>
                              <td className="px-6 py-3 text-right text-[10px] font-mono text-gray-400">{log.ipAddress} • {log.device}</td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
         </div>
      )}

      {/* USER PROVISIONING MODAL */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingUser ? "Modify Personnel Record" : "Institutional Identity Registration"}>
         <form onSubmit={handleSubmit} className="space-y-6 p-2 animate-in fade-in zoom-in-95 duration-300">
            <div className="grid grid-cols-2 gap-4">
               <Input label="Full Name" required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} placeholder="e.g. Robert Johnson" />
               <Input label="System Username" required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} placeholder="r.johnson" />
            </div>
            <Input label="Institutional Email" type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="staff@university.edu" />
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Secret Passphrase</label>
                  <div className="relative group">
                     <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                     <input 
                        type="password"
                        required
                        value={formData.password}
                        onChange={e => setFormData({...formData, password: e.target.value})}
                        className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none"
                     />
                  </div>
               </div>
               <Select label="Role Assignment" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value, assignedFacultyId: ''})} options={roleDefinitions.map(r => ({value: r.name, label: r.name}))} />
            </div>
            
            {/* Faculty Head Assignment Logic */}
            {formData.role === 'Faculty Head' && (
                <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800 space-y-2 animate-in slide-in-from-top-2">
                    <label className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                        <Shield size={14} /> Assigned Faculty Jurisdiction
                    </label>
                    <Select 
                        value={formData.assignedFacultyId || ''} 
                        onChange={e => setFormData({...formData, assignedFacultyId: e.target.value})} 
                        options={[{value: '', label: 'Select Faculty...'}, ...faculties.map(f => ({value: f.id, label: f.name}))]} 
                        className="mb-0 bg-white"
                    />
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 italic px-1">This user will be restricted to managing the selected faculty.</p>
                </div>
            )}

            <Select label="Account Registry Status" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})} options={[{value: 'Active', label: 'Active (Operational Access)'}, {value: 'Locked', label: 'Locked (Access Suspended)'}, {value: 'Disabled', label: 'Disabled (Expunged)'}]} />
            
            <div className="pt-8 border-t dark:border-slate-700 flex justify-end gap-3">
               <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="rounded-xl px-10 h-12 text-[10px] font-black uppercase text-gray-400">Abort</Button>
               <Button type="submit" className="h-12 px-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-600/20 transition-all active:scale-95">Commit Registry</Button>
            </div>
         </form>
      </Modal>
      {/* USER PROFILE VIEW MODAL */}
      <Modal isOpen={!!viewingUser} onClose={() => setViewingUser(null)} title="User Profile Details">
         {viewingUser && (
            <div className="space-y-8 p-2 animate-in fade-in zoom-in-95 duration-300">
               <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-[1.5rem] bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 flex items-center justify-center text-2xl font-black shadow-inner border border-indigo-100 dark:border-indigo-800 shrink-0">
                     {viewingUser.fullName.charAt(0)}
                  </div>
                  <div>
                     <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{viewingUser.fullName}</h3>
                     <p className="text-sm font-bold text-gray-500">@{viewingUser.username}</p>
                     <div className="flex gap-2 mt-2">
                        <span className="px-2 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded text-[10px] font-black uppercase tracking-widest border border-gray-200 dark:border-slate-700">
                           {viewingUser.role}
                        </span>
                        <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border ${
                           viewingUser.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                           viewingUser.status === 'Locked' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                           'bg-rose-50 text-rose-600 border-rose-200'
                        }`}>
                           {viewingUser.status}
                        </span>
                     </div>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-700">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Mail size={12} /> Email Address</p>
                     <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{viewingUser.email}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-700">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Shield size={12} /> Assigned Role</p>
                     <p className="text-sm font-bold text-gray-900 dark:text-white">{viewingUser.role}</p>
                  </div>
                  {viewingUser.assignedFacultyId && (
                     <div className="bg-indigo-50 dark:bg-indigo-900/10 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-800/30 md:col-span-2">
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Building2 size={12} /> Assigned Faculty</p>
                        <p className="text-sm font-bold text-indigo-900 dark:text-indigo-100">
                           {faculties.find(f => f.id === viewingUser.assignedFacultyId)?.name || 'Unknown Faculty'}
                        </p>
                     </div>
                  )}
               </div>

               <div>
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2 border-b dark:border-slate-700 pb-2">
                     <History size={14} /> Recent Activity
                  </h4>
                  <div className="space-y-3 max-h-[200px] overflow-y-auto custom-scrollbar pr-2">
                     {auditLogs.filter(log => log.userId === viewingUser.id).slice(0, 5).map(log => (
                        <div key={log.id} className="flex gap-3 items-start">
                           <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 shrink-0"></div>
                           <div>
                              <p className="text-xs font-bold text-gray-900 dark:text-white">{log.details}</p>
                              <p className="text-[10px] font-medium text-gray-500">{log.timestamp} • {log.action}</p>
                           </div>
                        </div>
                     ))}
                     {auditLogs.filter(log => log.userId === viewingUser.id).length === 0 && (
                        <p className="text-xs text-gray-500 italic text-center py-4">No recent activity found for this user.</p>
                     )}
                  </div>
               </div>

               <div className="pt-6 border-t dark:border-slate-700 flex justify-between gap-3">
                  <Button 
                     variant="secondary" 
                     onClick={(e) => {
                        const newStatus = viewingUser.status === 'Locked' ? 'Active' : 'Locked';
                        updateSystemUser({ ...viewingUser, status: newStatus });
                        logAction(newStatus === 'Locked' ? 'ACCOUNT_LOCK' : 'UPDATE', 'User', `${newStatus === 'Locked' ? 'Locked' : 'Unlocked'} user: ${viewingUser.username}`, 'Management -> Users');
                        setViewingUser({ ...viewingUser, status: newStatus });
                     }} 
                     className={`rounded-xl px-6 h-10 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${
                        viewingUser.status === 'Locked' ? 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100' : 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                     }`}
                  >
                     {viewingUser.status === 'Locked' ? <Unlock size={14} /> : <Lock size={14} />}
                     {viewingUser.status === 'Locked' ? 'Unlock Account' : 'Lock Account'}
                  </Button>
                  <div className="flex gap-3">
                     <Button variant="secondary" onClick={() => setViewingUser(null)} className="rounded-xl px-8 h-10 text-[10px] font-black uppercase">Close</Button>
                     <Button onClick={(e) => { setViewingUser(null); handleOpenEdit(e as any, viewingUser); }} className="rounded-xl px-8 h-10 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                        <Pencil size={14} /> Edit User
                     </Button>
                  </div>
               </div>
            </div>
         )}
      </Modal>
      {/* LOG VIEWING MODAL */}
      <Modal isOpen={!!viewingLog} onClose={() => setViewingLog(null)} title="Deep Audit Log Inspection">
         {viewingLog && (
            <div className="space-y-6 p-2 animate-in fade-in zoom-in-95 duration-300">
               <div className="flex items-center justify-between border-b dark:border-slate-700 pb-4">
                  <div className="flex items-center gap-3">
                     <div className={`p-3 rounded-xl ${getActionStyle(viewingLog.action)}`}>
                        <Activity size={24} />
                     </div>
                     <div>
                        <h3 className="text-lg font-black text-gray-900 dark:text-white tracking-tight">{viewingLog.action}</h3>
                        <p className="text-xs font-bold text-gray-500">{viewingLog.timestamp}</p>
                     </div>
                  </div>
                  <div className="text-right">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Target Entity</p>
                     <p className="text-sm font-bold text-gray-900 dark:text-white">{viewingLog.entity}</p>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 space-y-1">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5"><UserIcon size={12} /> Actor Profile</p>
                     <p className="text-sm font-bold text-gray-900 dark:text-white">{viewingLog.username}</p>
                     <p className="text-xs text-gray-500 truncate">{viewingLog.userId}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 space-y-1">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5"><Monitor size={12} /> Device & Network</p>
                     <p className="text-sm font-bold text-gray-900 dark:text-white">{viewingLog.ipAddress || 'Unknown IP'}</p>
                     <p className="text-xs text-gray-500 truncate">{viewingLog.device || 'Unknown Device'}</p>
                  </div>
               </div>

               <div className="bg-indigo-50 dark:bg-indigo-900/10 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-800/30">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><FileSearch size={12} /> Cryptographic Event Details</p>
                  <p className="text-sm font-medium text-indigo-900 dark:text-indigo-100 leading-relaxed">
                     {viewingLog.details}
                  </p>
                  <div className="mt-4 pt-4 border-t border-indigo-200 dark:border-indigo-800/50">
                     <p className="text-xs font-mono text-indigo-600/70 dark:text-indigo-400/70 truncate flex items-center gap-2">
                        <Terminal size={12} /> System Node: {viewingLog.affectedNode || 'Root'}
                     </p>
                     <p className="text-xs font-mono text-indigo-600/50 dark:text-indigo-400/50 truncate mt-1">Ref ID: {viewingLog.id}</p>
                  </div>
               </div>

               <div className="pt-6 border-t dark:border-slate-700 flex justify-end">
                  <Button variant="secondary" onClick={() => setViewingLog(null)} className="rounded-xl px-10 h-12 text-[10px] font-black uppercase text-gray-500">Close Inspection</Button>
               </div>
            </div>
         )}
      </Modal>

      {/* ROLE EDITING MODAL */}
      <Modal isOpen={isRoleModalOpen} onClose={() => setIsRoleModalOpen(false)} title={editingRole ? "Configure Role Powers" : "Define New Role"}>
         <form onSubmit={handleRoleSubmit} className="space-y-6 p-2 animate-in fade-in zoom-in-95 duration-300">
            <Input 
               label="Role Designation" 
               required 
               value={roleFormData.name || ''} 
               onChange={e => setRoleFormData({...roleFormData, name: e.target.value})} 
               placeholder="e.g. Senior Auditor" 
               disabled={editingRole?.isLocked}
            />

            <div className="space-y-4">
               <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-3">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">System Capabilities</label>
                     <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded text-[9px] font-black uppercase tracking-widest">
                        {Object.keys(roleFormData.capabilities || {}).filter(k => (roleFormData.capabilities?.[k] || []).length > 0).length} Modules • {Object.values(roleFormData.capabilities || {}).flat().length} Actions
                     </span>
                  </div>
                  <div className="flex gap-2">
                     <button 
                        type="button" 
                        onClick={() => {
                           const allCaps: Record<string, string[]> = {};
                           SYSTEM_PAGES.forEach(p => allCaps[p.id] = [...p.tabs]);
                           setRoleFormData({...roleFormData, capabilities: allCaps});
                        }}
                        className="text-[9px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded transition-colors"
                     >
                        Grant All
                     </button>
                     <button 
                        type="button" 
                        onClick={() => setRoleFormData({...roleFormData, capabilities: {}})}
                        className="text-[9px] font-black uppercase tracking-widest text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded transition-colors"
                     >
                        Revoke All
                     </button>
                  </div>
               </div>
               <div className="max-h-[400px] overflow-y-auto custom-scrollbar space-y-4 pr-2">
                  {SYSTEM_PAGES.map(page => {
                     const isPageEnabled = (roleFormData.capabilities?.[page.id] || []).length > 0;
                     
                     return (
                        <div key={page.id} className={`group p-4 rounded-2xl border transition-all ${isPageEnabled ? 'bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-200 dark:border-indigo-800' : 'bg-gray-50 dark:bg-slate-800/50 border-gray-100 dark:border-slate-700'}`}>
                           <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                 <h4 className="text-sm font-black text-gray-900 dark:text-white flex items-center gap-2">
                                    {page.label}
                                 </h4>
                                 {isPageEnabled && (
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                       <button 
                                          type="button" 
                                          onClick={() => {
                                             const newCaps = { ...roleFormData.capabilities };
                                             newCaps[page.id] = [...page.tabs];
                                             setRoleFormData({ ...roleFormData, capabilities: newCaps });
                                          }}
                                          className="text-[8px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-1.5 py-0.5 rounded transition-colors"
                                       >
                                          All
                                       </button>
                                       <button 
                                          type="button" 
                                          onClick={() => {
                                             const newCaps = { ...roleFormData.capabilities };
                                             delete newCaps[page.id];
                                             setRoleFormData({ ...roleFormData, capabilities: newCaps });
                                          }}
                                          className="text-[8px] font-black uppercase tracking-widest text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-1.5 py-0.5 rounded transition-colors"
                                       >
                                          None
                                       </button>
                                    </div>
                                 )}
                              </div>
                              <button
                                 type="button"
                                 onClick={() => toggleModuleAccess(page.id, page.tabs)}
                                 className={`w-10 h-6 rounded-full transition-colors relative shrink-0 ${isPageEnabled ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-slate-600'}`}
                              >
                                 <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${isPageEnabled ? 'left-5' : 'left-1'}`}></div>
                              </button>
                           </div>
                           
                           {isPageEnabled && (
                              <div className="pl-6 space-y-2 border-l-2 border-indigo-100 dark:border-indigo-800/50 mt-4">
                                 {page.tabs.map(tab => {
                                    const isTabEnabled = roleFormData.capabilities?.[page.id]?.includes(tab);
                                    return (
                                       <label key={tab} className="flex items-center gap-3 cursor-pointer group/tab">
                                          <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isTabEnabled ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-transparent group-hover/tab:border-indigo-400'}`}>
                                             <Check size={12} strokeWidth={3} />
                                          </div>
                                          <span className="text-xs font-bold text-gray-600 dark:text-gray-300 group-hover/tab:text-gray-900 dark:group-hover/tab:text-white transition-colors">{tab}</span>
                                          <input 
                                             type="checkbox" 
                                             className="hidden"
                                             checked={isTabEnabled || false}
                                             onChange={() => toggleTabCapability(page.id, tab)}
                                          />
                                       </label>
                                    );
                                 })}
                              </div>
                           )}
                        </div>
                     );
                  })}
               </div>
            </div>

            <div className="pt-8 border-t dark:border-slate-700 flex justify-end gap-3">
               <Button type="button" variant="ghost" onClick={() => setIsRoleModalOpen(false)} className="rounded-xl px-10 h-12 text-[10px] font-black uppercase text-gray-400">Abort</Button>
               <Button type="submit" className="h-12 px-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-600/20 transition-all active:scale-95">Save Configuration</Button>
            </div>
         </form>
      </Modal>
    </div>
  );
};
