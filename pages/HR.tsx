
import React, { useState, useMemo } from 'react';
import { useData } from '../services/dataService';
import { Instructor, LeaveRequest, JobVacancy, Transaction } from '../types';
import { Button, Input, Modal, Select } from '../components/ui';
import { 
  Users, Calendar, Briefcase, DollarSign, LayoutDashboard, Search, 
  UserPlus, FileText, CheckCircle2, XCircle, Clock, Plus, Trash2, 
  Pencil, Filter, Download, ChevronDown, UserCheck, ShieldCheck, 
  Briefcase as JobIcon, Layers, Building2, Wallet,
  PieChart as PieChartIcon, TrendingUp, AlertCircle, X,
  TableProperties, FileSpreadsheet, Database, FileDown, Zap, FileBadge, Upload, Camera, Mail, Phone
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

type HRTab = 'Dashboard' | 'Employees' | 'Leave Management' | 'Recruitment' | 'Payroll';

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const HR = () => {
  const { 
    instructors, leaveRequests, jobVacancies, canAccessTab, 
    addLeaveRequest, updateLeaveRequest, deleteLeaveRequest,
    addJobVacancy, updateJobVacancy, deleteJobVacancy,
    addTransaction, faculties, addInstructor, updateInstructor, transactions
  } = useData();

  const [activeTab, setActiveTab] = useState<HRTab>('Dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Registered Employee Selector Dropdown State
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('All');
  const [isEmployeeDropdownOpen, setIsEmployeeDropdownOpen] = useState(false);
  const [employeeDropdownSearch, setEmployeeDropdownSearch] = useState('');

  const getEmployeeDisplayName = (emp?: { firstName: string; lastName: string } | null) => {
    if (!emp) return '';
    const cleanFirst = (emp.firstName || '').replace(/^(Dr\.?|Prof\.?)\s*/i, '').trim();
    const cleanLast = (emp.lastName || '').trim();
    return `Prof. ${cleanFirst} ${cleanLast}`.trim();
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
  const [payrollMonth, setPayrollMonth] = useState(new Date().toLocaleString('default', { month: 'long', year: 'numeric' }));

  // --- Derived Data ---
  const activeEmployees = instructors.filter(i => i.status === 'Active');
  const payrollHistory = transactions.filter(t => t.type === 'Payroll');
  
  const stats = useMemo(() => {
    const totalStaff = instructors.length;
    const activeCount = activeEmployees.length;
    const onLeave = leaveRequests.filter(l => l.status === 'Approved' && new Date(l.endDate) >= new Date()).length;
    const openJobs = jobVacancies.filter(j => j.status === 'Open').length;
    const totalSalary = activeEmployees.reduce((sum, i) => sum + (i.salary || 0), 0);
    return { totalStaff, activeCount, onLeave, openJobs, totalSalary };
  }, [instructors, leaveRequests, jobVacancies, activeEmployees]);

  const leaveDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    leaveRequests.forEach(l => { counts[l.type] = (counts[l.type] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [leaveRequests]);

  const deptDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    instructors.forEach(i => { counts[i.faculty] = (counts[i.faculty] || 0) + 1; });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [instructors]);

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
    setStaffFormData({ firstName: '', lastName: '', email: '', faculty: '', subject: '', salary: 0, status: 'Active', phone: '', program: '', avatarUrl: '' });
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
      updateInstructor({ ...staffFormData, id: editingStaffId } as Instructor);
    } else {
      addInstructor({ ...staffFormData, id: crypto.randomUUID() } as Instructor);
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
        description: `Salary for ${payrollMonth}`,
        personId: emp.id,
        relatedName: `${emp.firstName} ${emp.lastName}`,
        status: 'Settled',
        paymentMethod: 'Bank Transfer'
      } as Transaction);
    });
    setIsPayrollModalOpen(false);
    alert(`Payroll generated for ${activeEmployees.length} employees.`);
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
          if (parts.length < 3) return { valid: false, data: null, message: 'Invalid format' };
          const [f, l, e, fac, sub, sal, stat] = parts;
          return { valid: true, data: { firstName: f, lastName: l, email: e, faculty: fac, subject: sub, salary: parseFloat(sal)||0, status: stat||'Active' } };
       } else if (activeTab === 'Leave Management') {
          const [email, type, start, end, reason, status] = parts;
          const emp = instructors.find(i => i.email.toLowerCase() === email.toLowerCase());
          if (!emp) return { valid: false, data: null, message: `Email ${email} not found` };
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

    const csvContent = [headers.join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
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
    doc.setFontSize(22); doc.text(`HR Report: ${activeTab}`, 14, 25);
    doc.setFontSize(10); doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);
    doc.setTextColor(0, 0, 0);

    let head: any[] = [];
    let body: any[] = [];

    if (activeTab === 'Employees') {
        head = [['Name', 'Email', 'Faculty', 'Subject', 'Salary', 'Status']];
        body = instructors.map(i => [`${i.firstName} ${i.lastName}`, i.email, i.faculty, i.subject, `$${i.salary}`, i.status]);
    } else if (activeTab === 'Leave Management') {
        head = [['Employee', 'Type', 'Dates', 'Reason', 'Status']];
        body = leaveRequests.map(l => {
            const emp = instructors.find(i => i.id === l.employeeId);
            return [emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown', l.type, `${l.startDate} to ${l.endDate}`, l.reason, l.status];
        });
    } else if (activeTab === 'Recruitment') {
        head = [['Job Title', 'Dept', 'Type', 'Status', 'Applicants']];
        body = jobVacancies.map(j => [j.title, j.department, j.type, j.status, j.applicantsCount]);
    } else if (activeTab === 'Payroll') {
        head = [['Date', 'Beneficiary', 'Description', 'Amount', 'Status']];
        body = payrollHistory.map(p => [p.date, p.relatedName, p.description, `$${p.amount}`, p.status]);
    }

    autoTable(doc, { startY: 50, head, body, theme: 'grid', headStyles: { fillColor: primary } });
    doc.save(`${activeTab}_Report.pdf`);
    setIsExportMenuOpen(false);
  };

  if (!canAccessTab('hr', 'Dashboard')) return <div className="p-10 text-center text-gray-400">Access Restricted</div>;

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-6">
           <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-indigo-600/20">
              <Briefcase size={36} />
           </div>
           <div>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Human Resources</h2>
              <p className="text-sm text-gray-500 font-medium italic">Manage personnel, recruitment, and compensation</p>
           </div>
        </div>
        
        <div className="flex flex-wrap gap-2 bg-gray-50 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-gray-100 dark:border-slate-800">
           {['Dashboard', 'Employees', 'Leave Management', 'Recruitment', 'Payroll'].map((tab) => (
              canAccessTab('hr', tab) && (
                <button 
                  key={tab} 
                  onClick={() => { setActiveTab(tab as HRTab); setSearchTerm(''); }}
                  className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
                >
                   {tab.replace(' Management', '')}
                </button>
              )
           ))}
        </div>
      </div>

      {/* DASHBOARD TAB */}
      {activeTab === 'Dashboard' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4">
           {/* KPI Cards */}
           <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex items-center gap-5">
                 <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl"><Users size={28}/></div>
                 <div><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Staff</p><p className="text-3xl font-black text-blue-600">{stats.totalStaff}</p></div>
              </div>
              <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex items-center gap-5">
                 <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl"><Clock size={28}/></div>
                 <div><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">On Leave</p><p className="text-3xl font-black text-amber-600">{stats.onLeave}</p></div>
              </div>
              <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex items-center gap-5">
                 <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl"><Briefcase size={28}/></div>
                 <div><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Open Positions</p><p className="text-3xl font-black text-emerald-600">{stats.openJobs}</p></div>
              </div>
              <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex items-center gap-5">
                 <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl"><DollarSign size={28}/></div>
                 <div><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Monthly Payroll</p><p className="text-3xl font-black text-indigo-600">${stats.totalSalary.toLocaleString()}</p></div>
              </div>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Dept Distribution */}
              <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm h-[400px] flex flex-col">
                 <h3 className="text-lg font-black text-gray-900 dark:text-white mb-6">Staff by Department</h3>
                 <div className="flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={deptDistribution} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                          <XAxis type="number" hide />
                          <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 10, fontWeight: 700}} axisLine={false} tickLine={false} />
                          <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                          <Bar dataKey="count" fill="#6366f1" radius={[0, 10, 10, 0]} barSize={30} />
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              {/* Leave Distribution */}
              <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm h-[400px] flex flex-col">
                 <h3 className="text-lg font-black text-gray-900 dark:text-white mb-6">Leave Requests Breakdown</h3>
                 <div className="flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                       <PieChart>
                          <Pie data={leaveDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}>
                             {leaveDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                             ))}
                          </Pie>
                          <RechartsTooltip />
                       </PieChart>
                    </ResponsiveContainer>
                 </div>
                 <div className="flex justify-center gap-4 flex-wrap">
                    {leaveDistribution.map((entry, index) => (
                       <div key={index} className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}></div>
                          <span className="text-[10px] font-bold text-gray-500 uppercase">{entry.name}</span>
                       </div>
                    ))}
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* EMPLOYEES TAB */}
      {activeTab === 'Employees' && (
         <div className="space-y-6 animate-in slide-in-from-right-4">
            <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-[2rem] flex flex-wrap justify-between items-center gap-4 border border-gray-100 dark:border-slate-800 shadow-inner">
               <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
                  <button onClick={() => { setImportStep('input'); setIsImportModalOpen(true); }} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 group">
                     <TableProperties size={14} className="group-hover:rotate-12 transition-transform"/> Bulk Import
                  </button>
                  <div className="w-px bg-gray-200 dark:border-slate-700 mx-1"></div>
                  <div className="relative">
                     <button onClick={() => setIsExportMenuOpen(!isExportMenuOpen)} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2">
                        <Download size={14} /> Export <ChevronDown size={12} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                     </button>
                     {isExportMenuOpen && (
                        <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl z-20 border border-gray-100 dark:border-slate-700 p-1">
                           <button onClick={handleExportCSV} className="w-full text-left px-4 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg flex items-center gap-2"><FileText size={14}/> Export CSV</button>
                           <button onClick={handleExportPDF} className="w-full text-left px-4 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg flex items-center gap-2"><FileBadge size={14}/> Export PDF</button>
                        </div>
                     )}
                  </div>
               </div>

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
                                 className={`w-full flex items-center justify-between gap-2.5 px-4 py-3 rounded-xl border text-left transition-all shadow-sm ${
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
                                          {selectedEmp ? getEmployeeDisplayName(selectedEmp) : 'Dooro Shaqaale...'}
                                       </p>
                                       <p className="text-[9px] font-bold text-gray-400 truncate">
                                          {selectedEmp ? selectedEmp.faculty : `Dhammaan (${instructors.length} Shaqaale)`}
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
                                          title="Deselect employee"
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
                                    <div className="absolute top-full left-0 mt-2 w-full sm:w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl z-30 border border-gray-100 dark:border-slate-700 p-2 animate-in fade-in zoom-in-95">
                                       <div className="p-2 border-b dark:border-slate-700/60 mb-1">
                                          <div className="flex items-center justify-between mb-2">
                                             <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider flex items-center gap-1.5">
                                                <Users size={12} className="text-indigo-600" /> Shaqaalaha Diiwaan Gashan
                                             </span>
                                             <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                                                {instructors.length}
                                             </span>
                                          </div>
                                          <div className="relative">
                                             <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                             <input
                                                type="text"
                                                placeholder="Ku dhex raadi dropdown-ka..."
                                                value={employeeDropdownSearch}
                                                onChange={(e) => setEmployeeDropdownSearch(e.target.value)}
                                                onClick={(e) => e.stopPropagation()}
                                                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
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
                                             className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all ${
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
                                                   <p className="text-xs font-black">Dhammaan Shaqaalaha</p>
                                                   <p className={`text-[10px] ${selectedEmployeeId === 'All' ? 'text-indigo-100' : 'text-gray-400'}`}>Tus dhammaan xogta shaqaalaha</p>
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
                                                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all ${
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
                                                               {emp.subject} • {emp.faculty}
                                                            </p>
                                                         </div>
                                                      </div>
                                                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                                                         <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${
                                                            isSelected 
                                                               ? 'bg-white/20 text-white' 
                                                               : emp.status === 'Active' 
                                                                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' 
                                                                  : 'bg-rose-50 text-rose-600'
                                                         }`}>
                                                            {emp.status}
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
                     <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                     <input 
                       type="text" 
                       placeholder="Search employees..." 
                       className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                       value={searchTerm} 
                       onChange={e => setSearchTerm(e.target.value)} 
                     />
                  </div>
               </div>
               
               <div className="flex gap-2 relative">
                  <button 
                      onClick={() => setIsFilterOpen(!isFilterOpen)} 
                      className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase border shadow-sm flex items-center gap-2 transition-all ${isFilterOpen ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white dark:bg-slate-800 text-gray-600 border-gray-200 dark:border-slate-700'}`}
                  >
                      <Filter size={14}/> Filter 
                      {(filterDept !== 'All' || filterStatus !== 'All') && <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>}
                      <ChevronDown size={12} className={`transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <button 
                      onClick={handleOpenAddStaff} 
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black text-[10px] uppercase shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all active:scale-95"
                  >
                      <UserPlus size={16}/> Add Staff
                  </button>

                  {isFilterOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setIsFilterOpen(false)}></div>
                        <div className="absolute top-full right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl z-20 border border-gray-100 dark:border-slate-700 p-4 animate-in fade-in zoom-in-95">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-xs font-black uppercase text-gray-400 tracking-widest">Filter Options</span>
                                <button onClick={() => { setFilterDept('All'); setFilterStatus('All'); }} className="text-[10px] font-bold text-indigo-600 hover:underline">Reset</button>
                            </div>
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">Department</label>
                                    <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)} className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-xs font-bold outline-none">
                                        <option value="All">All Departments</option>
                                        {faculties.map(f => <option key={f.id} value={f.name}>{f.name}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">Status</label>
                                    <div className="flex flex-wrap gap-2">
                                        {['All', 'Active', 'On Leave', 'Terminated'].map(s => (
                                            <button key={s} onClick={() => setFilterStatus(s)} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase border transition-all ${filterStatus === s ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-slate-900 text-gray-500 border-gray-200 dark:border-slate-700'}`}>{s}</button>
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
                              <span className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">Shaqaalaha La Doortay</span>
                              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${selectedEmp.status === 'Active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-rose-100 text-rose-700'}`}>{selectedEmp.status}</span>
                           </div>
                           <h4 className="text-base font-black text-gray-900 dark:text-white">
                              {getEmployeeDisplayName(selectedEmp)} <span className="text-gray-500 dark:text-gray-400 font-normal text-xs">• {selectedEmp.faculty} ({selectedEmp.subject})</span>
                           </h4>
                        </div>
                     </div>
                     <div className="flex items-center gap-2">
                        <button
                           type="button"
                           onClick={() => setViewingStaff(selectedEmp)}
                           className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-wider rounded-xl shadow-sm transition-all"
                        >
                           Arag Dossier-ka
                        </button>
                        <button
                           type="button"
                           onClick={() => setSelectedEmployeeId('All')}
                           className="px-3.5 py-2 bg-white dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300 text-[10px] font-black uppercase tracking-wider rounded-xl border border-gray-200 dark:border-slate-700 transition-all flex items-center gap-1.5"
                        >
                           <X size={13} /> Tus Dhammaan
                        </button>
                     </div>
                  </div>
               );
            })()}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {instructors.filter(i => {
                  const matchesSelected = selectedEmployeeId === 'All' || i.id === selectedEmployeeId;
                  const term = searchTerm.toLowerCase();
                  const matchesSearch = `${i.firstName} ${i.lastName}`.toLowerCase().includes(term) || i.email.toLowerCase().includes(term);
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
                                    <CheckCircle2 size={11} /> Photo Verified
                                 </span>
                              )}
                           </div>
                        </div>
                        <div className="space-y-3 relative z-10">
                           <div className="flex justify-between text-xs font-medium text-gray-500"><span>Department</span><span className="font-bold text-gray-800 dark:text-gray-200 truncate ml-2">{inst.faculty}</span></div>
                           <div className="flex justify-between text-xs font-medium text-gray-500"><span>Joined</span><span className="font-bold text-gray-800 dark:text-gray-200">{inst.joinDate || 'N/A'}</span></div>
                           <div className="flex justify-between text-xs font-medium text-gray-500"><span>Status</span><span className={`font-black px-2 py-0.5 rounded ${inst.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{inst.status}</span></div>
                        </div>
                     </div>
                     <div className="mt-6 pt-4 border-t dark:border-slate-700 flex justify-between items-center relative z-10">
                        <button onClick={() => setViewingStaff(inst)} className="text-[10px] font-black uppercase text-indigo-600 cursor-pointer hover:underline">View Profile</button>
                        <div className="flex gap-1">
                           <button onClick={() => handleOpenEditStaff(inst)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg transition-colors" title="Edit Employee Profile & Photo">
                              <Pencil size={16}/>
                           </button>
                        </div>
                     </div>
                     <div className="absolute -bottom-6 -right-6 text-gray-50 dark:text-slate-700/50 opacity-50 rotate-12 group-hover:scale-110 transition-transform"><UserCheck size={120} /></div>
                  </div>
               ))}
            </div>
         </div>
      )}

      {/* LEAVE MANAGEMENT TAB */}
      {activeTab === 'Leave Management' && (
         <div className="space-y-6 animate-in slide-in-from-right-4">
            <div className="flex justify-between items-center bg-gray-50 dark:bg-slate-900/50 p-4 rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-inner">
               <div className="flex items-center gap-4">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white ml-2">Leave Requests</h3>
                  <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
                     <button onClick={() => { setImportStep('input'); setIsImportModalOpen(true); }} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 group">
                        <TableProperties size={14} className="group-hover:rotate-12 transition-transform"/> Bulk Import
                     </button>
                     <div className="w-px bg-gray-200 dark:border-slate-700 mx-1"></div>
                     <div className="relative">
                        <button onClick={() => setIsExportMenuOpen(!isExportMenuOpen)} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2">
                           <Download size={14} /> Export <ChevronDown size={12} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isExportMenuOpen && (
                           <div className="absolute top-full left-0 mt-2 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-xl z-20 border border-gray-100 p-1">
                              <button onClick={handleExportCSV} className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50 rounded-lg">CSV</button>
                              <button onClick={handleExportPDF} className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50 rounded-lg">PDF</button>
                           </div>
                        )}
                     </div>
                  </div>
               </div>
               <Button onClick={() => { setEditingLeaveId(null); setLeaveFormData({employeeId: '', type: 'Annual', startDate: '', endDate: '', reason: '', status: 'Pending'}); setIsLeaveModalOpen(true); }} className="rounded-xl h-12 px-8 bg-indigo-600 text-white font-black uppercase text-[10px] tracking-widest shadow-lg shadow-indigo-600/20"><Plus size={16} className="mr-2"/> New Request</Button>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
               <table className="w-full text-left">
                  <thead className="bg-gray-50 dark:bg-slate-900/50 border-b dark:border-slate-700">
                     <tr>
                        <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Employee</th>
                        <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Type</th>
                        <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Duration</th>
                        <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                        <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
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
                                    <div><p className="text-sm font-bold text-gray-900 dark:text-white">{emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown'}</p><p className="text-[10px] text-gray-400">Applied: {leave.appliedOn}</p></div>
                                 </div>
                              </td>
                              <td className="px-6 py-4"><span className="text-xs font-bold text-gray-700 dark:text-gray-300">{leave.type}</span></td>
                              <td className="px-6 py-4"><span className="text-xs font-mono font-bold text-gray-500">{leave.startDate} → {leave.endDate} ({leave.days}d)</span></td>
                              <td className="px-6 py-4">
                                 <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${leave.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : leave.status === 'Rejected' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>{leave.status}</span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                 {leave.status === 'Pending' && (
                                    <div className="flex justify-end gap-2">
                                       <button onClick={() => updateLeaveRequest({...leave, status: 'Approved'})} className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100"><CheckCircle2 size={16}/></button>
                                       <button onClick={() => updateLeaveRequest({...leave, status: 'Rejected'})} className="p-1.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100"><XCircle size={16}/></button>
                                    </div>
                                 )}
                                 {leave.status !== 'Pending' && <button onClick={() => deleteLeaveRequest(leave.id)} className="text-gray-400 hover:text-rose-600"><Trash2 size={16}/></button>}
                              </td>
                           </tr>
                        );
                     })}
                  </tbody>
               </table>
            </div>
         </div>
      )}

      {/* RECRUITMENT TAB */}
      {activeTab === 'Recruitment' && (
         <div className="space-y-6 animate-in slide-in-from-right-4">
            <div className="flex justify-between items-center bg-gray-50 dark:bg-slate-900/50 p-4 rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-inner">
               <div className="flex items-center gap-4">
                  <h3 className="text-xl font-black text-gray-900 dark:text-white ml-2">Active Vacancies</h3>
                  <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
                     <button onClick={() => { setImportStep('input'); setIsImportModalOpen(true); }} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 group">
                        <TableProperties size={14} className="group-hover:rotate-12 transition-transform"/> Bulk Import
                     </button>
                     <div className="w-px bg-gray-200 dark:border-slate-700 mx-1"></div>
                     <div className="relative">
                        <button onClick={() => setIsExportMenuOpen(!isExportMenuOpen)} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2">
                           <Download size={14} /> Export <ChevronDown size={12} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isExportMenuOpen && (
                           <div className="absolute top-full left-0 mt-2 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-xl z-20 border border-gray-100 p-1">
                              <button onClick={handleExportCSV} className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50 rounded-lg">CSV</button>
                              <button onClick={handleExportPDF} className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50 rounded-lg">PDF</button>
                           </div>
                        )}
                     </div>
                  </div>
               </div>
               <Button onClick={() => { setEditingVacancyId(null); setVacancyFormData({title: '', department: '', type: 'Full-time', location: 'Main Campus', status: 'Open', postedDate: new Date().toISOString().split('T')[0], closingDate: '', description: ''}); setIsVacancyModalOpen(true); }} className="rounded-xl h-12 px-8 bg-indigo-600 text-white font-black uppercase text-[10px] tracking-widest shadow-lg shadow-indigo-600/20"><Plus size={16} className="mr-2"/> Post Vacancy</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {jobVacancies.map(job => (
                  <div key={job.id} className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-lg transition-all relative overflow-hidden group">
                     <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><Briefcase size={24}/></div>
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${job.status === 'Open' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>{job.status}</span>
                     </div>
                     <h4 className="text-lg font-black text-gray-900 dark:text-white mb-1">{job.title}</h4>
                     <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-4">{job.department} • {job.type}</p>
                     <div className="flex justify-between items-center text-xs text-gray-500 border-t dark:border-slate-700 pt-4">
                        <span className="font-mono">Applicants: <strong className="text-indigo-600">{job.applicantsCount}</strong></span>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button onClick={() => { setEditingVacancyId(job.id); setVacancyFormData(job); setIsVacancyModalOpen(true); }} className="p-2 bg-gray-50 text-gray-500 rounded-lg hover:text-indigo-600"><Pencil size={14}/></button>
                           <button onClick={() => deleteJobVacancy(job.id)} className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100"><Trash2 size={14}/></button>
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
                  <h3 className="text-3xl font-black mb-2">Payroll Center</h3>
                  <p className="opacity-90 mb-8">Ready to process salaries for {activeEmployees.length} active employees.</p>
                  <div className="flex items-center gap-8">
                     <div><p className="text-xs font-bold uppercase opacity-70 mb-1">Total Payout</p><p className="text-4xl font-black">${stats.totalSalary.toLocaleString()}</p></div>
                     <div><p className="text-xs font-bold uppercase opacity-70 mb-1">Next Pay Date</p><p className="text-4xl font-black">28th</p></div>
                  </div>
                  <Button onClick={() => setIsPayrollModalOpen(true)} className="mt-8 bg-white text-indigo-600 h-14 px-10 rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-gray-50 shadow-lg border-none">Initiate Payroll Run</Button>
               </div>
               <div className="absolute top-0 right-0 p-8 opacity-10"><Wallet size={300} /></div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm p-8">
               <div className="flex justify-between items-center border-b dark:border-slate-700 pb-4 mb-6">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Payroll History</h4>
                  <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
                     <button onClick={() => { setImportStep('input'); setIsImportModalOpen(true); }} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 group">
                        <TableProperties size={14} className="group-hover:rotate-12 transition-transform"/> Bulk Import
                     </button>
                     <div className="w-px bg-gray-200 dark:border-slate-700 mx-1"></div>
                     <div className="relative">
                        <button onClick={() => setIsExportMenuOpen(!isExportMenuOpen)} className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2">
                           <Download size={14} /> Export <ChevronDown size={12} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isExportMenuOpen && (
                           <div className="absolute top-full right-0 mt-2 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-xl z-20 border border-gray-100 p-1">
                              <button onClick={handleExportCSV} className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50 rounded-lg">CSV</button>
                              <button onClick={handleExportPDF} className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50 rounded-lg">PDF</button>
                           </div>
                        )}
                     </div>
                  </div>
               </div>
               
               {payrollHistory.length > 0 ? (
                  <div className="overflow-x-auto">
                     <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-slate-900/50 border-b dark:border-slate-700">
                           <tr>
                              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Beneficiary</th>
                              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Description</th>
                              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Amount</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-slate-700">
                           {payrollHistory.map(p => (
                              <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/20">
                                 <td className="px-6 py-4 text-xs font-mono text-gray-500">{p.date}</td>
                                 <td className="px-6 py-4 text-sm font-bold text-gray-900 dark:text-white">{p.relatedName}</td>
                                 <td className="px-6 py-4 text-xs text-gray-500">{p.description}</td>
                                 <td className="px-6 py-4 text-right font-black text-emerald-600">${p.amount.toLocaleString()}</td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               ) : (
                  <div className="text-center py-10 opacity-40">
                     <FileText size={48} className="mx-auto mb-3 text-gray-300"/>
                     <p className="text-sm font-bold text-gray-500">No payroll records found.</p>
                  </div>
               )}
            </div>
         </div>
      )}

      {/* MODALS */}
      
      {/* Import Modal */}
      <Modal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} title={`Bulk Import: ${activeTab}`} size="xl">
         <div className="space-y-6 p-2 animate-in fade-in zoom-in-95 duration-300">
            <div className="flex items-center space-x-6 border-b dark:border-slate-700 pb-6">
                 <div className={`flex items-center space-x-3 ${importStep === 'input' ? 'text-indigo-600 font-black' : 'text-gray-400'}`}>
                     <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black transition-colors ${importStep === 'input' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-100 dark:bg-slate-800'}`}>1</div>
                     <span className="text-[11px] font-black uppercase tracking-widest">Import Matrix</span>
                 </div>
                 <div className="h-px w-12 bg-gray-200 dark:border-slate-700"></div>
                 <div className={`flex items-center space-x-3 ${importStep === 'preview' ? 'text-indigo-600 font-black' : 'text-gray-400'}`}>
                     <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black transition-colors ${importStep === 'preview' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-100 dark:bg-slate-800'}`}>2</div>
                     <span className="text-[11px] font-black uppercase tracking-widest">Registry Audit</span>
                 </div>
             </div>

            {importStep === 'input' ? (
               <div className="space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                     <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-[2rem] border border-indigo-100 dark:border-indigo-800 flex flex-col justify-between relative overflow-hidden shadow-inner">
                        <div className="z-10">
                           <div className="flex items-center gap-3 mb-4">
                              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm text-indigo-600"><FileSpreadsheet size={24}/></div>
                              <h4 className="text-[10px] font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-widest">Matrix Protocol</h4>
                           </div>
                           <p className="text-xs text-indigo-800 dark:text-indigo-200 leading-relaxed font-medium mb-6">
                              Paste CSV data or use file upload.<br/>
                              Format depends on active tab (Employees, Leave, Vacancy, Payroll).
                           </p>
                        </div>
                        <button onClick={downloadTemplate} className="z-10 inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-indigo-600/20 transition-all active:scale-95 group hover:bg-indigo-700"><FileDown size={14} className="group-hover:translate-y-0.5 transition-transform"/> Download Template</button>
                        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none transition-transform group-hover:scale-110"><Database size={150} /></div>
                     </div>
                     <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center group hover:border-indigo-400 transition-all cursor-pointer relative overflow-hidden">
                         <div className="p-5 bg-white dark:bg-slate-800 rounded-3xl shadow-sm mb-4 group-hover:scale-110 transition-transform">
                            <Upload size={36} className="text-indigo-500" />
                         </div>
                         <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-6">Drop registry file or browse disk</p>
                         <label className="cursor-pointer relative z-10"><span className="bg-white dark:bg-slate-800 px-10 py-3.5 rounded-2xl border-2 dark:border-slate-700 text-[10px] font-black uppercase tracking-widest hover:shadow-2xl hover:border-indigo-50 transition-all shadow-sm">Select File</span><input type="file" accept=".csv,.txt" className="hidden" onChange={handleFileUpload} /></label>
                      </div>
                  </div>
                  <textarea 
                     className="w-full h-48 p-4 text-xs font-mono border-2 border-gray-100 dark:border-slate-700 rounded-[2rem] bg-white dark:bg-slate-900 shadow-inner focus:ring-8 focus:ring-indigo-500/5 outline-none transition-all"
                     placeholder="Paste CSV data here..."
                     value={importText}
                     onChange={e => setImportText(e.target.value)}
                  />
                  <div className="flex justify-end border-t dark:border-slate-700 pt-4">
                     <Button onClick={parseImportData} disabled={!importText.trim()} className="h-12 px-10 rounded-2xl bg-indigo-600 text-white font-black uppercase text-[10px] tracking-widest shadow-xl">Verify Data</Button>
                  </div>
               </div>
            ) : (
               <div className="space-y-6">
                  <div className="flex justify-between items-center px-4">
                      <div className="flex items-center gap-3">
                         <ShieldCheck size={28} className="text-indigo-600" /> 
                         <div>
                            <h4 className="font-black text-gray-900 dark:text-white uppercase text-sm tracking-tight">Data Verification Feed</h4>
                            <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Validating {parsedImportData.length} Records</span>
                         </div>
                      </div>
                      <div className="flex gap-3">
                         <div className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-6 py-2 rounded-2xl border border-emerald-100 dark:border-emerald-900/50 flex items-center gap-2 shadow-sm">
                            <CheckCircle2 size={16} />
                            <span className="text-[11px] font-black uppercase tracking-widest">{parsedImportData.filter(p => p.valid).length} Verified</span>
                         </div>
                         {parsedImportData.filter(p => !p.valid).length > 0 && (
                            <div className="bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 px-6 py-2 rounded-2xl border border-rose-100 dark:border-rose-900/50 flex items-center gap-2 shadow-sm">
                               <AlertCircle size={16} />
                               <span className="text-[11px] font-black uppercase tracking-widest">{parsedImportData.filter(p => !p.valid).length} Blocked</span>
                            </div>
                         )}
                      </div>
                   </div>

                  <div className="max-h-[300px] overflow-auto border-2 border-gray-100 dark:border-slate-700 rounded-[2rem] bg-gray-50/50 dark:bg-slate-900/50 shadow-inner">
                     <table className="w-full text-left">
                        <thead className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 sticky top-0 z-10 shadow-sm">
                           <tr><th className="px-8 py-5 text-[9px] font-black text-gray-400 uppercase tracking-widest w-24">Status</th><th className="px-8 py-5 text-[9px] font-black text-gray-400 uppercase tracking-widest">Row Data Preview</th></tr>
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
                     <Button variant="secondary" onClick={() => setImportStep('input')} className="rounded-2xl px-10 h-14 font-black uppercase text-[10px] tracking-widest shadow-sm">Back to Matrix</Button>
                     <Button onClick={confirmImport} disabled={parsedImportData.filter(p=>p.valid).length === 0} className="h-14 px-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase text-[11px] tracking-[0.2em] shadow-2xl shadow-emerald-600/30 transition-all active:scale-95 flex items-center gap-3"><Zap size={20}/> Commit Verified Records ({parsedImportData.filter(p => p.valid).length})</Button>
                  </div>
               </div>
            )}
         </div>
      </Modal>

      {/* Add / Edit Staff Modal */}
      <Modal isOpen={isStaffModalOpen} onClose={() => { setIsStaffModalOpen(false); setEditingStaffId(null); }} title={editingStaffId ? "Update Employee Profile" : "Register New Staff"}>
         <form onSubmit={handleAddStaffSubmit} className="space-y-6 p-2">
            {/* Profile Picture Upload Section */}
            <div className="flex flex-col sm:flex-row items-center gap-5 p-5 bg-slate-50 dark:bg-slate-900/60 rounded-3xl border border-dashed border-indigo-200 dark:border-slate-700">
               <div className="relative group shrink-0">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border-2 border-indigo-100 dark:border-slate-700 shadow-md flex items-center justify-center text-2xl font-black text-indigo-600">
                     {staffFormData.avatarUrl ? (
                        <img src={staffFormData.avatarUrl} alt="Employee Preview" className="w-full h-full object-cover" />
                     ) : (
                        <div className="flex flex-col items-center justify-center text-gray-400">
                           <Camera size={28} className="text-indigo-400 mb-1" />
                           <span className="text-[9px] font-black uppercase tracking-wider">No Photo</span>
                        </div>
                     )}
                  </div>
                  <label className="absolute inset-0 flex flex-col items-center justify-center bg-indigo-600/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all cursor-pointer rounded-2xl text-white">
                     <Camera size={22} className="mb-0.5" />
                     <span className="text-[9px] font-black uppercase tracking-wider">Change</span>
                     <input type="file" className="hidden" accept="image/*" onChange={handleStaffAvatarUpload} />
                  </label>
               </div>
               <div className="flex-1 text-center sm:text-left space-y-1.5">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                     <Camera size={14} className="text-indigo-600 dark:text-indigo-400" />
                     <span className="text-xs font-black uppercase text-gray-900 dark:text-white tracking-wider">Sawirka Profile-ka Shaqaalaha</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                     Soo geli sawir tayo leh (PNG, JPG, WebP) oo loogu talagalay profile-ka qofka shaqaalaha ah.
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                     <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm active:scale-95">
                        <Upload size={12} />
                        <span>Dooro Sawir</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleStaffAvatarUpload} />
                     </label>
                     {staffFormData.avatarUrl && (
                        <button 
                           type="button" 
                           onClick={() => setStaffFormData(prev => ({ ...prev, avatarUrl: '' }))}
                           className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
                        >
                           Tirtir Sawirka
                        </button>
                     )}
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Input label="First Name" required value={staffFormData.firstName} onChange={e => setStaffFormData({...staffFormData, firstName: e.target.value})} />
                <Input label="Last Name" required value={staffFormData.lastName} onChange={e => setStaffFormData({...staffFormData, lastName: e.target.value})} />
            </div>
            <Input label="Institutional Email" type="email" required value={staffFormData.email} onChange={e => setStaffFormData({...staffFormData, email: e.target.value})} />
            <div className="grid grid-cols-2 gap-4">
                <Select label="Faculty/Department" required value={staffFormData.faculty} onChange={e => setStaffFormData({...staffFormData, faculty: e.target.value, program: ''})} options={[{ value: '', label: 'Select Department...' }, ...faculties.map(f => ({ value: f.name, label: f.name }))]} />
                <Input label="Role / Position" required value={staffFormData.subject} onChange={e => setStaffFormData({...staffFormData, subject: e.target.value})} placeholder="e.g. Senior Lecturer" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <Input label="Salary ($)" type="number" required value={staffFormData.salary} onChange={e => setStaffFormData({...staffFormData, salary: parseFloat(e.target.value) || 0})} />
                <Select label="Status" value={staffFormData.status} onChange={e => setStaffFormData({...staffFormData, status: e.target.value as any})} options={[{value: 'Active', label: 'Active'}, {value: 'On Leave', label: 'On Leave'}]} />
            </div>
            <Input label="Contact Phone" value={staffFormData.phone || ''} onChange={e => setStaffFormData({...staffFormData, phone: e.target.value})} placeholder="e.g. +252 61 2345678" />
            <div className="flex justify-end gap-3 pt-6 border-t dark:border-slate-700">
               <Button type="button" variant="ghost" onClick={() => { setIsStaffModalOpen(false); setEditingStaffId(null); }} className="rounded-xl px-8 h-12 text-[10px] font-black uppercase text-gray-400">Cancel</Button>
               <Button type="submit" className="h-12 px-10 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 transition-all">
                  {editingStaffId ? 'Update Employee' : 'Register Employee'}
               </Button>
            </div>
         </form>
      </Modal>

      {/* Employee Profile Dossier Modal */}
      <Modal isOpen={!!viewingStaff} onClose={() => setViewingStaff(null)} title="Employee Profile Dossier">
         {viewingStaff && (
            <div className="space-y-6 p-2">
               <div className="bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-900 p-6 rounded-3xl text-white flex flex-col sm:flex-row items-center gap-6 shadow-xl relative overflow-hidden">
                  <div className="w-24 h-24 rounded-2xl border-4 border-white/20 bg-white/10 flex items-center justify-center text-3xl font-black shadow-inner overflow-hidden shrink-0">
                     {viewingStaff.avatarUrl ? (
                        <img src={viewingStaff.avatarUrl} alt="" className="w-full h-full object-cover" />
                     ) : (
                        <span>{viewingStaff.firstName[0]}{viewingStaff.lastName[0]}</span>
                     )}
                  </div>
                  <div className="text-center sm:text-left flex-1">
                     <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-white/20 ${viewingStaff.status === 'Active' ? 'bg-emerald-500/80' : 'bg-rose-500/80'}`}>
                           {viewingStaff.status}
                        </span>
                        {viewingStaff.avatarUrl && (
                           <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-white/20 border border-white/20 flex items-center gap-1">
                              <CheckCircle2 size={10} /> Photo Verified
                           </span>
                        )}
                     </div>
                     <h3 className="text-2xl font-black">{viewingStaff.firstName} {viewingStaff.lastName}</h3>
                     <p className="text-indigo-200 text-sm font-bold">{viewingStaff.subject}</p>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                     <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-1">Department</span>
                     <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{viewingStaff.faculty}</span>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                     <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-1">Monthly Salary</span>
                     <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">${(viewingStaff.salary || 0).toLocaleString()}</span>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                     <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-1">Email Address</span>
                     <span className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate block">{viewingStaff.email}</span>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                     <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-1">Phone</span>
                     <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{viewingStaff.phone || 'N/A'}</span>
                  </div>
               </div>

               <div className="flex justify-between items-center pt-4 border-t dark:border-slate-700">
                  <Button variant="ghost" onClick={() => setViewingStaff(null)} className="rounded-xl px-6">Close</Button>
                  <Button onClick={() => { const s = viewingStaff; setViewingStaff(null); handleOpenEditStaff(s); }} className="rounded-xl px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest shadow-lg flex items-center gap-2">
                     <Pencil size={14} /> Edit Profile & Photo
                  </Button>
               </div>
            </div>
         )}
      </Modal>

      {/* Leave Request Modal */}
      <Modal isOpen={isLeaveModalOpen} onClose={() => setIsLeaveModalOpen(false)} title={editingLeaveId ? "Update Leave Request" : "New Leave Request"}>
         <form onSubmit={handleLeaveSubmit} className="space-y-4 p-2">
            <Select label="Employee" required value={leaveFormData.employeeId} onChange={e => setLeaveFormData({...leaveFormData, employeeId: e.target.value})} options={[{value:'', label:'Select Employee...'}, ...instructors.map(i => ({value: i.id, label: `${i.firstName} ${i.lastName}`}))]} />
            <div className="grid grid-cols-2 gap-4">
               <Select label="Leave Type" value={leaveFormData.type} onChange={e => setLeaveFormData({...leaveFormData, type: e.target.value as any})} options={['Annual', 'Sick', 'Casual', 'Maternity', 'Study', 'Unpaid'].map(t => ({value: t, label: t}))} />
               <Input label="Status" disabled value="Pending" />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <Input label="Start Date" type="date" required value={leaveFormData.startDate} onChange={e => setLeaveFormData({...leaveFormData, startDate: e.target.value})} />
               <Input label="End Date" type="date" required value={leaveFormData.endDate} onChange={e => setLeaveFormData({...leaveFormData, endDate: e.target.value})} />
            </div>
            <Input label="Reason" required value={leaveFormData.reason} onChange={e => setLeaveFormData({...leaveFormData, reason: e.target.value})} />
            <div className="flex justify-end gap-3 pt-4">
               <Button type="button" variant="ghost" onClick={() => setIsLeaveModalOpen(false)}>Cancel</Button>
               <Button type="submit">Submit Request</Button>
            </div>
         </form>
      </Modal>

      {/* Vacancy Modal */}
      <Modal isOpen={isVacancyModalOpen} onClose={() => setIsVacancyModalOpen(false)} title="Job Posting">
         <form onSubmit={handleVacancySubmit} className="space-y-4 p-2">
            <Input label="Job Title" required value={vacancyFormData.title} onChange={e => setVacancyFormData({...vacancyFormData, title: e.target.value})} />
            <div className="grid grid-cols-2 gap-4">
               <Input label="Department" required value={vacancyFormData.department} onChange={e => setVacancyFormData({...vacancyFormData, department: e.target.value})} />
               <Select label="Type" value={vacancyFormData.type} onChange={e => setVacancyFormData({...vacancyFormData, type: e.target.value as any})} options={['Full-time', 'Part-time', 'Contract'].map(t => ({value: t, label: t}))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <Input label="Closing Date" type="date" required value={vacancyFormData.closingDate} onChange={e => setVacancyFormData({...vacancyFormData, closingDate: e.target.value})} />
               <Select label="Status" value={vacancyFormData.status} onChange={e => setVacancyFormData({...vacancyFormData, status: e.target.value as any})} options={['Open', 'Closed', 'Draft'].map(t => ({value: t, label: t}))} />
            </div>
            <div className="space-y-1">
               <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Description</label>
               <textarea className="w-full border rounded-xl p-3 text-sm" rows={3} value={vacancyFormData.description} onChange={e => setVacancyFormData({...vacancyFormData, description: e.target.value})}></textarea>
            </div>
            <div className="flex justify-end gap-3 pt-4">
               <Button type="button" variant="ghost" onClick={() => setIsVacancyModalOpen(false)}>Cancel</Button>
               <Button type="submit">Post Vacancy</Button>
            </div>
         </form>
      </Modal>

      {/* Payroll Confirmation Modal */}
      <Modal isOpen={isPayrollModalOpen} onClose={() => setIsPayrollModalOpen(false)} title="Confirm Payroll Run">
         <div className="space-y-6 p-4 text-center">
            <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
               <DollarSign size={40} />
            </div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white">Process {payrollMonth} Salaries?</h3>
            <p className="text-sm text-gray-500">This will generate <strong className="text-indigo-600">{activeEmployees.length}</strong> transactions totaling <strong className="text-indigo-600">${stats.totalSalary.toLocaleString()}</strong> in the Finance ledger.</p>
            <div className="flex justify-center gap-4 pt-4">
               <Button variant="ghost" onClick={() => setIsPayrollModalOpen(false)} className="rounded-xl px-8">Cancel</Button>
               <Button onClick={runPayroll} className="rounded-xl px-10 bg-indigo-600 text-white font-black uppercase tracking-widest shadow-lg">Confirm & Pay</Button>
            </div>
         </div>
      </Modal>

    </div>
  );
};
