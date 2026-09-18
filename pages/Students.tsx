
import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../services/dataService';
import { Student, BehaviorRecord, SchoolClass } from '../types';
import { Button, Input, Modal, Select } from '../components/ui';
import { 
  Plus, Pencil, Trash2, Search, Eye, Filter, Download, ChevronDown, ChevronLeft, ChevronRight, 
  FileText, Upload, Database, ShieldCheck, CheckCircle2, AlertCircle, 
  Zap, FileSpreadsheet, Fingerprint, GraduationCap, ClipboardCheck, 
  MessageCircle, Smile, Frown, Calendar, Clock, UserCheck, 
  FileBadge, FileType, Printer, History as TimelineIcon, ShieldAlert,
  FileDown, Presentation
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export const Students = () => {
  const { 
    students, addStudent, updateStudent, requestDeletion, faculties, instructors, 
    calculateStudentLevel, behaviorRecords, addBehaviorRecord, deleteBehaviorRecord, 
    examResults, exams, classes, updateClass
  } = useData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFaculty, setFilterFaculty] = useState('All');
  const [filterProgram, setFilterProgram] = useState('All');
  const [filterClass, setFilterClass] = useState('All');
  
  // Behavior Modal
  const [isAddingBehavior, setIsAddingBehavior] = useState(false);
  const [behaviorFormData, setBehaviorFormData] = useState<Partial<BehaviorRecord>>({
    date: new Date().toISOString().split('T')[0],
    time: '12:00',
    type: 'Positive',
    description: '',
    reporter: ''
  });

  // Delete Modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [deleteReason, setDeleteReason] = useState('');

  // Import Modal
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importStep, setImportStep] = useState<'input' | 'preview'>('input');
  const [importText, setImportText] = useState('');
  const [parsedImportResults, setParsedImportResults] = useState<any[]>([]);

  // Export Menu
  const [isDossierExportOpen, setIsDossierExportOpen] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Form State
  const [selectedClassId, setSelectedClassId] = useState('');
  const [formData, setFormData] = useState<Partial<Student>>({
    firstName: '', lastName: '', email: '', faculty: '', program: '', 
    enrollmentDate: new Date().toISOString().split('T')[0], 
    status: 'Active', tuitionFee: 0, year: 1, semester: 1
  });

  const STATUS_OPTIONS = [
    { value: 'Active', label: 'Active' },
    { value: 'Suspended', label: 'Suspended' },
    { value: 'Dismissed', label: 'Dismissed' },
    { value: 'On Academic Leave', label: 'On Academic Leave' },
    { value: 'Completed', label: 'Completed' },
    { value: 'Graduated', label: 'Graduated' }
  ];

  const staffOptions = instructors.map(i => ({ value: `${i.firstName} ${i.lastName}`, label: `Prof. ${i.lastName}` }));

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchesSearch = 
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.studentId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFaculty = filterFaculty === 'All' || s.faculty === filterFaculty;
      const matchesProgram = filterProgram === 'All' || s.program === filterProgram;
      let matchesClass = true;
      if (filterClass !== 'All') {
          const cls = classes.find(c => c.id === filterClass);
          matchesClass = !!cls && cls.studentIds.includes(s.id);
      }
      return matchesSearch && matchesFaculty && matchesProgram && matchesClass;
    });
  }, [students, searchTerm, filterFaculty, filterProgram, filterClass, classes]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterFaculty, filterProgram, filterClass]);

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const paginatedStudents = useMemo(() => {
    return filteredStudents.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredStudents, currentPage]);

  const uniqueFaculties = useMemo(() => {
    const uniqueMap = new Map();
    faculties.forEach(f => {
      if (!uniqueMap.has(f.name)) {
        uniqueMap.set(f.name, f);
      }
    });
    return Array.from(uniqueMap.values());
  }, [faculties]);

  const availableProgramsForForm = useMemo(() => {
    if (!formData.faculty) return [];
    return faculties.find(f => f.name === formData.faculty)?.programs || [];
  }, [formData.faculty, faculties]);

  // Filter available classes based on selected Faculty and Program in the form
  const availableClassesForForm = useMemo(() => {
    return classes.filter(c => {
      const matchFaculty = !formData.faculty || c.faculty === formData.faculty;
      const matchProgram = !formData.program || c.program === formData.program;
      return matchFaculty && matchProgram;
    });
  }, [classes, formData.faculty, formData.program]);

  const availableProgramsForFilter = useMemo(() => {
    if (filterFaculty === 'All') {
       const progs = new Set<string>();
       faculties.forEach(f => f.programs.forEach(p => progs.add(p.name)));
       return Array.from(progs).sort();
    }
    return faculties.find(f => f.name === filterFaculty)?.programs.map(p => p.name) || [];
  }, [filterFaculty, faculties]);

  const availableClassesForFilter = useMemo(() => {
    let filtered = classes;
    if (filterFaculty !== 'All') filtered = filtered.filter(c => c.faculty === filterFaculty);
    if (filterProgram !== 'All') filtered = filtered.filter(c => c.program === filterProgram);
    return filtered;
  }, [classes, filterFaculty, filterProgram]);

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Suspended': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'Dismissed': return 'bg-rose-50 text-rose-600 border-rose-100';
      case 'Completed': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Graduated': return 'bg-purple-50 text-purple-600 border-purple-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  const getStudentAnalytics = (student: Student) => {
    const level = calculateStudentLevel(student);
    const results = examResults.filter(r => r.studentId === student.id);
    const detailedResults = results.map(r => {
      const examDef = exams.find(e => e.id === r.examId);
      const total = examDef?.totalMarks || 100;
      const percentage = (r.score / total) * 100;
      let gp = 0;
      if (percentage >= 90) gp = 4.0;
      else if (percentage >= 80) gp = 3.5;
      else if (percentage >= 70) gp = 3.0;
      else if (percentage >= 60) gp = 2.5;
      else if (percentage >= 50) gp = 2.0;
      
      return {
        id: r.id,
        examName: examDef?.subject || 'Unknown Exam',
        courseCode: examDef?.subject.substring(0, 3).toUpperCase() || 'GEN',
        score: r.score,
        total,
        gp,
        status: percentage >= 50 ? 'PASS' : 'FAIL'
      };
    });

    const totalGP = detailedResults.reduce((acc, curr) => acc + curr.gp, 0);
    const gpa = detailedResults.length > 0 ? (totalGP / detailedResults.length).toFixed(2) : '0.00';
    
    const records = behaviorRecords.filter(b => b.studentId === student.id);

    return { level, gpa, detailedResults, behaviorRecords: records };
  };

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setSelectedClassId('');
    setFormData({ 
        firstName: '', lastName: '', email: '', faculty: '', program: '', 
        enrollmentDate: new Date().toISOString().split('T')[0], 
        status: 'Active', tuitionFee: 0, year: 1, semester: 1 
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData(student);
    const currentClass = classes.find(c => c.studentIds.includes(student.id));
    setSelectedClassId(currentClass ? currentClass.id : '');
    setIsModalOpen(true);
  };

  const handleDeleteRequest = (student: Student) => {
    setStudentToDelete(student);
    setDeleteReason('');
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentToDelete && deleteReason) {
        requestDeletion({
            entityType: 'Student',
            entityId: studentToDelete.id,
            entityName: `${studentToDelete.firstName} ${studentToDelete.lastName}`,
            reason: deleteReason
        });
        setIsDeleteModalOpen(false);
        setStudentToDelete(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = crypto.randomUUID();
    const studentData = { 
      ...formData, 
      id: editingStudent ? editingStudent.id : newId, 
      studentId: editingStudent ? editingStudent.studentId : `UNI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`, 
      enrollmentYear: new Date(formData.enrollmentDate!).getFullYear().toString(),
      status: formData.status || 'Active'
    } as Student;
    
    if (editingStudent) {
        updateStudent(studentData);
        // Manage class linking on edit
        const oldClass = classes.find(c => c.studentIds.includes(editingStudent.id));
        if (selectedClassId) {
            if (oldClass && oldClass.id !== selectedClassId) {
                updateClass({ ...oldClass, studentIds: oldClass.studentIds.filter(id => id !== editingStudent.id) });
            }
            if (!oldClass || oldClass.id !== selectedClassId) {
                const newClass = classes.find(c => c.id === selectedClassId);
                if (newClass) {
                    updateClass({ ...newClass, studentIds: [...newClass.studentIds, editingStudent.id] });
                }
            }
        } else if (oldClass) {
            updateClass({ ...oldClass, studentIds: oldClass.studentIds.filter(id => id !== editingStudent.id) });
        }
    } else {
        addStudent(studentData);
        // Link to class if selected during creation
        if (selectedClassId) {
          const cls = classes.find(c => c.id === selectedClassId);
          if (cls) {
            updateClass({
              ...cls,
              studentIds: [...cls.studentIds, newId]
            });
          }
        }
    }
    setIsModalOpen(false);
  };

  const handleUpdateStatusQuickly = (status: Student['status']) => {
    if (viewingStudent) {
        const updated = { ...viewingStudent, status };
        updateStudent(updated);
        setViewingStudent(updated);
    }
  };

  const handleAddBehavior = (e: React.FormEvent) => {
    e.preventDefault();
    if (viewingStudent) {
        addBehaviorRecord({
            ...behaviorFormData,
            id: crypto.randomUUID(),
            studentId: viewingStudent.id
        } as BehaviorRecord);
        setIsAddingBehavior(false);
    }
  };

  const confirmImport = () => {
    parsedImportResults.filter(p => p.valid).forEach(p => {
        const enrollmentYear = new Date(p.data.enrollmentDate || new Date()).getFullYear().toString();
        const studentId = `UNI-${enrollmentYear}-${Math.floor(1000 + Math.random() * 9000)}`;
        addStudent({
            ...p.data,
            id: crypto.randomUUID(),
            studentId: studentId,
            enrollmentYear: enrollmentYear,
        } as Student);
    });
    setIsImportModalOpen(false);
    setImportText('');
    setParsedImportResults([]);
    setImportStep('input');
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Faculty', 'Program', 'Year', 'Semester', 'Status', 'Fee'];
    const rows = filteredStudents.map(s => [
      `"${s.studentId}"`,
      `"${s.firstName}"`,
      `"${s.lastName}"`,
      `"${s.email}"`,
      `"${s.faculty}"`,
      `"${s.program}"`,
      s.year,
      s.semester,
      s.status,
      s.tuitionFee
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Student_Registry_${new Date().toISOString().split('T')[0]}.csv`;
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
    doc.text("INSTITUTIONAL STUDENT REGISTRY", 14, 20);
    doc.setFontSize(10); doc.setFont("helvetica", "normal");
    doc.text(`Official Audit Log | Generated: ${new Date().toLocaleString()}`, 14, 30);
    doc.setTextColor(0, 0, 0);

    autoTable(doc, {
      startY: 50,
      head: [['ID', 'Name', 'Email', 'Faculty', 'Program', 'Level', 'Status']],
      body: filteredStudents.map(s => [
        s.studentId,
        `${s.firstName} ${s.lastName}`,
        s.email,
        s.faculty,
        s.program,
        `Y${s.year} S${s.semester}`,
        s.status
      ]),
      theme: 'grid',
      headStyles: { fillColor: primary }
    });

    doc.save(`Student_Registry_${new Date().toISOString().split('T')[0]}.pdf`);
    setIsExportMenuOpen(false);
  };

  const exportStudentDossierPDF = (student: Student, stats: any) => {
    const doc = new jsPDF();
    doc.setFillColor(30, 64, 175);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text(student.firstName + ' ' + student.lastName, 14, 20);
    doc.setFontSize(10);
    doc.text(`ID: ${student.studentId} | Faculty: ${student.faculty}`, 14, 30);
    
    doc.setTextColor(0,0,0);
    doc.text("Academic Transcript", 14, 50);
    
    const body = stats.detailedResults.map((r: any) => [r.examName, r.score + '/' + r.total, r.status]);
    autoTable(doc, {
        startY: 55,
        head: [['Assessment', 'Score', 'Status']],
        body,
        theme: 'grid',
        headStyles: { fillColor: [30, 64, 175] }
    });
    
    doc.save(`Dossier_${student.studentId}.pdf`);
  };

  const exportStudentDossierWord = (student: Student, stats: any) => {
    // Placeholder for word export logic
    alert("Word export simulation: Dossier_" + student.studentId + ".doc downloaded.");
  };

  // Helper to sync Year/Semester when class is chosen
  const handleClassSelection = (clsId: string) => {
    setSelectedClassId(clsId);
    const cls = classes.find(c => c.id === clsId);
    if (cls) {
      setFormData(prev => ({
        ...prev,
        faculty: cls.faculty,
        program: cls.program,
        year: cls.year,
        semester: cls.semester
      }));
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div className="flex items-center gap-4">
           <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl shadow-inner">
              <GraduationCap size={32} />
           </div>
           <div>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Student Registry</h2>
              <p className="text-sm text-gray-500 font-medium italic">Manage enrollment, academic records and behavior</p>
           </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 sm:gap-4 w-full xl:w-auto">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center bg-gray-50 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-inner w-full sm:w-auto">
             <button onClick={() => { setImportStep('input'); setIsImportModalOpen(true); }} className="flex items-center justify-center sm:justify-start gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm transition-all group">
                <FileSpreadsheet size={16} className="group-hover:rotate-12 transition-transform" /> Bulk Sync
             </button>
             <div className="hidden sm:block w-px h-8 bg-gray-200 dark:bg-slate-700 mx-1"></div><div className="sm:hidden h-px w-full bg-gray-200 dark:bg-slate-700 my-1"></div>
             <div className="relative">
                <button onClick={() => setIsExportMenuOpen(!isExportMenuOpen)} className="flex items-center justify-center sm:justify-start gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:bg-white dark:hover:bg-slate-800 transition-all ml-[40px]">
                   <Download size={16} /> Registry Export <ChevronDown size={14} className={isExportMenuOpen ? 'rotate-180' : ''} />
                </button>
                {isExportMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsExportMenuOpen(false)}></div>
                    <div className="absolute right-0 mt-3 w-64 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl z-20 border border-gray-100 dark:border-slate-700 p-2 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                       <div className="px-4 py-3 text-[9px] font-black text-gray-400 uppercase tracking-widest border-b dark:border-slate-700 mb-1">Institutional Audit Formats</div>
                       <button onClick={handleExportCSV} className="w-full text-left px-4 py-3 text-sm flex items-center gap-3 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-colors group">
                          <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-lg group-hover:scale-110 transition-transform"><FileText size={18}/></div>
                          <div className="flex flex-col"><span className="font-black text-xs">Registry CSV</span><span className="text-[9px] text-gray-400 uppercase font-bold tracking-tight">Excel Compatible</span></div>
                       </button>
                       <button onClick={handleExportPDF} className="w-full text-left px-4 py-3 text-sm flex items-center gap-3 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors group">
                          <div className="p-2 bg-rose-100 dark:bg-rose-900/30 text-rose-600 rounded-lg group-hover:scale-110 transition-transform"><FileBadge size={18}/></div>
                          <div className="flex flex-col"><span className="font-black text-xs">Registry PDF</span><span className="text-[9px] text-gray-400 uppercase font-bold tracking-tight">Official Audit log</span></div>
                       </button>
                    </div>
                  </>
                )}
             </div>
          </div>

          <div className="relative group w-full sm:w-64 transition-all duration-300">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
             <input 
                type="text" 
                placeholder="Search students..." 
                className="w-full pl-12 pr-6 py-3 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-sm"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
             />
          </div>

          <Button onClick={handleOpenAdd} className="h-12 px-8 rounded-2xl shadow-xl shadow-indigo-500/20 font-black uppercase text-[10px] tracking-widest bg-indigo-600 hover:bg-indigo-700 transition-all active:scale-95 shrink-0">
            <Plus size={20} className="mr-2" /> New Admission
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-[1.5rem] border border-gray-100 dark:border-slate-700 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in duration-300">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest px-1">Filter by Faculty</label>
          <select 
             value={filterFaculty} 
             onChange={e => { setFilterFaculty(e.target.value); setFilterProgram('All'); setFilterClass('All'); }} 
             className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-sm font-semibold text-gray-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-inner"
          >
            <option value="All">All Faculties</option>
            {uniqueFaculties.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest px-1">Filter by Program</label>
          <select 
             value={filterProgram} 
             onChange={e => { setFilterProgram(e.target.value); setFilterClass('All'); }} 
             className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-sm font-semibold text-gray-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-inner"
          >
            <option value="All">All Programs</option>
            {availableProgramsForFilter.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest px-1">Filter by Class</label>
          <select 
             value={filterClass} 
             onChange={e => setFilterClass(e.target.value)} 
             className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-sm font-semibold text-gray-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-inner"
          >
            <option value="All">All Classes</option>
            {availableClassesForFilter.map(c => <option key={c.id} value={c.id}>{c.name} (Y{c.year}-S{c.semester})</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 dark:bg-slate-700/30 text-gray-500 font-bold text-[10px] uppercase tracking-[0.2em]">
              <tr>
                <th className="px-8 py-5">Registry ID</th>
                <th className="px-6 py-5">Identity</th>
                <th className="px-6 py-5 text-center">Cycle</th>
                <th className="px-6 py-5 text-center">GPA</th>
                <th className="px-6 py-5 text-center">Semester Fee</th>
                <th className="px-6 py-5 text-center">Status</th>
                <th className="px-6 py-5 text-right pr-10">Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {paginatedStudents.map((student) => {
                const stats = getStudentAnalytics(student);
                return (
                  <tr key={student.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/20 group transition-colors cursor-pointer" onClick={() => setViewingStudent(student)}>
                    <td className="px-8 py-5"><span className="text-[10px] font-mono font-black text-gray-400">{student.studentId}</span></td>
                    <td className="px-6 py-5">
                      <div>
                        <p className="font-black text-sm text-gray-900 dark:text-white leading-tight">{student.firstName} {student.lastName}</p>
                        <p className="text-[9px] font-bold text-gray-400 uppercase mt-0.5">{student.program}</p>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center"><span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">Y{stats.level.year} S{stats.level.semester}</span></td>
                    <td className="px-6 py-5 text-center"><span className={`text-sm font-black tabular-nums ${parseFloat(stats.gpa) >= 3 ? 'text-emerald-600' : parseFloat(stats.gpa) >= 2 ? 'text-amber-600' : 'text-rose-600'}`}>{stats.gpa}</span></td>
                    <td className="px-6 py-5 text-center"><span className="text-sm font-black text-gray-700 dark:text-gray-300 tabular-nums">${(student.tuitionFee || 0).toLocaleString()}</span></td>
                    <td className="px-6 py-5 text-center"><span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${getStatusStyles(student.status)}`}>{student.status}</span></td>
                    <td className="px-6 py-5 text-right pr-6 space-x-1" onClick={e => e.stopPropagation()}>
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={() => setViewingStudent(student)} className="p-2.5 text-gray-400 hover:text-indigo-600 transition-all"><Eye size={18}/></button>
                         <button onClick={() => handleOpenEdit(student)} className="p-2.5 text-gray-400 hover:text-blue-600 transition-all"><Pencil size={18}/></button>
                         <button onClick={() => handleDeleteRequest(student)} className="p-2.5 text-gray-400 hover:text-rose-600 transition-all"><Trash2 size={18}/></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8 mb-4">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-gray-900 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-[11px] font-black uppercase text-gray-500 tracking-[0.2em] px-4">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-gray-900 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ADMISSION MODAL */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingStudent ? "Update Academic Dossier" : "New Student Admission"}>
        <form onSubmit={handleSubmit} className="space-y-6">
           <div className="grid grid-cols-2 gap-4">
              <Input label="First Name" required value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} />
              <Input label="Last Name" required value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
           </div>
           <Input label="Email Address" type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
           <div className="grid grid-cols-2 gap-4">
              <Select label="Faculty" required value={formData.faculty} onChange={e => setFormData({...formData, faculty: e.target.value, program: ''})} options={[{value:'', label:'Select...'}, ...uniqueFaculties.map(f => ({value: f.name, label: f.name}))]} />
              <Select label="Program" required disabled={!formData.faculty} value={formData.program} onChange={e => setFormData({...formData, program: e.target.value})} options={[{value:'', label:'Select...'}, ...availableProgramsForForm.map(p => ({value: p.name, label: p.name}))]} />
           </div>
           <div className="grid grid-cols-2 gap-4">
              <Input label="Enrollment Date" type="date" required value={formData.enrollmentDate} onChange={e => setFormData({...formData, enrollmentDate: e.target.value})} />
              <Input label="Semester Tuition Fee ($)" type="number" required value={formData.tuitionFee === undefined ? '' : formData.tuitionFee} onChange={e => setFormData({...formData, tuitionFee: e.target.value ? parseFloat(e.target.value) : 0})} />
           </div>
           
           <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                 <Presentation size={14} className="text-indigo-600" /> {editingStudent ? 'Update Class Cohort' : 'Assign Class Cohort'}
              </label>
              <div className="relative">
                 <Select 
                    value={selectedClassId} 
                    onChange={e => handleClassSelection(e.target.value)} 
                    options={[
                       { value: '', label: 'No Cohort Assigned' },
                       ...availableClassesForForm.map(c => ({ value: c.id, label: `${c.name} (Year ${c.year} - Sem ${c.semester})` }))
                    ]} 
                    className="mb-0 font-bold"
                 />
                 {selectedClassId && <p className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Linked</p>}
              </div>
              <p className="text-[9px] font-bold text-gray-400 px-2 italic">
                 Selecting a class will automatically set the student's Faculty, Program, Year & Semester.
              </p>
           </div>
           
           {editingStudent && (
             <Select label="Status" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})} options={STATUS_OPTIONS} />
           )}

           <div className="pt-6 border-t flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="rounded-xl px-10 text-[10px] font-black uppercase text-gray-400">Abort</Button>
              <Button type="submit" className="h-12 px-12 rounded-2xl bg-blue-600 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-blue-600/20">Commit Registry</Button>
           </div>
        </form>
      </Modal>

      {/* DOSSIER MODAL (PROFILE VIEW) - ENHANCED WITH BEHAVIOR */}
      <Modal isOpen={!!viewingStudent} onClose={() => setViewingStudent(null)} title="Certified Student Dossier" size="4xl">
        {viewingStudent && (() => {
          const stats = getStudentAnalytics(viewingStudent);
          return (
            <div className="space-y-8 p-2 animate-in zoom-in-95 duration-300">
               <div className="bg-gradient-to-br from-blue-700 to-indigo-800 p-10 rounded-[2.5rem] text-white relative overflow-hidden flex flex-col md:flex-row items-center gap-10 shadow-2xl">
                  <div className="relative z-10 w-32 h-32 rounded-[2.5rem] border-4 border-white/20 bg-white/10 backdrop-blur-md flex items-center justify-center text-5xl font-black shadow-inner">
                    {viewingStudent.firstName[0]}
                  </div>
                  <div className="relative z-10 flex-1 text-center md:text-left">
                     <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-4 items-center">
                        <span className="px-4 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">#{viewingStudent.studentId}</span>
                        <div className="relative group/status">
                           <div className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10 flex items-center gap-2 ${getStatusStyles(viewingStudent.status)}`}>
                              <Fingerprint size={12} />
                              <select 
                                value={viewingStudent.status}
                                onChange={(e) => handleUpdateStatusQuickly(e.target.value as Student['status'])}
                                className="bg-transparent border-none outline-none cursor-pointer font-black text-[10px] uppercase appearance-none pr-4"
                              >
                                 {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value} className="text-gray-900">{opt.label}</option>)}
                              </select>
                              <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                           </div>
                        </div>
                     </div>
                     <h3 className="text-4xl font-black tracking-tighter leading-none mb-2">{viewingStudent.firstName} {viewingStudent.lastName}</h3>
                     <p className="text-lg font-bold text-blue-100 opacity-90">{viewingStudent.program} • Faculty of {viewingStudent.faculty}</p>
                  </div>
                  <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 pointer-events-none"><GraduationCap size={300} /></div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="p-6 bg-emerald-50 dark:bg-emerald-900/30 rounded-3xl border border-emerald-100 text-center">
                     <p className="text-[10px] font-black uppercase text-emerald-600 mb-1">GPA Index</p>
                     <p className="text-3xl font-black text-emerald-700">{stats.gpa}</p>
                  </div>
                  <div className="p-6 bg-blue-50 dark:bg-blue-900/30 rounded-3xl border border-blue-100 text-center">
                     <p className="text-[10px] font-black uppercase text-blue-600 mb-1">Active Level</p>
                     <p className="text-xl font-black text-blue-700">Y{stats.level.year} S{stats.level.semester}</p>
                  </div>
                  <div className="p-6 bg-indigo-50 dark:bg-indigo-900/30 rounded-3xl border border-indigo-100 text-center">
                     <p className="text-[10px] font-black uppercase text-indigo-600 mb-1">Financial Obligation</p>
                     <p className="text-xl font-black text-indigo-700">${(viewingStudent.tuitionFee || 0).toLocaleString()}</p>
                  </div>
                  <div className="p-6 bg-amber-50 dark:bg-amber-900/30 rounded-3xl border border-amber-100 text-center">
                     <p className="text-[10px] font-black uppercase text-amber-600 mb-1">Admitted</p>
                     <p className="text-xl font-black text-amber-700">{viewingStudent.enrollmentYear}</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* ASSESSMENT HISTORY */}
                  <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm">
                     <h4 className="text-[11px] font-black uppercase tracking-widest text-gray-400 border-b pb-3 mb-6 flex items-center gap-2"><ClipboardCheck size={16} /> Assessment History</h4>
                     <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {stats.detailedResults.map(r => (
                           <div key={r.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900/50 rounded-2xl border border-gray-100 dark:border-slate-700">
                              <div>
                                 <p className="text-sm font-black text-gray-900 dark:text-white leading-tight">{r.examName}</p>
                                 <p className="text-[10px] font-bold text-gray-400 uppercase mt-1">{r.courseCode}</p>
                              </div>
                              <div className="text-right">
                                 <p className={`text-lg font-black ${r.status === 'PASS' ? 'text-emerald-600' : 'text-rose-600'}`}>{r.score}/{r.total}</p>
                                 <p className="text-[9px] font-black uppercase text-gray-400">GP: {r.gp.toFixed(1)}</p>
                              </div>
                           </div>
                        ))}
                        {stats.detailedResults.length === 0 && <div className="py-12 text-center opacity-30 italic">No assessment data found.</div>}
                     </div>
                  </div>

                  {/* BEHAVIORAL RECORDS */}
                  <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col h-[500px]">
                     <div className="flex justify-between items-center border-b pb-3 mb-6 shrink-0">
                        <h4 className="text-[11px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2"><MessageCircle size={16} /> Behavioral Conduct Ledger</h4>
                        <button onClick={() => setIsAddingBehavior(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 text-[9px] font-black uppercase tracking-widest shadow-lg shadow-indigo-600/20 active:scale-95">
                           <Plus size={14}/> Add Audit Entry
                        </button>
                     </div>
                     
                     <div className="flex-1 overflow-y-auto pr-3 custom-scrollbar relative">
                        {/* Timeline Connector */}
                        {stats.behaviorRecords.length > 0 && (
                            <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-gray-100 dark:bg-slate-700 z-0"></div>
                        )}
                        
                        <div className="space-y-8 relative z-10">
                           {stats.behaviorRecords.map(b => (
                              <div key={b.id} className="flex gap-4 group">
                                 <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-md ${b.type === 'Positive' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                                    {b.type === 'Positive' ? <Smile size={20}/> : <Frown size={20}/>}
                                 </div>
                                 <div className={`flex-1 p-5 rounded-[1.5rem] border transition-all ${b.type === 'Positive' ? 'bg-emerald-50/10 border-emerald-100' : 'bg-rose-50/10 border-rose-100'} hover:shadow-lg`}>
                                    <div className="flex justify-between items-start mb-2">
                                       <div className="flex items-center gap-2">
                                          <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg ${b.type === 'Positive' ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
                                             {b.type} Incident
                                          </span>
                                          <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-400">
                                             <Calendar size={10} /> {b.date}
                                             {b.time && <><Clock size={10} className="ml-1" /> {b.time}</>}
                                          </div>
                                       </div>
                                       <button onClick={() => deleteBehaviorRecord(b.id)} className="p-1.5 text-gray-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                                          <Trash2 size={14}/>
                                       </button>
                                    </div>
                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 leading-relaxed italic border-l-4 border-gray-200 dark:border-slate-700 pl-4 py-1 mb-4">
                                       "{b.description}"
                                    </p>
                                    <div className="flex items-center gap-2">
                                       <div className="p-1.5 bg-white dark:bg-slate-700 rounded-lg shadow-sm">
                                          <UserCheck size={12} className="text-indigo-500" />
                                       </div>
                                       <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Reporter: {b.reporter}</span>
                                    </div>
                                 </div>
                              </div>
                           ))}
                           {stats.behaviorRecords.length === 0 && (
                              <div className="py-20 text-center">
                                 <TimelineIcon size={48} className="mx-auto mb-4 text-gray-200" />
                                 <p className="text-sm font-black uppercase tracking-widest text-gray-300">Clean Conduct Ledger</p>
                                 <p className="text-[10px] text-gray-400 italic mt-1">No behavioral events have been logged for this identity.</p>
                              </div>
                           )}
                        </div>
                     </div>
                  </div>
               </div>

               <div className="pt-8 border-t dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="relative group w-full sm:w-auto">
                    <Button 
                       onClick={() => setIsDossierExportOpen(!isDossierExportOpen)} 
                       className="w-full sm:w-auto bg-indigo-600 text-white dark:text-white rounded-2xl h-12 px-8 font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-3 transition-all hover:bg-indigo-700 hover:shadow-lg"
                    >
                       <Download size={20} /> 
                       <span>Export Dossier Detail</span> 
                       <ChevronDown size={14} className={`transition-transform duration-300 ${isDossierExportOpen ? 'rotate-180' : ''}`} />
                    </Button>
                    {isDossierExportOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setIsDossierExportOpen(false)}></div>
                        <div className="absolute left-0 bottom-[calc(100%+0.5rem)] w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl z-20 border border-gray-100 dark:border-slate-700 p-2 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
                           <div className="px-4 py-2 border-b dark:border-slate-700 mb-2">
                              <p className="text-[9px] font-black uppercase text-gray-400">Institutional Spec Formats</p>
                           </div>
                           <button onClick={() => exportStudentDossierPDF(viewingStudent, stats)} className="w-full text-left px-4 py-3 text-sm flex items-center gap-3 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors group">
                              <FileBadge size={18} className="text-rose-500" />
                              <div className="flex flex-col">
                                <span className="font-black text-xs uppercase tracking-widest text-gray-700 dark:text-gray-200">Certified PDF Dossier</span>
                                <span className="text-[8px] font-bold text-gray-400">Official Evaluation Summary</span>
                              </div>
                           </button>
                           <button onClick={() => exportStudentDossierWord(viewingStudent, stats)} className="w-full text-left px-4 py-3 text-sm flex items-center gap-3 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors group">
                              <FileType size={18} className="text-blue-500" />
                              <div className="flex flex-col">
                                <span className="font-black text-xs uppercase tracking-widest text-gray-700 dark:text-gray-200">MS Word Protocol (.doc)</span>
                                <span className="text-[8px] font-bold text-gray-400">Structured Academic Record</span>
                              </div>
                           </button>
                        </div>
                      </>
                    )}
                  </div>
                  <Button variant="ghost" onClick={() => setViewingStudent(null)} className="w-full sm:w-auto rounded-xl px-12 h-12 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-gray-900 transition-all">Dismiss Dossier</Button>
               </div>
            </div>
          );
        })()}
      </Modal>

      {/* BEHAVIORAL RECORD NEW ENTRY MODAL */}
      <Modal isOpen={isAddingBehavior} onClose={() => setIsAddingBehavior(false)} title="Log Behavioral Identity Event" size="lg">
         <form onSubmit={handleAddBehavior} className="space-y-6 p-1">
            <div className="grid grid-cols-2 gap-4">
               <Input label="Event Date" type="date" required value={behaviorFormData.date} onChange={e => setBehaviorFormData({...behaviorFormData, date: e.target.value})} />
               <Input label="Log Time" type="time" required value={behaviorFormData.time} onChange={e => setBehaviorFormData({...behaviorFormData, time: e.target.value})} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Behavior Type</label>
                  <div className="grid grid-cols-2 gap-2">
                     <button type="button" onClick={() => setBehaviorFormData({...behaviorFormData, type: 'Positive'})} className={`h-11 rounded-xl flex items-center justify-center gap-2 border-2 transition-all ${behaviorFormData.type === 'Positive' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800 text-gray-400'}`}>
                        <Smile size={18}/> <span className="text-[10px] font-black uppercase">Positive</span>
                     </button>
                     <button type="button" onClick={() => setBehaviorFormData({...behaviorFormData, type: 'Negative'})} className={`h-11 rounded-xl flex items-center justify-center gap-2 border-2 transition-all ${behaviorFormData.type === 'Negative' ? 'bg-rose-50 border-rose-500 text-rose-700' : 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800 text-gray-400'}`}>
                        <Frown size={18}/> <span className="text-[10px] font-black uppercase">Negative</span>
                     </button>
                  </div>
               </div>
               <Select label="Reporting Official" required value={behaviorFormData.reporter} onChange={e => setBehaviorFormData({...behaviorFormData, reporter: e.target.value})} options={[{value: '', label: 'Select Reporter...'}, ...staffOptions]} />
            </div>
            <div className="space-y-1.5">
               <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Detailed Case Narrative</label>
               <textarea required className="w-full h-32 p-4 text-sm font-medium border-2 border-gray-100 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-950 focus:ring-8 focus:ring-indigo-500/5 outline-none transition-all" placeholder="Describe the behavior or achievement..." value={behaviorFormData.description} onChange={e => setBehaviorFormData({...behaviorFormData, description: e.target.value})} />
            </div>
            <div className="pt-6 border-t dark:border-slate-700 flex justify-end gap-3">
               <Button type="button" variant="ghost" onClick={() => setIsAddingBehavior(false)} className="rounded-xl px-10 h-12 text-[10px] font-black uppercase text-gray-400">Abort</Button>
               <Button type="submit" className="h-12 px-12 rounded-2xl bg-indigo-600 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 transition-all">Commit Conduct Entry</Button>
            </div>
         </form>
      </Modal>

      {/* SECURITY DELETE MODAL */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Security Protocol: Data Purge Authorization">
         <form onSubmit={confirmDeleteRequest} className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
            <div className="bg-rose-50 dark:bg-rose-900/20 p-6 rounded-[1.5rem] border border-rose-100 dark:border-rose-900/30 flex items-start gap-5 shadow-inner">
               <ShieldAlert className="text-rose-600 shrink-0 mt-0.5" size={28} />
               <div>
                  <h4 className="text-[11px] font-black uppercase tracking-widest text-rose-700 dark:text-rose-400 mb-1">Authorization Protocol Required</h4>
                  <p className="text-xs text-rose-800 dark:text-rose-200 font-medium leading-relaxed">
                     You are initiating a purge for student record <span className="font-black text-rose-950 dark:text-rose-100">"{studentToDelete?.firstName} {studentToDelete?.lastName}"</span>. This action is immutable once authorized.
                  </p>
               </div>
            </div>
            <div className="space-y-1.5 px-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Purge Justification</label>
                <textarea required className="w-full h-32 px-5 py-4 border-2 border-gray-100 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-900 text-sm focus:ring-8 focus:ring-rose-500/5 outline-none transition-all shadow-inner" placeholder="Reason for removal..." value={deleteReason} onChange={e => setDeleteReason(e.target.value)} />
            </div>
            <div className="flex justify-end gap-3 pt-6 border-t dark:border-slate-700">
               <Button type="button" variant="ghost" onClick={() => setIsDeleteModalOpen(false)} className="rounded-xl px-10 h-12 text-[10px] font-black uppercase text-gray-400">Abort Purge</Button>
               <Button type="submit" className="h-12 px-12 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-rose-600/20 transition-all active:scale-95">Authorize Purge</Button>
            </div>
         </form>
      </Modal>

      {/* BULK ADMISSION MODAL */}
      <Modal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} title="Mass Registry Synchronization" size="xl">
          <div className="space-y-6 animate-in duration-500">
             {importStep === 'input' ? (
                <div className="space-y-8">
                   <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-indigo-50 dark:bg-indigo-900/10 p-8 rounded-[2.5rem] border border-indigo-100 dark:border-indigo-900/30 flex flex-col justify-between relative overflow-hidden shadow-inner">
                         <div className="z-10">
                            <div className="flex items-center gap-3 mb-4"><div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm text-indigo-600"><FileSpreadsheet size={32} /></div><h4 className="text-[10px] font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-widest">Matrix Protocol</h4></div>
                            <p className="text-sm text-indigo-800 dark:text-indigo-200 leading-relaxed font-medium mb-6">Format: FirstName, LastName, Email, Faculty, Program, Year, Semester, Fee</p>
                         </div>
                         <button onClick={() => { const h = "FName,LName,Email,Faculty,Program,Year,Semester,Fee"; const blob = new Blob([h], {type:'text/csv'}); const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = 'students_template.csv'; l.click(); }} className="z-10 inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest text-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all group active:scale-95"><FileDown size={20} className="group-hover:translate-y-0.5 transition-transform" /> Download Template</button>
                         <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none transition-transform group-hover:scale-110"><Database size={200} /></div>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center group hover:border-blue-400 transition-all cursor-pointer relative overflow-hidden">
                         <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl shadow-sm mb-4 group-hover:scale-110 transition-transform"><Upload size={48} className="text-blue-500" /></div>
                         <p className="text-[11px] text-gray-400 font-black uppercase tracking-widest mb-6">Drop registry file or browse disk</p>
                         <label className="cursor-pointer relative z-10"><span className="bg-white dark:bg-slate-800 px-10 py-3.5 rounded-2xl border-2 dark:border-slate-700 text-[10px] font-black uppercase tracking-widest hover:shadow-2xl hover:border-blue-50 transition-all shadow-sm">Select CSV File</span><input type="file" accept=".csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if(f){ const r = new FileReader(); r.onload=(ev)=>setImportText(ev.target?.result as string); r.readAsText(f); } }} /></label>
                      </div>
                   </div>
                   <textarea className="w-full h-64 p-6 text-xs font-mono border-2 border-gray-100 dark:border-slate-700 rounded-[2.5rem] bg-white dark:bg-slate-950 shadow-inner outline-none focus:ring-8 focus:ring-blue-500/5 transition-all" placeholder="John, Doe, john@university.edu, Engineering, Computer Science, 1, 1, 2500" value={importText} onChange={e => setImportText(e.target.value)} />
                   <div className="flex justify-between items-center pt-6 border-t dark:border-slate-700">
                      <button onClick={() => setImportText('')} className="text-rose-600 font-black uppercase text-[10px] tracking-widest hover:underline group flex items-center gap-2"><Trash2 size={16} className="group-hover:rotate-12 transition-transform" /> Clear Matrix</button>
                      <Button onClick={() => {
                        const lines = importText.split(/\r\n|\n/);
                        const results = lines.map(line => {
                           if (!line.trim() || line.toLowerCase().startsWith('fna')) return null;
                           const parts = line.split(/[,\t]/).map(s => s.trim());
                           if (parts.length < 5) return { valid: false, raw: line, message: 'Missing fields' };
                           const [f, l, e, fac, prog, yr, sem, fee] = parts;
                           const facMatch = faculties.find(f => f.name.toLowerCase() === fac.toLowerCase());
                           if (!facMatch) return { valid: false, raw: line, message: `Faculty "${fac}" not found` };
                           return { valid: true, data: { firstName: f, lastName: l, email: e, faculty: facMatch.name, program: prog, year: parseInt(yr)||1, semester: parseInt(sem)||1, grade: 'Undergraduate', enrollmentDate: new Date().toISOString().split('T')[0], status: 'Active', tuitionFee: parseFloat(fee)||0 }, raw: line };
                        }).filter(Boolean);
                        setParsedImportResults(results);
                        setImportStep('preview');
                      }} disabled={!importText.trim()} className="h-14 px-12 rounded-2xl bg-blue-600 text-white font-black uppercase text-[11px] tracking-[0.2em] shadow-2xl shadow-blue-500/30 transition-all active:scale-95 flex items-center gap-3"><ShieldCheck size={24} /> Audit Registry Board</Button>
                   </div>
                </div>
             ) : (
                <div className="space-y-6">
                   <div className="max-h-[400px] overflow-auto border-2 border-gray-100 dark:border-slate-700 rounded-[2.5rem] bg-gray-50/30 dark:bg-slate-900/30 shadow-inner">
                      <table className="w-full text-left">
                         <thead className="bg-white dark:bg-slate-800 sticky top-0 border-b dark:border-slate-700 z-10">
                            <tr><th className="px-8 py-5 text-gray-400 font-black uppercase text-[9px] tracking-widest w-24">Audit</th><th className="px-8 py-5 text-gray-400 font-black uppercase text-[9px] tracking-widest">Student identity</th><th className="px-8 py-5 text-gray-400 font-black uppercase text-[9px] tracking-widest text-right">Verdict</th></tr>
                         </thead>
                         <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                            {parsedImportResults.map((item, i) => (
                               <tr key={i} className={item.valid ? 'hover:bg-white dark:hover:bg-slate-800/50' : 'bg-rose-50/50 dark:bg-rose-900/10'}>
                                  <td className="px-8 py-6">{item.valid ? <CheckCircle2 size={24} className="text-green-500" /> : <AlertCircle size={24} className="text-rose-500" />}</td>
                                  <td className="px-8 py-6"><div className="flex flex-col"><span className={`font-black uppercase text-sm ${item.valid ? 'text-gray-900 dark:text-white' : 'text-rose-600'}`}>{item.data?.firstName} {item.data?.lastName}</span><span className="text-[10px] font-mono text-gray-400 font-bold uppercase tracking-tighter">{item.data?.email} • {item.data?.program}</span></div></td>
                                  <td className="px-8 py-6 text-right">{item.valid ? (<span className="text-[10px] font-black uppercase text-green-600 bg-green-50 px-4 py-1 rounded-full border border-green-100">Verified</span>) : (<span className="text-[10px] font-bold text-rose-600 italic">{item.message}</span>)}</td>
                               </tr>
                            ))}
                         </tbody>
                      </table>
                   </div>
                   <div className="flex justify-between items-center pt-8 border-t dark:border-slate-700">
                      <Button variant="secondary" onClick={() => setImportStep('input')} className="rounded-2xl px-10 h-14 font-black uppercase text-[10px] tracking-widest transition-all">Back to Board</Button>
                      <Button onClick={confirmImport} disabled={parsedImportResults.filter(p => p.valid).length === 0} className="h-14 px-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[11px] tracking-[0.2em] shadow-2xl shadow-indigo-600/30 transition-all active:scale-95 flex items-center gap-3"><Zap size={24} /> Commit Verified Records ({parsedImportResults.filter(p => p.valid).length})</Button>
                   </div>
                </div>
             )}
          </div>
      </Modal>
    </div>
  );
};
