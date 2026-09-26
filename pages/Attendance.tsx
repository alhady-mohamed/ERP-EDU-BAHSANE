import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useData } from '../services/dataService';
import { AttendanceRecord, Student } from '../types';
import { Button, Input, Modal, Select } from '../components/ui';
import { 
  Plus, Search, Upload, FileText, AlertCircle, 
  Download, ChevronDown, Calendar, FilterX, 
  Trash2, ShieldCheck, ClipboardCheck, ShieldAlert, FileSpreadsheet,
  FileBadge, Database, CheckCircle2, Timer, 
  UserCheck, Users, 
  TableProperties, Zap, FileDown,
  CheckSquare, CheckCircle, XCircle, Clock
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export const Attendance = () => {
  const { 
    attendance, students, faculties, classes,
    addAttendance, updateAttendance, requestDeletion, calculateStudentLevel,
    theme, t, universityInfo
  } = useData();

  const isRTL = theme?.language === 'ar';
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // Advanced Filter States
  const [filterFaculty, setFilterFaculty] = useState('All');
  const [filterProgram, setFilterProgram] = useState('All');
  const [filterYear, setFilterYear] = useState('All');
  const [filterSemester, setFilterSemester] = useState('All');
  const [filterClass, setFilterClass] = useState('All');

  // Add Attendance Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [formData, setFormData] = useState<Partial<AttendanceRecord>>({
    studentId: '',
    date: new Date().toISOString().split('T')[0],
    status: 'Present'
  });

  // Deletion states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [attendanceToDelete, setAttendanceToDelete] = useState<{id: string, name: string} | null>(null);
  const [deleteReason, setDeleteReason] = useState('');

  // Bulk Import States
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importStep, setImportStep] = useState<'input' | 'preview'>('input');
  const [importText, setImportText] = useState('');
  const [parsedAttendance, setParsedAttendance] = useState<{
    valid: boolean;
    data?: Partial<AttendanceRecord>;
    raw: string;
    message?: string;
    studentName?: string;
    studentIdDisplay?: string;
  }[]>([]);

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // --- DERIVED DATA ---
  const filteredAttendance = useMemo(() => {
    return attendance.filter(record => {
      const student = students.find(s => s.id === record.studentId);
      if (!student) return false;

      const studentLevel = calculateStudentLevel(student);

      const nameMatch = !searchTerm || 
        `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId.toLowerCase().includes(searchTerm.toLowerCase());
      
      const dateMatch = record.date === selectedDate;
      const facultyMatch = filterFaculty === 'All' || student.faculty === filterFaculty;
      const programMatch = filterProgram === 'All' || student.program === filterProgram;
      const yearMatch = filterYear === 'All' || studentLevel.year.toString() === filterYear;
      const semesterMatch = filterSemester === 'All' || studentLevel.semester.toString() === filterSemester;

      // Class Filter Logic
      const classMatch = filterClass === 'All' || (() => {
          const targetClass = classes.find(c => c.id === filterClass);
          return targetClass ? targetClass.studentIds.includes(student.id) : false;
      })();

      return nameMatch && dateMatch && facultyMatch && programMatch && yearMatch && semesterMatch && classMatch;
    });
  }, [attendance, students, selectedDate, searchTerm, filterFaculty, filterProgram, filterYear, filterSemester, filterClass, classes, calculateStudentLevel]);

  const stats = useMemo(() => {
    const total = filteredAttendance.length;
    if (total === 0) return { present: 0, absent: 0, late: 0, excused: 0, rate: '0.0' };
    const present = filteredAttendance.filter(a => a.status === 'Present').length;
    const absent = filteredAttendance.filter(a => a.status === 'Absent').length;
    const late = filteredAttendance.filter(a => a.status === 'Late').length;
    const excused = filteredAttendance.filter(a => a.status === 'Excused').length;
    return { present, absent, late, excused, rate: ((present / total) * 100).toFixed(1) };
  }, [filteredAttendance]);

  const studentsForDropdown = useMemo(() => {
    if (!selectedClassId) return students;
    const cls = classes.find(c => c.id === selectedClassId);
    return cls ? students.filter(s => cls.studentIds.includes(s.id)) : students;
  }, [students, classes, selectedClassId]);

  const getStatusLabel = (status: AttendanceRecord['status']) => {
    switch (status) {
      case 'Present': return t('statusPresent');
      case 'Absent': return t('statusAbsent');
      case 'Late': return t('statusLate');
      case 'Excused': return t('statusExcused');
      default: return status;
    }
  };

  // --- HANDLERS ---
  const handleOpenAdd = () => {
    setSelectedClassId('');
    setFormData({
        studentId: '',
        date: selectedDate,
        status: 'Present'
    });
    setIsAddModalOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.studentId && formData.date && formData.status) {
        addAttendance({
            id: crypto.randomUUID(),
            studentId: formData.studentId,
            date: formData.date,
            status: formData.status as any
        });
        setIsAddModalOpen(false);
    }
  };

  const handleDeleteRequest = (recordId: string, studentName: string, date: string) => {
    setAttendanceToDelete({ id: recordId, name: `${studentName} (${date})` });
    setDeleteReason('');
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (attendanceToDelete && deleteReason) {
      requestDeletion({
        entityType: 'Attendance',
        entityId: attendanceToDelete.id,
        entityName: attendanceToDelete.name,
        reason: deleteReason
      });
      setIsDeleteModalOpen(false);
      setAttendanceToDelete(null);
    }
  };

  const handleExportCSV = () => {
    const headers = isRTL
      ? ['التاريخ', 'رقم القيد', 'اسم الطالب', 'الكلية', 'البرنامج', 'السنة', 'الفصل', 'حالة الحضور']
      : ['Date', 'Student ID', 'Student Name', 'Faculty', 'Program', 'Year', 'Semester', 'Status'];
    const rows = filteredAttendance.map(record => {
      const student = students.find(s => s.id === record.studentId);
      const lvl = student ? calculateStudentLevel(student) : null;
      return [
        record.date,
        `"${student?.studentId || 'N/A'}"`,
        `"${student ? `${student.firstName} ${student.lastName}` : 'Unknown'}"`,
        `"${student?.faculty || 'N/A'}"`,
        `"${student?.program || 'N/A'}"`,
        lvl?.year || 'N/A',
        lvl?.semester || 'N/A',
        getStatusLabel(record.status)
      ];
    });
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Attendance_Audit_${selectedDate}.csv`;
    link.click();
    setIsExportMenuOpen(false);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF('landscape');
    const primary: [number, number, number] = [30, 64, 175];
    doc.setFillColor(primary[0], primary[1], primary[2]);
    doc.rect(0, 0, 297, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22); doc.setFont("helvetica", "bold");
    const instName = (universityInfo?.name && universityInfo.name !== 'University Name') ? universityInfo.name.toUpperCase() : "EDUBAHSANE UNIVERSITY";
    doc.text(`${instName} - PRESENCE AUDIT`, 14, 20);
    doc.setFontSize(10); doc.setFont("helvetica", "normal");
    doc.text(`Official Audit Log | Target Date: ${selectedDate} | Count: ${filteredAttendance.length}`, 14, 30);
    doc.setTextColor(0, 0, 0);

    autoTable(doc, {
      startY: 50,
      head: [['Date', 'Student ID', 'Full Name', 'Faculty', 'Program', 'Status']],
      body: filteredAttendance.map(record => {
        const student = students.find(s => s.id === record.studentId);
        return [
          record.date,
          student?.studentId || 'N/A',
          student ? `${student.firstName} ${student.lastName}` : 'Unknown',
          student?.faculty || 'N/A',
          student?.program || 'N/A',
          record.status
        ];
      }),
      theme: 'grid',
      headStyles: { fillColor: primary }
    });

    doc.save(`Presence_Report_${selectedDate}.pdf`);
    setIsExportMenuOpen(false);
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
      if (!line.trim() || line.toLowerCase().startsWith('date,student id')) return null;
      const parts = line.split(/[,\t]/).map(s => s.trim().replace(/^["']|["']$/g, ''));
      if (parts.length < 2) {
        return { 
          valid: false, 
          raw: line, 
          message: isRTL ? 'رقم القيد والحالة مطلوبان' : 'Registry ID and Status required' 
        };
      }
      
      let date, studentIdStr, statusStr;
      if (parts.length >= 3) {
        [date, studentIdStr, statusStr] = parts;
      } else {
        date = selectedDate;
        [studentIdStr, statusStr] = parts;
      }

      let status: AttendanceRecord['status'] | undefined;
      const sLower = statusStr.toLowerCase();
      if (sLower === 'present' || statusStr === 'حاضر' || sLower === 'jooga') status = 'Present';
      else if (sLower === 'absent' || statusStr === 'غائب' || sLower === 'maqan') status = 'Absent';
      else if (sLower === 'late' || statusStr === 'متأخر' || sLower === 'soo daahay') status = 'Late';
      else if (sLower === 'excused' || statusStr === 'معذور' || sLower === 'cudurdaar leh') status = 'Excused';
      else {
        return { 
          valid: false, 
          raw: line, 
          message: isRTL ? `حالة غير صحيحة: "${statusStr}"` : `Invalid status: "${statusStr}"` 
        };
      }
      
      const studentMatch = students.find(s => s.studentId.toLowerCase() === studentIdStr.toLowerCase());
      if (!studentMatch) {
        return { 
          valid: false, 
          raw: line, 
          message: isRTL ? `رقم القيد "${studentIdStr}" غير مسجل في النظام` : `Student ID "${studentIdStr}" not in registry`, 
          studentIdDisplay: studentIdStr 
        };
      }
      
      return {
        valid: true,
        studentName: `${studentMatch.firstName} ${studentMatch.lastName}`,
        studentIdDisplay: studentMatch.studentId,
        data: { date: date || selectedDate, studentId: studentMatch.id, status },
        raw: line
      };
    }).filter(Boolean) as any[];

    setParsedAttendance(results);
    setImportStep('preview');
  };

  const confirmImport = () => {
    parsedAttendance.filter(p => p.valid).forEach(p => {
      const existing = attendance.find(a => a.date === p.data?.date && a.studentId === p.data?.studentId);
      if (existing) {
        updateAttendance({ ...existing, status: p.data?.status || 'Present' });
      } else {
        addAttendance({ ...p.data, id: crypto.randomUUID() } as AttendanceRecord);
      }
    });
    setIsImportModalOpen(false);
    setImportText('');
    setParsedAttendance([]);
    setImportStep('input');
  };

  const downloadAttendanceTemplate = () => {
    const headers = "Date,Student ID,Status";
    const example = `${selectedDate},UNI-2024-0001,Present\n${selectedDate},UNI-2024-0002,Absent\n${selectedDate},UNI-2024-0003,Late`;
    const blob = new Blob([`${headers}\n${example}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'attendance_registry_template.csv';
    link.click();
  };

  const getStatusIcon = (status: AttendanceRecord['status']) => {
    switch (status) {
      case 'Present': return <CheckCircle className="text-emerald-500 shrink-0" size={16} />;
      case 'Absent': return <XCircle className="text-rose-500 shrink-0" size={16} />;
      case 'Late': return <Clock className="text-amber-500 shrink-0" size={16} />;
      case 'Excused': return <CheckSquare className="text-indigo-500 shrink-0" size={16} />;
    }
  };

  const getStatusColorClass = (status: AttendanceRecord['status']) => {
    switch (status) {
      case 'Present': return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800';
      case 'Absent': return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-800';
      case 'Late': return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800';
      case 'Excused': return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-800';
    }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={`space-y-6 pb-20 animate-in fade-in duration-500 ${isRTL ? 'text-right' : 'text-left'}`}>
      {/* Dynamic Master Header */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div className="flex items-center gap-4">
           <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl shadow-inner shrink-0">
              <ClipboardCheck size={32} />
           </div>
           <div>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{t('institutionalAttendance')}</h2>
              <p className="text-sm text-gray-500 font-medium italic">{t('attendanceSubtitle')}</p>
           </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 sm:gap-4 w-full xl:w-auto">
          <div className="flex bg-gray-50 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-inner">
             <button onClick={() => setIsImportModalOpen(true)} className="flex items-center justify-center sm:justify-start gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:bg-white dark:hover:bg-slate-800 transition-all group">
                <TableProperties size={16} className="group-hover:rotate-12 transition-transform" /> {t('bulkSyncAttendance')}
             </button>
             <div className="hidden sm:block w-px h-8 bg-gray-200 dark:bg-slate-700 mx-1"></div>
             <div className="sm:hidden h-px w-full bg-gray-200 dark:bg-slate-700 my-1"></div>
             <div className="relative">
                <button onClick={() => setIsExportMenuOpen(!isExportMenuOpen)} className="flex items-center justify-center sm:justify-start gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:bg-white dark:hover:bg-slate-800 transition-all">
                   <Download size={16} /> {t('registryExport')} <ChevronDown size={14} className={isExportMenuOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
                </button>
                {isExportMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsExportMenuOpen(false)}></div>
                    <div className={`absolute ${isRTL ? 'left-0' : 'right-0'} mt-3 w-64 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl z-20 border border-gray-100 dark:border-slate-700 p-2 overflow-hidden animate-in fade-in zoom-in-95 duration-300`}>
                       <div className={`px-4 py-3 text-[9px] font-black text-gray-400 uppercase tracking-widest border-b dark:border-slate-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                         {t('institutionalAuditFormats')}
                       </div>
                       <button onClick={handleExportCSV} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-4 py-3 text-sm flex items-center gap-3 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-colors group`}>
                          <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-lg group-hover:scale-110 transition-transform shrink-0"><FileText size={18}/></div>
                          <div className="flex flex-col"><span className="font-black text-xs">{t('dailyCsv')}</span><span className="text-[9px] text-gray-400 uppercase font-bold tracking-tight">{t('excelCompatible')}</span></div>
                       </button>
                       <button onClick={handleExportPDF} className={`w-full ${isRTL ? 'text-right' : 'text-left'} px-4 py-3 text-sm flex items-center gap-3 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors group`}>
                          <div className="p-2 bg-rose-100 dark:bg-rose-900/30 text-rose-600 rounded-lg group-hover:scale-110 transition-transform shrink-0"><FileBadge size={18}/></div>
                          <div className="flex flex-col"><span className="font-black text-xs">{t('registryPdf')}</span><span className="text-[9px] text-gray-400 uppercase font-bold tracking-tight">{t('officialAuditLog')}</span></div>
                       </button>
                    </div>
                  </>
                )}
             </div>
          </div>

          <div className="flex items-center bg-white dark:bg-slate-900 px-4 py-2.5 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm gap-3">
             <Calendar size={18} className="text-indigo-600 shrink-0" />
             <input 
                type="date" 
                className="bg-transparent text-sm font-black uppercase outline-none dark:text-white"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
             />
          </div>

          <Button onClick={handleOpenAdd} className="h-12 px-8 rounded-2xl shadow-xl shadow-indigo-500/20 font-black uppercase text-[10px] tracking-widest bg-indigo-600 hover:bg-indigo-700 transition-all active:scale-95 shrink-0 flex items-center gap-2">
            <Plus size={20} /> {t('logPresence')}
          </Button>
        </div>
      </div>

      {/* Analytics Gauge Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 animate-in slide-in-from-top-4 duration-700">
         <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex items-center gap-5">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 rounded-2xl shrink-0"><UserCheck size={28}/></div>
            <div>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('presenceRateMetric')}</p>
               <p className="text-3xl font-black text-emerald-600">{stats.rate}%</p>
            </div>
         </div>
         <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex items-center gap-5">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded-2xl shrink-0"><Users size={28}/></div>
            <div>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('presentToday')}</p>
               <p className="text-3xl font-black text-blue-600">{stats.present}</p>
            </div>
         </div>
         <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex items-center gap-5">
            <div className="p-4 bg-rose-50 dark:bg-rose-900/30 text-rose-600 rounded-2xl shrink-0"><FilterX size={28}/></div>
            <div>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('absentCount')}</p>
               <p className="text-3xl font-black text-rose-600">{stats.absent}</p>
            </div>
         </div>
         <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex items-center gap-5">
            <div className="p-4 bg-amber-50 dark:bg-amber-900/30 text-amber-600 rounded-2xl shrink-0"><Timer size={28}/></div>
            <div>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('lateArrivals')}</p>
               <p className="text-3xl font-black text-amber-600">{stats.late}</p>
            </div>
         </div>
         <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex items-center gap-5">
            <div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl shrink-0"><CheckSquare size={28}/></div>
            <div>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('excusedCount')}</p>
               <p className="text-3xl font-black text-indigo-600">{stats.excused}</p>
            </div>
         </div>
      </div>

      {/* Registry Table with Search & Filtering */}
      <div className="space-y-6">
         <div className="bg-gray-50 dark:bg-slate-900/50 p-3 rounded-[1.5rem] border border-gray-100 dark:border-slate-800 flex flex-wrap items-center gap-3 shadow-inner">
            <div className="relative flex-1 min-w-[240px] group">
               <Search className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors pointer-events-none`} size={20} />
               <input 
                  ref={searchInputRef}
                  type="text" 
                  placeholder={t('searchAttendancePlaceholder')} 
                  className={`w-full ${isRTL ? 'pr-12 pl-6 text-right' : 'pl-12 pr-6 text-left'} py-3.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-sm`}
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
               />
            </div>
            
            {/* Filters */}
            <div className="flex flex-wrap gap-2">
               <select className="px-4 py-3.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-black uppercase text-gray-500 focus:ring-2 focus:ring-indigo-500/50 outline-none cursor-pointer" value={filterClass} onChange={e => setFilterClass(e.target.value)}>
                  <option value="All">{t('allCohorts')}</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
               </select>
               <select className="px-4 py-3.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-black uppercase text-gray-500 focus:ring-2 focus:ring-indigo-500/50 outline-none cursor-pointer" value={filterFaculty} onChange={e => setFilterFaculty(e.target.value)}>
                  <option value="All">{t('allFacultiesAttendance')}</option>
                  {faculties.map(f => <option key={f.id} value={f.name}>{f.name}</option>)}
               </select>
               <select className="px-4 py-3.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-black uppercase text-gray-500 focus:ring-2 focus:ring-indigo-500/50 outline-none cursor-pointer" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
                  <option value="All">{t('allYearsAttendance')}</option>
                  {[1,2,3,4].map(y => <option key={y} value={y}>{t('yearN').replace('{n}', y.toString())}</option>)}
               </select>
            </div>
         </div>

         <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
               <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                  <thead className="bg-gray-50/50 dark:bg-slate-700/30 text-gray-500 font-bold text-[10px] uppercase tracking-[0.2em]">
                     <tr>
                        <th className={`px-8 py-5 ${isRTL ? 'text-right' : 'text-left'}`}>{t('studentIdentityHeader')}</th>
                        <th className={`px-6 py-5 ${isRTL ? 'text-right' : 'text-left'}`}>{t('academicPlacementHeader')}</th>
                        <th className="px-6 py-5 text-center">{t('statusCheckHeader')}</th>
                        <th className={`px-6 py-5 ${isRTL ? 'text-left pl-10' : 'text-right pr-10'}`}>{t('administrative')}</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                     {filteredAttendance.map(record => {
                        const student = students.find(s => s.id === record.studentId);
                        if (!student) return null;
                        const level = calculateStudentLevel(student);
                        return (
                           <tr key={record.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/20 group transition-colors">
                              <td className="px-8 py-5">
                                 <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center font-black text-sm border border-indigo-100 dark:border-indigo-800 shrink-0">
                                       {student.firstName[0]}{student.lastName[0]}
                                    </div>
                                    <div>
                                       <p className="font-black text-sm text-gray-900 dark:text-white leading-tight">{student.firstName} {student.lastName}</p>
                                       <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-tighter mt-0.5">{student.studentId}</p>
                                    </div>
                                 </div>
                              </td>
                              <td className="px-6 py-5">
                                 <div>
                                    <p className="text-xs font-bold text-gray-700 dark:text-gray-300">{student.faculty}</p>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">
                                      {student.program} • {t('yearN').replace('{n}', level.year.toString())} {t('semester')} {level.semester}
                                    </p>
                                 </div>
                              </td>
                              <td className="px-6 py-5 text-center">
                                 <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border shadow-sm ${getStatusColorClass(record.status)}`}>
                                    {getStatusIcon(record.status)}
                                    <span>{getStatusLabel(record.status)}</span>
                                 </span>
                              </td>
                              <td className={`px-6 py-5 ${isRTL ? 'text-left pl-10' : 'text-right pr-10'}`}>
                                 <button 
                                   onClick={() => handleDeleteRequest(record.id, `${student.firstName} ${student.lastName}`, record.date)} 
                                   className="p-2.5 text-gray-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                   title={t('abortPurgeButton')}
                                 >
                                    <Trash2 size={18}/>
                                 </button>
                              </td>
                           </tr>
                        );
                     })}
                     {filteredAttendance.length === 0 && (
                        <tr>
                           <td colSpan={4} className="py-32 text-center opacity-40">
                              <Search size={48} className="mx-auto mb-4 text-gray-400" />
                              <p className="text-sm font-black uppercase tracking-widest text-gray-500">{t('noAttendanceRecordsFound')}</p>
                           </td>
                        </tr>
                     )}
                  </tbody>
               </table>
            </div>
         </div>
      </div>

      {/* ADD ATTENDANCE MODAL */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title={t('logStudentPresenceTitle')}>
        <div dir={isRTL ? 'rtl' : 'ltr'} className={isRTL ? 'text-right' : 'text-left'}>
          <form onSubmit={handleAddSubmit} className="space-y-6 p-2">
             <div className="space-y-4">
                <Select 
                    label={t('filterByClassOptional')} 
                    value={selectedClassId} 
                    onChange={e => {
                        setSelectedClassId(e.target.value);
                        setFormData(prev => ({...prev, studentId: ''}));
                    }} 
                    options={[
                        {value: '', label: t('allStudentsOption')}, 
                        ...classes.map(c => ({value: c.id, label: c.name}))
                    ]} 
                />
                <Select 
                    label={t('selectStudentLabel')} 
                    required 
                    value={formData.studentId} 
                    onChange={e => setFormData({...formData, studentId: e.target.value})} 
                    options={[
                        {value: '', label: t('selectStudentPromptAttendance')}, 
                        ...studentsForDropdown.map(s => ({value: s.id, label: `${s.firstName} ${s.lastName} (${s.studentId})`}))
                    ]} 
                />
                <Input 
                    label={t('dateLabel')} 
                    type="date" 
                    required 
                    value={formData.date} 
                    onChange={e => setFormData({...formData, date: e.target.value})} 
                />
                <Select 
                    label={t('statusLabel')} 
                    required 
                    value={formData.status} 
                    onChange={e => setFormData({...formData, status: e.target.value as any})} 
                    options={[
                        {value: 'Present', label: t('statusPresent')},
                        {value: 'Absent', label: t('statusAbsent')},
                        {value: 'Late', label: t('statusLate')},
                        {value: 'Excused', label: t('statusExcused')}
                    ]} 
                />
             </div>
             <div className={`flex justify-end gap-3 pt-6 border-t dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)} className="rounded-xl px-10 h-12 text-[10px] font-black uppercase text-gray-400">
                  {t('abort')}
                </Button>
                <Button type="submit" className="h-12 px-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest shadow-2xl shadow-indigo-600/20">
                  {t('saveRecord')}
                </Button>
             </div>
          </form>
        </div>
      </Modal>

      {/* Security Deletion Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title={t('purgeAttendanceTitle')}>
         <div dir={isRTL ? 'rtl' : 'ltr'} className={isRTL ? 'text-right' : 'text-left'}>
           <form onSubmit={confirmDeleteRequest} className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="bg-rose-50 dark:bg-rose-900/20 p-6 rounded-[1.5rem] border border-rose-100 dark:border-rose-900/30 flex items-start gap-5">
                 <ShieldAlert className="text-rose-600 shrink-0 mt-0.5" size={28} />
                 <div>
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-rose-700 dark:text-rose-400 mb-1">
                      {t('authorizationSequenceRequired')}
                    </h4>
                    <p className="text-xs text-rose-800 dark:text-rose-200 font-medium leading-relaxed">
                       {t('purgeAttendanceDesc')} <span className="font-black text-rose-950 dark:text-rose-100">"{attendanceToDelete?.name}"</span>. {t('purgeAttendanceImmutable')}
                    </p>
                 </div>
              </div>
              <div className="space-y-1.5 px-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('purgeJustificationLabel')}</label>
                  <textarea 
                    required 
                    className="w-full h-32 px-5 py-4 border-2 border-gray-100 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-900 text-sm focus:ring-8 focus:ring-rose-500/5 outline-none transition-all shadow-inner" 
                    placeholder={t('purgeReasonPlaceholderText')} 
                    value={deleteReason} 
                    onChange={e => setDeleteReason(e.target.value)} 
                  />
              </div>
              <div className={`flex justify-end gap-3 pt-6 border-t dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
                 <Button type="button" variant="ghost" onClick={() => setIsDeleteModalOpen(false)} className="rounded-xl px-10 h-12 text-[10px] font-black uppercase text-gray-400">
                   {t('abortPurgeButton')}
                 </Button>
                 <Button type="submit" className="h-12 px-12 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-rose-600/20 transition-all active:scale-95">
                   {t('authorizePurgeButton')}
                 </Button>
              </div>
           </form>
         </div>
      </Modal>

      {/* Bulk Import Modal */}
      <Modal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} title={t('massAttendanceSyncTitle')} size="xl">
          <div dir={isRTL ? 'rtl' : 'ltr'} className={`space-y-6 p-2 animate-in fade-in zoom-in-95 duration-300 ${isRTL ? 'text-right' : 'text-left'}`}>
             <div className="flex items-center space-x-6 rtl:space-x-reverse border-b dark:border-slate-700 pb-6">
                 <div className={`flex items-center gap-3 ${importStep === 'input' ? 'text-indigo-600 font-black' : 'text-gray-400'}`}>
                     <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black ${importStep === 'input' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-100 dark:bg-slate-800'}`}>1</div>
                     <span className="text-[11px] font-black uppercase tracking-widest">{t('importMatrixStepTitle')}</span>
                 </div>
                 <div className="h-px w-12 bg-gray-200 dark:border-slate-700"></div>
                 <div className={`flex items-center gap-3 ${importStep === 'preview' ? 'text-indigo-600 font-black' : 'text-gray-400'}`}>
                     <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black ${importStep === 'preview' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-100 dark:bg-slate-800'}`}>2</div>
                     <span className="text-[11px] font-black uppercase tracking-widest">{t('registryAuditStepTitle')}</span>
                 </div>
             </div>

             {importStep === 'input' ? (
                <div className="space-y-8">
                   <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-indigo-50 dark:bg-indigo-900/10 p-8 rounded-[2.5rem] border border-indigo-100 dark:border-indigo-900/30 flex flex-col justify-between relative overflow-hidden shadow-inner">
                         <div className="z-10">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm text-indigo-600 shrink-0"><FileSpreadsheet size={32} /></div>
                              <h4 className="text-[10px] font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-widest">{t('matrixProtocolTitle')}</h4>
                            </div>
                            <p className="text-sm text-indigo-800 dark:text-indigo-200 leading-relaxed font-medium mb-6">
                              {t('attendanceMatrixFormatDesc')}
                            </p>
                         </div>
                         <button onClick={downloadAttendanceTemplate} className="z-10 inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all active:scale-95 group w-fit">
                           <FileDown size={20} className="group-hover:translate-y-0.5 transition-transform" /> {t('downloadTemplateBtn')}
                         </button>
                         <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} p-8 opacity-5 pointer-events-none transition-transform group-hover:scale-110`}>
                           <Database size={200} />
                         </div>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center group hover:border-blue-400 transition-all cursor-pointer relative overflow-hidden">
                         <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl shadow-sm mb-4 group-hover:scale-110 transition-transform"><Upload size={48} className="text-blue-500" /></div>
                         <p className="text-[11px] text-gray-400 font-black uppercase tracking-widest mb-6">{t('dropRegistryFilePromptAttendance')}</p>
                         <label className="cursor-pointer relative z-10">
                           <span className="bg-white dark:bg-slate-800 px-10 py-3.5 rounded-2xl border-2 dark:border-slate-700 text-[10px] font-black uppercase tracking-widest hover:shadow-2xl hover:border-blue-50 transition-all shadow-sm">
                             {t('selectCsvFileBtn')}
                           </span>
                           <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} />
                         </label>
                      </div>
                   </div>
                   <textarea 
                     dir="ltr"
                     className="w-full h-64 p-6 text-xs font-mono border-2 border-gray-100 dark:border-slate-700 rounded-[2.5rem] bg-white dark:bg-slate-950 shadow-inner outline-none focus:ring-8 focus:ring-blue-500/5 transition-all text-left" 
                     placeholder="2024-05-20, UNI-2024-0001, Present" 
                     value={importText} 
                     onChange={e => setImportText(e.target.value)} 
                   />
                   <div className="flex justify-between items-center pt-6 border-t dark:border-slate-700">
                      <button onClick={() => setImportText('')} className="text-rose-600 font-black uppercase text-[10px] tracking-widest hover:underline group flex items-center gap-2">
                        <Trash2 size={16} className="group-hover:rotate-12 transition-transform" /> {t('clearMatrixBtn')}
                      </button>
                      <Button onClick={parseImportData} disabled={!importText.trim()} className="h-14 px-12 rounded-2xl bg-blue-600 text-white font-black uppercase text-[11px] tracking-[0.2em] shadow-2xl shadow-blue-500/30 transition-all active:scale-95 flex items-center gap-3">
                        <ShieldCheck size={24} /> {t('auditRegistryBoardBtn')}
                      </Button>
                   </div>
                </div>
             ) : (
                <div className="space-y-6">
                   <div className="max-h-[400px] overflow-auto border-2 border-gray-100 dark:border-slate-700 rounded-[2.5rem] bg-gray-50/30 dark:bg-slate-900/30 shadow-inner">
                      <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                         <thead className="bg-white dark:bg-slate-800 sticky top-0 border-b dark:border-slate-700 z-10">
                            <tr>
                              <th className={`px-8 py-5 text-gray-400 font-black uppercase text-[9px] tracking-widest w-24 ${isRTL ? 'text-right' : 'text-left'}`}>{t('auditColHeader')}</th>
                              <th className={`px-8 py-5 text-gray-400 font-black uppercase text-[9px] tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{t('attendanceRecordColHeader')}</th>
                              <th className={`px-8 py-5 text-gray-400 font-black uppercase text-[9px] tracking-widest ${isRTL ? 'text-left' : 'text-right'}`}>{t('verdictColHeader')}</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                            {parsedAttendance.map((item, i) => (
                               <tr key={i} className={item.valid ? 'hover:bg-white dark:hover:bg-slate-800/50' : 'bg-rose-50/50 dark:bg-rose-900/10'}>
                                  <td className="px-8 py-6">{item.valid ? <CheckCircle2 size={24} className="text-green-500" /> : <AlertCircle size={24} className="text-rose-500" />}</td>
                                  <td className="px-8 py-6">
                                    <div className="flex flex-col">
                                      <span className={`font-black uppercase text-sm ${item.valid ? 'text-gray-900 dark:text-white' : 'text-rose-600'}`}>
                                        {item.studentName || (isRTL ? 'طالب غير محدد' : 'Unknown Student')}
                                      </span>
                                      <span className="text-[10px] font-mono text-gray-400 font-bold uppercase tracking-tighter" dir="ltr">
                                        {item.studentIdDisplay} • {item.data?.date} • {getStatusLabel(item.data?.status)}
                                      </span>
                                    </div>
                                  </td>
                                  <td className={`px-8 py-6 ${isRTL ? 'text-left' : 'text-right'}`}>
                                    {item.valid ? (
                                      <span className="text-[10px] font-black uppercase text-green-600 bg-green-50 px-4 py-1 rounded-full border border-green-100 dark:bg-green-900/20 dark:border-green-800">
                                        {t('verifiedBadge')}
                                      </span>
                                    ) : (
                                      <span className="text-[10px] font-bold text-rose-600 italic">{item.message}</span>
                                    )}
                                  </td>
                               </tr>
                            ))}
                         </tbody>
                      </table>
                   </div>
                   <div className="flex justify-between items-center pt-8 border-t dark:border-slate-700">
                      <Button variant="secondary" onClick={() => setImportStep('input')} className="rounded-2xl px-10 h-14 font-black uppercase text-[10px] tracking-widest transition-all">
                        {t('backToBoardBtn')}
                      </Button>
                      <Button onClick={confirmImport} disabled={parsedAttendance.filter(p => p.valid).length === 0} className="h-14 px-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[11px] tracking-[0.2em] shadow-2xl shadow-indigo-600/30 transition-all active:scale-95 flex items-center gap-3">
                        <Zap size={24} /> {t('commitVerifiedRecordsBtn')} ({parsedAttendance.filter(p => p.valid).length})
                      </Button>
                   </div>
                </div>
             )}
          </div>
      </Modal>
    </div>
  );
};
