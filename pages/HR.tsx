import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../services/dataService';
import { Instructor, LeaveRequest, JobVacancy, Transaction, StaffAttendanceRecord } from '../types';
import { Button, Input, Modal, Select } from '../components/ui';
import { 
  Users, Briefcase, DollarSign, Search, 
  UserPlus, FileText, CheckCircle2, XCircle, Clock, Plus, Trash2, 
  Pencil, Filter, Download, ChevronDown, UserCheck, ShieldCheck, 
  Wallet, X, TableProperties, FileSpreadsheet, Database, FileDown, 
  Zap, FileBadge, Upload, Camera, ChevronRight, BarChart3, PieChart as PieChartIcon,
  Play, Square, CalendarCheck
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

type HRTab = 'Overview' | 'Employees' | 'Attendance' | 'Leave Management' | 'Recruitment' | 'Payroll';

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const HR = () => {
  const { 
    instructors, leaveRequests, jobVacancies, canAccessTab, canPerformAction,
    addLeaveRequest, updateLeaveRequest, deleteLeaveRequest,
    addJobVacancy, updateJobVacancy, deleteJobVacancy,
    staffAttendance, activeUserShift, startUserShift, endUserShift,
    addStaffAttendance, updateStaffAttendance, deleteStaffAttendance,
    currentUser, userProfile,
    addTransaction, faculties, addInstructor, updateInstructor, transactions,
    logAction, theme, t, financeSettings
  } = useData();

  const currencySymbol = financeSettings?.currencySymbol || '$';

  const isRTL = theme?.language === 'ar';
  const currentLang = theme?.language || 'en';

  const allHRTabs = useMemo<HRTab[]>(() => ['Overview', 'Employees', 'Attendance', 'Leave Management', 'Recruitment', 'Payroll'], []);
  const getHRPermKey = (tab: HRTab) => (tab === 'Overview' ? 'Dashboard' : tab);
  const allowedHRTabs = useMemo(() => allHRTabs.filter(tab => canAccessTab('hr', getHRPermKey(tab))), [allHRTabs, canAccessTab]);
  const [activeTab, setActiveTab] = useState<HRTab>(() => allowedHRTabs[0] || 'Overview');

  useEffect(() => {
    if (allowedHRTabs.length > 0 && !allowedHRTabs.includes(activeTab)) {
      setActiveTab(allowedHRTabs[0]);
    }
  }, [allowedHRTabs, activeTab]);

  const canWriteCurrent = canPerformAction('hr', getHRPermKey(activeTab), 'write');
  const canUpdateCurrent = canPerformAction('hr', getHRPermKey(activeTab), 'update');
  const canExportCurrent = canPerformAction('hr', getHRPermKey(activeTab), 'export');
  const canImportCurrent = canPerformAction('hr', getHRPermKey(activeTab), 'import');

  const [searchTerm, setSearchTerm] = useState('');
  const [deptChartMetric, setDeptChartMetric] = useState<'count' | 'salary'>('count');
  const [rightAnalyticsView, setRightAnalyticsView] = useState<'leave' | 'status'>('leave');
  
  // Registered Employee Selector Dropdown State
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('All');
  const [isEmployeeDropdownOpen, setIsEmployeeDropdownOpen] = useState(false);
  const [employeeDropdownSearch, setEmployeeDropdownSearch] = useState('');

  // Department / Faculty Localization Mapping
  const departmentTranslations: Record<string, { ar: string; so: string; am: string }> = {
    'Engineering': { ar: 'الهندسة وتكنولوجيا المعلومات', so: 'Kulliyadda Injineerinka', am: 'ኢንጂነሪንግ' },
    'Science': { ar: 'العلوم والتكنولوجيا', so: 'Kulliyadda Sayniska', am: 'ሳይንስ' },
    'Medicine': { ar: 'الطب والعلوم الصحية', so: 'Kulliyadda Caafimaadka', am: 'ህክምና' },
    'Health Sciences': { ar: 'العلوم الصحية', so: 'Sayniska Caafimaadka', am: 'የጤና ሳይንስ' },
    'Law': { ar: 'الشريعة والقانون', so: 'Kulliyadda Sharciga', am: 'ህግ' },
    'Sharia & Law': { ar: 'الشريعة والقانون', so: 'Shareecada & Sharciga', am: 'ሸሪዓና ህግ' },
    'Economics': { ar: 'الاقتصاد وإدارة الأعمال', so: 'Kulliyadda Dhaqaalaha', am: 'ኢኮኖሚክስ' },
    'Business': { ar: 'إدارة الأعمال', so: 'Ganacsiga & Maamulka', am: 'ቢዝነስ' },
    'Education': { ar: 'التربية والتعليم', so: 'Kulliyadda Waxbarashada', am: 'ትምህርት' },
    'Agriculture': { ar: 'العلوم الزراعية', so: 'Kulliyadda Beeraha', am: 'ግብርና' }
  };

  const getLocalizedDepartment = (dept?: string) => {
    if (!dept) return dept || '';
    const cleanDept = dept.trim();
    const found = departmentTranslations[cleanDept];
    if (found && currentLang in found) {
      return found[currentLang as 'ar' | 'so' | 'am'];
    }
    return dept;
  };

  // Status Indicator Mapping
  const getStatusLabel = (status: string) => {
    if (currentLang === 'ar') {
      switch (status) {
        case 'Active': return 'نشط';
        case 'On Leave': return 'في إجازة';
        case 'Terminated': return 'منتهية خدمته';
        case 'Suspended': return 'موقوف مؤقتاً';
        case 'Approved': return 'معتمد';
        case 'Rejected': return 'مرفوض';
        case 'Pending': return 'قيد الانتظار';
        case 'Open': return 'شاغرة';
        case 'Closed': return 'مغلقة';
        case 'Draft': return 'مسودة';
        case 'Settled': return 'مدفوع / خالص';
        default: return status;
      }
    }
    if (currentLang === 'so') {
      switch (status) {
        case 'Active': return 'Shaqeynaya';
        case 'On Leave': return 'Fasax Ku Maqan';
        case 'Terminated': return 'Shaqada Ka Tagay';
        case 'Suspended': return 'La Hakiyay';
        case 'Approved': return 'La Aqbalay';
        case 'Rejected': return 'La Diiday';
        case 'Pending': return 'La Sugayo';
        case 'Open': return 'Furan';
        case 'Closed': return 'Xiran';
        case 'Draft': return 'Qabyo';
        case 'Settled': return 'La Bixiyay';
        default: return status;
      }
    }
    if (currentLang === 'am') {
      switch (status) {
        case 'Active': return 'ንቁ';
        case 'On Leave': return 'በፈቃድ ላይ';
        case 'Terminated': return 'አገልግሎቱ ያበቃ';
        case 'Suspended': return 'የታገደ';
        case 'Approved': return 'የፀደቀ';
        case 'Rejected': return 'ውድቅ የተደረገ';
        case 'Pending': return 'በመጠባበቅ ላይ';
        case 'Open': return 'ክፍት';
        case 'Closed': return 'የተዘጋ';
        case 'Draft': return 'ረቂቅ';
        case 'Settled': return 'የተከፈለ';
        default: return status;
      }
    }
    return status;
  };

  // Leave Type Localization
  const getLeaveTypeLabel = (type: string) => {
    if (currentLang === 'ar') {
      switch (type) {
        case 'Annual': return 'سنوية';
        case 'Sick': return 'مرضية';
        case 'Casual': return 'عارضة';
        case 'Maternity': return 'أمومة ورعاية';
        case 'Study': return 'دراسية وبحثية';
        case 'Unpaid': return 'بدون راتب';
        default: return type;
      }
    }
    if (currentLang === 'so') {
      switch (type) {
        case 'Annual': return 'Sannadle';
        case 'Sick': return 'Xanuun';
        case 'Casual': return 'Caadi';
        case 'Maternity': return 'Umul';
        case 'Study': return 'Waxbarasho';
        case 'Unpaid': return 'Mushaar La\'aan';
        default: return type;
      }
    }
    if (currentLang === 'am') {
      switch (type) {
        case 'Annual': return 'ዓመታዊ';
        case 'Sick': return 'ሕመም';
        case 'Casual': return 'ድንገተኛ';
        case 'Maternity': return 'የወሊድ';
        case 'Study': return 'የትምህርት';
        case 'Unpaid': return 'ያለደመወዝ';
        default: return type;
      }
    }
    return type;
  };

  // Employment Type Localization
  const getJobTypeLabel = (type: string) => {
    if (currentLang === 'ar') {
      switch (type) {
        case 'Full-time': return 'دوام كامل';
        case 'Part-time': return 'دوام جزئي';
        case 'Contract': return 'عقد محدد';
        default: return type;
      }
    }
    if (currentLang === 'so') {
      switch (type) {
        case 'Full-time': return 'Waqti Buuxa';
        case 'Part-time': return 'Waqti Dhiman';
        case 'Contract': return 'Qandaraas';
        default: return type;
      }
    }
    if (currentLang === 'am') {
      switch (type) {
        case 'Full-time': return 'ሙሉ ጊዜ';
        case 'Part-time': return 'የትርፍ ጊዜ';
        case 'Contract': return 'ውል';
        default: return type;
      }
    }
    return type;
  };

  // Tab Label Helper
  const getTabLabel = (tab: HRTab) => {
    switch (tab) {
      case 'Overview': return t('tabHRDashboard');
      case 'Employees': return t('tabEmployees');
      case 'Attendance': return t('tabHRAttendance') || 'Attendance';
      case 'Leave Management': return t('tabLeaveManagement');
      case 'Recruitment': return t('tabRecruitment');
      case 'Payroll': return t('tabPayroll');
      default: return tab;
    }
  };

  const getEmployeeDisplayName = (emp?: { firstName: string; lastName: string } | null) => {
    if (!emp) return '';
    const cleanFirst = (emp.firstName || '').replace(/^(Dr\.?|Prof\.?|أ\.د\.?|د\.?)\s*/i, '').trim();
    const cleanLast = (emp.lastName || '').trim();
    const prefix = isRTL ? 'أ.د. ' : 'Prof. ';
    return `${prefix}${cleanFirst} ${cleanLast}`.trim();
  };
  
  // Employee Filter State
  const [filterDept, setFilterDept] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Import/Export State
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importStep, setImportStep] = useState<'input' | 'preview'>('input');
  const [importText, setImportText] = useState('');
  const [parsedImportData, setParsedImportData] = useState<{valid: boolean, data: any, message?: string}[]>([]);

  // Staff Modal
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [viewingStaff, setViewingStaff] = useState<Instructor | null>(null);
  const [staffFormData, setStaffFormData] = useState<Partial<Instructor>>({
    firstName: '', lastName: '', email: '', faculty: '', subject: '', salary: 0, status: 'Active', phone: '', program: '', avatarUrl: ''
  });

  // Leave Modal
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveFormData, setLeaveFormData] = useState<Partial<LeaveRequest>>({
    employeeId: '', type: 'Annual', startDate: '', endDate: '', reason: '', status: 'Pending'
  });
  const [editingLeaveId, setEditingLeaveId] = useState<string | null>(null);

  // Vacancy Modal
  const [isVacancyModalOpen, setIsVacancyModalOpen] = useState(false);
  const [vacancyFormData, setVacancyFormData] = useState<Partial<JobVacancy>>({
    title: '', department: '', type: 'Full-time', location: 'Main Campus', status: 'Open', postedDate: new Date().toISOString().split('T')[0], closingDate: '', description: ''
  });
  const [editingVacancyId, setEditingVacancyId] = useState<string | null>(null);

  // Payroll Confirmation
  const [isPayrollModalOpen, setIsPayrollModalOpen] = useState(false);
  const payrollMonth = new Date().toLocaleString(isRTL ? 'ar-EG' : currentLang === 'so' ? 'so-SO' : 'en-US', { month: 'long', year: 'numeric' });

  // Staff Attendance Tab State
  const todayDateStr = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);
  const [attendanceDateFilter, setAttendanceDateFilter] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [attendanceAllDates, setAttendanceAllDates] = useState<boolean>(false);
  const [attendanceStatusFilter, setAttendanceStatusFilter] = useState<string>('All');
  const [attendanceDeptFilter, setAttendanceDeptFilter] = useState<string>('All');
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState<boolean>(false);
  const [editingAttendanceId, setEditingAttendanceId] = useState<string | null>(null);
  const [attendanceFormData, setAttendanceFormData] = useState<{
    employeeId: string;
    date: string;
    checkInClock: string;
    checkOutClock: string;
    status: StaffAttendanceRecord['status'];
    notes: string;
  }>({
    employeeId: '',
    date: todayDateStr,
    checkInClock: '08:00',
    checkOutClock: '',
    status: 'Active',
    notes: ''
  });
  const [shiftTick, setShiftTick] = useState<number>(() => Date.now());

  useEffect(() => {
    if (activeTab !== 'Attendance' && !activeUserShift) return;
    const timer = setInterval(() => setShiftTick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, [activeTab, activeUserShift]);

  const formatShiftClock = (iso?: string) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const toClockInputValue = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const computeRecordMinutes = (rec: StaffAttendanceRecord): number => {
    if (rec.status === 'Absent') return 0;
    if (typeof rec.durationMinutes === 'number' && rec.durationMinutes >= 0 && rec.checkOutTime) {
      return rec.durationMinutes;
    }
    const startMs = new Date(rec.checkInTime).getTime();
    if (!Number.isFinite(startMs)) return 0;
    const endMs = rec.checkOutTime ? new Date(rec.checkOutTime).getTime() : shiftTick;
    if (!Number.isFinite(endMs) || endMs < startMs) return 0;
    return Math.round((endMs - startMs) / 60000);
  };

  const formatDurationLabel = (minutes: number): string => {
    if (minutes <= 0) return '0m';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  const filteredStaffAttendance = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return [...staffAttendance]
      .filter(rec => {
        const matchesDate = attendanceAllDates || rec.date === attendanceDateFilter;
        const matchesStatus = attendanceStatusFilter === 'All' || rec.status === attendanceStatusFilter;
        const matchesDept = attendanceDeptFilter === 'All' || (rec.faculty || '') === attendanceDeptFilter;
        const matchesTerm = !term ||
          (rec.employeeName || '').toLowerCase().includes(term) ||
          (rec.employeeEmail || '').toLowerCase().includes(term) ||
          (rec.role || '').toLowerCase().includes(term) ||
          (rec.faculty || '').toLowerCase().includes(term) ||
          (rec.notes || '').toLowerCase().includes(term);
        return matchesDate && matchesStatus && matchesDept && matchesTerm;
      })
      .sort((a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime());
  }, [staffAttendance, attendanceAllDates, attendanceDateFilter, attendanceStatusFilter, attendanceDeptFilter, searchTerm]);

  const attendanceMetrics = useMemo(() => {
    const scoped = attendanceAllDates ? staffAttendance : staffAttendance.filter(a => a.date === attendanceDateFilter);
    const onDutyCount = scoped.filter(a => a.status === 'Active' && !a.checkOutTime).length;
    const completedCount = scoped.filter(a => a.status === 'Completed').length;
    const presentCount = scoped.filter(a => a.status === 'Active' || a.status === 'Completed' || a.status === 'Late').length;
    const totalMinutes = scoped.reduce((sum, rec) => sum + computeRecordMinutes(rec), 0);
    return { onDutyCount, completedCount, presentCount, totalMinutes, totalRecords: scoped.length };
  }, [staffAttendance, attendanceAllDates, attendanceDateFilter, shiftTick]);

  const getAttendanceStatusBadge = (status: StaffAttendanceRecord['status']) => {
    switch (status) {
      case 'Active':
        return {
          cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50',
          label: t('onDutyNow') || 'On Duty'
        };
      case 'Completed':
        return {
          cls: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/50',
          label: currentLang === 'so' ? 'Dhammaaday' : isRTL ? 'مكتمل' : currentLang === 'am' ? 'ተጠናቋል' : 'Completed'
        };
      case 'Late':
        return {
          cls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50',
          label: currentLang === 'so' ? 'Daahay' : isRTL ? 'متأخر' : currentLang === 'am' ? 'ዘግይቷል' : 'Late'
        };
      case 'Excused':
        return {
          cls: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/50',
          label: currentLang === 'so' ? 'Fasax Haysta' : isRTL ? 'بعذر' : currentLang === 'am' ? 'በፈቃድ' : 'Excused'
        };
      case 'Absent':
        return {
          cls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/50',
          label: currentLang === 'so' ? 'Maqan' : isRTL ? 'غائب' : currentLang === 'am' ? 'ቀሪ' : 'Absent'
        };
    }
  };

  const handleOpenNewAttendance = () => {
    const now = new Date();
    const curClock = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setEditingAttendanceId(null);
    setAttendanceFormData({
      employeeId: instructors[0]?.id || '',
      date: attendanceDateFilter || todayDateStr,
      checkInClock: curClock,
      checkOutClock: '',
      status: 'Active',
      notes: ''
    });
    setIsAttendanceModalOpen(true);
  };

  const handleOpenEditAttendance = (rec: StaffAttendanceRecord) => {
    setEditingAttendanceId(rec.id);
    setAttendanceFormData({
      employeeId: rec.employeeId || '',
      date: rec.date || todayDateStr,
      checkInClock: toClockInputValue(rec.checkInTime) || '08:00',
      checkOutClock: toClockInputValue(rec.checkOutTime),
      status: rec.status,
      notes: rec.notes || ''
    });
    setIsAttendanceModalOpen(true);
  };

  const handleEndRowShift = (rec: StaffAttendanceRecord) => {
    const now = new Date();
    const startMs = new Date(rec.checkInTime).getTime();
    const durationMinutes = Number.isFinite(startMs) ? Math.max(1, Math.round((now.getTime() - startMs) / 60000)) : 1;
    updateStaffAttendance({
      ...rec,
      checkOutTime: now.toISOString(),
      durationMinutes,
      status: 'Completed'
    });
  };

  const handleAttendanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = instructors.find(i => i.id === attendanceFormData.employeeId);
    const existing = editingAttendanceId ? staffAttendance.find(r => r.id === editingAttendanceId) : undefined;
    const datePart = attendanceFormData.date || todayDateStr;
    const checkInIso = new Date(`${datePart}T${attendanceFormData.checkInClock || '08:00'}:00`).toISOString();
    const checkOutIso = attendanceFormData.checkOutClock
      ? new Date(`${datePart}T${attendanceFormData.checkOutClock}:00`).toISOString()
      : undefined;

    let durationMinutes: number | undefined;
    if (checkOutIso) {
      const diff = Math.round((new Date(checkOutIso).getTime() - new Date(checkInIso).getTime()) / 60000);
      durationMinutes = Math.max(0, diff);
    }

    const finalStatus: StaffAttendanceRecord['status'] =
      checkOutIso && attendanceFormData.status === 'Active' ? 'Completed' : attendanceFormData.status;

    const payload: StaffAttendanceRecord = {
      id: editingAttendanceId || crypto.randomUUID(),
      userId: existing?.userId,
      employeeId: emp?.id || existing?.employeeId,
      employeeName: emp ? `${emp.firstName} ${emp.lastName}` : (existing?.employeeName || currentUser?.fullName || 'Staff Member'),
      employeeEmail: emp?.email || existing?.employeeEmail || '',
      role: emp?.subject || existing?.role || 'Staff',
      faculty: emp?.faculty || existing?.faculty || '',
      date: datePart,
      checkInTime: checkInIso,
      checkOutTime: checkOutIso,
      durationMinutes,
      status: finalStatus,
      notes: attendanceFormData.notes,
      recordedBy: existing?.recordedBy || currentUser?.fullName || currentUser?.username || 'HR Admin'
    };

    if (editingAttendanceId) {
      updateStaffAttendance(payload);
    } else {
      addStaffAttendance(payload);
    }
    setIsAttendanceModalOpen(false);
    setEditingAttendanceId(null);
  };

  // --- Derived Data ---
  const activeEmployees = instructors.filter(i => i.status === 'Active');
  const payrollHistory = transactions.filter(t => t.type === 'Payroll');
  
  const stats = useMemo(() => {
    const totalStaff = instructors.length;
    const activeCount = activeEmployees.length;
    const onLeave = leaveRequests.filter(l => l.status === 'Approved' && new Date(l.endDate) >= new Date()).length;
    const pendingLeaves = leaveRequests.filter(l => l.status === 'Pending').length;
    const openVacancies = jobVacancies.filter(j => j.status === 'Open');
    const openJobs = openVacancies.length;
    const totalApplicants = openVacancies.reduce((sum, j) => sum + (j.applicantsCount || 0), 0);
    const totalSalary = activeEmployees.reduce((sum, i) => sum + (i.salary || 0), 0);
    const avgSalary = activeCount > 0 ? Math.round(totalSalary / activeCount) : 0;
    const activeRate = totalStaff > 0 ? Math.round((activeCount / totalStaff) * 100) : 0;
    return { totalStaff, activeCount, onLeave, pendingLeaves, openJobs, totalApplicants, totalSalary, avgSalary, activeRate };
  }, [instructors, leaveRequests, jobVacancies, activeEmployees]);

  const leaveDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    let total = 0;
    leaveRequests.forEach(l => {
      const translated = getLeaveTypeLabel(l.type);
      counts[translated] = (counts[translated] || 0) + 1;
      total += 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({
        name,
        value,
        share: total > 0 ? Math.round((value / total) * 100) : 0,
      }))
      .sort((a, b) => b.value - a.value);
  }, [leaveRequests, currentLang]);

  const deptDistribution = useMemo(() => {
    const buckets: Record<string, { name: string; count: number; salary: number }> = {};
    instructors.forEach(i => {
      const translated = getLocalizedDepartment(i.faculty) || (isRTL ? 'غير محدد' : 'Unassigned');
      if (!buckets[translated]) {
        buckets[translated] = { name: translated, count: 0, salary: 0 };
      }
      buckets[translated].count += 1;
      if (i.status === 'Active') {
        buckets[translated].salary += i.salary || 0;
      }
    });
    return Object.values(buckets).sort((a, b) =>
      deptChartMetric === 'salary' ? b.salary - a.salary : b.count - a.count
    );
  }, [instructors, currentLang, isRTL, deptChartMetric]);

  const hrDashboardData = useMemo(() => {
    const total = instructors.length || 1;
    const active = instructors.filter(i => i.status === 'Active').length;
    const onLeaveStatus = instructors.filter(i => i.status === 'On Leave').length;
    const terminated = instructors.filter(i => i.status === 'Terminated').length;

    const workforceStatus = [
      { key: 'Active', label: getStatusLabel('Active'), count: active, pct: Math.round((active / total) * 100), color: 'bg-emerald-500' },
      { key: 'On Leave', label: getStatusLabel('On Leave'), count: onLeaveStatus, pct: Math.round((onLeaveStatus / total) * 100), color: 'bg-amber-500' },
      { key: 'Terminated', label: getStatusLabel('Terminated'), count: terminated, pct: Math.round((terminated / total) * 100), color: 'bg-rose-500' },
    ];

    const leaveQueue = [...leaveRequests]
      .sort((a, b) => {
        if (a.status === 'Pending' && b.status !== 'Pending') return -1;
        if (a.status !== 'Pending' && b.status === 'Pending') return 1;
        return new Date(b.appliedOn || b.startDate).getTime() - new Date(a.appliedOn || a.startDate).getTime();
      })
      .slice(0, 5);

    const openVacancies = jobVacancies
      .filter(j => j.status === 'Open')
      .sort((a, b) => (b.applicantsCount || 0) - (a.applicantsCount || 0))
      .slice(0, 3);

    const recentPayroll = [...payrollHistory]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);

    return { workforceStatus, leaveQueue, openVacancies, recentPayroll };
  }, [instructors, leaveRequests, jobVacancies, payrollHistory, currentLang]);

  const hrOvText = (key: string) => {
    const dict: Record<string, { en: string; so: string; ar: string; am: string }> = {
      activeRate: { en: 'active', so: 'firfircoon', ar: 'نشط', am: 'ንቁ' },
      pendingApproval: { en: 'pending approval', so: 'sugaya go’aan', ar: 'بانتظار الموافقة', am: 'ማጽደቅ ይጠብቃል' },
      allReviewed: { en: 'All requests reviewed', so: 'Dhammaan waa la eegay', ar: 'تمت مراجعة جميع الطلبات', am: 'ሁሉም ተገምግመዋል' },
      applicants: { en: 'applicants', so: 'codsade', ar: 'متقدم', am: 'አመልካቾች' },
      totalPostings: { en: 'total postings', so: 'guud ahaan shaqooyin', ar: 'إجمالي الشواغر', am: 'ጠቅላላ ክፍት ቦታዎች' },
      avgSalary: { en: 'Avg', so: 'Celcelis', ar: 'المتوسط', am: 'አማካይ' },
      perStaff: { en: '/ staff', so: '/ qof', ar: '/ موظف', am: '/ ሰራተኛ' },
      headcountMode: { en: 'Headcount', so: 'Tirada', ar: 'العدد', am: 'ብዛት' },
      payrollShareMode: { en: 'Payroll', so: 'Mushaharka', ar: 'الرواتب', am: 'ደመወዝ' },
      departmentsCount: { en: 'departments', so: 'waaxood', ar: 'أقسام', am: 'ክፍሎች' },
      leaveMixMode: { en: 'Leave Mix', so: 'Fasaxyada', ar: 'الإجازات', am: 'ፈቃዶች' },
      staffStatusMode: { en: 'Staff Status', so: 'Xaaladda', ar: 'حالة الموظفين', am: 'የሰራተኞች ሁኔታ' },
      totalRequests: { en: 'Requests', so: 'Codsiyo', ar: 'طلبات', am: 'ጥያቄዎች' },
      viewAll: { en: 'View All', so: 'Eeg Dhammaan', ar: 'عرض الكل', am: 'ሁሉንም ይመልከቱ' },
      noDeptData: { en: 'No staff records assigned to departments yet.', so: 'Weli shaqaale looma qoondeyn waaxyaha.', ar: 'لا توجد سجلات موظفين مخصصة للأقسام بعد.', am: 'እስካሁን ለክፍሎች የተመደበ ሰራተኛ የለም።' },
      noLeaveData: { en: 'No leave requests submitted yet.', so: 'Weli codsi fasax lama soo gudbin.', ar: 'لم يتم تقديم طلبات إجازة بعد.', am: 'እስካሁን የቀረበ የፈቃድ ጥያቄ የለም።' },
      noOpenJobs: { en: 'No open vacancies right now.', so: 'Ma jiraan shaqooyin furan hadda.', ar: 'لا توجد وظائف شاغرة حالياً.', am: 'በአሁኑ ጊዜ ክፍት የስራ ቦታ የለም።' },
      leaveQueueTitle: { en: 'Leave Approval Queue', so: 'Saf-ka Go’aan Qaadashada Fasaxa', ar: 'طابور طلبات الإجازة', am: 'የፈቃድ ማጽደቂያ ዝርዝር' },
      recentPayrollTitle: { en: 'Recent Payroll Disbursements', so: 'Mushaaraadkii Ugu Dambeeyay', ar: 'أحدث دفعات الرواتب', am: 'የቅርብ ጊዜ የደመወዝ ክፍያዎች' },
      daysUnit: { en: 'd', so: 'm', ar: 'أيام', am: 'ቀ' },
    };
    const item = dict[key];
    if (!item) return key;
    return (item as any)[currentLang] || item.en;
  };

  // --- Handlers ---
  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const start = new Date(leaveFormData.startDate!);
    const end = new Date(leaveFormData.endDate!);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1;
    
    const data = { ...leaveFormData, days, appliedOn: new Date().toISOString().split('T')[0] } as LeaveRequest;
    
    if (editingLeaveId) updateLeaveRequest({ ...data, id: editingLeaveId });
    else addLeaveRequest({ ...data, id: crypto.randomUUID() });
    
    setIsLeaveModalOpen(false);
  };

  const handleVacancySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...vacancyFormData } as JobVacancy;
    if (editingVacancyId) updateJobVacancy({ ...data, id: editingVacancyId });
    else addJobVacancy({ ...data, id: crypto.randomUUID(), applicantsCount: 0 });
    setIsVacancyModalOpen(false);
  };

  const handleStaffAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStaffFormData(prev => ({ ...prev, avatarUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenAddStaff = () => {
    setEditingStaffId(null);
    setStaffFormData({ firstName: '', lastName: '', email: '', faculty: faculties[0]?.name || '', subject: '', salary: 0, status: 'Active', phone: '', program: '', avatarUrl: '' });
    setIsStaffModalOpen(true);
  };

  const handleOpenEditStaff = (inst: Instructor) => {
    setEditingStaffId(inst.id);
    setStaffFormData({ ...inst });
    setIsStaffModalOpen(true);
  };

  const handleAddStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStaffId) {
      const original = instructors.find(i => i.id === editingStaffId);
      const photoAdded = !original?.avatarUrl && !!staffFormData.avatarUrl;
      const photoReplaced = !!original?.avatarUrl && !!staffFormData.avatarUrl && original.avatarUrl !== staffFormData.avatarUrl;
      const photoRemoved = !!original?.avatarUrl && !staffFormData.avatarUrl;
      updateInstructor({ ...staffFormData, id: editingStaffId } as Instructor);
      if (photoAdded) {
        logAction('UPDATE', 'Staff Photo', `Uploaded photo for employee dossier: ${staffFormData.firstName} ${staffFormData.lastName}`, 'HR -> Personnel Media');
      } else if (photoReplaced) {
        logAction('UPDATE', 'Staff Photo', `Updated photo for employee dossier: ${staffFormData.firstName} ${staffFormData.lastName}`, 'HR -> Personnel Media');
      } else if (photoRemoved) {
        logAction('DELETE', 'Staff Photo', `Removed photo for employee dossier: ${staffFormData.firstName} ${staffFormData.lastName}`, 'HR -> Personnel Media');
      }
    } else {
      const newStaff = { ...staffFormData, id: crypto.randomUUID() } as Instructor;
      addInstructor(newStaff);
      if (newStaff.avatarUrl) {
        logAction('CREATE', 'Staff Photo', `Uploaded initial photo for new employee: ${newStaff.firstName} ${newStaff.lastName}`, 'HR -> Personnel Media');
      }
    }
    setIsStaffModalOpen(false);
    setEditingStaffId(null);
    setStaffFormData({ firstName: '', lastName: '', email: '', faculty: '', subject: '', salary: 0, status: 'Active', phone: '', program: '', avatarUrl: '' });
  };

  const runPayroll = () => {
    const date = new Date().toISOString().split('T')[0];
    activeEmployees.forEach(emp => {
      addTransaction({
        id: crypto.randomUUID(),
        date,
        type: 'Payroll',
        category: 'Salary',
        amount: emp.salary || 0,
        description: isRTL ? `مسير رواتب ${payrollMonth}` : `Salary for ${payrollMonth}`,
        personId: emp.id,
        relatedName: `${emp.firstName} ${emp.lastName}`,
        status: 'Settled',
        paymentMethod: 'Bank Transfer'
      } as Transaction);
    });
    setIsPayrollModalOpen(false);
  };

  // --- Import Engine ---
  const downloadTemplate = () => {
    let headers = '';
    let filename = '';
    
    if (activeTab === 'Employees') {
        headers = 'FirstName,LastName,Email,Faculty,Subject,Salary,Status';
        filename = 'staff_template.csv';
    } else if (activeTab === 'Leave Management') {
        headers = 'EmployeeEmail,Type,StartDate,EndDate,Reason,Status';
        filename = 'leave_template.csv';
    } else if (activeTab === 'Recruitment') {
        headers = 'Title,Department,Type,Location,Status,ClosingDate';
        filename = 'vacancy_template.csv';
    } else if (activeTab === 'Payroll') {
        headers = 'Date,EmployeeEmail,Amount,Description,Status';
        filename = 'payroll_history_template.csv';
    }

    const blob = new Blob([headers], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => setImportText(event.target?.result as string);
    reader.readAsText(file);
  };

  const parseImportData = () => {
    if (!importText.trim()) return;
    const lines = importText.split(/\r\n|\n/);
    const results = lines.map(line => {
       if (!line.trim() || line.toLowerCase().startsWith('firstname') || line.toLowerCase().startsWith('title') || line.toLowerCase().startsWith('employee') || line.toLowerCase().startsWith('date')) return null;
       const parts = line.split(/[,\t]/).map(s => s.trim().replace(/^["']|["']$/g, ''));
       
       if (activeTab === 'Employees') {
          if (parts.length < 3) return { valid: false, data: null, message: isRTL ? 'تنسيق غير صالح' : 'Invalid format' };
          const [f, l, e, fac, sub, sal, stat] = parts;
          return { valid: true, data: { firstName: f, lastName: l, email: e, faculty: fac, subject: sub, salary: parseFloat(sal)||0, status: stat||'Active' } };
       } else if (activeTab === 'Leave Management') {
          const [email, type, start, end, reason, status] = parts;
          const emp = instructors.find(i => i.email.toLowerCase() === email.toLowerCase());
          if (!emp) return { valid: false, data: null, message: isRTL ? `البريد ${email} غير موجود` : `Email ${email} not found` };
          const days = Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / (1000 * 3600 * 24)) + 1;
          return { valid: true, data: { employeeId: emp.id, type, startDate: start, endDate: end, days, reason, status: status||'Pending', appliedOn: new Date().toISOString().split('T')[0] } };
       } else if (activeTab === 'Recruitment') {
          const [title, dept, type, loc, stat, close] = parts;
          return { valid: true, data: { title, department: dept, type, location: loc, status: stat||'Open', closingDate: close, postedDate: new Date().toISOString().split('T')[0], applicantsCount: 0 } };
       } else if (activeTab === 'Payroll') {
          const [date, email, amount, desc, status] = parts;
          const emp = instructors.find(i => i.email.toLowerCase() === email.toLowerCase());
          return { valid: true, data: { date, amount: parseFloat(amount), description: desc, status: status||'Settled', type: 'Payroll', category: 'Salary', personId: emp?.id, relatedName: emp ? `${emp.firstName} ${emp.lastName}` : email } };
       }
       return null;
    }).filter(Boolean) as any[];
    
    setParsedImportData(results);
    setImportStep('preview');
  };

  const confirmImport = () => {
    parsedImportData.filter(p => p.valid).forEach(p => {
       const id = crypto.randomUUID();
       if (activeTab === 'Employees') addInstructor({ ...p.data, id });
       else if (activeTab === 'Leave Management') addLeaveRequest({ ...p.data, id });
       else if (activeTab === 'Recruitment') addJobVacancy({ ...p.data, id });
       else if (activeTab === 'Payroll') addTransaction({ ...p.data, id });
    });
    setIsImportModalOpen(false);
    setImportText('');
    setParsedImportData([]);
    setImportStep('input');
  };

  // --- Export Engine ---
  const handleExportCSV = () => {
    let headers: string[] = [];
    let rows: any[][] = [];
    
    if (activeTab === 'Employees') {
        headers = ['First Name', 'Last Name', 'Email', 'Faculty', 'Subject', 'Salary', 'Status'];
        rows = instructors.map(i => [i.firstName, i.lastName, i.email, i.faculty, i.subject, i.salary, i.status]);
    } else if (activeTab === 'Attendance') {
        headers = ['Employee', 'Role', 'Department', 'Date', 'Check In', 'Check Out', 'Duration', 'Status', 'Notes'];
        rows = filteredStaffAttendance.map(rec => [
          rec.employeeName,
          rec.role || '',
          rec.faculty || '',
          rec.date,
          formatShiftClock(rec.checkInTime),
          formatShiftClock(rec.checkOutTime),
          formatDurationLabel(computeRecordMinutes(rec)),
          rec.status,
          rec.notes || ''
        ]);
    } else if (activeTab === 'Leave Management') {
        headers = ['Employee', 'Type', 'Start', 'End', 'Days', 'Status'];
        rows = leaveRequests.map(l => {
            const emp = instructors.find(i => i.id === l.employeeId);
            return [emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown', l.type, l.startDate, l.endDate, l.days, l.status];
        });
    } else if (activeTab === 'Recruitment') {
        headers = ['Title', 'Department', 'Type', 'Location', 'Status', 'Applicants'];
        rows = jobVacancies.map(j => [j.title, j.department, j.type, j.location, j.status, j.applicantsCount]);
    } else if (activeTab === 'Payroll') {
        headers = ['Date', 'Person', 'Description', 'Amount', 'Status'];
        rows = payrollHistory.map(p => [p.date, p.relatedName, p.description, p.amount, p.status]);
    }

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTab}_Export.csv`;
    a.click();
    setIsExportMenuOpen(false);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF('landscape');
    const primary = [79, 70, 229] as [number, number, number];
    doc.setFillColor(primary[0], primary[1], primary[2]);
    doc.rect(0, 0, 297, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22); doc.text(`HR Report: ${getTabLabel(activeTab)}`, 14, 25);
    doc.setFontSize(10); doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);
    doc.setTextColor(0, 0, 0);

    let head: any[] = [];
    let body: any[] = [];

    if (activeTab === 'Employees') {
        head = [[t('firstNameLabel') + ' & ' + t('lastNameLabel'), t('institutionalEmailLabel'), t('departmentLabel'), t('rolePositionLabel'), t('monthlySalaryLabel'), t('statusLabel')]];
        body = instructors.map(i => [`${i.firstName} ${i.lastName}`, i.email, getLocalizedDepartment(i.faculty), i.subject, `$${i.salary}`, getStatusLabel(i.status)]);
    } else if (activeTab === 'Attendance') {
        head = [[t('colEmployee'), t('departmentLabel'), t('colDate'), t('colCheckIn'), t('colCheckOut'), t('colShiftDuration'), t('colStatus')]];
        body = filteredStaffAttendance.map(rec => [
          rec.employeeName,
          getLocalizedDepartment(rec.faculty || '') || '—',
          rec.date,
          formatShiftClock(rec.checkInTime),
          formatShiftClock(rec.checkOutTime),
          formatDurationLabel(computeRecordMinutes(rec)),
          getAttendanceStatusBadge(rec.status).label
        ]);
    } else if (activeTab === 'Leave Management') {
        head = [[t('colEmployee'), t('colType'), t('colDuration'), t('reasonLabel'), t('colStatus')]];
        body = leaveRequests.map(l => {
            const emp = instructors.find(i => i.id === l.employeeId);
            return [emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown', getLeaveTypeLabel(l.type), `${l.startDate} to ${l.endDate}`, l.reason, getStatusLabel(l.status)];
        });
    } else if (activeTab === 'Recruitment') {
        head = [[t('jobTitleLabel'), t('departmentLabel'), t('employmentTypeLabel'), t('statusLabel'), t('applicantsCountLabel').replace(': {n}', '')]];
        body = jobVacancies.map(j => [j.title, getLocalizedDepartment(j.department), getJobTypeLabel(j.type), getStatusLabel(j.status), j.applicantsCount]);
    } else if (activeTab === 'Payroll') {
        head = [[t('colDate'), t('colBeneficiary'), t('colDescription'), t('colAmount'), t('statusLabel')]];
        body = payrollHistory.map(p => [p.date, p.relatedName, p.description, `$${p.amount}`, getStatusLabel(p.status)]);
    }

    autoTable(doc, { startY: 50, head, body, theme: 'grid', headStyles: { fillColor: primary } });
    doc.save(`${activeTab}_Report.pdf`);
    setIsExportMenuOpen(false);
  };

  if (allowedHRTabs.length === 0) return <div className="p-10 text-center text-gray-400 font-bold">{isRTL ? 'غير مصرح بالدخول' : 'Access Restricted'}</div>;

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={`space-y-8 pb-20 animate-in fade-in duration-500 ${isRTL ? 'text-right' : 'text-left'}`}>
      
      {/* Header */}
      <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm relative">
        <div className="overflow-hidden rounded-t-[2rem]">
          <div className="h-1 w-full bg-gradient-to-r from-[var(--color-primary)] via-indigo-500 to-sky-500 opacity-90" />
        </div>

        {/* Tier 1: Identity & Live Workforce Summary */}
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-100 dark:border-slate-700/70">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-indigo-600 text-white shadow-lg shadow-[var(--color-primary)]/25 ring-1 ring-white/15 flex items-center justify-center shrink-0">
              <Briefcase size={26} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                  {t('hrManagement')}
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-black tabular-nums bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-600/70">
                  {stats.totalStaff}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {t('hrSubtitle')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold shrink-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/40 tabular-nums">
              <UserCheck size={14} className="text-emerald-500" />
              <span>{stats.activeCount} {getStatusLabel('Active')}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/40 tabular-nums">
              <Clock size={14} className="text-amber-500" />
              <span>{stats.onLeave} {t('onLeave')}</span>
            </div>
          </div>
        </div>

        {/* Tier 2: Integrated Segmented HR Tab Dock */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50/70 dark:bg-slate-900/40 rounded-b-[2rem] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 p-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs w-full lg:w-auto">
            {allowedHRTabs.map((tab) => {
              const isActive = activeTab === tab;
              const tabCount = tab === 'Employees' ? stats.totalStaff
                : tab === 'Attendance' ? staffAttendance.filter(a => a.date === todayDateStr).length
                : tab === 'Leave Management' ? leaveRequests.length
                : tab === 'Recruitment' ? stats.openJobs
                : tab === 'Payroll' ? payrollHistory.length
                : null;
              return (
                <button
                  key={tab}
                  onClick={() => { setActiveTab(tab); setSearchTerm(''); }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all ${
                    isActive
                      ? 'bg-[var(--color-primary)] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/70'
                  }`}
                >
                  <span>{getTabLabel(tab)}</span>
                  {tabCount !== null && (
                    <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                    }`}>
                      {tabCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'Overview' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Row 1: 4-Column Executive Workforce & Compensation KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* KPI 1: Total Workforce */}
            <button
              type="button"
              onClick={() => allowedHRTabs.includes('Employees') && setActiveTab('Employees')}
              className="text-start bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-600 transition-colors group"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate">
                    {t('totalStaff')}
                  </p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1.5 tabular-nums tracking-tight">
                    {stats.totalStaff}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-50)] dark:bg-indigo-950/50 border border-[var(--color-primary-100)] dark:border-indigo-800/40 text-[var(--color-primary)] dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Users size={18} />
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700/60 w-full tabular-nums">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {stats.activeCount} {getStatusLabel('Active')}
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>{stats.activeRate}% {hrOvText('activeRate')}</span>
              </div>
            </button>

            {/* KPI 2: Leave & Availability */}
            <button
              type="button"
              onClick={() => allowedHRTabs.includes('Leave Management') && setActiveTab('Leave Management')}
              className="text-start bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-600 transition-colors group"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate">
                    {t('onLeave')}
                  </p>
                  <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1.5 tabular-nums tracking-tight">
                    {stats.onLeave}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/60 dark:border-amber-800/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Clock size={18} />
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700/60 w-full tabular-nums">
                {stats.pendingLeaves > 0 ? (
                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                    {stats.pendingLeaves} {hrOvText('pendingApproval')}
                  </span>
                ) : (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {hrOvText('allReviewed')}
                  </span>
                )}
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>{leaveRequests.length}</span>
              </div>
            </button>

            {/* KPI 3: Recruitment Pipeline */}
            <button
              type="button"
              onClick={() => allowedHRTabs.includes('Recruitment') && setActiveTab('Recruitment')}
              className="text-start bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-600 transition-colors group"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate">
                    {t('openPositions')}
                  </p>
                  <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1.5 tabular-nums tracking-tight">
                    {stats.openJobs}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/60 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Briefcase size={18} />
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700/60 w-full tabular-nums">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {stats.totalApplicants} {hrOvText('applicants')}
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>{jobVacancies.length} {hrOvText('totalPostings')}</span>
              </div>
            </button>

            {/* KPI 4: Monthly Payroll */}
            <button
              type="button"
              onClick={() => allowedHRTabs.includes('Payroll') && setActiveTab('Payroll')}
              className="text-start bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-600 transition-colors group"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate">
                    {t('monthlyPayroll')}
                  </p>
                  <p className="text-2xl font-black text-[var(--color-primary)] dark:text-indigo-400 mt-1.5 tabular-nums tracking-tight">
                    <span dir="ltr">{currencySymbol}{stats.totalSalary.toLocaleString()}</span>
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/60 dark:border-indigo-800/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <DollarSign size={18} />
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700/60 w-full tabular-nums truncate">
                <span dir="ltr">{hrOvText('avgSalary')} {currencySymbol}{stats.avgSalary.toLocaleString()} {hrOvText('perStaff')}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>{payrollHistory.length}</span>
              </div>
            </button>
          </div>

          {/* Row 2: Workforce & Leave Analytics (7 cols + 5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left: Staff & Payroll by Department */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-800/95 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-700/70">
                <div>
                  <div className="flex items-center gap-2">
                    <BarChart3 size={18} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                      {t('staffByDepartment')}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {deptDistribution.length} {hrOvText('departmentsCount')}
                    <span aria-hidden="true" className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                    {stats.totalStaff} {t('totalStaff')}
                  </p>
                </div>

                <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-900/70 rounded-xl border border-slate-200/70 dark:border-slate-700/70 shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setDeptChartMetric('count')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      deptChartMetric === 'count'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {hrOvText('headcountMode')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeptChartMetric('salary')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      deptChartMetric === 'salary'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {hrOvText('payrollShareMode')}
                  </button>
                </div>
              </div>

              {deptDistribution.length > 0 ? (
                <div className="h-[300px] w-full pt-4" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={deptDistribution} layout="vertical" margin={{ top: 4, right: 20, left: 4, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="rgba(148, 163, 184, 0.18)" />
                      <XAxis
                        type="number"
                        stroke="#94a3b8"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fontWeight: 600 }}
                        tickFormatter={(val: number) =>
                          deptChartMetric === 'salary'
                            ? val >= 1000 ? `${currencySymbol}${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k` : `${currencySymbol}${val}`
                            : String(val)
                        }
                      />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={138}
                        tick={{ fontSize: 11, fontWeight: 600, fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                        orientation={isRTL ? 'right' : 'left'}
                      />
                      <RechartsTooltip
                        cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                        content={({ active, payload }) => {
                          if (!active || !payload || !payload.length) return null;
                          const row = payload[0]?.payload;
                          return (
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3.5 py-2.5 text-xs space-y-1.5 min-w-[165px]">
                              <p className="font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1">
                                {row?.name}
                              </p>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-slate-500 dark:text-slate-400 font-medium">{hrOvText('headcountMode')}</span>
                                <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">{row?.count || 0}</span>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-slate-500 dark:text-slate-400 font-medium">{hrOvText('payrollShareMode')}</span>
                                <span className="font-mono font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                                  {currencySymbol}{(row?.salary || 0).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          );
                        }}
                      />
                      <Bar
                        dataKey={deptChartMetric}
                        fill="#4f46e5"
                        radius={isRTL ? [6, 0, 0, 6] : [0, 6, 6, 0]}
                        barSize={22}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center py-14 text-sm text-slate-500 dark:text-slate-400">
                  {hrOvText('noDeptData')}
                </div>
              )}
            </div>

            {/* Right: Leave Mix & Workforce Status */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-800/95 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-700/70">
                <div className="flex items-center gap-2 min-w-0">
                  <PieChartIcon size={18} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
                    {rightAnalyticsView === 'leave' ? t('leaveRequestsBreakdown') : hrOvText('staffStatusMode')}
                  </h3>
                </div>

                <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-900/70 rounded-xl border border-slate-200/70 dark:border-slate-700/70 shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setRightAnalyticsView('leave')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      rightAnalyticsView === 'leave'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {hrOvText('leaveMixMode')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRightAnalyticsView('status')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      rightAnalyticsView === 'status'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {hrOvText('staffStatusMode')}
                  </button>
                </div>
              </div>

              {rightAnalyticsView === 'leave' ? (
                leaveDistribution.length > 0 ? (
                  <>
                    <div className="h-[195px] w-full relative my-2" dir="ltr">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={leaveDistribution}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={56}
                            outerRadius={80}
                            paddingAngle={3}
                            stroke="none"
                          >
                            {leaveDistribution.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                            ))}
                          </Pie>
                          <RechartsTooltip
                            content={({ active, payload }) => {
                              if (!active || !payload || !payload.length) return null;
                              const item = payload[0]?.payload;
                              return (
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3 py-2 text-xs">
                                  <p className="font-bold text-slate-900 dark:text-white">{item?.name}</p>
                                  <p className="font-mono font-bold tabular-nums text-slate-600 dark:text-slate-300 mt-0.5">
                                    {item?.value || 0} · {item?.share || 0}%
                                  </p>
                                </div>
                              );
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-[11px] font-semibold text-slate-400">{hrOvText('totalRequests')}</span>
                        <span className="text-lg font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                          {leaveRequests.length}
                        </span>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-700/60 border-t border-slate-100 dark:border-slate-700/70 pt-2">
                      {leaveDistribution.slice(0, 5).map((entry, index) => (
                        <div key={entry.name} className="py-2 flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-xs shrink-0"
                              style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                            />
                            <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                              {entry.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                            <span className="text-slate-400 font-medium">{entry.share}%</span>
                            <span className="font-mono font-bold text-slate-900 dark:text-white">{entry.value}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center py-10 text-center gap-3">
                    <p className="text-sm text-slate-500 dark:text-slate-400">{hrOvText('noLeaveData')}</p>
                    {canPerformAction('hr', 'Leave Management', 'write') && (
                      <Button
                        type="button"
                        onClick={() => {
                          setEditingLeaveId(null);
                          setLeaveFormData({ employeeId: '', type: 'Annual', startDate: '', endDate: '', reason: '', status: 'Pending' });
                          setIsLeaveModalOpen(true);
                        }}
                        className="h-9 px-4 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold whitespace-nowrap"
                      >
                        {t('newRequestBtn')}
                      </Button>
                    )}
                  </div>
                )
              ) : (
                <div className="flex-1 flex flex-col justify-between pt-5 gap-5">
                  <div className="space-y-4">
                    {hrDashboardData.workforceStatus.map(item => (
                      <div key={item.key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700 dark:text-slate-200">{item.label}</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                            {item.count}
                            <span className="text-slate-400 font-sans font-medium mx-1.5">·</span>
                            <span className="text-slate-500 dark:text-slate-400 font-sans font-medium">{item.pct}%</span>
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-700/60 overflow-hidden">
                          <div className={`h-full rounded-full ${item.color} transition-all duration-300`} style={{ width: `${Math.max(item.count > 0 ? 4 : 0, item.pct)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {allowedHRTabs.includes('Employees') && (
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-700/70 flex items-center justify-between">
                      <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {stats.totalStaff} {t('totalStaff')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('Employees')}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>{hrOvText('viewAll')}</span>
                        <ChevronRight size={14} className={isRTL ? 'rotate-180' : ''} />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Row 3: Actionable HR Operations (Leave Queue + Recruitment & Payroll) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left: Leave Approval Queue (7 cols) */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-800/95 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col overflow-hidden">
              <div className="p-6 pb-4 border-b border-slate-100 dark:border-slate-700/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Clock size={18} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                  <h4 className="text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
                    {hrOvText('leaveQueueTitle')}
                  </h4>
                  {stats.pendingLeaves > 0 && (
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
                      · {stats.pendingLeaves} {getStatusLabel('Pending')}
                    </span>
                  )}
                </div>

                {allowedHRTabs.includes('Leave Management') && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('Leave Management')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--color-primary)] dark:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{hrOvText('viewAll')}</span>
                    <ChevronRight size={14} className={isRTL ? 'rotate-180' : ''} />
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead className="bg-slate-50/80 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-700/70">
                    <tr>
                      <th className={`px-5 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {t('colEmployee')}
                      </th>
                      <th className={`px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {t('colDuration')}
                      </th>
                      <th className={`px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {t('colStatus')}
                      </th>
                      <th className={`px-5 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 ${isRTL ? 'text-left' : 'text-right'}`}>
                        {t('colActions')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                    {hrDashboardData.leaveQueue.map(leave => {
                      const emp = instructors.find(i => i.id === leave.employeeId);
                      const isPending = leave.status === 'Pending';
                      const canUpdateLeave = canPerformAction('hr', 'Leave Management', 'update');
                      return (
                        <tr key={leave.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-700/25 transition-colors">
                          <td className={`px-5 py-3.5 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-xs overflow-hidden shrink-0">
                                {emp?.avatarUrl ? (
                                  <img src={emp.avatarUrl} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <span>{emp?.firstName?.[0] || '?'}</span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate max-w-[190px]">
                                  {emp ? getEmployeeDisplayName(emp) : (isRTL ? 'غير معروف' : 'Unknown')}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[190px]">
                                  {getLeaveTypeLabel(leave.type)}
                                  {emp?.faculty && (
                                    <>
                                      <span aria-hidden="true" className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                                      {getLocalizedDepartment(emp.faculty)}
                                    </>
                                  )}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className={`px-4 py-3.5 whitespace-nowrap ${isRTL ? 'text-right' : 'text-left'}`}>
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                              {leave.days} {hrOvText('daysUnit')}
                            </p>
                            <p className="text-[11px] font-mono text-slate-400 tabular-nums" dir="ltr">
                              {leave.startDate} → {leave.endDate}
                            </p>
                          </td>
                          <td className={`px-4 py-3.5 whitespace-nowrap ${isRTL ? 'text-right' : 'text-left'}`}>
                            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                              leave.status === 'Approved'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : leave.status === 'Rejected'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-amber-600 dark:text-amber-400'
                            }`}>
                              {leave.status === 'Approved' ? <CheckCircle2 size={14} /> : leave.status === 'Rejected' ? <XCircle size={14} /> : <Clock size={14} />}
                              <span>{getStatusLabel(leave.status)}</span>
                            </span>
                          </td>
                          <td className={`px-5 py-3.5 whitespace-nowrap ${isRTL ? 'text-left' : 'text-right'}`}>
                            {isPending && canUpdateLeave ? (
                              <div className={`inline-flex items-center gap-1.5 ${isRTL ? 'justify-start' : 'justify-end'}`}>
                                <button
                                  type="button"
                                  onClick={() => updateLeaveRequest({ ...leave, status: 'Approved' })}
                                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
                                  title={getStatusLabel('Approved')}
                                  aria-label={getStatusLabel('Approved')}
                                >
                                  <CheckCircle2 size={15} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateLeaveRequest({ ...leave, status: 'Rejected' })}
                                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors"
                                  title={getStatusLabel('Rejected')}
                                  aria-label={getStatusLabel('Rejected')}
                                >
                                  <XCircle size={15} />
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400 tabular-nums">{leave.appliedOn}</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {hrDashboardData.leaveQueue.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                          {hrOvText('noLeaveData')}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right: Active Recruitment & Recent Payroll Snapshot (5 cols) */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-800/95 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between gap-6">
              {/* Open Recruitment Section */}
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700/70">
                  <div className="flex items-center gap-2 min-w-0">
                    <Briefcase size={18} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                    <h4 className="text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
                      {t('activeVacanciesHeader')}
                    </h4>
                  </div>
                  {allowedHRTabs.includes('Recruitment') && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('Recruitment')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>{hrOvText('viewAll')}</span>
                      <ChevronRight size={14} className={isRTL ? 'rotate-180' : ''} />
                    </button>
                  )}
                </div>

                {hrDashboardData.openVacancies.length > 0 ? (
                  <div className="divide-y divide-slate-100 dark:divide-slate-700/60 mt-1">
                    {hrDashboardData.openVacancies.map(job => (
                      <div key={job.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{job.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {getLocalizedDepartment(job.department)}
                            <span aria-hidden="true" className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                            {getJobTypeLabel(job.type)}
                          </p>
                        </div>
                        <div className="text-end shrink-0 tabular-nums">
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{job.applicantsCount || 0}</p>
                          <p className="text-[11px] text-slate-400">{hrOvText('applicants')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-4">{hrOvText('noOpenJobs')}</p>
                )}
              </div>

              {/* Recent Payroll Disbursements */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-700/70">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Wallet size={16} className="text-slate-500 dark:text-slate-400 shrink-0" />
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {hrOvText('recentPayrollTitle')}
                    </h5>
                  </div>
                  {allowedHRTabs.includes('Payroll') && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('Payroll')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>{hrOvText('viewAll')}</span>
                      <ChevronRight size={14} className={isRTL ? 'rotate-180' : ''} />
                    </button>
                  )}
                </div>

                {hrDashboardData.recentPayroll.length > 0 ? (
                  <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
                    {hrDashboardData.recentPayroll.map(pay => (
                      <div key={pay.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {pay.relatedName || pay.description}
                          </p>
                          <p className="text-[11px] font-mono text-slate-400 tabular-nums" dir="ltr">
                            {pay.date}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums shrink-0" dir="ltr">
                          {currencySymbol}{(pay.amount || 0).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-3">{t('noPayrollRecordsFound')}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EMPLOYEES TAB */}
      {activeTab === 'Employees' && (
         <div className="space-y-6 animate-in slide-in-from-right-4">
            <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-[2rem] flex flex-wrap justify-between items-center gap-4 border border-gray-100 dark:border-slate-800 shadow-inner">
               {(canImportCurrent || canExportCurrent) && (
                  <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
                     {canImportCurrent && (
                        <button onClick={() => { setImportStep('input'); setIsImportModalOpen(true); }} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 group">
                           <TableProperties size={14} className="group-hover:rotate-12 transition-transform"/> {t('bulkImport')}
                        </button>
                     )}
                     {canImportCurrent && canExportCurrent && <div className="w-px bg-gray-200 dark:border-slate-700 mx-1"></div>}
                     {canExportCurrent && (
                        <div className="relative">
                           <button onClick={() => setIsExportMenuOpen(!isExportMenuOpen)} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2">
                              <Download size={14} /> {t('exportLabel')} <ChevronDown size={12} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                           </button>
                           {isExportMenuOpen && (
                              <div className={`absolute top-full ${isRTL ? 'right-0' : 'left-0'} mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl z-20 border border-gray-100 dark:border-slate-700 p-1`}>
                                 <button onClick={handleExportCSV} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-4 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg flex items-center gap-2`}><FileText size={14}/> {t('exportCsv')}</button>
                                 <button onClick={handleExportPDF} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-4 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg flex items-center gap-2`}><FileBadge size={14}/> {t('exportPdf')}</button>
                              </div>
                           )}
                        </div>
                     )}
                  </div>
               )}

               <div className="relative flex-1 min-w-[280px] flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  {/* Employees Dropdown Selector */}
                  <div className="relative w-full sm:w-72 shrink-0">
                     {(() => {
                        const selectedEmp = instructors.find(i => i.id === selectedEmployeeId);
                        return (
                           <>
                              <button
                                 type="button"
                                 onClick={() => setIsEmployeeDropdownOpen(!isEmployeeDropdownOpen)}
                                 className={`w-full flex items-center justify-between gap-2.5 px-4 py-3 rounded-xl border ${isRTL ? 'text-right' : 'text-left'} transition-all shadow-sm ${
                                    selectedEmployeeId !== 'All'
                                       ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700 text-indigo-900 dark:text-indigo-200'
                                       : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200 hover:border-indigo-300'
                                 }`}
                              >
                                 <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                    {selectedEmp ? (
                                       <div className="w-6 h-6 rounded-lg overflow-hidden bg-indigo-600 text-white flex items-center justify-center text-[10px] font-black shrink-0">
                                          {selectedEmp.avatarUrl ? (
                                             <img src={selectedEmp.avatarUrl} alt="" className="w-full h-full object-cover" />
                                          ) : (
                                             <span>{selectedEmp.firstName[0]}</span>
                                          )}
                                       </div>
                                    ) : (
                                       <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                          <Users size={14} />
                                       </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                       <p className="text-xs font-black truncate leading-tight">
                                          {selectedEmp ? getEmployeeDisplayName(selectedEmp) : t('selectEmployeePrompt')}
                                       </p>
                                       <p className="text-[9px] font-bold text-gray-400 truncate">
                                          {selectedEmp ? getLocalizedDepartment(selectedEmp.faculty) : t('allEmployeesCount').replace('{n}', String(instructors.length))}
                                       </p>
                                    </div>
                                 </div>
                                 <div className="flex items-center gap-1.5 shrink-0">
                                    {selectedEmployeeId !== 'All' && (
                                       <span
                                          onClick={(e) => {
                                             e.stopPropagation();
                                             setSelectedEmployeeId('All');
                                          }}
                                          className="p-1 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-md transition-colors cursor-pointer"
                                          title={isRTL ? 'إلغاء التحديد' : 'Deselect employee'}
                                       >
                                          <X size={13} />
                                       </span>
                                    )}
                                    <ChevronDown size={14} className={`text-gray-400 transition-transform ${isEmployeeDropdownOpen ? 'rotate-180 text-indigo-600' : ''}`} />
                                 </div>
                              </button>

                              {/* Dropdown Popover */}
                              {isEmployeeDropdownOpen && (
                                 <>
                                    <div className="fixed inset-0 z-20" onClick={() => setIsEmployeeDropdownOpen(false)}></div>
                                    <div className={`absolute top-full ${isRTL ? 'right-0' : 'left-0'} mt-2 w-full sm:w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl z-30 border border-gray-100 dark:border-slate-700 p-2 animate-in fade-in zoom-in-95`}>
                                       <div className="p-2 border-b dark:border-slate-700/60 mb-1">
                                          <div className="flex items-center justify-between mb-2">
                                             <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider flex items-center gap-1.5">
                                                <Users size={12} className="text-indigo-600" /> {t('registeredEmployees')}
                                             </span>
                                             <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                                                {instructors.length}
                                             </span>
                                          </div>
                                          <div className="relative">
                                             <Search size={13} className={`absolute ${isRTL ? 'right-2.5' : 'left-2.5'} top-1/2 -translate-y-1/2 text-gray-400`} />
                                             <input
                                                type="text"
                                                placeholder={t('searchDropdownPlaceholder')}
                                                value={employeeDropdownSearch}
                                                onChange={(e) => setEmployeeDropdownSearch(e.target.value)}
                                                onClick={(e) => e.stopPropagation()}
                                                className={`w-full ${isRTL ? 'pr-8 pl-3 text-right' : 'pl-8 pr-3 text-left'} py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                                             />
                                          </div>
                                       </div>

                                       <div className="max-h-64 overflow-y-auto space-y-1 p-1">
                                          {/* Option: All Employees */}
                                          <button
                                             type="button"
                                             onClick={() => {
                                                setSelectedEmployeeId('All');
                                                setIsEmployeeDropdownOpen(false);
                                             }}
                                             className={`w-full flex items-center justify-between p-2.5 rounded-xl ${isRTL ? 'text-right' : 'text-left'} transition-all ${
                                                selectedEmployeeId === 'All'
                                                   ? 'bg-indigo-600 text-white font-bold'
                                                   : 'hover:bg-gray-50 dark:hover:bg-slate-700/40 text-gray-700 dark:text-gray-200'
                                             }`}
                                          >
                                             <div className="flex items-center gap-2.5 min-w-0">
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-black ${selectedEmployeeId === 'All' ? 'bg-white/20 text-white' : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600'}`}>
                                                   <Users size={14} />
                                                </div>
                                                <div>
                                                   <p className="text-xs font-black">{t('allEmployees')}</p>
                                                   <p className={`text-[10px] ${selectedEmployeeId === 'All' ? 'text-indigo-100' : 'text-gray-400'}`}>{t('showAllStaffRecords')}</p>
                                                </div>
                                             </div>
                                             {selectedEmployeeId === 'All' && <CheckCircle2 size={16} className="text-white shrink-0" />}
                                          </button>

                                          {/* List of Registered Employees */}
                                          {instructors
                                             .filter(i => {
                                                const term = employeeDropdownSearch.toLowerCase();
                                                return !term || `${i.firstName} ${i.lastName}`.toLowerCase().includes(term) || (i.faculty || '').toLowerCase().includes(term) || (i.subject || '').toLowerCase().includes(term);
                                             })
                                             .map(emp => {
                                                const isSelected = selectedEmployeeId === emp.id;
                                                return (
                                                   <button
                                                      key={emp.id}
                                                      type="button"
                                                      onClick={() => {
                                                         setSelectedEmployeeId(emp.id);
                                                         setIsEmployeeDropdownOpen(false);
                                                      }}
                                                      className={`w-full flex items-center justify-between p-2.5 rounded-xl ${isRTL ? 'text-right' : 'text-left'} transition-all ${
                                                         isSelected
                                                            ? 'bg-indigo-600 text-white font-bold shadow-sm'
                                                            : 'hover:bg-gray-50 dark:hover:bg-slate-700/40 text-gray-800 dark:text-gray-200'
                                                      }`}
                                                   >
                                                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                         <div className={`w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center text-xs font-black shrink-0 ${isSelected ? 'bg-white/20 text-white' : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'}`}>
                                                            {emp.avatarUrl ? (
                                                               <img src={emp.avatarUrl} alt="" className="w-full h-full object-cover" />
                                                            ) : (
                                                               <span>{emp.firstName[0]}</span>
                                                            )}
                                                         </div>
                                                         <div className="min-w-0 flex-1">
                                                            <p className="text-xs font-black truncate leading-tight">
                                                               {getEmployeeDisplayName(emp)}
                                                            </p>
                                                            <p className={`text-[10px] truncate ${isSelected ? 'text-indigo-100' : 'text-gray-400'}`}>
                                                               {emp.subject} • {getLocalizedDepartment(emp.faculty)}
                                                            </p>
                                                         </div>
                                                      </div>
                                                      <div className={`flex items-center gap-1.5 shrink-0 ${isRTL ? 'mr-2' : 'ml-2'}`}>
                                                         <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${
                                                            isSelected 
                                                               ? 'bg-white/20 text-white' 
                                                               : emp.status === 'Active' 
                                                                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' 
                                                                  : 'bg-rose-50 text-rose-600'
                                                         }`}>
                                                            {getStatusLabel(emp.status)}
                                                         </span>
                                                         {isSelected && <CheckCircle2 size={16} className="text-white shrink-0" />}
                                                      </div>
                                                   </button>
                                                );
                                             })}
                                       </div>
                                    </div>
                                 </>
                              )}
                           </>
                        );
                     })()}
                  </div>

                  {/* Freeform Search Bar */}
                  <div className="relative flex-1">
                     <Search className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400`} size={18} />
                     <input 
                       type="text" 
                       placeholder={t('searchEmployeesPlaceholder')} 
                       className={`w-full ${isRTL ? 'pr-11 pl-4 text-right' : 'pl-11 pr-4 text-left'} py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20`} 
                       value={searchTerm} 
                       onChange={e => setSearchTerm(e.target.value)} 
                     />
                  </div>
               </div>
               
               <div className="flex gap-2 relative">
                  <button 
                      onClick={() => setIsFilterOpen(!isFilterOpen)} 
                      className={`px-5 py-3 rounded-xl font-black text-[10px] uppercase border shadow-sm flex items-center gap-2 transition-all ${isFilterOpen ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700'}`}
                  >
                      <Filter size={14}/> {t('filterBtn')} 
                      {(filterDept !== 'All' || filterStatus !== 'All') && <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>}
                      <ChevronDown size={12} className={`transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <button 
                      onClick={handleOpenAddStaff} 
                      className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black text-[10px] uppercase tracking-wider shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all active:scale-95"
                  >
                      <UserPlus size={16}/> {t('addStaffBtn')}
                  </button>

                  {isFilterOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setIsFilterOpen(false)}></div>
                        <div className={`absolute top-full ${isRTL ? 'left-0' : 'right-0'} mt-2 w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl z-20 border border-gray-100 dark:border-slate-700 p-4 animate-in fade-in zoom-in-95 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-xs font-black uppercase text-gray-400 tracking-wider">{t('filterOptions')}</span>
                                <button onClick={() => { setFilterDept('All'); setFilterStatus('All'); }} className="text-[10px] font-bold text-indigo-600 hover:underline">{t('resetFilters')}</button>
                            </div>
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">{t('departmentLabel')}</label>
                                    <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)} className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-xs font-bold outline-none">
                                        <option value="All">{t('allDepartments')}</option>
                                        {faculties.map(f => <option key={f.id} value={f.name}>{getLocalizedDepartment(f.name)}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">{t('statusLabel')}</label>
                                    <div className="flex flex-wrap gap-2">
                                        {['All', 'Active', 'On Leave', 'Terminated'].map(s => (
                                            <button key={s} onClick={() => setFilterStatus(s)} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase border transition-all ${filterStatus === s ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-slate-900 text-gray-500 border-gray-200 dark:border-slate-700'}`}>{s === 'All' ? t('filterAll') : getStatusLabel(s)}</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                      </>
                  )}
               </div>
            </div>

            {/* Selected Employee Focused Banner */}
            {selectedEmployeeId !== 'All' && (() => {
               const selectedEmp = instructors.find(i => i.id === selectedEmployeeId);
               if (!selectedEmp) return null;
               return (
                  <div className="p-4 bg-indigo-50/90 dark:bg-indigo-950/40 rounded-2xl border border-indigo-200 dark:border-indigo-800 flex flex-wrap items-center justify-between gap-4 animate-in fade-in shadow-sm">
                     <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-indigo-600 text-white flex items-center justify-center font-black text-sm shadow-md shrink-0">
                           {selectedEmp.avatarUrl ? (
                              <img src={selectedEmp.avatarUrl} alt="" className="w-full h-full object-cover" />
                           ) : (
                              <span>{selectedEmp.firstName[0]}</span>
                           )}
                        </div>
                        <div>
                           <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">{t('selectedEmployeeBadge')}</span>
                              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${selectedEmp.status === 'Active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-rose-100 text-rose-700'}`}>{getStatusLabel(selectedEmp.status)}</span>
                           </div>
                           <h4 className="text-base font-black text-gray-900 dark:text-white">
                              {getEmployeeDisplayName(selectedEmp)} <span className="text-gray-500 dark:text-gray-400 font-normal text-xs">• {getLocalizedDepartment(selectedEmp.faculty)} ({selectedEmp.subject})</span>
                           </h4>
                        </div>
                     </div>
                     <div className="flex items-center gap-2">
                        <button
                           type="button"
                           onClick={() => setViewingStaff(selectedEmp)}
                           className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-wider rounded-xl shadow-sm transition-all"
                        >
                           {t('viewDossier')}
                        </button>
                        <button
                           type="button"
                           onClick={() => setSelectedEmployeeId('All')}
                           className="px-3.5 py-2 bg-white dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300 text-[10px] font-black uppercase tracking-wider rounded-xl border border-gray-200 dark:border-slate-700 transition-all flex items-center gap-1.5"
                        >
                           <X size={13} /> {t('showAllBtn')}
                        </button>
                     </div>
                  </div>
               );
            })()}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {instructors.filter(i => {
                  const matchesSelected = selectedEmployeeId === 'All' || i.id === selectedEmployeeId;
                  const term = searchTerm.toLowerCase();
                  const matchesSearch = `${i.firstName} ${i.lastName}`.toLowerCase().includes(term) || i.email.toLowerCase().includes(term) || (i.faculty || '').toLowerCase().includes(term);
                  const matchesDept = filterDept === 'All' || i.faculty === filterDept;
                  const matchesStatus = filterStatus === 'All' || i.status === filterStatus;
                  return matchesSelected && matchesSearch && matchesDept && matchesStatus;
               }).map(inst => (
                  <div key={inst.id} className="bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-lg transition-all group relative overflow-hidden flex flex-col justify-between">
                     <div>
                        <div className="flex items-center gap-4 mb-6 relative z-10">
                           <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xl font-black overflow-hidden border-2 border-indigo-100 dark:border-indigo-900/50 shadow-inner shrink-0 group-hover:border-indigo-400 transition-colors">
                              {inst.avatarUrl ? (
                                 <img src={inst.avatarUrl} alt={`${inst.firstName} ${inst.lastName}`} className="w-full h-full object-cover" />
                              ) : (
                                 <span>{inst.firstName[0]}{inst.lastName[0]}</span>
                              )}
                           </div>
                           <div className="min-w-0 flex-1">
                              <h4 className="font-black text-gray-900 dark:text-white text-lg truncate">{getEmployeeDisplayName(inst)}</h4>
                              <p className="text-xs font-bold text-gray-500 truncate">{inst.subject}</p>
                              {inst.avatarUrl && (
                                 <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                                    <CheckCircle2 size={11} /> {t('photoVerifiedBadge')}
                                 </span>
                              )}
                           </div>
                        </div>
                        <div className="space-y-3 relative z-10">
                           <div className="flex justify-between items-center text-xs font-medium text-gray-500">
                              <span>{t('departmentLabel')}</span>
                              <span className={`font-bold text-gray-800 dark:text-gray-200 truncate ${isRTL ? 'mr-2' : 'ml-2'}`}>{getLocalizedDepartment(inst.faculty)}</span>
                           </div>
                           <div className="flex justify-between items-center text-xs font-medium text-gray-500">
                              <span>{t('joinedLabel')}</span>
                              <span className="font-bold text-gray-800 dark:text-gray-200"><span dir="ltr">{inst.joinDate || (isRTL ? 'غير متوفر' : 'N/A')}</span></span>
                           </div>
                           <div className="flex justify-between items-center text-xs font-medium text-gray-500">
                              <span>{t('statusLabel')}</span>
                              <span className={`font-black px-2 py-0.5 rounded ${inst.status === 'Active' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400'}`}>
                                 {getStatusLabel(inst.status)}
                              </span>
                           </div>
                        </div>
                     </div>
                     <div className="mt-6 pt-4 border-t dark:border-slate-700 flex justify-between items-center relative z-10">
                        <button onClick={() => setViewingStaff(inst)} className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 cursor-pointer hover:underline">{t('viewProfileBtn')}</button>
                        <div className="flex gap-1">
                           <button onClick={() => handleOpenEditStaff(inst)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg transition-colors" title={t('editProfileAndPhotoTooltip')}>
                              <Pencil size={16}/>
                           </button>
                        </div>
                     </div>
                     <div className={`absolute -bottom-6 ${isRTL ? '-left-6' : '-right-6'} text-gray-50 dark:text-slate-700/50 opacity-50 rotate-12 group-hover:scale-110 transition-transform pointer-events-none`}><UserCheck size={120} /></div>
                  </div>
               ))}
            </div>
         </div>
      )}

      {/* STAFF ATTENDANCE & SHIFTS TAB */}
      {activeTab === 'Attendance' && (
         <div className="space-y-6 animate-in slide-in-from-right-4">
            {/* Personal Self Check-In / Out Shift Card */}
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 rounded-[2.5rem] shadow-xl border border-slate-800 relative overflow-hidden">
               <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                  <div className="flex items-center gap-4 min-w-0">
                     <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${activeUserShift ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300' : 'bg-white/10 border-white/15 text-indigo-200'}`}>
                        <Clock size={26} />
                     </div>
                     <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">
                              {t('myShiftPanelTitle') || 'My Daily Shift'}
                           </span>
                           <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${activeUserShift ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' : 'bg-white/10 text-slate-300 border-white/15'}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${activeUserShift ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'}`} />
                              {activeUserShift ? (t('shiftActiveLabel') || 'Shift Active') : (t('shiftNotStarted') || 'Not clocked in yet')}
                           </span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-black tracking-tight truncate">
                           {currentUser?.fullName || userProfile.name}
                        </h3>
                        <p className="text-xs text-slate-300 font-medium mt-0.5">
                           {activeUserShift
                              ? `${t('shiftStartedAt') || 'Started at'} ${formatShiftClock(activeUserShift.checkInTime)} • ${formatDurationLabel(computeRecordMinutes(activeUserShift))}`
                              : `${currentUser?.role || userProfile.role} • ${todayDateStr}`
                           }
                        </p>
                     </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                     {activeUserShift ? (
                        <Button
                           type="button"
                           onClick={() => endUserShift()}
                           className="w-full sm:w-auto h-12 px-7 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black uppercase text-xs tracking-wider shadow-lg shadow-amber-500/25 border-none flex items-center justify-center gap-2.5"
                        >
                           <Square size={15} className="fill-current" />
                           <span>{t('endShiftBtn') || 'End Shift'}</span>
                        </Button>
                     ) : (
                        <Button
                           type="button"
                           onClick={() => startUserShift()}
                           className="w-full sm:w-auto h-12 px-7 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black uppercase text-xs tracking-wider shadow-lg shadow-emerald-500/25 border-none flex items-center justify-center gap-2.5"
                        >
                           <Play size={15} className="fill-current" />
                           <span>{t('startShiftBtn') || 'Start Shift'}</span>
                        </Button>
                     )}
                  </div>
               </div>
               <div className={`absolute -bottom-10 ${isRTL ? '-left-8' : '-right-8'} opacity-10 pointer-events-none`}>
                  <CalendarCheck size={200} />
               </div>
            </div>

            {/* 4-Column Shift & Attendance Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
               <div className="bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex items-center justify-between">
                  <div>
                     <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">{t('onDutyNow') || 'On Duty Now'}</p>
                     <h4 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">{attendanceMetrics.onDutyCount}</h4>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                     <Play size={20} />
                  </div>
               </div>

               <div className="bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex items-center justify-between">
                  <div>
                     <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">{t('presentToday') || 'Present Today'}</p>
                     <h4 className="text-2xl font-black text-slate-900 dark:text-white mt-1 tabular-nums">{attendanceMetrics.presentCount}</h4>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                     <UserCheck size={20} />
                  </div>
               </div>

               <div className="bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex items-center justify-between">
                  <div>
                     <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">{t('completedShiftsToday') || 'Completed Shifts'}</p>
                     <h4 className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1 tabular-nums">{attendanceMetrics.completedCount}</h4>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                     <CheckCircle2 size={20} />
                  </div>
               </div>

               <div className="bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex items-center justify-between">
                  <div>
                     <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">{t('totalHoursLogged') || 'Total Hours Logged'}</p>
                     <h4 className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1 tabular-nums">{formatDurationLabel(attendanceMetrics.totalMinutes)}</h4>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                     <Clock size={20} />
                  </div>
               </div>
            </div>

            {/* Filter & Action Toolbar */}
            <div className="flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-4 bg-gray-50 dark:bg-slate-900/50 p-4 rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-inner">
               <div className="flex flex-wrap items-center gap-3 flex-1">
                  <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-1 rounded-xl border border-gray-200 dark:border-slate-700">
                     <input
                        type="date"
                        value={attendanceDateFilter}
                        disabled={attendanceAllDates}
                        onChange={e => { setAttendanceDateFilter(e.target.value); setAttendanceAllDates(false); }}
                        className="px-3 py-2 text-xs font-bold bg-transparent text-gray-800 dark:text-gray-200 outline-none disabled:opacity-40"
                     />
                     <button
                        type="button"
                        onClick={() => setAttendanceAllDates(prev => !prev)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${attendanceAllDates ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700'}`}
                     >
                        {t('filterAll') || 'All'}
                     </button>
                  </div>

                  <div className="relative flex-1 min-w-[200px]">
                     <Search className={`absolute ${isRTL ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-gray-400`} size={16} />
                     <input
                        type="text"
                        placeholder={t('searchEmployeesPlaceholder') || 'Search employees...'}
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className={`w-full ${isRTL ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'} py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/20`}
                     />
                  </div>

                  <select
                     value={attendanceStatusFilter}
                     onChange={e => setAttendanceStatusFilter(e.target.value)}
                     className="px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-gray-700 dark:text-gray-200 outline-none"
                  >
                     <option value="All">{t('filterAll') || 'All'}</option>
                     <option value="Active">{getAttendanceStatusBadge('Active').label}</option>
                     <option value="Completed">{getAttendanceStatusBadge('Completed').label}</option>
                     <option value="Late">{getAttendanceStatusBadge('Late').label}</option>
                     <option value="Excused">{getAttendanceStatusBadge('Excused').label}</option>
                     <option value="Absent">{getAttendanceStatusBadge('Absent').label}</option>
                  </select>

                  <select
                     value={attendanceDeptFilter}
                     onChange={e => setAttendanceDeptFilter(e.target.value)}
                     className="px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-gray-700 dark:text-gray-200 outline-none"
                  >
                     <option value="All">{t('allDepartments') || 'All Departments'}</option>
                     {faculties.map(f => (
                        <option key={f.id} value={f.name}>{getLocalizedDepartment(f.name)}</option>
                     ))}
                  </select>
               </div>

               <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {canExportCurrent && (
                     <div className="relative bg-white dark:bg-slate-800 p-1 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
                        <button
                           type="button"
                           onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                           className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2"
                        >
                           <Download size={14} /> {t('exportLabel')} <ChevronDown size={12} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isExportMenuOpen && (
                           <div className={`absolute top-full ${isRTL ? 'left-0' : 'right-0'} mt-2 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-xl z-20 border border-gray-100 dark:border-slate-700 p-1`}>
                              <button type="button" onClick={handleExportCSV} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg`}>{t('exportCsv')}</button>
                              <button type="button" onClick={handleExportPDF} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg`}>{t('exportPdf')}</button>
                           </div>
                        )}
                     </div>
                  )}

                  {canWriteCurrent && (
                     <Button
                        type="button"
                        onClick={handleOpenNewAttendance}
                        className="rounded-xl h-11 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-wider shadow-lg shadow-indigo-600/20 flex items-center gap-2"
                     >
                        <Plus size={15} /> {t('recordAttendanceBtn') || 'Record Shift / Check-In'}
                     </Button>
                  )}
               </div>
            </div>

            {/* Staff Attendance Table */}
            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
               <div className="px-8 py-5 border-b dark:border-slate-700 flex flex-wrap justify-between items-center gap-3">
                  <h3 className="text-base font-black text-gray-900 dark:text-white flex items-center gap-2">
                     <CalendarCheck size={18} className="text-indigo-500" />
                     <span>{t('staffAttendanceHeader') || 'Staff Shift & Attendance Registry'}</span>
                  </h3>
                  <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 tabular-nums">
                     {filteredStaffAttendance.length} {t('recordsLabel') || 'Records'}
                  </span>
               </div>

               <div className="overflow-x-auto">
                  <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                     <thead className="bg-gray-50 dark:bg-slate-900/50 border-b dark:border-slate-700">
                        <tr>
                           <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colEmployee')}</th>
                           <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('departmentLabel')}</th>
                           <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colDate')}</th>
                           <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colCheckIn') || 'Check In'}</th>
                           <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colCheckOut') || 'Check Out'}</th>
                           <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colShiftDuration') || 'Duration'}</th>
                           <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colStatus')}</th>
                           <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-left' : 'text-right'}`}>{t('colActions')}</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50 dark:divide-slate-700">
                        {filteredStaffAttendance.map(rec => {
                           const badge = getAttendanceStatusBadge(rec.status);
                           const mins = computeRecordMinutes(rec);
                           return (
                              <tr key={rec.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/20 transition-colors">
                                 <td className="px-8 py-4">
                                    <div className="flex items-center gap-3">
                                       <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-xs shrink-0">
                                          {(rec.employeeName || 'S').split(/\s+/).map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                                       </div>
                                       <div className="min-w-0">
                                          <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{rec.employeeName}</p>
                                          <p className="text-[10px] text-gray-400 truncate">{rec.role || rec.employeeEmail || 'Staff'}</p>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-6 py-4 text-xs font-bold text-gray-600 dark:text-gray-300">
                                    {rec.faculty ? getLocalizedDepartment(rec.faculty) : '—'}
                                 </td>
                                 <td className="px-6 py-4 text-xs font-mono font-bold text-gray-500">
                                    <span dir="ltr">{rec.date}</span>
                                 </td>
                                 <td className="px-6 py-4 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                    <span dir="ltr">{rec.status === 'Absent' ? '—' : formatShiftClock(rec.checkInTime)}</span>
                                 </td>
                                 <td className="px-6 py-4 text-xs font-mono font-bold text-gray-600 dark:text-gray-300">
                                    {rec.checkOutTime ? (
                                       <span dir="ltr">{formatShiftClock(rec.checkOutTime)}</span>
                                    ) : rec.status === 'Active' ? (
                                       <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400">
                                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                          {t('shiftActiveLabel') || 'Active'}
                                       </span>
                                    ) : '—'}
                                 </td>
                                 <td className="px-6 py-4 text-xs font-mono font-black text-gray-700 dark:text-gray-200 tabular-nums">
                                    {rec.status === 'Absent' ? '—' : formatDurationLabel(mins)}
                                 </td>
                                 <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${badge.cls}`}>
                                       {badge.label}
                                    </span>
                                 </td>
                                 <td className={`px-6 py-4 ${isRTL ? 'text-left' : 'text-right'}`}>
                                    <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'} items-center gap-1.5`}>
                                       {canUpdateCurrent && rec.status === 'Active' && !rec.checkOutTime && (
                                          <button
                                             type="button"
                                             onClick={() => handleEndRowShift(rec)}
                                             className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors"
                                             title={t('endShiftBtn') || 'End Shift'}
                                          >
                                             <Square size={11} className="fill-current" />
                                             <span>{t('endShiftBtn') || 'End Shift'}</span>
                                          </button>
                                       )}
                                       {canUpdateCurrent && (
                                          <button
                                             type="button"
                                             onClick={() => handleOpenEditAttendance(rec)}
                                             className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                             title="Edit"
                                          >
                                             <Pencil size={15} />
                                          </button>
                                       )}
                                       {canUpdateCurrent && (
                                          <button
                                             type="button"
                                             onClick={() => deleteStaffAttendance(rec.id)}
                                             className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
                                             title="Delete"
                                          >
                                             <Trash2 size={15} />
                                          </button>
                                       )}
                                    </div>
                                 </td>
                              </tr>
                           );
                        })}
                        {filteredStaffAttendance.length === 0 && (
                           <tr>
                              <td colSpan={8} className="py-14 text-center">
                                 <CalendarCheck size={40} className="mx-auto mb-3 text-gray-300 dark:text-slate-600" />
                                 <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                    {t('noStaffAttendanceFound') || 'No staff shift or attendance records match your filters.'}
                                 </p>
                              </td>
                           </tr>
                        )}
                     </tbody>
                  </table>
               </div>
            </div>
         </div>
      )}

      {/* LEAVE MANAGEMENT TAB */}
      {activeTab === 'Leave Management' && (
         <div className="space-y-6 animate-in slide-in-from-right-4">
            <div className="flex justify-between items-center bg-gray-50 dark:bg-slate-900/50 p-4 rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-inner">
               <div className="flex items-center gap-4">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white mx-2">{t('leaveRequestsHeader')}</h3>
                  {(canImportCurrent || canExportCurrent) && (
                     <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
                        {canImportCurrent && (
                           <button onClick={() => { setImportStep('input'); setIsImportModalOpen(true); }} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 group">
                              <TableProperties size={14} className="group-hover:rotate-12 transition-transform"/> {t('bulkImport')}
                           </button>
                        )}
                        {canImportCurrent && canExportCurrent && <div className="w-px bg-gray-200 dark:border-slate-700 mx-1"></div>}
                        {canExportCurrent && (
                           <div className="relative">
                              <button onClick={() => setIsExportMenuOpen(!isExportMenuOpen)} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2">
                                 <Download size={14} /> {t('exportLabel')} <ChevronDown size={12} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                              </button>
                              {isExportMenuOpen && (
                                 <div className={`absolute top-full ${isRTL ? 'right-0' : 'left-0'} mt-2 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-xl z-20 border border-gray-100 dark:border-slate-700 p-1`}>
                                    <button onClick={handleExportCSV} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg`}>{t('exportCsv')}</button>
                                    <button onClick={handleExportPDF} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg`}>{t('exportPdf')}</button>
                                 </div>
                              )}
                           </div>
                        )}
                     </div>
                  )}
               </div>
               {canWriteCurrent && (
                  <Button onClick={() => { setEditingLeaveId(null); setLeaveFormData({employeeId: '', type: 'Annual', startDate: '', endDate: '', reason: '', status: 'Pending'}); setIsLeaveModalOpen(true); }} className="rounded-xl h-12 px-6 bg-indigo-600 text-white font-black uppercase text-[10px] tracking-wider shadow-lg shadow-indigo-600/20 flex items-center gap-2"><Plus size={16}/> {t('newRequestBtn')}</Button>
               )}
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
               <div className="overflow-x-auto">
                 <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                    <thead className="bg-gray-50 dark:bg-slate-900/50 border-b dark:border-slate-700">
                       <tr>
                          <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colEmployee')}</th>
                          <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colType')}</th>
                          <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colDuration')}</th>
                          <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colStatus')}</th>
                          <th className={`px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-left' : 'text-right'}`}>{t('colActions')}</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-slate-700">
                       {leaveRequests.map(leave => {
                          const emp = instructors.find(i => i.id === leave.employeeId);
                          return (
                             <tr key={leave.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/20 transition-colors">
                                <td className="px-8 py-4">
                                   <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs overflow-hidden shrink-0">
                                         {emp?.avatarUrl ? (
                                            <img src={emp.avatarUrl} alt="" className="w-full h-full object-cover" />
                                         ) : (
                                            <span>{emp?.firstName[0] || '?'}</span>
                                         )}
                                      </div>
                                      <div>
                                         <p className="text-sm font-bold text-gray-900 dark:text-white">{emp ? `${emp.firstName} ${emp.lastName}` : (isRTL ? 'غير معروف' : 'Unknown')}</p>
                                         <p className="text-[10px] text-gray-400">{t('appliedOnLabel').replace('{date}', leave.appliedOn)}</p>
                                      </div>
                                   </div>
                                </td>
                                <td className="px-6 py-4"><span className="text-xs font-bold text-gray-700 dark:text-gray-300">{getLeaveTypeLabel(leave.type)}</span></td>
                                <td className="px-6 py-4">
                                   <span className="text-xs font-mono font-bold text-gray-500">
                                      <span dir="ltr">{leave.startDate} → {leave.endDate}</span> ({leave.days} {isRTL ? 'أيام' : 'd'})
                                   </span>
                                </td>
                                <td className="px-6 py-4">
                                   <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${leave.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' : leave.status === 'Rejected' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400'}`}>
                                      {getStatusLabel(leave.status)}
                                   </span>
                                </td>
                                <td className={`px-6 py-4 ${isRTL ? 'text-left' : 'text-right'}`}>
                                   {leave.status === 'Pending' && (
                                      <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'} gap-2`}>
                                         <button onClick={() => updateLeaveRequest({...leave, status: 'Approved'})} className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400" title={getStatusLabel('Approved')}><CheckCircle2 size={16}/></button>
                                         <button onClick={() => updateLeaveRequest({...leave, status: 'Rejected'})} className="p-1.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400" title={getStatusLabel('Rejected')}><XCircle size={16}/></button>
                                      </div>
                                   )}
                                   {leave.status !== 'Pending' && <button onClick={() => deleteLeaveRequest(leave.id)} className="text-gray-400 hover:text-rose-600 transition-colors"><Trash2 size={16}/></button>}
                                </td>
                             </tr>
                          );
                       })}
                    </tbody>
                 </table>
               </div>
            </div>
         </div>
      )}

      {/* RECRUITMENT TAB */}
      {activeTab === 'Recruitment' && (
         <div className="space-y-6 animate-in slide-in-from-right-4">
            <div className="flex justify-between items-center bg-gray-50 dark:bg-slate-900/50 p-4 rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-inner">
               <div className="flex items-center gap-4">
                  <h3 className="text-xl font-black text-gray-900 dark:text-white mx-2">{t('activeVacanciesHeader')}</h3>
                  {(canImportCurrent || canExportCurrent) && (
                     <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
                        {canImportCurrent && (
                           <button onClick={() => { setImportStep('input'); setIsImportModalOpen(true); }} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 group">
                              <TableProperties size={14} className="group-hover:rotate-12 transition-transform"/> {t('bulkImport')}
                           </button>
                        )}
                        {canImportCurrent && canExportCurrent && <div className="w-px bg-gray-200 dark:border-slate-700 mx-1"></div>}
                        {canExportCurrent && (
                           <div className="relative">
                              <button onClick={() => setIsExportMenuOpen(!isExportMenuOpen)} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2">
                                 <Download size={14} /> {t('exportLabel')} <ChevronDown size={12} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                              </button>
                              {isExportMenuOpen && (
                                 <div className={`absolute top-full ${isRTL ? 'right-0' : 'left-0'} mt-2 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-xl z-20 border border-gray-100 dark:border-slate-700 p-1`}>
                                    <button onClick={handleExportCSV} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg`}>{t('exportCsv')}</button>
                                    <button onClick={handleExportPDF} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg`}>{t('exportPdf')}</button>
                                 </div>
                              )}
                           </div>
                        )}
                     </div>
                  )}
               </div>
               {canWriteCurrent && (
                  <Button onClick={() => { setEditingVacancyId(null); setVacancyFormData({title: '', department: faculties[0]?.name || '', type: 'Full-time', location: 'Main Campus', status: 'Open', postedDate: new Date().toISOString().split('T')[0], closingDate: '', description: ''}); setIsVacancyModalOpen(true); }} className="rounded-xl h-12 px-6 bg-indigo-600 text-white font-black uppercase text-[10px] tracking-wider shadow-lg shadow-indigo-600/20 flex items-center gap-2"><Plus size={16}/> {t('postVacancyBtn')}</Button>
               )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {jobVacancies.map(job => (
                  <div key={job.id} className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-lg transition-all relative overflow-hidden group">
                     <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl"><Briefcase size={24}/></div>
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${job.status === 'Open' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-gray-400'}`}>{getStatusLabel(job.status)}</span>
                     </div>
                     <h4 className="text-lg font-black text-gray-900 dark:text-white mb-1">{job.title}</h4>
                     <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-4">{getLocalizedDepartment(job.department)} • {getJobTypeLabel(job.type)}</p>
                     <div className="flex justify-between items-center text-xs text-gray-500 border-t dark:border-slate-700 pt-4">
                        <span className="font-mono">{t('applicantsCountLabel').replace('{n}', '')}<strong className="text-indigo-600 dark:text-indigo-400">{job.applicantsCount}</strong></span>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button onClick={() => { setEditingVacancyId(job.id); setVacancyFormData(job); setIsVacancyModalOpen(true); }} className="p-2 bg-gray-50 dark:bg-slate-700 text-gray-500 dark:text-gray-300 rounded-lg hover:text-indigo-600"><Pencil size={14}/></button>
                           <button onClick={() => deleteJobVacancy(job.id)} className="p-2 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-100"><Trash2 size={14}/></button>
                        </div>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      )}

      {/* PAYROLL TAB */}
      {activeTab === 'Payroll' && (
         <div className="space-y-8 animate-in slide-in-from-right-4">
            <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-10 rounded-[3rem] text-white shadow-xl relative overflow-hidden">
               <div className="relative z-10">
                  <h3 className="text-3xl font-black mb-2">{t('payrollCenterHeader')}</h3>
                  <p className="opacity-90 mb-8">{t('payrollReadyNotice').replace('{n}', String(activeEmployees.length))}</p>
                  <div className="flex items-center gap-8">
                     <div>
                        <p className="text-xs font-bold uppercase opacity-70 mb-1">{t('totalPayout')}</p>
                        <p className="text-4xl font-black"><span dir="ltr">${stats.totalSalary.toLocaleString()}</span></p>
                     </div>
                     <div>
                        <p className="text-xs font-bold uppercase opacity-70 mb-1">{t('nextPayDate')}</p>
                        <p className="text-4xl font-black">{isRTL ? '28 من الشهر' : '28th'}</p>
                     </div>
                  </div>
                  {canWriteCurrent && (
                     <Button onClick={() => setIsPayrollModalOpen(true)} className="mt-8 bg-white text-indigo-600 h-14 px-10 rounded-2xl font-black uppercase text-xs tracking-wider hover:bg-gray-50 shadow-lg border-none">
                        {t('initiatePayrollRun')}
                     </Button>
                  )}
               </div>
               <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} p-8 opacity-10 pointer-events-none`}><Wallet size={300} /></div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm p-8">
               <div className="flex justify-between items-center border-b dark:border-slate-700 pb-4 mb-6">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('payrollHistoryHeader')}</h4>
                  <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
                     <button onClick={() => { setImportStep('input'); setIsImportModalOpen(true); }} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 group">
                        <TableProperties size={14} className="group-hover:rotate-12 transition-transform"/> {t('bulkImport')}
                     </button>
                     <div className="w-px bg-gray-200 dark:border-slate-700 mx-1"></div>
                     <div className="relative">
                        <button onClick={() => setIsExportMenuOpen(!isExportMenuOpen)} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2">
                           <Download size={14} /> {t('exportLabel')} <ChevronDown size={12} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isExportMenuOpen && (
                           <div className={`absolute top-full ${isRTL ? 'left-0' : 'right-0'} mt-2 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-xl z-20 border border-gray-100 dark:border-slate-700 p-1`}>
                              <button onClick={handleExportCSV} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg`}>{t('exportCsv')}</button>
                              <button onClick={handleExportPDF} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg`}>{t('exportPdf')}</button>
                           </div>
                        )}
                     </div>
                  </div>
               </div>
               
               {payrollHistory.length > 0 ? (
                  <div className="overflow-x-auto">
                     <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                        <thead className="bg-gray-50 dark:bg-slate-900/50 border-b dark:border-slate-700">
                           <tr>
                              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colDate')}</th>
                              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colBeneficiary')}</th>
                              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('colDescription')}</th>
                              <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-left' : 'text-right'}`}>{t('colAmount')}</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-slate-700">
                           {payrollHistory.map(p => (
                              <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/20">
                                 <td className="px-6 py-4 text-xs font-mono text-gray-500"><span dir="ltr">{p.date}</span></td>
                                 <td className="px-6 py-4 text-sm font-bold text-gray-900 dark:text-white">{p.relatedName}</td>
                                 <td className="px-6 py-4 text-xs text-gray-500">{p.description}</td>
                                 <td className={`px-6 py-4 ${isRTL ? 'text-left' : 'text-right'} font-black text-emerald-600 dark:text-emerald-400`}><span dir="ltr">${p.amount.toLocaleString()}</span></td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               ) : (
                  <div className="text-center py-10 opacity-40">
                     <FileText size={48} className="mx-auto mb-3 text-gray-300"/>
                     <p className="text-sm font-bold text-gray-500">{t('noPayrollRecordsFound')}</p>
                  </div>
               )}
            </div>
         </div>
      )}

      {/* MODALS */}
      
      {/* Import Modal */}
      <Modal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} title={`${t('bulkImport')}: ${getTabLabel(activeTab)}`} size="xl">
         <div dir={isRTL ? 'rtl' : 'ltr'} className={`space-y-6 p-2 animate-in fade-in zoom-in-95 duration-300 ${isRTL ? 'text-right' : 'text-left'}`}>
            <div className="flex items-center space-x-6 rtl:space-x-reverse border-b dark:border-slate-700 pb-6">
                 <div className={`flex items-center space-x-3 rtl:space-x-reverse ${importStep === 'input' ? 'text-indigo-600 font-black' : 'text-gray-400'}`}>
                     <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black transition-colors ${importStep === 'input' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-100 dark:bg-slate-800'}`}>1</div>
                     <span className="text-[11px] font-black uppercase tracking-wider">{t('importMatrixStep')}</span>
                 </div>
                 <div className="h-px w-12 bg-gray-200 dark:border-slate-700"></div>
                 <div className={`flex items-center space-x-3 rtl:space-x-reverse ${importStep === 'preview' ? 'text-indigo-600 font-black' : 'text-gray-400'}`}>
                     <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black transition-colors ${importStep === 'preview' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-100 dark:bg-slate-800'}`}>2</div>
                     <span className="text-[11px] font-black uppercase tracking-wider">{t('registryAuditStep')}</span>
                 </div>
             </div>

            {importStep === 'input' ? (
               <div className="space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                     <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-[2rem] border border-indigo-100 dark:border-indigo-800 flex flex-col justify-between relative overflow-hidden shadow-inner">
                        <div className="z-10">
                           <div className="flex items-center gap-3 mb-4">
                              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm text-indigo-600"><FileSpreadsheet size={24}/></div>
                              <h4 className="text-[10px] font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-widest">{t('matrixProtocolHeader')}</h4>
                           </div>
                           <p className="text-xs text-indigo-800 dark:text-indigo-200 leading-relaxed font-medium mb-6">
                              {t('matrixProtocolDesc')}
                           </p>
                        </div>
                        <button onClick={downloadTemplate} className="z-10 inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-wider shadow-lg shadow-indigo-600/20 transition-all active:scale-95 group hover:bg-indigo-700"><FileDown size={14} className="group-hover:translate-y-0.5 transition-transform"/> {t('downloadTemplateBtn')}</button>
                        <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} p-8 opacity-5 pointer-events-none transition-transform group-hover:scale-110`}><Database size={150} /></div>
                     </div>
                     <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center group hover:border-indigo-400 transition-all cursor-pointer relative overflow-hidden">
                         <div className="p-5 bg-white dark:bg-slate-800 rounded-3xl shadow-sm mb-4 group-hover:scale-110 transition-transform">
                            <Upload size={36} className="text-indigo-500" />
                         </div>
                         <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-6">{t('dropRegistryPrompt')}</p>
                         <label className="cursor-pointer relative z-10"><span className="bg-white dark:bg-slate-800 px-10 py-3.5 rounded-2xl border-2 dark:border-slate-700 text-[10px] font-black uppercase tracking-widest hover:shadow-2xl hover:border-indigo-50 transition-all shadow-sm">{t('selectFileBtn')}</span><input type="file" accept=".csv,.txt" className="hidden" onChange={handleFileUpload} /></label>
                      </div>
                  </div>
                  <textarea 
                     className="w-full h-48 p-4 text-xs font-mono border-2 border-gray-100 dark:border-slate-700 rounded-[2rem] bg-white dark:bg-slate-900 shadow-inner focus:ring-8 focus:ring-indigo-500/5 outline-none transition-all"
                     placeholder={t('pasteCsvPlaceholder')}
                     value={importText}
                     onChange={e => setImportText(e.target.value)}
                  />
                  <div className="flex justify-end border-t dark:border-slate-700 pt-4">
                     <Button onClick={parseImportData} disabled={!importText.trim()} className="h-12 px-10 rounded-2xl bg-indigo-600 text-white font-black uppercase text-[10px] tracking-widest shadow-xl">{t('verifyDataBtn')}</Button>
                  </div>
               </div>
            ) : (
               <div className="space-y-6">
                  <div className="flex justify-between items-center px-4">
                      <div className="flex items-center gap-3">
                         <ShieldCheck size={28} className="text-indigo-600" /> 
                         <div>
                            <h4 className="font-black text-gray-900 dark:text-white uppercase text-sm tracking-tight">{t('dataVerificationFeed')}</h4>
                            <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">{t('validatingRecordsCount').replace('{n}', String(parsedImportData.length))}</span>
                         </div>
                      </div>
                      <div className="flex gap-3">
                         <div className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-6 py-2 rounded-2xl border border-emerald-100 dark:border-emerald-900/50 flex items-center gap-2 shadow-sm">
                            <CheckCircle2 size={16} />
                            <span className="text-[11px] font-black uppercase tracking-widest">{t('recordsVerifiedBadge').replace('{n}', String(parsedImportData.filter(p => p.valid).length))}</span>
                         </div>
                         {parsedImportData.filter(p => !p.valid).length > 0 && (
                            <div className="bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 px-6 py-2 rounded-2xl border border-rose-100 dark:border-rose-900/50 flex items-center gap-2 shadow-sm">
                               <CheckCircle2 size={16} />
                               <span className="text-[11px] font-black uppercase tracking-widest">{t('recordsBlockedBadge').replace('{n}', String(parsedImportData.filter(p => !p.valid).length))}</span>
                            </div>
                         )}
                      </div>
                   </div>

                  <div className="max-h-[300px] overflow-auto border-2 border-gray-100 dark:border-slate-700 rounded-[2rem] bg-gray-50/50 dark:bg-slate-900/50 shadow-inner">
                     <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                        <thead className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 sticky top-0 z-10 shadow-sm">
                           <tr><th className="px-8 py-5 text-[9px] font-black text-gray-400 uppercase tracking-widest w-24">{t('statusLabel')}</th><th className="px-8 py-5 text-[9px] font-black text-gray-400 uppercase tracking-widest">{t('colRowDataPreview')}</th></tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                           {parsedImportData.map((p, i) => (
                              <tr key={i} className={p.valid ? 'hover:bg-white dark:hover:bg-slate-800/50 transition-colors' : 'bg-rose-50/50 dark:bg-rose-900/10 animate-pulse'}>
                                 <td className="px-8 py-6">{p.valid ? <CheckCircle2 size={20} className="text-emerald-500"/> : <XCircle size={20} className="text-rose-500"/>}</td>
                                 <td className="px-8 py-6 text-xs font-mono text-gray-600 dark:text-gray-300">{JSON.stringify(p.data).slice(0, 60)}... <span className="text-rose-500 font-bold">{p.message}</span></td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
                  <div className="flex justify-between border-t dark:border-slate-700 pt-4">
                     <Button variant="secondary" onClick={() => setImportStep('input')} className="rounded-2xl px-10 h-14 font-black uppercase text-[10px] tracking-wider shadow-sm">{t('backToMatrixBtn')}</Button>
                     <Button onClick={confirmImport} disabled={parsedImportData.filter(p=>p.valid).length === 0} className="h-14 px-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase text-[11px] tracking-wider shadow-2xl shadow-emerald-600/30 transition-all active:scale-95 flex items-center gap-3"><Zap size={20}/> {t('commitVerifiedStaffBtn').replace('{n}', String(parsedImportData.filter(p => p.valid).length))}</Button>
                  </div>
               </div>
            )}
         </div>
      </Modal>

      {/* Add / Edit Staff Modal */}
      <Modal isOpen={isStaffModalOpen} onClose={() => { setIsStaffModalOpen(false); setEditingStaffId(null); }} title={editingStaffId ? t('updateEmployeeProfileTitle') : t('registerNewStaffTitle')}>
         <form onSubmit={handleAddStaffSubmit} dir={isRTL ? 'rtl' : 'ltr'} className={`space-y-6 p-2 ${isRTL ? 'text-right' : 'text-left'}`}>
            {/* Profile Picture Upload Section */}
            <div className="flex flex-col sm:flex-row items-center gap-5 p-5 bg-slate-50 dark:bg-slate-900/60 rounded-3xl border border-dashed border-indigo-200 dark:border-slate-700">
               <div className="relative group shrink-0">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border-2 border-indigo-100 dark:border-slate-700 shadow-md flex items-center justify-center text-2xl font-black text-indigo-600">
                     {staffFormData.avatarUrl ? (
                        <img src={staffFormData.avatarUrl} alt="Employee Preview" className="w-full h-full object-cover" />
                     ) : (
                        <div className="flex flex-col items-center justify-center text-gray-400">
                           <Camera size={28} className="text-indigo-400 mb-1" />
                           <span className="text-[9px] font-black uppercase tracking-wider">{t('noPhotoBadge')}</span>
                        </div>
                     )}
                  </div>
                  <label className="absolute inset-0 flex flex-col items-center justify-center bg-indigo-600/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all cursor-pointer rounded-2xl text-white">
                     <Camera size={22} className="mb-0.5" />
                     <span className="text-[9px] font-black uppercase tracking-wider">{t('choosePhotoBtn')}</span>
                     <input type="file" className="hidden" accept="image/*" onChange={handleStaffAvatarUpload} />
                  </label>
               </div>
               <div className={`flex-1 text-center ${isRTL ? 'sm:text-right' : 'sm:text-left'} space-y-1.5`}>
                  <div className={`flex items-center justify-center ${isRTL ? 'sm:justify-start' : 'sm:justify-start'} gap-2`}>
                     <Camera size={14} className="text-indigo-600 dark:text-indigo-400" />
                     <span className="text-xs font-black uppercase text-gray-900 dark:text-white tracking-wider">{t('staffAvatarLabel')}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                     {t('staffAvatarDesc')}
                  </p>
                  <div className={`flex flex-wrap items-center justify-center ${isRTL ? 'sm:justify-start' : 'sm:justify-start'} gap-2 pt-1`}>
                     <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm active:scale-95">
                        <Upload size={12} />
                        <span>{t('choosePhotoBtn')}</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleStaffAvatarUpload} />
                     </label>
                     {staffFormData.avatarUrl && (
                        <button 
                           type="button" 
                           onClick={() => setStaffFormData(prev => ({ ...prev, avatarUrl: '' }))}
                           className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
                        >
                           {t('deletePhotoBtn')}
                        </button>
                     )}
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Input label={t('firstNameLabel')} required value={staffFormData.firstName} onChange={e => setStaffFormData({...staffFormData, firstName: e.target.value})} />
                <Input label={t('lastNameLabel')} required value={staffFormData.lastName} onChange={e => setStaffFormData({...staffFormData, lastName: e.target.value})} />
            </div>
            <Input label={t('institutionalEmailLabel')} type="email" required value={staffFormData.email} onChange={e => setStaffFormData({...staffFormData, email: e.target.value})} />
            <div className="grid grid-cols-2 gap-4">
                <Select label={t('departmentLabel')} required value={staffFormData.faculty} onChange={e => setStaffFormData({...staffFormData, faculty: e.target.value, program: ''})} options={[{ value: '', label: t('selectEmployeePrompt') }, ...faculties.map(f => ({ value: f.name, label: getLocalizedDepartment(f.name) }))]} />
                <Input label={t('rolePositionLabel')} required value={staffFormData.subject} onChange={e => setStaffFormData({...staffFormData, subject: e.target.value})} placeholder={isRTL ? "مثال: أستاذ مشارك" : "e.g. Senior Lecturer"} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <Input label={t('monthlySalaryLabel')} type="number" required value={staffFormData.salary} onChange={e => setStaffFormData({...staffFormData, salary: parseFloat(e.target.value) || 0})} />
                <Select label={t('statusLabel')} value={staffFormData.status} onChange={e => setStaffFormData({...staffFormData, status: e.target.value as any})} options={[{value: 'Active', label: getStatusLabel('Active')}, {value: 'On Leave', label: getStatusLabel('On Leave')}]} />
            </div>
            <Input label={t('contactPhoneLabel')} value={staffFormData.phone || ''} onChange={e => setStaffFormData({...staffFormData, phone: e.target.value})} placeholder={isRTL ? "مثال: +252 61 2345678" : "e.g. +252 61 2345678"} />
            <div className="flex justify-end gap-3 pt-6 border-t dark:border-slate-700">
               <Button type="button" variant="ghost" onClick={() => { setIsStaffModalOpen(false); setEditingStaffId(null); }} className="rounded-xl px-8 h-12 text-[10px] font-black uppercase text-gray-400">{t('cancelBtn')}</Button>
               <Button type="submit" className="h-12 px-10 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 transition-all">
                  {editingStaffId ? (isRTL ? 'تحديث الموظف' : 'Update Employee') : (isRTL ? 'تسجيل الموظف' : 'Register Employee')}
               </Button>
            </div>
         </form>
      </Modal>

      {/* Employee Profile Dossier Modal */}
      <Modal isOpen={!!viewingStaff} onClose={() => setViewingStaff(null)} title={t('employeeProfileDossierTitle')}>
         {viewingStaff && (
            <div dir={isRTL ? 'rtl' : 'ltr'} className={`space-y-6 p-2 ${isRTL ? 'text-right' : 'text-left'}`}>
               <div className="bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-900 p-6 rounded-3xl text-white flex flex-col sm:flex-row items-center gap-6 shadow-xl relative overflow-hidden">
                  <div className="w-24 h-24 rounded-2xl border-4 border-white/20 bg-white/10 flex items-center justify-center text-3xl font-black shadow-inner overflow-hidden shrink-0">
                     {viewingStaff.avatarUrl ? (
                        <img src={viewingStaff.avatarUrl} alt="" className="w-full h-full object-cover" />
                     ) : (
                        <span>{viewingStaff.firstName[0]}{viewingStaff.lastName[0]}</span>
                     )}
                  </div>
                  <div className={`text-center ${isRTL ? 'sm:text-right' : 'sm:text-left'} flex-1`}>
                     <div className={`flex items-center justify-center ${isRTL ? 'sm:justify-start' : 'sm:justify-start'} gap-2 mb-2`}>
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-white/20 ${viewingStaff.status === 'Active' ? 'bg-emerald-500/80' : 'bg-rose-500/80'}`}>
                           {getStatusLabel(viewingStaff.status)}
                        </span>
                        {viewingStaff.avatarUrl && (
                           <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-white/20 border border-white/20 flex items-center gap-1">
                              <CheckCircle2 size={10} /> {t('photoVerifiedBadge')}
                           </span>
                        )}
                     </div>
                     <h3 className="text-2xl font-black">{viewingStaff.firstName} {viewingStaff.lastName}</h3>
                     <p className="text-indigo-200 text-sm font-bold">{viewingStaff.subject}</p>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                     <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-1">{t('departmentLabel')}</span>
                     <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{getLocalizedDepartment(viewingStaff.faculty)}</span>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                     <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-1">{t('monthlySalaryLabel')}</span>
                     <span className="text-sm font-black text-indigo-600 dark:text-indigo-400"><span dir="ltr">${(viewingStaff.salary || 0).toLocaleString()}</span></span>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                     <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-1">{t('emailAddressLabel')}</span>
                     <span className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate block">{viewingStaff.email}</span>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                     <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-1">{t('phoneLabel')}</span>
                     <span className="text-xs font-bold text-gray-800 dark:text-gray-200"><span dir="ltr">{viewingStaff.phone || (isRTL ? 'غير متوفر' : 'N/A')}</span></span>
                  </div>
               </div>

               <div className="flex justify-between items-center pt-4 border-t dark:border-slate-700">
                  <Button variant="ghost" onClick={() => setViewingStaff(null)} className="rounded-xl px-6">{t('closeBtn')}</Button>
                  <Button onClick={() => { const s = viewingStaff; setViewingStaff(null); handleOpenEditStaff(s); }} className="rounded-xl px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-wider shadow-lg flex items-center gap-2">
                     <Pencil size={14} /> {t('editProfilePhotoBtn')}
                  </Button>
               </div>
            </div>
         )}
      </Modal>

      {/* Leave Request Modal */}
      <Modal isOpen={isLeaveModalOpen} onClose={() => setIsLeaveModalOpen(false)} title={editingLeaveId ? t('updateLeaveRequestTitle') : t('newLeaveRequestTitle')}>
         <form onSubmit={handleLeaveSubmit} dir={isRTL ? 'rtl' : 'ltr'} className={`space-y-4 p-2 ${isRTL ? 'text-right' : 'text-left'}`}>
            <Select label={t('colEmployee')} required value={leaveFormData.employeeId} onChange={e => setLeaveFormData({...leaveFormData, employeeId: e.target.value})} options={[{value:'', label: t('selectEmployeePrompt')}, ...instructors.map(i => ({value: i.id, label: `${i.firstName} ${i.lastName}`}))]} />
            <div className="grid grid-cols-2 gap-4">
               <Select label={t('leaveTypeLabel')} value={leaveFormData.type} onChange={e => setLeaveFormData({...leaveFormData, type: e.target.value as any})} options={['Annual', 'Sick', 'Casual', 'Maternity', 'Study', 'Unpaid'].map(t => ({value: t, label: getLeaveTypeLabel(t)}))} />
               <Input label={t('colStatus')} disabled value={getStatusLabel('Pending')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <Input label={t('startDateLabel')} type="date" required value={leaveFormData.startDate} onChange={e => setLeaveFormData({...leaveFormData, startDate: e.target.value})} />
               <Input label={t('endDateLabel')} type="date" required value={leaveFormData.endDate} onChange={e => setLeaveFormData({...leaveFormData, endDate: e.target.value})} />
            </div>
            <Input label={t('reasonLabel')} required value={leaveFormData.reason} onChange={e => setLeaveFormData({...leaveFormData, reason: e.target.value})} />
            <div className="flex justify-end gap-3 pt-4">
               <Button type="button" variant="ghost" onClick={() => setIsLeaveModalOpen(false)}>{t('cancelBtn')}</Button>
               <Button type="submit">{t('submitRequestBtn')}</Button>
            </div>
         </form>
      </Modal>

      {/* Vacancy Modal */}
      <Modal isOpen={isVacancyModalOpen} onClose={() => setIsVacancyModalOpen(false)} title={t('jobPostingTitle')}>
         <form onSubmit={handleVacancySubmit} dir={isRTL ? 'rtl' : 'ltr'} className={`space-y-4 p-2 ${isRTL ? 'text-right' : 'text-left'}`}>
            <Input label={t('jobTitleLabel')} required value={vacancyFormData.title} onChange={e => setVacancyFormData({...vacancyFormData, title: e.target.value})} />
            <div className="grid grid-cols-2 gap-4">
               <Select label={t('departmentLabel')} required value={vacancyFormData.department} onChange={e => setVacancyFormData({...vacancyFormData, department: e.target.value})} options={faculties.map(f => ({ value: f.name, label: getLocalizedDepartment(f.name) }))} />
               <Select label={t('employmentTypeLabel')} value={vacancyFormData.type} onChange={e => setVacancyFormData({...vacancyFormData, type: e.target.value as any})} options={['Full-time', 'Part-time', 'Contract'].map(t => ({value: t, label: getJobTypeLabel(t)}))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <Input label={t('closingDateLabel')} type="date" required value={vacancyFormData.closingDate} onChange={e => setVacancyFormData({...vacancyFormData, closingDate: e.target.value})} />
               <Select label={t('statusLabel')} value={vacancyFormData.status} onChange={e => setVacancyFormData({...vacancyFormData, status: e.target.value as any})} options={['Open', 'Closed', 'Draft'].map(t => ({value: t, label: getStatusLabel(t)}))} />
            </div>
            <div className="space-y-1">
               <label className="text-sm font-bold text-gray-700 dark:text-gray-300">{t('jobDescriptionLabel')}</label>
               <textarea className="w-full border rounded-xl p-3 text-sm" rows={3} value={vacancyFormData.description} onChange={e => setVacancyFormData({...vacancyFormData, description: e.target.value})}></textarea>
            </div>
            <div className="flex justify-end gap-3 pt-4">
               <Button type="button" variant="ghost" onClick={() => setIsVacancyModalOpen(false)}>{t('cancelBtn')}</Button>
               <Button type="submit">{t('postVacancySubmitBtn')}</Button>
            </div>
         </form>
      </Modal>

      {/* Payroll Confirmation Modal */}
      <Modal isOpen={isPayrollModalOpen} onClose={() => setIsPayrollModalOpen(false)} title={t('confirmPayrollRunTitle')}>
         <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-6 p-4 text-center">
            <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
               <DollarSign size={40} />
            </div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white">
               {t('confirmPayrollPrompt').replace('{month}', payrollMonth)}
            </h3>
            <p className="text-sm text-gray-500">
               {t('confirmPayrollDesc').replace('{count}', String(activeEmployees.length)).replace('{amount}', stats.totalSalary.toLocaleString())}
            </p>
            <div className="flex justify-center gap-4 pt-4">
               <Button variant="ghost" onClick={() => setIsPayrollModalOpen(false)} className="rounded-xl px-8">{t('cancelBtn')}</Button>
               <Button onClick={runPayroll} className="rounded-xl px-10 bg-indigo-600 text-white font-black uppercase tracking-wider shadow-lg">{t('confirmAndPayBtn')}</Button>
            </div>
         </div>
      </Modal>

      {/* Staff Attendance / Shift Modal */}
      <Modal
         isOpen={isAttendanceModalOpen}
         onClose={() => { setIsAttendanceModalOpen(false); setEditingAttendanceId(null); }}
         title={t('recordAttendanceBtn') || 'Record Shift / Check-In'}
      >
         <form onSubmit={handleAttendanceSubmit} dir={isRTL ? 'rtl' : 'ltr'} className={`space-y-4 p-2 ${isRTL ? 'text-right' : 'text-left'}`}>
            <Select
               label={t('colEmployee')}
               required
               value={attendanceFormData.employeeId}
               onChange={e => setAttendanceFormData({ ...attendanceFormData, employeeId: e.target.value })}
               options={[
                  { value: '', label: t('selectEmployeePrompt') },
                  ...instructors.map(i => ({ value: i.id, label: `${i.firstName} ${i.lastName} (${getLocalizedDepartment(i.faculty)})` }))
               ]}
            />
            <div className="grid grid-cols-2 gap-4">
               <Input
                  label={t('colDate')}
                  type="date"
                  required
                  value={attendanceFormData.date}
                  onChange={e => setAttendanceFormData({ ...attendanceFormData, date: e.target.value })}
               />
               <Select
                  label={t('colStatus')}
                  value={attendanceFormData.status}
                  onChange={e => setAttendanceFormData({ ...attendanceFormData, status: e.target.value as StaffAttendanceRecord['status'] })}
                  options={[
                     { value: 'Active', label: getAttendanceStatusBadge('Active').label },
                     { value: 'Completed', label: getAttendanceStatusBadge('Completed').label },
                     { value: 'Late', label: getAttendanceStatusBadge('Late').label },
                     { value: 'Excused', label: getAttendanceStatusBadge('Excused').label },
                     { value: 'Absent', label: getAttendanceStatusBadge('Absent').label },
                  ]}
               />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <Input
                  label={t('colCheckIn') || 'Check In'}
                  type="time"
                  required={attendanceFormData.status !== 'Absent'}
                  value={attendanceFormData.checkInClock}
                  onChange={e => setAttendanceFormData({ ...attendanceFormData, checkInClock: e.target.value })}
               />
               <Input
                  label={t('colCheckOut') || 'Check Out'}
                  type="time"
                  value={attendanceFormData.checkOutClock}
                  onChange={e => setAttendanceFormData({ ...attendanceFormData, checkOutClock: e.target.value })}
               />
            </div>
            <Input
               label={t('reasonLabel') || 'Notes'}
               value={attendanceFormData.notes}
               onChange={e => setAttendanceFormData({ ...attendanceFormData, notes: e.target.value })}
               placeholder="..."
            />
            <div className="flex justify-end gap-3 pt-4 border-t dark:border-slate-700">
               <Button type="button" variant="ghost" onClick={() => { setIsAttendanceModalOpen(false); setEditingAttendanceId(null); }}>{t('cancelBtn')}</Button>
               <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-8 font-black uppercase text-[10px] tracking-wider">
                  {t('saveRecord') || 'Save Record'}
               </Button>
            </div>
         </form>
      </Modal>

    </div>
  );
};
