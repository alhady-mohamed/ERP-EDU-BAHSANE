import React, { useState, useMemo, useEffect } from 'react';
import { useData, resolveDeviceMacForLog, isTimeWithinShift, SYNTHETIC_SEED_LOG_IDS, parseAuditTimestampMs } from '../services/dataService';
import { SystemUser, AuditLog, RoleDefinition, TabAction, TabActionPermissions } from '../types';
import { Button, Input, Modal, Select } from '../components/ui';
import { SYSTEM_PAGES } from '../constants';
import { 
  ShieldAlert, Trash2, Pencil, Search, Key, ShieldCheck, Lock, Unlock,
  UserPlus, Users, Eye, EyeOff, History, Check,
  ChevronRight, ChevronLeft, Shield, FileSearch, AlertCircle,
  Activity, ListPlus, Terminal,
  Ban, UserCheck, Monitor,
  ShieldCheck as VerifiedIcon, Copy as CloneIcon,
  Mail, User as UserIcon, Building2,
  CheckCircle2, XCircle, AlertTriangle, Download, Filter,
  RotateCcw, Calendar, Laptop, Smartphone, Clock, FileDown, PlusCircle,
  ArrowUpDown, ExternalLink, UploadCloud, X, Camera, Upload
} from 'lucide-react';

export const Management = () => {
  const { 
    systemUsers, auditLogs, staffAttendance, roleDefinitions, faculties, shifts, refreshShifts, fetchUserActivity,
    addSystemUser, updateSystemUser, deleteSystemUser, 
    addRoleDefinition, updateRoleDefinition, deleteRoleDefinition, cloneRoleDefinition,
    currentUser, logAction, t, theme, canAccessTab, canPerformAction
  } = useData();

  const isRTL = theme?.language === 'ar';
  
  const allMgmtTabs = useMemo(() => [
    { id: 'users' as const, label: t('systemUsersTab'), icon: Users, perm: 'System Users' },
    { id: 'roles' as const, label: t('powersRolesTab'), icon: Shield, perm: 'Roles & Powers' },
    { id: 'history' as const, label: t('historyActionsTab'), icon: History, perm: 'History Actions' },
    { id: 'audit' as const, label: t('securityAuditTab'), icon: ShieldAlert, perm: 'Security Audit' }
  ], [t]);

  const accessibleMgmtTabs = useMemo(() => {
    return allMgmtTabs.filter(tab => canAccessTab('management', tab.perm));
  }, [allMgmtTabs, canAccessTab]);

  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'history' | 'audit'>(() => {
    const allowed = allMgmtTabs.filter(tab => canAccessTab('management', tab.perm));
    return allowed[0]?.id || 'users';
  });

  useEffect(() => {
    if (accessibleMgmtTabs.length > 0 && !accessibleMgmtTabs.some(t => t.id === activeTab)) {
      setActiveTab(accessibleMgmtTabs[0].id);
    }
  }, [accessibleMgmtTabs, activeTab]);

  const canWriteUsers = canPerformAction('management', 'System Users', 'write');
  const canUpdateUsers = canPerformAction('management', 'System Users', 'update');
  const canWriteRoles = canPerformAction('management', 'Roles & Powers', 'write');
  const canUpdateRoles = canPerformAction('management', 'Roles & Powers', 'update');

  const [searchTerm, setSearchTerm] = useState('');
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [historyStatusFilter, setHistoryStatusFilter] = useState<'All' | 'Success' | 'Warning' | 'Failed' | 'Flagged'>('All');
  const [historySortDir, setHistorySortDir] = useState<'desc' | 'asc'>('desc');
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(15);
  
  // System-wide audit table states
  const [auditSearchTerm, setAuditSearchTerm] = useState('');
  const [auditStatusFilter, setAuditStatusFilter] = useState<'All' | 'Success' | 'Warning' | 'Failed' | 'Flagged' | 'Incidents'>('All');
  const [auditActionFilter, setAuditActionFilter] = useState<string>('All');
  const [auditEntityFilter, setAuditEntityFilter] = useState<string>('All');
  const [auditTimeRange, setAuditTimeRange] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [auditSortDirection, setAuditSortDirection] = useState<'desc' | 'asc'>('desc');
  const [auditPage, setAuditPage] = useState(1);
  const [auditPageSize, setAuditPageSize] = useState(15);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [viewingUser, setViewingUser] = useState<SystemUser | null>(null);
  const [viewingLog, setViewingLog] = useState<AuditLog | null>(null);
  const [editingRole, setEditingRole] = useState<RoleDefinition | null>(null);

  const [formData, setFormData] = useState<Partial<SystemUser>>({
    username: '', fullName: '', email: '', password: '', role: 'Registrar', status: 'Active', assignedFacultyId: '', allowedShiftIds: [], avatarUrl: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSyncingShifts, setIsSyncingShifts] = useState(false);
  const [avatarUploadError, setAvatarUploadError] = useState<string | null>(null);
  const [userRealActivity, setUserRealActivity] = useState<AuditLog[]>([]);
  const [isLoadingUserActivity, setIsLoadingUserActivity] = useState(false);

  const academicsShifts = useMemo(() => {
    return [...shifts].sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  }, [shifts]);

  const formatShiftClock = (timeStr?: string) => {
    if (!timeStr) return '--:--';
    const [hStr, mStr] = timeStr.split(':');
    const hours = Number(hStr);
    const minutes = Number(mStr);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return timeStr;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${hour12}:${String(minutes).padStart(2, '0')} ${ampm}`;
  };

  useEffect(() => {
    if (!isModalOpen) return;
    let active = true;
    setIsSyncingShifts(true);
    Promise.resolve(refreshShifts()).finally(() => {
      if (active) setIsSyncingShifts(false);
    });
    return () => { active = false; };
  }, [isModalOpen]);

  useEffect(() => {
    if (!viewingUser) {
      setUserRealActivity([]);
      setIsLoadingUserActivity(false);
      return;
    }
    let active = true;
    setIsLoadingUserActivity(true);
    fetchUserActivity(viewingUser)
      .then(items => {
        if (active) setUserRealActivity(items);
      })
      .finally(() => {
        if (active) setIsLoadingUserActivity(false);
      });
    return () => { active = false; };
  }, [viewingUser?.id, viewingUser?.username, auditLogs.length, staffAttendance.length, fetchUserActivity]);

  const [roleFormData, setRoleFormData] = useState<Partial<RoleDefinition>>({
    name: '', capabilities: {}
  });

  const getLogStatus = (log: AuditLog): 'Success' | 'Warning' | 'Failed' | 'Flagged' => {
    if (log.status) return log.status;
    if (log.action === 'SECURITY_EVENT') return 'Failed';
    if (log.action === 'ACCOUNT_LOCK') return 'Warning';
    if (log.action === 'DELETE') return 'Flagged';
    if (log.action === 'PERMISSION_CHANGE') return 'Warning';
    return 'Success';
  };

  const formatStatusName = (status: 'Success' | 'Warning' | 'Failed' | 'Flagged') => {
    switch (status) {
      case 'Success': return t('statusSuccess') || 'Success';
      case 'Warning': return t('statusWarning') || 'Warning';
      case 'Failed': return t('statusFailed') || 'Failed';
      case 'Flagged': return t('statusFlagged') || 'Flagged';
    }
  };

  const getStatusBadgeConfig = (status: 'Success' | 'Warning' | 'Failed' | 'Flagged') => {
    switch (status) {
      case 'Success':
        return {
          bg: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60',
          dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]',
          icon: CheckCircle2,
          label: formatStatusName('Success')
        };
      case 'Warning':
        return {
          bg: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/60',
          dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]',
          icon: AlertTriangle,
          label: formatStatusName('Warning')
        };
      case 'Failed':
        return {
          bg: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/60',
          dot: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]',
          icon: XCircle,
          label: formatStatusName('Failed')
        };
      case 'Flagged':
        return {
          bg: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800/60',
          dot: 'bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]',
          icon: ShieldAlert,
          label: formatStatusName('Flagged')
        };
    }
  };

  const getActionIcon = (action: AuditLog['action']) => {
    switch (action) {
      case 'CREATE': return PlusCircle;
      case 'UPDATE': return Pencil;
      case 'DELETE': return Trash2;
      case 'LOGIN': return Key;
      case 'LOGOUT': return Lock;
      case 'PERMISSION_CHANGE': return Shield;
      case 'SECURITY_EVENT': return AlertTriangle;
      case 'ACCOUNT_LOCK': return Lock;
      default: return Activity;
    }
  };

  const uniqueEntities = useMemo(() => {
    const set = new Set<string>();
    auditLogs.forEach(l => {
      if (l.entity) set.add(l.entity);
    });
    return Array.from(set).sort();
  }, [auditLogs]);

  const auditMetrics = useMemo(() => {
    const total = auditLogs.length;
    let success = 0;
    let warning = 0;
    let failed = 0;
    let flagged = 0;

    auditLogs.forEach(l => {
      const st = getLogStatus(l);
      if (st === 'Success') success++;
      else if (st === 'Warning') warning++;
      else if (st === 'Failed') failed++;
      else if (st === 'Flagged') flagged++;
    });

    const successRate = total > 0 ? Math.round((success / total) * 100) : 100;
    return { total, success, warning, failed, flagged, successRate };
  }, [auditLogs]);

  const filteredAuditLogs = useMemo(() => {
    let list = [...auditLogs];

    if (auditSearchTerm.trim()) {
      const term = auditSearchTerm.toLowerCase();
      list = list.filter(l => 
        (l.username || '').toLowerCase().includes(term) ||
        (l.details || '').toLowerCase().includes(term) ||
        (l.entity || '').toLowerCase().includes(term) ||
        (l.affectedNode || '').toLowerCase().includes(term) ||
        (l.ipAddress || '').toLowerCase().includes(term) ||
        resolveDeviceMacForLog(l, undefined, currentUser?.id, currentUser?.username).toLowerCase().includes(term) ||
        (l.device || '').toLowerCase().includes(term) ||
        (l.action || '').toLowerCase().includes(term) ||
        (l.id || '').toLowerCase().includes(term)
      );
    }

    if (auditStatusFilter !== 'All') {
      if (auditStatusFilter === 'Incidents') {
        list = list.filter(l => {
          const st = getLogStatus(l);
          return st === 'Flagged' || st === 'Failed';
        });
      } else {
        list = list.filter(l => getLogStatus(l) === auditStatusFilter);
      }
    }

    if (auditActionFilter !== 'All') {
      list = list.filter(l => l.action === auditActionFilter);
    }

    if (auditEntityFilter !== 'All') {
      list = list.filter(l => l.entity === auditEntityFilter);
    }

    if (auditTimeRange !== 'all') {
      const now = new Date().getTime();
      list = list.filter(l => {
        const time = new Date(l.timestamp).getTime();
        if (isNaN(time)) return true;
        const diffHours = (now - time) / (1000 * 60 * 60);
        if (auditTimeRange === 'today') return diffHours <= 24;
        if (auditTimeRange === 'week') return diffHours <= 24 * 7;
        if (auditTimeRange === 'month') return diffHours <= 24 * 30;
        return true;
      });
    }

    list.sort((a, b) => {
      const tA = new Date(a.timestamp).getTime();
      const tB = new Date(b.timestamp).getTime();
      if (!isNaN(tA) && !isNaN(tB)) {
        return auditSortDirection === 'desc' ? tB - tA : tA - tB;
      }
      return auditSortDirection === 'desc' 
        ? (b.timestamp || '').localeCompare(a.timestamp || '') 
        : (a.timestamp || '').localeCompare(b.timestamp || '');
    });

    return list;
  }, [auditLogs, auditSearchTerm, auditStatusFilter, auditActionFilter, auditEntityFilter, auditTimeRange, auditSortDirection, currentUser?.id, currentUser?.username]);

  const totalAuditPages = Math.max(1, Math.ceil(filteredAuditLogs.length / auditPageSize));

  useEffect(() => {
    if (auditPage > totalAuditPages) {
      setAuditPage(totalAuditPages);
    }
  }, [auditPage, totalAuditPages]);

  const paginatedAuditLogs = useMemo(() => {
    const safePage = Math.min(auditPage, totalAuditPages);
    const start = (safePage - 1) * auditPageSize;
    return filteredAuditLogs.slice(start, start + auditPageSize);
  }, [filteredAuditLogs, auditPage, auditPageSize, totalAuditPages]);

  const handleResetAuditFilters = () => {
    setAuditSearchTerm('');
    setAuditStatusFilter('All');
    setAuditActionFilter('All');
    setAuditEntityFilter('All');
    setAuditTimeRange('all');
    setAuditPage(1);
  };

  const handleCopyId = (id: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(id);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportCsv = () => {
    if (filteredAuditLogs.length === 0) return;
    const headers = ['Timestamp', 'Actor', 'Action', 'Status', 'Entity', 'Subsystem Node', 'Details', 'IP Address', 'MAC Address', 'Device', 'Audit ID'];
    const rows = filteredAuditLogs.map(l => [
      `"${l.timestamp}"`,
      `"${l.username}"`,
      `"${l.action}"`,
      `"${getLogStatus(l)}"`,
      `"${l.entity || ''}"`,
      `"${l.affectedNode || ''}"`,
      `"${(l.details || '').replace(/"/g, '""')}"`,
      `"${l.ipAddress || ''}"`,
      `"${resolveDeviceMacForLog(l, undefined, currentUser?.id, currentUser?.username)}"`,
      `"${l.device || ''}"`,
      `"${l.id}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `system_audit_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredUsers = systemUsers.filter(u => 
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const historyStats = useMemo(() => {
    let creates = 0;
    let updates = 0;
    let deletes = 0;
    let logins = 0;
    auditLogs.forEach(log => {
      if (log.action === 'CREATE') creates++;
      else if (log.action === 'UPDATE') updates++;
      else if (log.action === 'DELETE') deletes++;
      else if (log.action === 'LOGIN') logins++;
    });
    return { total: auditLogs.length, creates, updates, deletes, logins };
  }, [auditLogs]);

  const filteredHistory = useMemo(() => {
    let results = [...auditLogs];
    if (historySearchTerm.trim()) {
      const term = historySearchTerm.toLowerCase();
      results = results.filter(log =>
        (log.username || '').toLowerCase().includes(term) ||
        (log.details || '').toLowerCase().includes(term) ||
        (log.affectedNode || '').toLowerCase().includes(term) ||
        (log.entity || '').toLowerCase().includes(term) ||
        (log.ipAddress || '').toLowerCase().includes(term)
      );
    }
    if (actionFilter !== 'All') {
      results = results.filter(log => log.action === actionFilter);
    }
    if (historyStatusFilter !== 'All') {
      results = results.filter(log => getLogStatus(log) === historyStatusFilter);
    }
    results.sort((a, b) => {
      const tA = new Date(a.timestamp).getTime();
      const tB = new Date(b.timestamp).getTime();
      if (!isNaN(tA) && !isNaN(tB)) {
        return historySortDir === 'desc' ? tB - tA : tA - tB;
      }
      return historySortDir === 'desc'
        ? (b.timestamp || '').localeCompare(a.timestamp || '')
        : (a.timestamp || '').localeCompare(b.timestamp || '');
    });
    return results;
  }, [auditLogs, historySearchTerm, actionFilter, historyStatusFilter, historySortDir]);

  const totalHistoryPages = Math.max(1, Math.ceil(filteredHistory.length / historyPageSize));

  useEffect(() => {
    if (historyPage > totalHistoryPages) {
      setHistoryPage(totalHistoryPages);
    }
  }, [historyPage, totalHistoryPages]);

  const paginatedHistory = useMemo(() => {
    const start = (historyPage - 1) * historyPageSize;
    return filteredHistory.slice(start, start + historyPageSize);
  }, [filteredHistory, historyPage, historyPageSize]);

  const handleResetHistoryFilters = () => {
    setHistorySearchTerm('');
    setActionFilter('All');
    setHistoryStatusFilter('All');
    setHistoryPage(1);
  };

  const handleExportHistoryCsv = () => {
    if (filteredHistory.length === 0) return;
    const headers = ['Timestamp', 'Actor', 'Action', 'Status', 'Entity', 'Target Node', 'Details', 'IP Address'];
    const rows = filteredHistory.map(l => [
      `"${l.timestamp}"`,
      `"${l.username}"`,
      `"${l.action}"`,
      `"${getLogStatus(l)}"`,
      `"${l.entity || ''}"`,
      `"${l.affectedNode || ''}"`,
      `"${(l.details || '').replace(/"/g, '""')}"`,
      `"${l.ipAddress || ''}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `history_actions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const securityLogs = useMemo(() => {
      return auditLogs.filter(log => 
        log.action === 'SECURITY_EVENT' || 
        log.action === 'PERMISSION_CHANGE' || 
        log.action === 'ACCOUNT_LOCK' ||
        log.action === 'LOGIN'
      );
  }, [auditLogs]);

  const resizeUserAvatar = (file: File, maxDim = 320): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(ev.target?.result as string);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = ev.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const handleUserAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarUploadError(t('userAvatarInvalidError'));
      return;
    }
    try {
      setAvatarUploadError(null);
      const compressedDataUrl = await resizeUserAvatar(file, 320);
      setFormData(prev => ({ ...prev, avatarUrl: compressedDataUrl }));
    } catch {
      setAvatarUploadError(t('userAvatarInvalidError'));
    }
  };

  const handleOpenAdd = () => {
    setEditingUser(null);
    setShowPassword(false);
    setAvatarUploadError(null);
    const defaultRole = roleDefinitions[1] || roleDefinitions[0];
    setFormData({ username: '', fullName: '', email: '', password: '', role: defaultRole.name, status: 'Active', assignedFacultyId: '', allowedShiftIds: [], avatarUrl: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (e: React.MouseEvent, user: SystemUser) => {
    e.stopPropagation();
    setEditingUser(user);
    setShowPassword(false);
    setAvatarUploadError(null);
    setFormData({
      ...user,
      avatarUrl: user.avatarUrl || '',
      allowedShiftIds: Array.isArray(user.allowedShiftIds) ? [...user.allowedShiftIds] : []
    });
    setIsModalOpen(true);
  };

  const toggleUserAllowedShift = (shiftId: string) => {
    setFormData(prev => {
      const current = Array.isArray(prev.allowedShiftIds) ? prev.allowedShiftIds : [];
      const exists = current.includes(shiftId);
      return {
        ...prev,
        allowedShiftIds: exists ? current.filter(id => id !== shiftId) : [...current, shiftId]
      };
    });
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
    setRoleFormData({ name: '', capabilities: {}, permissions: {} });
    setIsRoleModalOpen(true);
  };

  const handleOpenEditRole = (role: RoleDefinition) => {
    setEditingRole(role);
    setRoleFormData(JSON.parse(JSON.stringify(role)));
    setIsRoleModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validShiftIds = new Set(academicsShifts.map(s => s.id));
    const normalizedAllowedShifts = Array.isArray(formData.allowedShiftIds)
      ? formData.allowedShiftIds.filter(id => validShiftIds.has(id))
      : [];
    if (editingUser) {
      updateSystemUser({ ...editingUser, ...formData, allowedShiftIds: normalizedAllowedShifts } as SystemUser);
    } else {
      addSystemUser({ ...formData, allowedShiftIds: normalizedAllowedShifts, id: crypto.randomUUID() } as SystemUser);
    }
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
    const currentPerms = { ...(roleFormData.permissions || {}) };
    const hasAccess = (current[pageId]?.length || 0) > 0;
    
    if (hasAccess) {
      current[pageId] = [];
    } else {
      current[pageId] = [...allTabs];
      allTabs.forEach(tabId => {
        const permKey = `${pageId}:${tabId}`;
        if (!currentPerms[permKey]) {
          currentPerms[permKey] = { read: true, write: true, update: true, import: true, export: true };
        }
      });
    }
    setRoleFormData({ ...roleFormData, capabilities: current, permissions: currentPerms });
  };

  const toggleTabCapability = (pageId: string, tabId: string) => {
    const current = { ...(roleFormData.capabilities || {}) };
    const pageTabs = (current[pageId] as string[]) || [];
    const currentPerms = { ...(roleFormData.permissions || {}) };
    
    if (pageTabs.includes(tabId)) {
      current[pageId] = pageTabs.filter(t => t !== tabId);
    } else {
      current[pageId] = [...pageTabs, tabId];
      // When newly enabling a tab, ensure default full permissions exist
      const permKey = `${pageId}:${tabId}`;
      if (!currentPerms[permKey]) {
        currentPerms[permKey] = { read: true, write: true, update: true, import: true, export: true };
      }
    }
    setRoleFormData({ ...roleFormData, capabilities: current, permissions: currentPerms });
  };

  const toggleTabActionPermission = (pageId: string, tabId: string, action: TabAction) => {
    const permKey = `${pageId}:${tabId}`;
    const currentPerms = { ...(roleFormData.permissions || {}) };
    const tabPerm = { ...(currentPerms[permKey] || { read: true, write: true, update: true, import: true, export: true }) };
    tabPerm[action] = !tabPerm[action];
    currentPerms[permKey] = tabPerm;
    setRoleFormData({ ...roleFormData, permissions: currentPerms });
  };

  const setAllTabActions = (pageId: string, tabId: string, state: boolean) => {
    const permKey = `${pageId}:${tabId}`;
    const currentPerms = { ...(roleFormData.permissions || {}) };
    currentPerms[permKey] = {
      read: state,
      write: state,
      update: state,
      import: state,
      export: state,
    };
    setRoleFormData({ ...roleFormData, permissions: currentPerms });
  };

  const getTabPermState = (pageId: string, tabId: string, action: TabAction): boolean => {
    const permKey = `${pageId}:${tabId}`;
    const perm = roleFormData.permissions?.[permKey];
    if (!perm || perm[action] === undefined) return true;
    return Boolean(perm[action]);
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

  const formatActionName = (action: AuditLog['action']) => {
    if (!isRTL) return action;
    switch (action) {
      case 'CREATE': return 'إنشاء (CREATE)';
      case 'UPDATE': return 'تعديل (UPDATE)';
      case 'DELETE': return 'حذف (DELETE)';
      case 'LOGIN': return 'دخول (LOGIN)';
      case 'PERMISSION_CHANGE': return 'صلاحيات (PERM)';
      case 'SECURITY_EVENT': return 'حدث أمني (SECURITY)';
      case 'ACCOUNT_LOCK': return 'قفل حساب (LOCK)';
      default: return action;
    }
  };

  const formatRoleName = (roleName: string) => {
    if (!isRTL) return roleName;
    switch (roleName) {
      case 'Admin': return 'مسؤول النظام (Admin)';
      case 'Registrar': return 'مسجل الكلية (Registrar)';
      case 'Bursar': return 'المسؤول المالي (Bursar)';
      case 'Faculty Head': return 'رئيس الكلية (Faculty Head)';
      case 'HR Manager': return 'مدير الموارد البشرية (HR)';
      default: return roleName;
    }
  };

  const formatStatus = (status: string) => {
    if (status === 'Active') return t('statusActiveBadge');
    if (status === 'Locked') return t('statusLockedBadge');
    if (status === 'Disabled') return t('statusDisabledBadge');
    return status;
  };

  const getLocalizedPageLabel = (pageId: string, defaultLabel: string) => {
    if (!isRTL) return defaultLabel;
    const arabicPages: Record<string, string> = {
      dashboard: 'لوحة التحكم',
      students: 'شؤون الطلاب',
      instructors: 'هيئة التدريس',
      hr: 'الموارد البشرية',
      courses: 'المقررات الدراسية',
      academics: 'الشؤون الأكاديمية',
      exams: 'الامتحانات والتقييم',
      attendance: 'سجل الحضور والغياب',
      finance: 'الإدارة المالية',
      management: 'إدارة النظام والوصول'
    };
    return arabicPages[pageId] || defaultLabel;
  };

  const getLocalizedTabLabel = (pageId: string, tab: string) => {
    if (!isRTL) {
      if (pageId === 'hr' && tab === 'Dashboard') return 'Overview';
      return tab;
    }
    const arabicTabs: Record<string, Record<string, string>> = {
      dashboard: { 'Summary': 'ملخص عام' },
      students: { 'Registry': 'سجل الطلاب', 'New Admission': 'قبول جديد', 'Bulk Admission': 'تسجيل جماعي' },
      instructors: { 'Registry': 'سجل المحاضرين', 'New Appointment': 'تعيين جديد', 'Bulk Sync': 'مزامنة مجمعة' },
      hr: { 'Dashboard': 'نظرة عامة', 'Employees': 'سجل الموظفين', 'Leave Management': 'إدارة الإجازات', 'Recruitment': 'التوظيف', 'Payroll': 'الرواتب' },
      courses: { 'Catalog': 'دليل المقررات', 'New Module': 'مقرر جديد', 'Bulk Sync': 'مزامنة مجمعة' },
      academics: { 'Faculties': 'الكليات', 'Staffs': 'الأقسام والكوادر', 'Classes': 'الفصول الدراسية', 'Facilities': 'القاعات والمرافق', 'Shifts': 'الفترات الدراسية' },
      exams: { 'Registry': 'سجل الاختبارات', 'Schedule': 'جدول الاختبارات', 'Transcript History': 'سجل العلامات والنتائج', 'Bulk Sync': 'مزامنة مجمعة' },
      attendance: { 'Registry': 'سجل الحضور', 'Daily Presence': 'التحضير اليومي', 'Batch Audit': 'تدقيق الدفعات', 'Bulk Sync': 'مزامنة مجمعة' },
      finance: { 'Money Summary': 'الملخص المالي', 'Current Payments': 'الدفعات والرسوم', 'Closing the Month': 'إقفال الشهر', 'Find Trans History': 'سجل المعاملات', 'Settings': 'إعدادات المالية' },
      management: { 'System Users': 'مستخدمو النظام', 'Roles & Powers': 'الأدوار والصلاحيات', 'History Actions': 'سجل العمليات', 'Security Audit': 'التدقيق الأمني' }
    };
    return arabicTabs[pageId]?.[tab] || tab;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Unified Enterprise Header & Segmented Tab Dock */}
      <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm relative">
        <div className="overflow-hidden rounded-t-[2rem]">
          <div className="h-1 w-full bg-gradient-to-r from-[var(--color-primary)] via-indigo-500 to-sky-500 opacity-90" />
        </div>

        {/* Tier 1: Identity & Administrative Actions */}
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-100 dark:border-slate-700/70">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-indigo-600 text-white shadow-lg shadow-[var(--color-primary)]/25 ring-1 ring-white/15 flex items-center justify-center shrink-0">
              <ShieldAlert size={26} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                  {t('accessControlCenter')}
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-black tabular-nums bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-600/70">
                  {systemUsers.length}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {t('accessControlSubtitle')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto justify-start lg:justify-end">
            {canWriteRoles && (
              <Button
                variant="secondary"
                onClick={handleOpenAddRole}
                className="h-10 px-4 rounded-xl text-xs font-black uppercase tracking-wider border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70 transition-all flex items-center gap-2"
              >
                <ListPlus size={16} className="text-[var(--color-primary)]" />
                <span>{t('defineRolePreset')}</span>
              </Button>
            )}
            {canWriteUsers && (
              <Button
                onClick={handleOpenAdd}
                className="h-10 px-5 rounded-xl shadow-md shadow-[var(--color-primary)]/20 bg-[var(--color-primary)] hover:opacity-95 text-white font-black uppercase text-xs tracking-wider transition-all active:scale-95 flex items-center gap-2"
              >
                <UserPlus size={16} />
                <span>{t('registerPersonnel')}</span>
              </Button>
            )}
          </div>
        </div>

        {/* Tier 2: Integrated Segmented Navigation Tabs */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50/70 dark:bg-slate-900/40 rounded-b-[2rem] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 p-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs w-full lg:w-auto">
            {accessibleMgmtTabs.map(tab => {
              const isActive = activeTab === tab.id;
              const tabCount = tab.id === 'users'
                ? systemUsers.length
                : tab.id === 'roles'
                ? roleDefinitions.length
                : tab.id === 'history'
                ? auditLogs.length
                : securityLogs.length;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id as any); setSearchTerm(''); setHistorySearchTerm(''); }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all ${
                    isActive
                      ? 'bg-[var(--color-primary)] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/70'
                  }`}
                >
                  <tab.icon size={15} />
                  <span>{tab.label}</span>
                  <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black tabular-nums ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                  }`}>
                    {tabCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SYSTEM USERS TAB */}
      {activeTab === 'users' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4">
           <div className="bg-white dark:bg-slate-800/95 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[260px] group">
                  <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[var(--color-primary)] transition-colors" size={18} />
                  <input 
                    type="text" 
                    placeholder={t('searchUsersPlaceholder')} 
                    className="w-full h-10 ps-10 pe-9 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] outline-none transition-all"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
                      aria-label="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
              </div>
              <div className="h-10 px-4 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-xl border border-emerald-200/70 dark:border-emerald-800/50 flex items-center gap-2 shrink-0">
                 <VerifiedIcon size={16} className="text-emerald-500" />
                 <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300 tabular-nums">
                   {t('registryCountBadge', { n: filteredUsers.length })}
                 </span>
              </div>
           </div>

           <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                 <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                    <thead className="bg-gray-50/50 dark:bg-slate-700/30 text-gray-500 font-bold text-[10px] uppercase tracking-[0.2em]">
                       <tr>
                          <th className="px-8 py-6">{t('colIdentityRef')}</th>
                          <th className="px-6 py-6">{t('colSystemId')}</th>
                          <th className="px-6 py-6">{t('colRolePreset')}</th>
                          <th className="px-6 py-6 text-center">{t('colAccountStatus')}</th>
                          <th className={`px-6 py-6 ${isRTL ? 'text-left pl-10' : 'text-right pr-10'}`}>{t('colAdministrative')}</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                       {filteredUsers.map(user => (
                          <tr key={user.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/20 group transition-colors cursor-pointer" onClick={() => setViewingUser(user)}>
                             <td className="px-8 py-5">
                                <div className="flex items-center gap-4">
                                   <div className="w-12 h-12 rounded-[1.25rem] bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center font-black text-lg border-2 border-white dark:border-slate-800 shadow-sm shrink-0">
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
                                <div className="flex flex-col gap-1.5">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 dark:bg-slate-700 rounded-lg text-[10px] font-black text-gray-500 uppercase tracking-widest border border-gray-200 dark:border-slate-600 w-fit">
                                       <Shield size={12} className="text-indigo-500" /> {formatRoleName(user.role)}
                                    </span>
                                    {user.assignedFacultyId && (
                                        <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 px-1">
                                            {faculties.find(f => f.id === user.assignedFacultyId)?.name}
                                        </span>
                                    )}
                                    {Array.isArray(user.allowedShiftIds) && user.allowedShiftIds.length > 0 ? (
                                        <div className="flex flex-wrap gap-1 px-0.5">
                                          {shifts
                                            .filter(s => user.allowedShiftIds!.includes(s.id))
                                            .map(s => (
                                              <span key={s.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/60 tabular-nums">
                                                <Clock size={10} />
                                                {s.name} ({s.startTime}–{s.endTime})
                                              </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 px-1 text-[9px] font-bold text-slate-400 dark:text-slate-500">
                                          <Clock size={10} /> {t('shiftUnrestrictedBadge')}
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
                                   {formatStatus(user.status)}
                                </span>
                             </td>
                             <td className={`px-6 py-5 ${isRTL ? 'text-left pl-6' : 'text-right pr-6'}`} onClick={e => e.stopPropagation()}>
                                <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'} gap-1 opacity-0 group-hover:opacity-100 transition-opacity`}>
                                   <button onClick={() => setViewingUser(user)} className="p-2.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded-xl transition-all" title={t('viewProfileTooltip')}>
                                      <Eye size={18}/>
                                   </button>
                                   {canUpdateUsers && (
                                      <>
                                         <button onClick={(e) => toggleUserLock(e, user)} className={`p-2.5 rounded-xl transition-all ${user.status === 'Locked' ? 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100' : 'text-amber-600 bg-amber-50 hover:bg-amber-100'}`} title={user.status === 'Locked' ? t('unlockAccountTooltip') : t('lockAccountTooltip')}>
                                            {user.status === 'Locked' ? <Unlock size={18}/> : <Lock size={18}/>}
                                         </button>
                                         <button onClick={(e) => handleOpenEdit(e, user)} className="p-2.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded-xl transition-all" title={t('editUserTooltip')}><Pencil size={18}/></button>
                                         <button onClick={(e) => handleDeleteUser(e, user.id)} className="p-2.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-700 rounded-xl transition-all" disabled={user.id === currentUser?.id} title={t('deleteUserTooltip')}><Trash2 size={18}/></button>
                                      </>
                                   )}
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

      {/* ROLES & POWERS TAB */}
      {activeTab === 'roles' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4">
           <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {roleDefinitions.map(role => {
                 const totalPerms = Object.values(role.capabilities).flat().length;
                 const accessibleModules = Object.keys(role.capabilities).filter(k => role.capabilities[k].length > 0).length;
                 return (
                    <div key={role.id} className="bg-white dark:bg-slate-800/95 p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md transition-all group relative overflow-hidden flex flex-col h-full">
                       <div className="flex justify-between items-start mb-6">
                          <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl group-hover:scale-110 transition-transform"><ShieldCheck size={28}/></div>
                          {role.isLocked && <Lock size={16} className="text-gray-400" />}
                       </div>
                       
                       <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight mb-2">
                         {formatRoleName(role.name)}
                       </h3>
                       <div className="flex gap-2 mb-6">
                          <span className="px-3 py-1 bg-gray-50 dark:bg-slate-900 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-500 border border-gray-100 dark:border-slate-700">
                            {t('modulesCountBadge', { n: accessibleModules })}
                          </span>
                          <span className="px-3 py-1 bg-gray-50 dark:bg-slate-900 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-500 border border-gray-100 dark:border-slate-700">
                            {t('actionsCountBadge', { n: totalPerms })}
                          </span>
                       </div>

                       <div className="mt-auto space-y-3">
                          <Button onClick={() => handleOpenEditRole(role)} variant="secondary" className="w-full justify-between h-12 rounded-xl text-xs font-black uppercase tracking-widest border border-gray-100 dark:border-slate-700 flex items-center">
                             <span>{t('configurePowersBtn')}</span> 
                             <ChevronRight size={14} className={isRTL ? 'rotate-180' : ''}/>
                          </Button>
                          {(canWriteRoles || canUpdateRoles) && (
                             <div className="flex gap-2">
                                {canWriteRoles && (
                                   <Button onClick={() => cloneRoleDefinition(role.id)} className="flex-1 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 hover:bg-indigo-100 border-none flex items-center justify-center" title={t('cloneRoleTooltip')}>
                                      <CloneIcon size={16}/>
                                   </Button>
                                )}
                                {!role.isLocked && canUpdateRoles && (
                                   <Button onClick={() => deleteRoleDefinition(role.id)} className="flex-1 h-12 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-600 hover:bg-rose-100 border-none flex items-center justify-center" title={t('deleteRoleTooltip')}>
                                      <Trash2 size={16}/>
                                   </Button>
                                )}
                             </div>
                          )}
                       </div>
                    </div>
                 );
              })}
           </div>
        </div>
      )}

      {/* HISTORY ACTIONS TAB */}
      {activeTab === 'history' && (
        <div className="space-y-5 animate-in slide-in-from-bottom-4">
          {/* Interactive KPI Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => { setActionFilter('All'); setHistoryPage(1); }}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                actionFilter === 'All'
                  ? 'border-[var(--color-primary)]/60 ring-2 ring-[var(--color-primary)]/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {t('auditMetricsTotal') || 'Total Actions'}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1 tabular-nums">
                  {historyStats.total}
                </p>
              </div>
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-[var(--color-primary)] dark:text-indigo-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <History size={22} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => { setActionFilter(actionFilter === 'CREATE' ? 'All' : 'CREATE'); setHistoryPage(1); }}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                actionFilter === 'CREATE'
                  ? 'border-emerald-500/60 ring-2 ring-emerald-500/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {t('createsFilter') || 'Creates'}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                  {historyStats.creates}
                </p>
              </div>
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <PlusCircle size={22} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => { setActionFilter(actionFilter === 'UPDATE' ? 'All' : 'UPDATE'); setHistoryPage(1); }}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                actionFilter === 'UPDATE'
                  ? 'border-sky-500/60 ring-2 ring-sky-500/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {t('updatesFilter') || 'Updates'}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-sky-600 dark:text-sky-400 mt-1 tabular-nums">
                  {historyStats.updates}
                </p>
              </div>
              <div className="p-3 bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <Pencil size={22} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => { setActionFilter(actionFilter === 'DELETE' ? 'All' : 'DELETE'); setHistoryPage(1); }}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                actionFilter === 'DELETE'
                  ? 'border-rose-500/60 ring-2 ring-rose-500/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {t('deletesFilter') || 'Deletes'}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400 mt-1 tabular-nums">
                  {historyStats.deletes}
                </p>
              </div>
              <div className="p-3 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <Trash2 size={22} />
              </div>
            </button>
          </div>

          {/* Search, Filter & Export Toolbar */}
          <div className="bg-white dark:bg-slate-800/95 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md group">
              <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[var(--color-primary)] transition-colors pointer-events-none" size={16} />
              <input
                type="text"
                placeholder={t('searchLogsPlaceholder')}
                className="w-full h-10 ps-10 pe-9 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] outline-none transition-all"
                value={historySearchTerm}
                onChange={e => { setHistorySearchTerm(e.target.value); setHistoryPage(1); }}
              />
              {historySearchTerm && (
                <button
                  type="button"
                  onClick={() => { setHistorySearchTerm(''); setHistoryPage(1); }}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={actionFilter}
                onChange={e => { setActionFilter(e.target.value); setHistoryPage(1); }}
                aria-label={t('auditActionFilter') || 'Filter by action'}
                className="h-10 px-3 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]"
              >
                <option value="All">{t('allActionsFilter')}</option>
                <option value="CREATE">{t('createsFilter')}</option>
                <option value="UPDATE">{t('updatesFilter')}</option>
                <option value="DELETE">{t('deletesFilter')}</option>
                <option value="LOGIN">{t('loginsFilter')}</option>
                <option value="LOGOUT">LOGOUT</option>
                <option value="PERMISSION_CHANGE">PERMISSION_CHANGE</option>
                <option value="SECURITY_EVENT">SECURITY_EVENT</option>
                <option value="ACCOUNT_LOCK">ACCOUNT_LOCK</option>
              </select>

              <select
                value={historyStatusFilter}
                onChange={e => { setHistoryStatusFilter(e.target.value as any); setHistoryPage(1); }}
                aria-label={t('auditStatusFilter') || 'Filter by status'}
                className="h-10 px-3 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]"
              >
                <option value="All">{t('allStatuses') || 'All Statuses'}</option>
                <option value="Success">{formatStatusName('Success')}</option>
                <option value="Warning">{formatStatusName('Warning')}</option>
                <option value="Failed">{formatStatusName('Failed')}</option>
                <option value="Flagged">{formatStatusName('Flagged')}</option>
              </select>

              <button
                type="button"
                onClick={() => { setHistorySortDir(prev => prev === 'desc' ? 'asc' : 'desc'); setHistoryPage(1); }}
                className="h-10 px-3.5 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Sort order"
              >
                <ArrowUpDown size={14} className="text-[var(--color-primary)] dark:text-indigo-400" />
                <span>{historySortDir === 'desc' ? 'Newest' : 'Oldest'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportHistoryCsv}
                disabled={filteredHistory.length === 0}
                className="h-10 px-3.5 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <FileDown size={14} className="text-[var(--color-primary)] dark:text-indigo-400" />
                <span>CSV</span>
              </button>

              {(historySearchTerm || actionFilter !== 'All' || historyStatusFilter !== 'All') && (
                <button
                  type="button"
                  onClick={handleResetHistoryFilters}
                  className="h-10 px-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200/80 dark:border-rose-800/60 text-rose-600 dark:text-rose-300 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>{t('clearAuditFilters') || 'Reset'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Paginated History Actions Table */}
          <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
            {/* Table Meta Strip & Rows Per Page */}
            <div className="px-5 sm:px-7 py-3.5 border-b border-slate-100 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                <History size={15} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                <span>{t('historyActionsTab')}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {filteredHistory.length === 0
                    ? '0'
                    : `${(historyPage - 1) * historyPageSize + 1}–${Math.min(filteredHistory.length, historyPage * historyPageSize)}`}{' '}
                  / {filteredHistory.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rows:</span>
                <select
                  value={historyPageSize}
                  onChange={e => { setHistoryPageSize(Number(e.target.value)); setHistoryPage(1); }}
                  aria-label="Rows per page"
                  className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer tabular-nums"
                >
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                <thead className="bg-slate-50/90 dark:bg-slate-900/50 border-b border-slate-200/70 dark:border-slate-700/70">
                  <tr>
                    <th className="px-5 sm:px-7 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em]">{t('colTimestamp')}</th>
                    <th className="px-5 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em]">{t('colActor')}</th>
                    <th className="px-5 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em]">{t('colActionType')}</th>
                    <th className="px-5 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em]">{t('colTargetNode')}</th>
                    <th className="px-5 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em]">{t('colDetails')}</th>
                    <th className="px-5 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em] text-center">{t('colStatus')}</th>
                    <th className="px-5 sm:px-7 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em] text-center">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {paginatedHistory.map(log => {
                    const statusConfig = getStatusBadgeConfig(getLogStatus(log));
                    const StatusIcon = statusConfig.icon;
                    const ActionIcon = getActionIcon(log.action);
                    return (
                      <tr
                        key={log.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-700/25 transition-colors cursor-pointer group"
                        onClick={() => setViewingLog(log)}
                      >
                        <td className="px-5 sm:px-7 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                            <Clock size={13} className="text-slate-400 group-hover:text-[var(--color-primary)] transition-colors shrink-0" />
                            <span>{log.timestamp}</span>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/50 text-[var(--color-primary)] dark:text-indigo-300 flex items-center justify-center font-black text-[11px] shrink-0">
                              {(log.username || 'U').slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[140px]">
                                {log.username}
                              </p>
                              <p className="text-[10px] font-mono text-slate-400 tabular-nums">
                                {log.ipAddress || '127.0.0.1'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${getActionStyle(log.action)}`}>
                            <ActionIcon size={11} />
                            <span>{formatActionName(log.action)}</span>
                          </span>
                        </td>

                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700/70 text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300">
                            {log.affectedNode || t('systemRootNode')}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 max-w-xs">
                          <p className="text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-1" title={log.details}>
                            {log.details}
                          </p>
                        </td>

                        <td className="px-5 py-3.5 whitespace-nowrap text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${statusConfig.bg}`}>
                            <StatusIcon size={11} />
                            <span>{statusConfig.label}</span>
                          </span>
                        </td>

                        <td className="px-5 sm:px-7 py-3.5 whitespace-nowrap text-center" onClick={e => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setViewingLog(log)}
                            className="p-2 rounded-xl text-slate-400 hover:text-[var(--color-primary)] hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
                            title="Inspect Log"
                          >
                            <Eye size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {paginatedHistory.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-20 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-center mx-auto mb-3">
                          <History size={28} className="text-slate-300 dark:text-slate-600" />
                        </div>
                        <p className="text-sm font-black text-slate-600 dark:text-slate-300 uppercase">
                          {t('noLogsFoundMsg')}
                        </p>
                        {(historySearchTerm || actionFilter !== 'All' || historyStatusFilter !== 'All') && (
                          <button
                            type="button"
                            onClick={handleResetHistoryFilters}
                            className="mt-3 px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/50 text-[var(--color-primary)] dark:text-indigo-300 text-xs font-black uppercase tracking-wider hover:bg-indigo-100 transition-colors cursor-pointer"
                          >
                            {t('clearAuditFilters') || 'Reset Filters'}
                          </button>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {filteredHistory.length > 0 && (
              <div className="px-5 sm:px-7 py-4 border-t border-slate-100 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                  Page {historyPage} of {totalHistoryPages} · Showing{' '}
                  {Math.min(filteredHistory.length, (historyPage - 1) * historyPageSize + 1)}–
                  {Math.min(filteredHistory.length, historyPage * historyPageSize)} of {filteredHistory.length} records
                </div>

                {totalHistoryPages > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={historyPage === 1}
                      onClick={() => setHistoryPage(prev => Math.max(1, prev - 1))}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    {Array.from({ length: Math.min(5, totalHistoryPages) }, (_, i) => {
                      const startPage = totalHistoryPages > 5
                        ? Math.max(1, Math.min(historyPage - 2, totalHistoryPages - 4))
                        : 1;
                      const pageNum = startPage + i;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setHistoryPage(pageNum)}
                          className={`w-9 h-9 rounded-xl text-xs font-black tabular-nums transition-all cursor-pointer ${
                            historyPage === pageNum
                              ? 'bg-[var(--color-primary)] text-white shadow-sm'
                              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={historyPage === totalHistoryPages}
                      onClick={() => setHistoryPage(prev => Math.min(totalHistoryPages, prev + 1))}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                      aria-label="Next page"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECURITY AUDIT TAB */}
      {activeTab === 'audit' && (
        <div className="space-y-5 animate-in slide-in-from-right-4">
          {/* Interactive Security Telemetry KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => { setAuditStatusFilter('All'); setAuditPage(1); }}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                auditStatusFilter === 'All'
                  ? 'border-[var(--color-primary)]/60 ring-2 ring-[var(--color-primary)]/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {t('auditMetricsTotal')}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1 tabular-nums">
                  {auditMetrics.total}
                </p>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5 truncate">
                  {t('auditLiveMonitoring')}
                </p>
              </div>
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-[var(--color-primary)] dark:text-indigo-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <Activity size={22} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => { setAuditStatusFilter(auditStatusFilter === 'Success' ? 'All' : 'Success'); setAuditPage(1); }}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                auditStatusFilter === 'Success'
                  ? 'border-emerald-500/60 ring-2 ring-emerald-500/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {t('auditMetricsSuccess')}
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {auditMetrics.success}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-black tabular-nums bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/50">
                    {auditMetrics.successRate}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5 truncate">
                  Verified operations
                </p>
              </div>
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <CheckCircle2 size={22} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => { setAuditStatusFilter(auditStatusFilter === 'Warning' ? 'All' : 'Warning'); setAuditPage(1); }}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                auditStatusFilter === 'Warning'
                  ? 'border-amber-500/60 ring-2 ring-amber-500/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {t('auditMetricsWarnings')}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
                  {auditMetrics.warning}
                </p>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5 truncate">
                  Locks & privilege changes
                </p>
              </div>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <AlertTriangle size={22} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => { setAuditStatusFilter(auditStatusFilter === 'Incidents' ? 'All' : 'Incidents'); setAuditPage(1); }}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                auditStatusFilter === 'Incidents' || auditStatusFilter === 'Flagged' || auditStatusFilter === 'Failed'
                  ? 'border-rose-500/60 ring-2 ring-rose-500/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {t('auditMetricsFlagged')}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400 mt-1 tabular-nums">
                  {auditMetrics.flagged + auditMetrics.failed}
                </p>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5 truncate">
                  High risk & deletes
                </p>
              </div>
              <div className="p-3 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <ShieldAlert size={22} />
              </div>
            </button>
          </div>

          {/* High Priority Security Events Console */}
          {securityLogs.length > 0 && (
            <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
              <div className="h-1 w-full bg-gradient-to-r from-rose-500 via-amber-500 to-[var(--color-primary)] opacity-90" />
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200/70 dark:border-rose-800/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                      <AlertCircle size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
                          {t('highPriorityEventsHeader')}
                        </h4>
                        <span className="px-2 py-0.5 rounded-lg text-[10px] font-black tabular-nums bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-800/50">
                          {securityLogs.length}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('securityConsoleDesc')}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/50 text-[11px] font-black uppercase tracking-wider">
                    <ShieldCheck size={14} />
                    <span>{t('monitoringActiveBadge')}</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {securityLogs.slice(0, 3).map(log => {
                    const statusConfig = getStatusBadgeConfig(getLogStatus(log));
                    const StatusIcon = statusConfig.icon;
                    return (
                      <button
                        type="button"
                        key={log.id}
                        onClick={() => setViewingLog(log)}
                        className="text-start p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-900/50 hover:bg-indigo-50/50 dark:hover:bg-slate-700/40 border border-slate-200/80 dark:border-slate-700/70 hover:border-[var(--color-primary)]/40 transition-all cursor-pointer flex items-start gap-3 group"
                      >
                        <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-slate-500 group-hover:text-[var(--color-primary)] transition-colors shrink-0">
                          <StatusIcon size={15} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-xs font-black text-slate-900 dark:text-white truncate">@{log.username}</span>
                            <span className="text-[10px] font-mono text-slate-400 shrink-0 tabular-nums">{log.timestamp}</span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{log.details}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Main Search & Multi-Filter Control Console */}
          <div className="bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
              {/* Search Input */}
              <div className="relative flex-1 max-w-xl group">
                <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[var(--color-primary)] transition-colors pointer-events-none" size={16} />
                <input
                  type="text"
                  placeholder={t('searchAuditLogsPlaceholder')}
                  className="w-full h-10 ps-10 pe-9 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] outline-none transition-all"
                  value={auditSearchTerm}
                  onChange={e => { setAuditSearchTerm(e.target.value); setAuditPage(1); }}
                />
                {auditSearchTerm && (
                  <button
                    type="button"
                    onClick={() => { setAuditSearchTerm(''); setAuditPage(1); }}
                    aria-label="Clear search"
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Actions Right */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredAuditLogs.length === 0}
                  className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200 text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  title={t('exportAuditCsvBtn')}
                >
                  <FileDown size={15} className="text-[var(--color-primary)] dark:text-indigo-400" />
                  <span>{t('exportAuditCsvBtn')}</span>
                </button>

                {(auditSearchTerm || auditStatusFilter !== 'All' || auditActionFilter !== 'All' || auditEntityFilter !== 'All' || auditTimeRange !== 'all') && (
                  <button
                    type="button"
                    onClick={handleResetAuditFilters}
                    className="h-10 px-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw size={13} />
                    <span>{t('clearAuditFilters')}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filter Dropdown Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-100 dark:border-slate-700/70">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                  <Filter size={10} /> {t('auditStatusFilter')}
                </label>
                <select
                  value={auditStatusFilter}
                  onChange={e => { setAuditStatusFilter(e.target.value as any); setAuditPage(1); }}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]"
                >
                  <option value="All">{t('allStatuses')}</option>
                  <option value="Success">{t('statusSuccess')}</option>
                  <option value="Warning">{t('statusWarning')}</option>
                  <option value="Failed">{t('statusFailed')}</option>
                  <option value="Flagged">{t('statusFlagged')}</option>
                  <option value="Incidents">{t('auditMetricsFlagged') || 'Incidents (Flagged & Failed)'}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                  <Activity size={10} /> {t('auditActionFilter')}
                </label>
                <select
                  value={auditActionFilter}
                  onChange={e => { setAuditActionFilter(e.target.value); setAuditPage(1); }}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]"
                >
                  <option value="All">{t('allActionsFilter')}</option>
                  <option value="CREATE">{t('createsFilter')} (CREATE)</option>
                  <option value="UPDATE">{t('updatesFilter')} (UPDATE)</option>
                  <option value="DELETE">{t('deletesFilter')} (DELETE)</option>
                  <option value="LOGIN">{t('loginsFilter')} (LOGIN)</option>
                  <option value="LOGOUT">LOGOUT</option>
                  <option value="PERMISSION_CHANGE">PERMISSION_CHANGE</option>
                  <option value="SECURITY_EVENT">SECURITY_EVENT</option>
                  <option value="ACCOUNT_LOCK">ACCOUNT_LOCK</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                  <Building2 size={10} /> {t('auditEntityFilter')}
                </label>
                <select
                  value={auditEntityFilter}
                  onChange={e => { setAuditEntityFilter(e.target.value); setAuditPage(1); }}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]"
                >
                  <option value="All">{t('allModules')}</option>
                  {uniqueEntities.map(ent => (
                    <option key={ent} value={ent}>{ent}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                  <Calendar size={10} /> Time Horizon
                </label>
                <select
                  value={auditTimeRange}
                  onChange={e => { setAuditTimeRange(e.target.value as any); setAuditPage(1); }}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today (24h)</option>
                  <option value="week">Past 7 Days</option>
                  <option value="month">Past 30 Days</option>
                </select>
              </div>

              <div className="space-y-1 col-span-2 sm:col-span-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                  <ArrowUpDown size={10} /> Sorting
                </label>
                <button
                  type="button"
                  onClick={() => { setAuditSortDirection(prev => prev === 'desc' ? 'asc' : 'desc'); setAuditPage(1); }}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <span>{auditSortDirection === 'desc' ? 'Newest First' : 'Oldest First'}</span>
                  <ArrowUpDown size={14} className="text-[var(--color-primary)] dark:text-indigo-400" />
                </button>
              </div>
            </div>
          </div>

          {/* Searchable Audit Log Table Container */}
          <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
            {/* Table Header Summary */}
            <div className="px-5 sm:px-7 py-3.5 border-b border-slate-100 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-[var(--color-primary)] dark:text-indigo-400">
                  <ShieldAlert size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-white">
                    {t('auditLiveMonitoring')}
                  </h4>
                  <p className="text-[11px] font-bold text-slate-400 tabular-nums">
                    {t('auditShowingCount', { shown: filteredAuditLogs.length, total: auditLogs.length })}
                  </p>
                </div>
              </div>

              {/* Page Size Selector */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rows:</span>
                <select
                  value={auditPageSize}
                  onChange={e => { setAuditPageSize(Number(e.target.value)); setAuditPage(1); }}
                  aria-label="Rows per page"
                  className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer tabular-nums"
                >
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>

            {/* Table Body */}
            <div className="overflow-x-auto">
              <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                <thead className="bg-slate-50/90 dark:bg-slate-900/50 border-b border-slate-200/70 dark:border-slate-700/70">
                  <tr>
                    <th className="px-5 sm:px-7 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em]">{t('colTimestamp')}</th>
                    <th className="px-5 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em]">{t('colActor')}</th>
                    <th className="px-5 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em]">{t('colActionType')}</th>
                    <th className="px-5 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em]">{t('colUserAction')}</th>
                    <th className="px-5 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em] text-center">{t('colStatus')}</th>
                    <th className="px-5 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em]">{t('colIpDevice')}</th>
                    <th className="px-5 sm:px-7 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em] text-center">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {paginatedAuditLogs.map(log => {
                    const status = getLogStatus(log);
                    const statusConfig = getStatusBadgeConfig(status);
                    const StatusIcon = statusConfig.icon;
                    const ActionIcon = getActionIcon(log.action);

                    return (
                      <tr
                        key={log.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-700/25 transition-colors cursor-pointer group"
                        onClick={() => setViewingLog(log)}
                      >
                        <td className="px-5 sm:px-7 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                            <Clock size={13} className="text-slate-400 group-hover:text-[var(--color-primary)] transition-colors shrink-0" />
                            <span>{log.timestamp}</span>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/50 text-[var(--color-primary)] dark:text-indigo-300 flex items-center justify-center font-black text-[11px] shrink-0">
                              {(log.username || 'U').slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[140px]">
                                {log.username}
                              </p>
                              <p className="text-[10px] font-mono text-slate-400">
                                {log.userId === 'SYSTEM_GUEST' || log.userId === 'ANONYMOUS' ? 'System Guest' : log.userId.slice(0, 10)}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex flex-col items-start gap-1">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${getActionStyle(log.action)}`}>
                              <ActionIcon size={11} />
                              <span>{formatActionName(log.action)}</span>
                            </span>
                            {log.entity && (
                              <span className="text-[10px] font-bold text-slate-400 px-0.5">
                                {log.entity}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-3.5 max-w-md">
                          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 line-clamp-2" title={log.details}>
                            {log.details}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1 text-[10px] font-mono text-[var(--color-primary)]/80 dark:text-indigo-400/80">
                            <Terminal size={11} />
                            <span>{log.affectedNode || t('systemRootNode')}</span>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 whitespace-nowrap text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${statusConfig.bg}`}>
                            <StatusIcon size={11} />
                            <span>{statusConfig.label}</span>
                          </span>
                        </td>

                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="space-y-0.5">
                            <div className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 tabular-nums">
                              <span className="text-[10px] font-sans font-bold text-slate-400">IP:</span>
                              <span>{log.ipAddress || '127.0.0.1'}</span>
                            </div>
                            <div className="text-[10px] font-mono font-semibold text-[var(--color-primary)] dark:text-indigo-400 flex items-center gap-1.5">
                              <span className="text-[9px] font-sans font-bold text-slate-400">MAC:</span>
                              <span>{resolveDeviceMacForLog(log, undefined, currentUser?.id, currentUser?.username)}</span>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-slate-400">
                              {log.device?.toLowerCase().includes('mobile') ? <Smartphone size={10} /> : <Laptop size={10} />}
                              <span>{log.device || 'Desktop'}</span>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 sm:px-7 py-3.5 whitespace-nowrap text-center" onClick={e => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setViewingLog(log)}
                            className="p-2 rounded-xl text-slate-400 hover:text-[var(--color-primary)] hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
                            title="Inspect Log"
                          >
                            <Eye size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {paginatedAuditLogs.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-20 text-center">
                        <div className="max-w-sm mx-auto space-y-3">
                          <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/70 mx-auto flex items-center justify-center text-slate-300 dark:text-slate-600">
                            <FileSearch size={28} />
                          </div>
                          <h5 className="text-sm font-black uppercase text-slate-700 dark:text-slate-200">
                            {t('noLogsFoundMsg')}
                          </h5>
                          <p className="text-xs text-slate-400">
                            Try adjusting your search criteria, status filters, or time horizon.
                          </p>
                          <button
                            type="button"
                            onClick={handleResetAuditFilters}
                            className="px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/50 text-[var(--color-primary)] dark:text-indigo-300 text-xs font-black uppercase tracking-wider hover:bg-indigo-100 transition-colors cursor-pointer"
                          >
                            {t('clearAuditFilters')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Unified Pagination Footer */}
            {filteredAuditLogs.length > 0 && (
              <div className="px-5 sm:px-7 py-4 border-t border-slate-100 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                  Page {Math.min(auditPage, totalAuditPages)} of {totalAuditPages} · Showing{' '}
                  {Math.min(filteredAuditLogs.length, (Math.min(auditPage, totalAuditPages) - 1) * auditPageSize + 1)}–
                  {Math.min(filteredAuditLogs.length, Math.min(auditPage, totalAuditPages) * auditPageSize)} of {filteredAuditLogs.length} entries
                </div>

                {totalAuditPages > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={auditPage <= 1}
                      onClick={() => setAuditPage(prev => Math.max(1, prev - 1))}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    {Array.from({ length: Math.min(5, totalAuditPages) }, (_, i) => {
                      const current = Math.min(auditPage, totalAuditPages);
                      const startPage = totalAuditPages > 5
                        ? Math.max(1, Math.min(current - 2, totalAuditPages - 4))
                        : 1;
                      const pageNum = startPage + i;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setAuditPage(pageNum)}
                          className={`w-9 h-9 rounded-xl text-xs font-black tabular-nums transition-all cursor-pointer ${
                            current === pageNum
                              ? 'bg-[var(--color-primary)] text-white shadow-sm'
                              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={auditPage >= totalAuditPages}
                      onClick={() => setAuditPage(prev => Math.min(totalAuditPages, prev + 1))}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                      aria-label="Next page"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* USER PROVISIONING MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? t('modifyUserModalTitle') : t('registerUserModalTitle')}
        size="2xl"
      >
         <form onSubmit={handleSubmit} className="space-y-6 p-1 sm:p-2" dir={isRTL ? 'rtl' : 'ltr'}>
            {/* Executive Identity Live Preview & Photo Upload Strip */}
            <div className="pb-5 border-b border-slate-200/80 dark:border-slate-700/80 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <label className="relative group w-16 h-16 rounded-2xl bg-slate-900 dark:bg-indigo-600 text-white font-bold text-lg flex items-center justify-center shrink-0 tracking-tight overflow-hidden border border-slate-200/80 dark:border-slate-700 cursor-pointer shadow-xs">
                    {formData.avatarUrl ? (
                      <img src={formData.avatarUrl} alt={formData.fullName || 'User avatar'} className="w-full h-full object-cover" />
                    ) : (formData.fullName || '').trim() ? (
                      formData.fullName!.trim().split(/\s+/).slice(0, 2).map(n => n[0]).join('').toUpperCase()
                    ) : (
                      <UserPlus size={22} />
                    )}
                    <span className="absolute inset-0 bg-slate-950/65 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                      <Camera size={18} />
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleUserAvatarUpload}
                      className="sr-only"
                      aria-label={t('userAvatarLabel')}
                    />
                  </label>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {(formData.fullName || '').trim() || t('fullNamePlaceholder')}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="font-mono tabular-nums">
                        @{(formData.username || '').trim() || t('systemUsernamePlaceholder')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRoleName(formData.role || 'Registrar')}</span>
                      <span aria-hidden="true">·</span>
                      <span className={
                        formData.status === 'Active' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' :
                        formData.status === 'Locked' ? 'text-amber-600 dark:text-amber-400 font-semibold' :
                        'text-rose-600 dark:text-rose-400 font-semibold'
                      }>
                        {formatStatus(formData.status || 'Active')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                      {t('userAvatarHint')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap">
                    <Upload size={14} className="text-[var(--color-primary)]" />
                    <span>{formData.avatarUrl ? t('changePhotoBtn') : t('uploadPhotoBtn')}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleUserAvatarUpload}
                      className="sr-only"
                    />
                  </label>
                  {formData.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarUploadError(null);
                        setFormData(prev => ({ ...prev, avatarUrl: '' }));
                      }}
                      className="h-9 px-3 rounded-xl border border-rose-200/80 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-xs font-semibold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 size={13} />
                      <span>{t('deletePhotoBtn')}</span>
                    </button>
                  )}
                </div>
              </div>
              {avatarUploadError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{avatarUploadError}</span>
                </p>
              )}
            </div>

            {/* Section 1: Identity & Contact Information */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 tracking-tight">
                  01. {t('userModalIdentitySection')}
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="mgmt-user-fullname" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('fullNameInputLabel')} <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <UserIcon size={16} className={`absolute ${isRTL ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none`} />
                    <input
                      id="mgmt-user-fullname"
                      type="text"
                      required
                      value={formData.fullName || ''}
                      onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder={t('fullNamePlaceholder')}
                      className={`w-full h-11 ${isRTL ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'} rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-colors`}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="mgmt-user-username" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('systemUsernameInputLabel')} <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className={`absolute ${isRTL ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-sm font-mono font-bold text-slate-400 pointer-events-none`}>
                      @
                    </span>
                    <input
                      id="mgmt-user-username"
                      type="text"
                      required
                      value={formData.username || ''}
                      onChange={e => setFormData({ ...formData, username: e.target.value })}
                      placeholder={t('systemUsernamePlaceholder')}
                      className={`w-full h-11 ${isRTL ? 'pr-9 pl-3.5' : 'pl-9 pr-3.5'} rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-colors`}
                    />
                  </div>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="mgmt-user-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('institutionalEmailInputLabel')} <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail size={16} className={`absolute ${isRTL ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none`} />
                    <input
                      id="mgmt-user-email"
                      type="email"
                      required
                      value={formData.email || ''}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      placeholder={t('institutionalEmailPlaceholder')}
                      className={`w-full h-11 ${isRTL ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'} rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-colors`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Credentials, Role & Access Status */}
            <div className="pt-5 border-t border-slate-200/80 dark:border-slate-700/80 space-y-4">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 tracking-tight">
                02. {t('userModalSecuritySection')}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="mgmt-user-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('secretPassphraseInputLabel')} <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Key size={16} className={`absolute ${isRTL ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none`} />
                    <input
                      id="mgmt-user-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={formData.password || ''}
                      onChange={e => setFormData({ ...formData, password: e.target.value })}
                      placeholder="••••••••"
                      className={`w-full h-11 ${isRTL ? 'pr-10 pl-10' : 'pl-10 pr-10'} rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-colors`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer`}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="mgmt-user-role" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('roleAssignmentInputLabel')}
                  </label>
                  <div className="relative">
                    <Shield size={16} className={`absolute ${isRTL ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none`} />
                    <select
                      id="mgmt-user-role"
                      value={formData.role || ''}
                      onChange={e => setFormData({ ...formData, role: e.target.value, assignedFacultyId: '' })}
                      className={`w-full h-11 ${isRTL ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'} rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-colors`}
                    >
                      {roleDefinitions.map(r => (
                        <option key={r.id} value={r.name}>{formatRoleName(r.name)}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Faculty Head Assignment Logic */}
              {(formData.role || '').trim().toLowerCase().includes('faculty head') && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 space-y-2">
                  <label htmlFor="mgmt-user-faculty" className="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <Building2 size={15} className="text-[var(--color-primary)]" />
                    <span>{t('assignedFacultyJurisdictionHeader')}</span>
                  </label>
                  <select
                    id="mgmt-user-faculty"
                    required
                    value={formData.assignedFacultyId || ''}
                    onChange={e => setFormData({ ...formData, assignedFacultyId: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]"
                  >
                    <option value="">{t('selectFacultyOptionPrompt')}</option>
                    {faculties.map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t('facultyRestrictionNotice')}</p>
                </div>
              )}

              {/* Account Status Segmented Selector */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('accountRegistryStatusInputLabel')}
                </label>
                <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80">
                  {([
                    { value: 'Active' as const, label: t('statusActiveBadge'), icon: UserCheck, activeCls: 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-xs border border-emerald-200/80 dark:border-emerald-700/60' },
                    { value: 'Locked' as const, label: t('statusLockedBadge'), icon: Lock, activeCls: 'bg-white dark:bg-slate-800 text-amber-700 dark:text-amber-300 shadow-xs border border-amber-200/80 dark:border-amber-700/60' },
                    { value: 'Disabled' as const, label: t('statusDisabledBadge'), icon: Ban, activeCls: 'bg-white dark:bg-slate-800 text-rose-700 dark:text-rose-300 shadow-xs border border-rose-200/80 dark:border-rose-700/60' },
                  ]).map(opt => {
                    const isSelected = (formData.status || 'Active') === opt.value;
                    const StatusIcon = opt.icon;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, status: opt.value })}
                        className={`h-10 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? opt.activeCls
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                        }`}
                      >
                        <StatusIcon size={14} />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Section 3: Allowed Work Shifts (Synced from Academics -> Shifts Tab) */}
            <div className="pt-5 border-t border-slate-200/80 dark:border-slate-700/80 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2">
                    <Clock size={14} className="text-[var(--color-primary)]" />
                    <span>03. {t('allowedWorkShiftsHeader')}</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t('syncedFromAcademicsBadge', { n: academicsShifts.length })}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isSyncingShifts}
                    onClick={async () => {
                      setIsSyncingShifts(true);
                      try { await refreshShifts(); } finally { setIsSyncingShifts(false); }
                    }}
                    className="h-8 px-2.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <RotateCcw size={12} className={isSyncingShifts ? 'animate-spin' : ''} />
                    <span>{t('refreshShiftsBtn')}</span>
                  </button>
                  {academicsShifts.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, allowedShiftIds: academicsShifts.map(s => s.id) }))}
                        className="h-8 px-2.5 rounded-lg text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200/70 dark:border-indigo-800/60 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {t('selectAllShiftsBtn')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, allowedShiftIds: [] }))}
                        className="h-8 px-2.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {t('clearAllShiftsBtn')}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {t('allowedWorkShiftsHint')}
              </p>

              {academicsShifts.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 text-center">
                  {t('noShiftsDefinedNotice')}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {academicsShifts.map(shift => {
                    const isChecked = (formData.allowedShiftIds || []).includes(shift.id);
                    const isActiveNow = isTimeWithinShift(shift);
                    return (
                      <label
                        key={shift.id}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer select-none transition-all ${
                          isChecked
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/35 border-indigo-400 dark:border-indigo-500 ring-1 ring-indigo-500/20'
                            : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={isChecked}
                          onChange={() => toggleUserAllowedShift(shift.id)}
                        />
                        <div
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-transparent'
                          }`}
                        >
                          <Check size={12} strokeWidth={3} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-sm font-semibold truncate ${isChecked ? 'text-slate-900 dark:text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                              {shift.name}
                            </span>
                            {isActiveNow && (
                              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                                {t('shiftActiveNowTag')}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                            <span>{formatShiftClock(shift.startTime)} — {formatShiftClock(shift.endTime)}</span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-400">{shift.startTime}–{shift.endTime}</span>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

              {editingUser?.id === currentUser?.id &&
                Array.isArray(formData.allowedShiftIds) &&
                formData.allowedShiftIds.length > 0 &&
                !academicsShifts.some(s => formData.allowedShiftIds!.includes(s.id) && isTimeWithinShift(s)) && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-start gap-2.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                    <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                    <span>{t('outsideShiftWarningSelf')}</span>
                  </div>
                )}
            </div>

            {/* Modal Footer */}
            <div className={`pt-5 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3`}>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {(formData.allowedShiftIds || []).length > 0
                  ? t('userModalShiftSummaryCount', { n: (formData.allowedShiftIds || []).length })
                  : t('shiftUnrestrictedBadge')}
              </p>
              <div className={`flex items-center justify-end gap-2.5 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsModalOpen(false)}
                  className="h-11 px-5 rounded-xl text-xs font-semibold"
                >
                  {t('abortBtnLabel')}
                </Button>
                <Button
                  type="submit"
                  className="h-11 px-6 rounded-xl bg-[var(--color-primary)] hover:opacity-95 text-white text-xs font-bold shadow-sm transition-all active:scale-[0.99]"
                >
                  {t('commitRegistryBtnLabel')}
                </Button>
              </div>
            </div>
         </form>
      </Modal>

      {/* USER PROFILE VIEW MODAL */}
      <Modal
        isOpen={!!viewingUser}
        onClose={() => setViewingUser(null)}
        title={t('userProfileDetailsModalTitle')}
        size="2xl"
      >
         {viewingUser && (() => {
            const assignedFaculty = viewingUser.assignedFacultyId
              ? faculties.find(f => f.id === viewingUser.assignedFacultyId)
              : undefined;
            const userShifts = Array.isArray(viewingUser.allowedShiftIds) && viewingUser.allowedShiftIds.length > 0
              ? academicsShifts.filter(s => viewingUser.allowedShiftIds!.includes(s.id))
              : [];
            const unameLower = (viewingUser.username || '').trim().toLowerCase();
            const fullNameLower = (viewingUser.fullName || '').trim().toLowerCase();
            const emailLower = (viewingUser.email || '').trim().toLowerCase();
            const escapedUname = unameLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const targetLifecycleRegex = unameLower
              ? new RegExp(`(?:added user|modified user|locked user|unlocked user|login blocked[^:]*|for user|account):?\\s+${escapedUname}(?:$|[^a-z0-9_.-])`, 'i')
              : null;

            const mergedUserLogsMap = new Map<string, AuditLog>();
            userRealActivity.forEach(log => {
              if (log?.id && !SYNTHETIC_SEED_LOG_IDS.has(log.id)) {
                mergedUserLogsMap.set(log.id, log);
              }
            });
            auditLogs.forEach(log => {
              if (!log?.id || SYNTHETIC_SEED_LOG_IDS.has(log.id)) return;
              const isActor =
                (viewingUser.id && log.userId === viewingUser.id) ||
                (unameLower && (log.username || '').trim().toLowerCase() === unameLower);
              const isTarget = Boolean(targetLifecycleRegex && log.details && targetLifecycleRegex.test(log.details));
              if (isActor || isTarget) {
                mergedUserLogsMap.set(log.id, log);
              }
            });
            staffAttendance.forEach(rec => {
              if (!rec?.id) return;
              const matchesUser =
                (viewingUser.id && rec.userId === viewingUser.id) ||
                (emailLower && (rec.employeeEmail || '').trim().toLowerCase() === emailLower) ||
                (fullNameLower && (rec.employeeName || '').trim().toLowerCase() === fullNameLower);
              if (!matchesUser) return;
              const existingList = Array.from(mergedUserLogsMap.values());
              if (rec.checkInTime) {
                const inMs = parseAuditTimestampMs(rec.checkInTime);
                const hasAuditStart = existingList.some(l =>
                  l.entity === 'StaffAttendance' &&
                  (l.details || '').toLowerCase().includes('started shift') &&
                  Math.abs(parseAuditTimestampMs(l.timestamp) - inMs) < 120000
                );
                if (!hasAuditStart) {
                  mergedUserLogsMap.set(`shift-in-${rec.id}`, {
                    id: `shift-in-${rec.id}`,
                    userId: viewingUser.id,
                    username: viewingUser.username,
                    action: 'CREATE',
                    entity: 'StaffAttendance',
                    details: `Started work shift${rec.faculty ? ` (${rec.faculty})` : ''}`,
                    affectedNode: 'HR -> Attendance',
                    timestamp: rec.checkInTime,
                    device: 'System Shift Clock',
                    status: 'Success'
                  });
                }
              }
              if (rec.checkOutTime) {
                const outMs = parseAuditTimestampMs(rec.checkOutTime);
                const hasAuditEnd = existingList.some(l =>
                  l.entity === 'StaffAttendance' &&
                  (l.details || '').toLowerCase().includes('ended shift') &&
                  Math.abs(parseAuditTimestampMs(l.timestamp) - outMs) < 120000
                );
                if (!hasAuditEnd) {
                  const hrs = rec.durationMinutes ? Math.floor(rec.durationMinutes / 60) : 0;
                  const mins = rec.durationMinutes ? rec.durationMinutes % 60 : 0;
                  const durStr = rec.durationMinutes ? (hrs > 0 ? ` (${hrs}h ${mins}m)` : ` (${mins}m)`) : '';
                  mergedUserLogsMap.set(`shift-out-${rec.id}`, {
                    id: `shift-out-${rec.id}`,
                    userId: viewingUser.id,
                    username: viewingUser.username,
                    action: 'UPDATE',
                    entity: 'StaffAttendance',
                    details: `Ended work shift${durStr}`,
                    affectedNode: 'HR -> Attendance',
                    timestamp: rec.checkOutTime,
                    device: 'System Shift Clock',
                    status: 'Success'
                  });
                }
              }
            });

            const userActivityLogs = Array.from(mergedUserLogsMap.values())
              .sort((a, b) => {
                const tA = parseAuditTimestampMs(a.timestamp);
                const tB = parseAuditTimestampMs(b.timestamp);
                if (tA !== tB) return tB - tA;
                return (b.timestamp || '').localeCompare(a.timestamp || '');
              })
              .slice(0, 12);

            const formatActivityTime = (ts?: string) => {
              if (!ts) return '';
              if (/^\d{4}-\d{2}-\d{2}T/.test(ts)) {
                const d = new Date(ts);
                if (!Number.isNaN(d.getTime())) return d.toLocaleString();
              }
              return ts;
            };

            const initials = (viewingUser.fullName || viewingUser.username || 'U')
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map(part => part[0])
              .join('')
              .toUpperCase();

            return (
              <div className="space-y-6 p-1 sm:p-2" dir={isRTL ? 'rtl' : 'ltr'}>
                 {/* Executive Profile Header Strip */}
                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-700/80">
                    <div className="flex items-center gap-4 min-w-0">
                       <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-900 dark:bg-indigo-600 text-white font-bold text-xl flex items-center justify-center shrink-0 overflow-hidden border border-slate-200/80 dark:border-slate-700 shadow-xs">
                          {viewingUser.avatarUrl ? (
                            <img
                              src={viewingUser.avatarUrl}
                              alt={viewingUser.fullName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span>{initials}</span>
                          )}
                       </div>
                       <div className="min-w-0">
                          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
                             {viewingUser.fullName}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                             <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                                @{viewingUser.username}
                             </span>
                             <span aria-hidden="true">·</span>
                             <span className="font-medium text-slate-700 dark:text-slate-300">
                                {formatRoleName(viewingUser.role)}
                             </span>
                             {assignedFaculty && (
                               <>
                                 <span aria-hidden="true">·</span>
                                 <span className="truncate max-w-[240px]">{assignedFaculty.name}</span>
                               </>
                             )}
                          </div>
                       </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                       <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap ${
                          viewingUser.status === 'Active'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60'
                            : viewingUser.status === 'Locked'
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60'
                            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60'
                       }`}>
                          {viewingUser.status === 'Active' ? (
                            <UserCheck size={14} />
                          ) : viewingUser.status === 'Locked' ? (
                            <Lock size={14} />
                          ) : (
                            <Ban size={14} />
                          )}
                          <span>{formatStatus(viewingUser.status)}</span>
                       </span>
                    </div>
                 </div>

                 {/* Section 01: Account & Access Summary */}
                 <div className="space-y-3.5">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 tracking-tight">
                       01. {t('userProfileOverviewSection')}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                       <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/80 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                             <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                <Mail size={13} className="text-slate-400 shrink-0" />
                                <span>{t('emailAddressLabelText')}</span>
                             </p>
                             <p className="text-sm font-semibold text-slate-900 dark:text-white truncate mt-1">
                                {viewingUser.email}
                             </p>
                          </div>
                          <button
                             type="button"
                             onClick={() => handleCopyId(viewingUser.email)}
                             className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                             title={viewingUser.email}
                             aria-label={t('emailAddressLabelText')}
                          >
                             {copiedId === viewingUser.email ? <Check size={14} className="text-emerald-600" /> : <CloneIcon size={14} />}
                          </button>
                       </div>

                       <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/80">
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                             <Shield size={13} className="text-slate-400 shrink-0" />
                             <span>{t('assignedRoleLabelText')}</span>
                          </p>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                             {formatRoleName(viewingUser.role)}
                          </p>
                       </div>

                       {viewingUser.assignedFacultyId && (
                          <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/80 sm:col-span-2">
                             <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                <Building2 size={13} className="text-slate-400 shrink-0" />
                                <span>{t('assignedFacultyLabelText')}</span>
                             </p>
                             <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                                {assignedFaculty?.name || t('unknownFacultyText')}
                             </p>
                          </div>
                       )}
                    </div>
                 </div>

                 {/* Section 02: Work Shift Schedule */}
                 <div className="pt-5 border-t border-slate-200/80 dark:border-slate-700/80 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                       <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2">
                          <Clock size={14} className="text-[var(--color-primary)]" />
                          <span>02. {t('colAllowedShifts')}</span>
                       </h4>
                       <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                          {userShifts.length > 0
                            ? t('userModalShiftSummaryCount', { n: userShifts.length })
                            : t('shiftUnrestrictedBadge')}
                       </span>
                    </div>

                    {userShifts.length > 0 ? (
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {userShifts.map(s => {
                            const activeNow = isTimeWithinShift(s);
                            return (
                              <div
                                key={s.id}
                                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/80"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                    {s.name}
                                  </p>
                                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                                    {formatShiftClock(s.startTime)} — {formatShiftClock(s.endTime)}
                                  </p>
                                </div>
                                {activeNow && (
                                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0 whitespace-nowrap">
                                    {t('shiftActiveNowTag')}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                       </div>
                    ) : (
                       <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {t('shiftUnrestrictedBadge')}
                       </p>
                    )}
                 </div>

                 {/* Section 03: Recent Activity */}
                 <div className="pt-5 border-t border-slate-200/80 dark:border-slate-700/80 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                       <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2">
                          <History size={14} className="text-[var(--color-primary)]" />
                          <span>03. {t('recentActivityHeader')}</span>
                       </h4>
                       <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-slate-400 tabular-nums">
                             {userActivityLogs.length}
                          </span>
                          <button
                             type="button"
                             disabled={isLoadingUserActivity}
                             onClick={() => {
                               setIsLoadingUserActivity(true);
                               fetchUserActivity(viewingUser)
                                 .then(items => setUserRealActivity(items))
                                 .finally(() => setIsLoadingUserActivity(false));
                             }}
                             className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
                             title={t('refreshActivityTooltip')}
                             aria-label={t('refreshActivityTooltip')}
                          >
                             <RotateCcw size={13} className={isLoadingUserActivity ? 'animate-spin' : ''} />
                          </button>
                       </div>
                    </div>

                    {isLoadingUserActivity && userActivityLogs.length === 0 ? (
                       <div className="border border-slate-200/80 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-900/40 divide-y divide-slate-100 dark:divide-slate-800">
                          {[0, 1, 2].map(idx => (
                            <div key={idx} className="px-3.5 py-3 flex items-center gap-3 animate-pulse">
                               <div className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0" />
                               <div className="flex-1 space-y-1.5">
                                  <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                                  <div className="h-2.5 w-1/3 rounded bg-slate-100 dark:bg-slate-800/70" />
                               </div>
                            </div>
                          ))}
                       </div>
                    ) : userActivityLogs.length > 0 ? (
                       <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-900/40 max-h-[240px] overflow-y-auto custom-scrollbar">
                          {userActivityLogs.map(log => {
                             const ActionIcon = getActionIcon(log.action);
                             const performedByOther =
                               log.userId !== viewingUser.id &&
                               (log.username || '').trim().toLowerCase() !== unameLower;
                             return (
                               <button
                                 key={log.id}
                                 type="button"
                                 onClick={() => {
                                   setViewingUser(null);
                                   setViewingLog(log);
                                 }}
                                 className={`w-full px-3.5 py-2.5 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer ${isRTL ? 'text-right' : 'text-left'}`}
                               >
                                 <div className={`mt-0.5 p-1.5 rounded-lg border shrink-0 ${getActionStyle(log.action)}`}>
                                    <ActionIcon size={12} />
                                 </div>
                                 <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                                       {log.details}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-400 tabular-nums mt-0.5">
                                       <span>{formatActivityTime(log.timestamp)}</span>
                                       <span aria-hidden="true">·</span>
                                       <span>{formatActionName(log.action)}</span>
                                       {log.affectedNode && (
                                         <>
                                           <span aria-hidden="true">·</span>
                                           <span className="font-sans">{log.affectedNode}</span>
                                         </>
                                       )}
                                       {performedByOther && log.username && (
                                         <>
                                           <span aria-hidden="true">·</span>
                                           <span>@{log.username}</span>
                                         </>
                                       )}
                                       {log.ipAddress && (
                                         <>
                                           <span aria-hidden="true">·</span>
                                           <span>{log.ipAddress}</span>
                                         </>
                                       )}
                                    </div>
                                 </div>
                               </button>
                             );
                          })}
                       </div>
                    ) : (
                       <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30 text-center">
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                             {t('noRecentActivityMsg')}
                          </p>
                       </div>
                    )}
                 </div>

                 {/* Modal Action Footer */}
                 <div className={`pt-5 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
                    <div>
                       {canUpdateUsers && viewingUser.id !== currentUser?.id && (
                         <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                               const newStatus = viewingUser.status === 'Locked' ? 'Active' : 'Locked';
                               updateSystemUser({ ...viewingUser, status: newStatus });
                               logAction(newStatus === 'Locked' ? 'ACCOUNT_LOCK' : 'UPDATE', 'User', `${newStatus === 'Locked' ? 'Locked' : 'Unlocked'} user: ${viewingUser.username}`, 'Management -> Users');
                               setViewingUser({ ...viewingUser, status: newStatus });
                            }}
                            className={`h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
                               viewingUser.status === 'Locked'
                                 ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                                 : 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                            }`}
                         >
                            {viewingUser.status === 'Locked' ? <Unlock size={14} /> : <Lock size={14} />}
                            <span>{viewingUser.status === 'Locked' ? t('unlockAccountBtnLabel') : t('lockAccountBtnLabel')}</span>
                         </Button>
                       )}
                    </div>
                    <div className={`flex items-center justify-end gap-2.5 ${isRTL ? 'flex-row-reverse' : ''}`}>
                       <Button
                          type="button"
                          variant="secondary"
                          onClick={() => setViewingUser(null)}
                          className="h-10 px-5 rounded-xl text-xs font-semibold"
                       >
                          {t('closeInspectionBtnLabel')}
                       </Button>
                       {canUpdateUsers && (
                         <Button
                            type="button"
                            onClick={(e) => { setViewingUser(null); handleOpenEdit(e as any, viewingUser); }}
                            className="h-10 px-5 rounded-xl bg-[var(--color-primary)] hover:opacity-95 text-white text-xs font-bold shadow-sm flex items-center gap-2 transition-all active:scale-[0.99]"
                         >
                            <Pencil size={14} />
                            <span>{t('editUserBtnLabel')}</span>
                         </Button>
                       )}
                    </div>
                 </div>
              </div>
            );
         })()}
      </Modal>

      {/* LOG VIEWING MODAL */}
      <Modal isOpen={!!viewingLog} onClose={() => setViewingLog(null)} title={t('deepAuditLogModalTitle')}>
         {viewingLog && (() => {
            const status = getLogStatus(viewingLog);
            const statusConfig = getStatusBadgeConfig(status);
            const StatusIcon = statusConfig.icon;
            return (
            <div className="space-y-6 p-2 animate-in fade-in zoom-in-95 duration-300" dir={isRTL ? 'rtl' : 'ltr'}>
               <div className="flex flex-wrap items-center justify-between border-b dark:border-slate-700 pb-4 gap-4">
                  <div className="flex items-center gap-3">
                     <div className={`p-3.5 rounded-2xl ${getActionStyle(viewingLog.action)}`}>
                        <Activity size={24} />
                     </div>
                     <div>
                        <h3 className="text-lg font-black text-gray-900 dark:text-white tracking-tight">{formatActionName(viewingLog.action)}</h3>
                        <p className="text-xs font-mono font-bold text-gray-500">{viewingLog.timestamp}</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-3">
                     <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black tracking-wide border shadow-sm ${statusConfig.bg}`}>
                        <span className={`w-2 h-2 rounded-full ${statusConfig.dot}`}></span>
                        <StatusIcon size={14} />
                        <span>{statusConfig.label}</span>
                     </span>
                     <div className={isRTL ? 'text-left' : 'text-right'}>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('targetEntityLabelText')}</p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{viewingLog.entity || 'System'}</p>
                     </div>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 space-y-1">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5"><UserIcon size={12} /> {t('actorProfileLabelText')}</p>
                     <p className="text-sm font-bold text-gray-900 dark:text-white">{viewingLog.username}</p>
                     <p className="text-xs text-gray-500 truncate">{viewingLog.userId}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 space-y-1.5">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5"><Monitor size={12} /> {t('deviceNetworkLabelText')}</p>
                     <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500 font-semibold">IP Address:</span>
                        <span className="font-mono font-bold text-gray-900 dark:text-white">{viewingLog.ipAddress || '127.0.0.1'}</span>
                     </div>
                     <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500 font-semibold">{t('deviceMacLabelText')}:</span>
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                           {resolveDeviceMacForLog(viewingLog, undefined, currentUser?.id, currentUser?.username)}
                        </span>
                     </div>
                     <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500 font-semibold">Hardware:</span>
                        <span className="text-gray-600 dark:text-gray-300 truncate max-w-[150px]">{viewingLog.device || 'Unknown Device'}</span>
                     </div>
                  </div>
               </div>

               <div className="bg-indigo-50 dark:bg-indigo-900/10 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-800/30">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><FileSearch size={12} /> {t('cryptographicEventDetailsHeader')}</p>
                  <p className="text-sm font-medium text-indigo-900 dark:text-indigo-100 leading-relaxed">
                     {viewingLog.details}
                  </p>
                  <div className="mt-4 pt-4 border-t border-indigo-200 dark:border-indigo-800/50 flex flex-wrap items-center justify-between gap-2">
                     <p className="text-xs font-mono text-indigo-600/70 dark:text-indigo-400/70 truncate flex items-center gap-2">
                        <Terminal size={12} /> {t('systemNodeLabelText', { node: viewingLog.affectedNode || t('systemRootNode') })}
                     </p>
                     <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-indigo-600/50 dark:text-indigo-400/50 truncate">
                           {t('refIdLabelText', { id: viewingLog.id })}
                        </span>
                        <button
                           onClick={() => handleCopyId(viewingLog.id)}
                           className="p-1 rounded hover:bg-indigo-100 dark:hover:bg-indigo-800/40 text-indigo-600 dark:text-indigo-400 transition-colors"
                           title="Copy Ref ID"
                        >
                           {copiedId === viewingLog.id ? <Check size={12} className="text-emerald-500" /> : <CloneIcon size={12} />}
                        </button>
                     </div>
                  </div>
               </div>

               <div className={`pt-6 border-t dark:border-slate-700 flex ${isRTL ? 'justify-start' : 'justify-end'}`}>
                  <Button variant="secondary" onClick={() => setViewingLog(null)} className="rounded-xl px-10 h-12 text-[10px] font-black uppercase text-gray-500">{t('closeInspectionBtnLabel')}</Button>
               </div>
            </div>
            );
         })()}
      </Modal>

      {/* ROLE EDITING MODAL */}
      <Modal isOpen={isRoleModalOpen} onClose={() => setIsRoleModalOpen(false)} title={editingRole ? t('configureRoleModalTitle') : t('defineNewRoleModalTitle')}>
         <form onSubmit={handleRoleSubmit} className="space-y-6 p-2 animate-in fade-in zoom-in-95 duration-300" dir={isRTL ? 'rtl' : 'ltr'}>
            <Input 
               label={t('roleDesignationInputLabel')} 
               required 
               value={roleFormData.name || ''} 
               onChange={e => setRoleFormData({...roleFormData, name: e.target.value})} 
               placeholder={t('roleDesignationPlaceholder')} 
               disabled={editingRole?.isLocked}
            />

            <div className="space-y-4">
               <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-3">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('systemCapabilitiesHeader')}</label>
                     <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded text-[9px] font-black uppercase tracking-widest">
                        {t('modulesCountBadge', { n: Object.keys(roleFormData.capabilities || {}).filter(k => (roleFormData.capabilities?.[k] || []).length > 0).length })} • {t('actionsCountBadge', { n: Object.values(roleFormData.capabilities || {}).flat().length })}
                     </span>
                  </div>
                  <div className="flex gap-2">
                     <button 
                        type="button" 
                        onClick={() => {
                           const allCaps: Record<string, string[]> = {};
                           const allPerms: Record<string, TabActionPermissions> = {};
                           SYSTEM_PAGES.forEach(p => {
                              allCaps[p.id] = [...p.tabs];
                              p.tabs.forEach(t => {
                                 allPerms[`${p.id}:${t}`] = { read: true, write: true, update: true, import: true, export: true };
                              });
                           });
                           setRoleFormData({...roleFormData, capabilities: allCaps, permissions: allPerms});
                        }}
                        className="text-[9px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded transition-colors"
                     >
                        {t('grantAllBtnLabel')}
                     </button>
                     <button 
                        type="button" 
                        onClick={() => setRoleFormData({...roleFormData, capabilities: {}, permissions: {}})}
                        className="text-[9px] font-black uppercase tracking-widest text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded transition-colors"
                     >
                        {t('revokeAllBtnLabel')}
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
                                    {getLocalizedPageLabel(page.id, page.label)}
                                 </h4>
                                 {isPageEnabled && (
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                       <button 
                                          type="button" 
                                          onClick={() => {
                                             const newCaps = { ...roleFormData.capabilities };
                                             const newPerms = { ...(roleFormData.permissions || {}) };
                                             newCaps[page.id] = [...page.tabs];
                                             page.tabs.forEach(tab => {
                                                const permKey = `${page.id}:${tab}`;
                                                if (!newPerms[permKey]) {
                                                   newPerms[permKey] = { read: true, write: true, update: true, import: true, export: true };
                                                }
                                             });
                                             setRoleFormData({ ...roleFormData, capabilities: newCaps, permissions: newPerms });
                                          }}
                                          className="text-[8px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-1.5 py-0.5 rounded transition-colors"
                                       >
                                          {t('allBtnLabel')}
                                       </button>
                                       <button 
                                          type="button" 
                                          onClick={() => {
                                             const newCaps = { ...roleFormData.capabilities };
                                             newCaps[page.id] = [];
                                             setRoleFormData({ ...roleFormData, capabilities: newCaps });
                                          }}
                                          className="text-[8px] font-black uppercase tracking-widest text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-1.5 py-0.5 rounded transition-colors"
                                       >
                                          {t('noneBtnLabel')}
                                       </button>
                                    </div>
                                 )}
                              </div>
                              <button
                                 type="button"
                                 onClick={() => toggleModuleAccess(page.id, page.tabs)}
                                 className={`w-10 h-6 rounded-full transition-colors relative shrink-0 ${isPageEnabled ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-slate-600'}`}
                              >
                                 <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${isPageEnabled ? (isRTL ? 'right-5' : 'left-5') : (isRTL ? 'right-1' : 'left-1')}`}></div>
                              </button>
                           </div>
                           
                           {isPageEnabled && (
                              <div className={`${isRTL ? 'pr-4 sm:pr-6 border-r-2' : 'pl-4 sm:pl-6 border-l-2'} space-y-3 border-indigo-100 dark:border-indigo-800/50 mt-4`}>
                                 {page.tabs.map(tab => {
                                    const isTabEnabled = roleFormData.capabilities?.[page.id]?.includes(tab);
                                    const readEnabled = getTabPermState(page.id, tab, 'read');
                                    const writeEnabled = getTabPermState(page.id, tab, 'write');
                                    const updateEnabled = getTabPermState(page.id, tab, 'update');
                                    const importEnabled = getTabPermState(page.id, tab, 'import');
                                    const exportEnabled = getTabPermState(page.id, tab, 'export');

                                    return (
                                       <div key={tab} className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-700/80 shadow-2xs space-y-2.5 transition-all">
                                          <div className="flex items-center justify-between">
                                             <label className="flex items-center gap-3 cursor-pointer group/tab select-none">
                                                <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${isTabEnabled ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs' : 'border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-transparent group-hover/tab:border-indigo-400'}`}>
                                                   <Check size={12} strokeWidth={3} />
                                                </div>
                                                <span className={`text-xs font-black tracking-tight ${isTabEnabled ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>
                                                  {getLocalizedTabLabel(page.id, tab)}
                                                </span>
                                                <input 
                                                   type="checkbox" 
                                                   className="hidden"
                                                   checked={isTabEnabled || false}
                                                   onChange={() => toggleTabCapability(page.id, tab)}
                                                />
                                             </label>

                                             {isTabEnabled && (
                                                <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider text-gray-400">
                                                   <button
                                                      type="button"
                                                      onClick={() => setAllTabActions(page.id, tab, true)}
                                                      className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 hover:underline px-1 py-0.5"
                                                   >
                                                      {t('grantAllBtnLabel') || 'All'}
                                                   </button>
                                                   <span>•</span>
                                                   <button
                                                      type="button"
                                                      onClick={() => setAllTabActions(page.id, tab, false)}
                                                      className="text-rose-500 hover:text-rose-600 hover:underline px-1 py-0.5"
                                                    >
                                                      {t('noneBtnLabel') || 'None'}
                                                   </button>
                                                </div>
                                             )}
                                          </div>

                                          {/* Granular Action Controls: Read, Write, Update, Import, Export */}
                                          {isTabEnabled && (
                                             <div className="pt-2 border-t border-gray-100 dark:border-slate-800/80">
                                                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1.5 flex items-center justify-between">
                                                   <span>{isRTL ? 'الصلاحيات والعمليات' : 'Tab Operations & Powers:'}</span>
                                                   <span className="text-[8px] font-normal lowercase text-gray-400">({[readEnabled && 'read', writeEnabled && 'write', updateEnabled && 'update', importEnabled && 'import', exportEnabled && 'export'].filter(Boolean).length}/5 active)</span>
                                                </p>
                                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                                                   {/* Read */}
                                                   <button
                                                      type="button"
                                                      onClick={() => toggleTabActionPermission(page.id, tab, 'read')}
                                                      className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                                                         readEnabled
                                                           ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 shadow-2xs'
                                                           : 'bg-gray-50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700 text-gray-400 opacity-60'
                                                      }`}
                                                      title="Read / View permission"
                                                   >
                                                      <Eye size={12} />
                                                      <span>{isRTL ? 'قراءة' : 'Read'}</span>
                                                   </button>

                                                   {/* Write (Create) */}
                                                   <button
                                                      type="button"
                                                      onClick={() => toggleTabActionPermission(page.id, tab, 'write')}
                                                      className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                                                         writeEnabled
                                                           ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 shadow-2xs'
                                                           : 'bg-gray-50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700 text-gray-400 opacity-60'
                                                      }`}
                                                      title="Write / Create new records"
                                                   >
                                                      <PlusCircle size={12} />
                                                      <span>{isRTL ? 'إضافة' : 'Write'}</span>
                                                   </button>

                                                   {/* Update (Edit & Delete) */}
                                                   <button
                                                      type="button"
                                                      onClick={() => toggleTabActionPermission(page.id, tab, 'update')}
                                                      className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                                                         updateEnabled
                                                           ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 shadow-2xs'
                                                           : 'bg-gray-50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700 text-gray-400 opacity-60'
                                                      }`}
                                                      title="Update / Edit & Delete records"
                                                   >
                                                      <Pencil size={12} />
                                                      <span>{isRTL ? 'تعديل/حذف' : 'Update'}</span>
                                                   </button>

                                                   {/* Bulk Import */}
                                                   <button
                                                      type="button"
                                                      onClick={() => toggleTabActionPermission(page.id, tab, 'import')}
                                                      className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                                                         importEnabled
                                                           ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-700 text-purple-700 dark:text-purple-300 shadow-2xs'
                                                           : 'bg-gray-50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700 text-gray-400 opacity-60'
                                                      }`}
                                                      title="Bulk Import / Data Synchronization"
                                                   >
                                                      <UploadCloud size={12} />
                                                      <span>{isRTL ? 'استيراد' : 'Import'}</span>
                                                   </button>

                                                   {/* Export */}
                                                   <button
                                                      type="button"
                                                      onClick={() => toggleTabActionPermission(page.id, tab, 'export')}
                                                      className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                                                         exportEnabled
                                                           ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 shadow-2xs'
                                                           : 'bg-gray-50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700 text-gray-400 opacity-60'
                                                      }`}
                                                      title="Export records to CSV/PDF"
                                                   >
                                                      <Download size={12} />
                                                      <span>{isRTL ? 'تصدير' : 'Export'}</span>
                                                   </button>
                                                </div>
                                             </div>
                                          )}
                                       </div>
                                    );
                                 })}
                              </div>
                           )}
                        </div>
                     );
                  })}
               </div>
            </div>

            <div className={`pt-8 border-t dark:border-slate-700 flex ${isRTL ? 'flex-row-reverse' : ''} justify-end gap-3`}>
               <Button type="button" variant="ghost" onClick={() => setIsRoleModalOpen(false)} className="rounded-xl px-10 h-12 text-[10px] font-black uppercase text-gray-400">{t('abortBtnLabel')}</Button>
               <Button type="submit" className="h-12 px-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-600/20 transition-all active:scale-95">{t('saveConfigurationBtnLabel')}</Button>
            </div>
         </form>
      </Modal>
    </div>
  );
};
