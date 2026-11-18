import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useData } from '../services/dataService';
import { AttendanceRecord, Student, SchoolClass } from '../types';
import {
  Search,
  Download,
  ChevronDown,
  Calendar,
  ClipboardCheck,
  CheckCircle2,
  UserCheck,
  Users,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Layers,
  FileText,
  FileBadge,
  X,
  Upload,
  FileSpreadsheet,
  FileDown,
  AlertCircle,
  RotateCcw,
  Trash2,
  ShieldCheck,
  ArrowLeft,
  Zap
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Memoized Individual Row for high-performance rendering (0ms lag on button clicks)
interface StudentRowProps {
  student: Student;
  studentClass: string;
  currentStatus?: 'Present' | 'Absent' | 'Excused' | 'Late';
  onSetStatus: (studentId: string, status: 'Present' | 'Absent' | 'Excused') => void;
  isRTL: boolean;
}

const StudentRow = React.memo<StudentRowProps>(({
  student,
  studentClass,
  currentStatus,
  onSetStatus
}) => {
  const isPresent = currentStatus === 'Present';
  const isAbsent = currentStatus === 'Absent';
  const isExcused = currentStatus === 'Excused' || currentStatus === 'Late';
  const firstInitial = student.firstName?.[0] || 'S';
  const lastInitial = student.lastName?.[0] || '';

  return (
    <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-700/25 transition-colors group">
      {/* STUDENT NAME */}
      <td className="px-5 sm:px-7 py-3.5 text-start">
        <div className="flex items-center gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs shrink-0 select-none border transition-colors ${
              isPresent
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300'
                : isAbsent
                ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300'
                : isExcused
                ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300'
                : 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200/70 dark:border-indigo-800/60 text-[var(--color-primary)] dark:text-indigo-400'
            }`}
          >
            {firstInitial}
            {lastInitial}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm text-slate-900 dark:text-white tracking-tight truncate max-w-xs">
              {student.firstName} {student.lastName}
            </p>
            <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate max-w-xs">
              {student.faculty || student.program || 'Academic Registry'}
            </p>
          </div>
        </div>
      </td>

      {/* ID */}
      <td className="px-5 py-3.5 text-start whitespace-nowrap">
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700/70 font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
          {student.studentId}
        </span>
      </td>

      {/* CLASS */}
      <td className="px-5 py-3.5 text-start whitespace-nowrap">
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/50 dark:border-indigo-800/40 text-xs font-bold text-[var(--color-primary)] dark:text-indigo-300">
          {studentClass}
        </span>
      </td>

      {/* STATUS ACTION */}
      <td className="px-5 sm:px-7 py-3.5">
        <div className="flex items-center justify-center sm:justify-end">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => onSetStatus(student.id, 'Present')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                isPresent
                  ? 'bg-emerald-600 text-white shadow-xs shadow-emerald-600/30'
                  : 'text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
              }`}
            >
              <CheckCircle2 size={14} />
              <span>Present</span>
            </button>

            <button
              type="button"
              onClick={() => onSetStatus(student.id, 'Absent')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                isAbsent
                  ? 'bg-rose-600 text-white shadow-xs shadow-rose-600/30'
                  : 'text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40'
              }`}
            >
              <XCircle size={14} />
              <span>Absent</span>
            </button>

            <button
              type="button"
              onClick={() => onSetStatus(student.id, 'Excused')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                isExcused
                  ? 'bg-amber-500 text-white shadow-xs shadow-amber-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40'
              }`}
            >
              <Clock size={14} />
              <span>Excused</span>
            </button>
          </div>
        </div>
      </td>
    </tr>
  );
});

StudentRow.displayName = 'StudentRow';

export const Attendance = () => {
  const {
    attendance,
    students,
    classes,
    addAttendance,
    updateAttendance,
    theme,
    t,
    universityInfo
  } = useData();

  const isRTL = theme?.language === 'ar';
  const isSomali = theme?.language === 'so';

  // Bulk Import popup modal state
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);

  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedClassId, setSelectedClassId] = useState<string>(() => classes[0]?.id || 'All');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Present' | 'Absent' | 'Excused' | 'Unmarked'>('All');
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 50;

  // Immediate optimistic status override map (0ms UI feedback when clicking Present/Absent/Excused)
  const [optimisticOverrides, setOptimisticOverrides] = useState<
    Map<string, 'Present' | 'Absent' | 'Excused' | 'Late'>
  >(new Map());

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Synchronize default class when classes are loaded
  useEffect(() => {
    if (classes.length > 0 && selectedClassId === 'All' && classes[0]?.id) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  // Clear optimistic overrides when date or class changes
  useEffect(() => {
    setOptimisticOverrides(new Map());
    setCurrentPage(1);
  }, [selectedDate, selectedClassId]);

  // Bulk Import States
  const [importStep, setImportStep] = useState<'input' | 'preview'>('input');
  const [importText, setImportText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [importToast, setImportToast] = useState<string | null>(null);
  const [parsedAttendance, setParsedAttendance] = useState<
    {
      rowNumber: number;
      valid: boolean;
      data?: Partial<AttendanceRecord>;
      raw: string;
      message?: string;
      studentName?: string;
      studentIdDisplay?: string;
    }[]
  >([]);

  // Keyboard shortcuts: Ctrl/Cmd+K for search, Escape to close Bulk Import popup
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && isBulkImportOpen) {
        setIsBulkImportOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBulkImportOpen]);

  // Pre-index student class names into an O(1) Map
  const studentClassMap = useMemo(() => {
    const map = new Map<string, string>();
    classes.forEach(c => {
      c.studentIds?.forEach(id => {
        map.set(id, c.name);
      });
    });
    return map;
  }, [classes]);

  const getStudentClassName = useCallback(
    (student: Student): string => {
      const fromMap = studentClassMap.get(student.id);
      if (fromMap) return fromMap;
      if (student.grade && student.grade !== 'Undergraduate') return student.grade;
      return `${student.faculty ? student.faculty.substring(0, 3).toUpperCase() : 'CLS'}-Yr${student.year || 1}`;
    },
    [studentClassMap]
  );

  // Currently selected class object
  const currentClass = useMemo<SchoolClass | undefined>(() => {
    if (!selectedClassId || selectedClassId === 'All') return undefined;
    return classes.find(c => c.id === selectedClassId);
  }, [classes, selectedClassId]);

  // Students belonging to the currently selected class (without search/status filter)
  const classRosterStudents = useMemo(() => {
    if (!selectedClassId || selectedClassId === 'All') return students;
    const cls = classes.find(c => c.id === selectedClassId);
    if (!cls) return students;
    if (cls.studentIds && cls.studentIds.length > 0) {
      const idSet = new Set(cls.studentIds);
      return students.filter(s => idSet.has(s.id));
    }
    const matched = students.filter(s => s.faculty === cls.faculty && s.program === cls.program);
    return matched.length > 0 ? matched : students;
  }, [students, classes, selectedClassId]);

  // Pre-index attendance records for the selected date into an O(1) Map
  const attendanceMapForDate = useMemo(() => {
    const map = new Map<string, AttendanceRecord>();
    for (let i = 0; i < attendance.length; i++) {
      const rec = attendance[i];
      if (rec.date === selectedDate) {
        map.set(rec.studentId, rec);
      }
    }
    return map;
  }, [attendance, selectedDate]);

  // Filter students by selected class, search term, and status filter
  const displayedStudents = useMemo(() => {
    let list = classRosterStudents;

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      list = list.filter(
        s =>
          `${s.firstName} ${s.lastName}`.toLowerCase().includes(term) ||
          (s.studentId || '').toLowerCase().includes(term)
      );
    }

    if (statusFilter !== 'All') {
      list = list.filter(s => {
        const opt = optimisticOverrides.get(s.id);
        const current = opt || attendanceMapForDate.get(s.id)?.status;
        if (statusFilter === 'Unmarked') return !current;
        if (statusFilter === 'Excused') return current === 'Excused' || current === 'Late';
        return current === statusFilter;
      });
    }

    return list;
  }, [classRosterStudents, searchTerm, statusFilter, optimisticOverrides, attendanceMapForDate]);

  // Attendance stats computed on the class roster (single pass)
  const stats = useMemo(() => {
    const total = displayedStudents.length;
    let present = 0;
    let absent = 0;
    let excused = 0;
    let unmarked = 0;

    for (let i = 0; i < displayedStudents.length; i++) {
      const s = displayedStudents[i];
      const opt = optimisticOverrides.get(s.id);
      const current = opt || attendanceMapForDate.get(s.id)?.status;

      if (current === 'Present') present++;
      else if (current === 'Absent') absent++;
      else if (current === 'Excused' || current === 'Late') excused++;
      else unmarked++;
    }

    const rate = total > 0 ? ((present / total) * 100).toFixed(1) : '0.0';
    return { total, present, absent, excused, unmarked, rate };
  }, [displayedStudents, optimisticOverrides, attendanceMapForDate]);

  // Paginated students
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return displayedStudents.slice(start, start + pageSize);
  }, [displayedStudents, currentPage]);

  const totalPages = Math.max(1, Math.ceil(displayedStudents.length / pageSize));

  // Set individual student status with instant optimistic response
  const handleSetStatus = useCallback(
    (studentId: string, status: 'Present' | 'Absent' | 'Excused') => {
      setOptimisticOverrides(prev => {
        const next = new Map(prev);
        next.set(studentId, status);
        return next;
      });

      const existing = attendanceMapForDate.get(studentId);
      if (existing) {
        if (existing.status !== status) {
          updateAttendance({ ...existing, status });
        }
      } else {
        addAttendance({
          id: crypto.randomUUID(),
          studentId,
          date: selectedDate,
          status
        });
      }
    },
    [attendanceMapForDate, selectedDate, updateAttendance, addAttendance]
  );

  // Batch action: Mark all displayed students as Present or Absent
  const handleMarkAll = useCallback(
    (status: 'Present' | 'Absent') => {
      setOptimisticOverrides(prev => {
        const next = new Map(prev);
        displayedStudents.forEach(s => next.set(s.id, status));
        return next;
      });

      displayedStudents.forEach(student => {
        const existing = attendanceMapForDate.get(student.id);
        if (existing) {
          if (existing.status !== status) {
            updateAttendance({ ...existing, status });
          }
        } else {
          addAttendance({
            id: crypto.randomUUID(),
            studentId: student.id,
            date: selectedDate,
            status
          });
        }
      });
    },
    [displayedStudents, attendanceMapForDate, selectedDate, updateAttendance, addAttendance]
  );

  // Date navigation helpers
  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = isRTL
      ? ['التاريخ', 'رقم القيد', 'اسم الطالب', 'الفصل', 'حالة الحضور']
      : ['Date', 'Student ID', 'Student Name', 'Class', 'Status'];
    const rows = displayedStudents.map(student => {
      const opt = optimisticOverrides.get(student.id);
      const record = attendanceMapForDate.get(student.id);
      return [
        selectedDate,
        `"${student.studentId}"`,
        `"${student.firstName} ${student.lastName}"`,
        `"${getStudentClassName(student)}"`,
        opt || record?.status || 'Unmarked'
      ];
    });
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Attendance_${currentClass?.name || 'Class'}_${selectedDate}.csv`;
    link.click();
    setIsExportMenuOpen(false);
  };

  // PDF Export
  const handleExportPDF = () => {
    const doc = new jsPDF('portrait');
    const primary: [number, number, number] = [30, 64, 175];
    doc.setFillColor(primary[0], primary[1], primary[2]);
    doc.rect(0, 0, 210, 36, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    const instName =
      universityInfo?.name && universityInfo.name !== 'University Name'
        ? universityInfo.name.toUpperCase()
        : 'EDUBAHSANE UNIVERSITY';
    doc.text(`${instName}`, 14, 16);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Class: ${currentClass?.name || 'All Classes'} | Date: ${selectedDate} | Present: ${stats.present}/${stats.total} (${stats.rate}%)`,
      14,
      28
    );
    doc.setTextColor(0, 0, 0);

    autoTable(doc, {
      startY: 44,
      head: [['Student ID', 'Student Name', 'Class', 'Attendance Status']],
      body: displayedStudents.map(student => {
        const opt = optimisticOverrides.get(student.id);
        const record = attendanceMapForDate.get(student.id);
        return [
          student.studentId,
          `${student.firstName} ${student.lastName}`,
          getStudentClassName(student),
          opt || record?.status || 'Unmarked'
        ];
      }),
      theme: 'grid',
      headStyles: { fillColor: primary }
    });

    doc.save(`Attendance_${currentClass?.name || 'Class'}_${selectedDate}.pdf`);
    setIsExportMenuOpen(false);
  };

  // Download pre-formatted CSV template using current class roster
  const handleDownloadImportTemplate = () => {
    const sampleRows = classRosterStudents.slice(0, 15).map(s => {
      const existing = optimisticOverrides.get(s.id) || attendanceMapForDate.get(s.id)?.status || 'Present';
      return `${selectedDate},${s.studentId},${existing}`;
    });
    const fallbackRows = [
      `${selectedDate},UNI-2023-0001,Present`,
      `${selectedDate},UNI-2023-0002,Absent`,
      `${selectedDate},UNI-2023-0003,Excused`
    ];
    const csvBody = ['Date,StudentID,Status', ...(sampleRows.length > 0 ? sampleRows : fallbackRows)].join('\n');
    const blob = new Blob([csvBody], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Attendance_Template_${currentClass?.name || 'All'}_${selectedDate}.csv`;
    link.click();
  };

  // Quick-fill editor with current class roster
  const handleLoadClassRosterToImport = () => {
    const lines = classRosterStudents.map(s => {
      const currentStatus = optimisticOverrides.get(s.id) || attendanceMapForDate.get(s.id)?.status || 'Present';
      return `${selectedDate}, ${s.studentId}, ${currentStatus}`;
    });
    setImportText(lines.join('\n'));
    setUploadedFileName(null);
    setImportStep('input');
  };

  // Handle CSV/TXT File Upload
  const handleImportFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = ev => {
      const content = (ev.target?.result as string) || '';
      setImportText(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Bulk Import Parser
  const handleParseImport = () => {
    if (!importText.trim()) return;
    const rawLines = importText.trim().split(/\r?\n/);

    const results = rawLines
      .map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return null;

        // Skip header row if detected on first non-empty line
        if (
          index === 0 &&
          /^(date|student|id)/i.test(trimmed) &&
          /(status|state|xaalad)/i.test(trimmed)
        ) {
          return null;
        }

        const parts = trimmed.split(/[,\t;]/).map(s => s.trim().replace(/^["']|["']$/g, ''));
        if (parts.length < 2) {
          return {
            rowNumber: index + 1,
            valid: false,
            raw: line,
            message: isSomali ? 'Student ID iyo Status ayaa loo baahan yahay' : 'Registry ID and Status required'
          };
        }

        let date = selectedDate;
        let studentIdStr = parts[0];
        let statusStr = parts[1];

        if (parts.length >= 3) {
          date = parts[0] || selectedDate;
          studentIdStr = parts[1];
          statusStr = parts[2];
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return {
            rowNumber: index + 1,
            valid: false,
            raw: line,
            studentIdDisplay: studentIdStr,
            message: isSomali ? `Taariikh khaldan: "${date}" (YYYY-MM-DD)` : `Invalid date "${date}" (expected YYYY-MM-DD)`
          };
        }

        let status: AttendanceRecord['status'] | undefined;
        const sLower = statusStr.toLowerCase();
        if (sLower === 'present' || sLower === 'p' || statusStr === 'حاضر' || sLower === 'jooga') status = 'Present';
        else if (sLower === 'absent' || sLower === 'a' || statusStr === 'غائب' || sLower === 'maqan') status = 'Absent';
        else if (sLower === 'excused' || sLower === 'e' || statusStr === 'معذور' || sLower === 'cudurdaar' || sLower === 'cudurdaar leh')
          status = 'Excused';
        else if (sLower === 'late' || sLower === 'l' || sLower === 'daahay') status = 'Late';
        else {
          return {
            rowNumber: index + 1,
            valid: false,
            raw: line,
            studentIdDisplay: studentIdStr,
            message: isSomali ? `Xaalad aan sax ahayn: "${statusStr}"` : `Invalid status: "${statusStr}"`
          };
        }

        const studentMatch = students.find(
          s => (s.studentId || '').toLowerCase() === studentIdStr.toLowerCase() || s.id.toLowerCase() === studentIdStr.toLowerCase()
        );
        if (!studentMatch) {
          return {
            rowNumber: index + 1,
            valid: false,
            raw: line,
            studentIdDisplay: studentIdStr,
            message: isSomali ? `ID "${studentIdStr}" kuma jiro diiwaanka` : `Student ID "${studentIdStr}" not in registry`
          };
        }

        return {
          rowNumber: index + 1,
          valid: true,
          studentName: `${studentMatch.firstName} ${studentMatch.lastName}`,
          studentIdDisplay: studentMatch.studentId,
          data: { date, studentId: studentMatch.id, status },
          raw: line
        };
      })
      .filter(Boolean) as {
      rowNumber: number;
      valid: boolean;
      data?: Partial<AttendanceRecord>;
      raw: string;
      message?: string;
      studentName?: string;
      studentIdDisplay?: string;
    }[];

    setParsedAttendance(results);
    setImportStep('preview');
  };

  const confirmImport = () => {
    const validRows = parsedAttendance.filter(p => p.valid && p.data?.studentId && p.data?.status);
    if (validRows.length === 0) return;

    const nextOverrides = new Map(optimisticOverrides);

    validRows.forEach(p => {
      const targetDate = p.data?.date || selectedDate;
      const targetStudentId = p.data!.studentId!;
      const targetStatus = p.data!.status!;

      const existing = attendance.find(a => a.date === targetDate && a.studentId === targetStudentId);
      if (existing) {
        updateAttendance({ ...existing, status: targetStatus });
      } else {
        addAttendance({
          id: crypto.randomUUID(),
          date: targetDate,
          studentId: targetStudentId,
          status: targetStatus
        });
      }

      if (targetDate === selectedDate) {
        nextOverrides.set(targetStudentId, targetStatus);
      }
    });

    setOptimisticOverrides(nextOverrides);
    setImportText('');
    setUploadedFileName(null);
    setParsedAttendance([]);
    setImportStep('input');
    setIsBulkImportOpen(false);
    setImportToast(
      isSomali
        ? `${validRows.length} diiwaanka xaadirinta si guul leh ayaa loo kaydiyay!`
        : `${validRows.length} attendance records imported successfully!`
    );
    setTimeout(() => setImportToast(null), 4000);
  };

  const validImportCount = useMemo(() => parsedAttendance.filter(p => p.valid).length, [parsedAttendance]);
  const invalidImportCount = useMemo(() => parsedAttendance.filter(p => !p.valid).length, [parsedAttendance]);

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={`space-y-6 pb-20 animate-in fade-in duration-300 ${isRTL ? 'text-right' : 'text-left'}`}>
      {/* Import Success Toast */}
      {importToast && (
        <div className="fixed bottom-6 end-6 z-50 flex items-center gap-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-3.5 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-5 duration-300 font-bold text-xs sm:text-sm border border-slate-800 dark:border-slate-200">
          <CheckCircle2 size={18} className="text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{importToast}</span>
        </div>
      )}

      {/* 1. Unified Enterprise Header & Workspace Switcher */}
      <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm relative">
        <div className="overflow-hidden rounded-t-[2rem]">
          <div className="h-1 w-full bg-gradient-to-r from-[var(--color-primary)] via-indigo-500 to-sky-500 opacity-90" />
        </div>

        {/* Tier 1: Identity & Utility Dock */}
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-100 dark:border-slate-700/70">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-indigo-600 text-white shadow-lg shadow-[var(--color-primary)]/25 ring-1 ring-white/15 flex items-center justify-center shrink-0">
              <ClipboardCheck size={26} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                  {t('institutionalAttendance') || 'Diiwaanka Joogitaanka (Attendance)'}
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-black tabular-nums bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-600/70">
                  {stats.total}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-black tabular-nums bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/40">
                  {stats.rate}%
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {currentClass
                  ? `${currentClass.name} • ${currentClass.faculty} • ${currentClass.program}`
                  : t('attendanceSubtitle') || 'Xulo fasalka si aad si deg-deg ah ugu qaaddo xaadirinta'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs w-full lg:w-auto shrink-0">
            <button
              type="button"
              onClick={() => {
                setImportStep('input');
                setIsBulkImportOpen(true);
              }}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3.5 h-9 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                isBulkImportOpen
                  ? 'bg-[var(--color-primary)] text-white shadow-sm'
                  : 'text-[var(--color-primary)] dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'
              }`}
            >
              <Upload size={15} />
              <span>{t('bulkSyncAttendance') || (isSomali ? 'Soo Dejinta Guud' : 'Bulk Import')}</span>
            </button>

            <div className="hidden sm:block w-px h-5 bg-slate-200 dark:bg-slate-700 mx-0.5" />

            <div className="relative flex-1 sm:flex-initial">
              <button
                type="button"
                onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-3.5 h-9 rounded-lg text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:shadow-2xs transition-all cursor-pointer whitespace-nowrap"
              >
                <Download size={15} />
                <span>{t('registryExport') || 'Export'}</span>
                <ChevronDown size={13} className={`transition-transform duration-200 ${isExportMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {isExportMenuOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setIsExportMenuOpen(false)}></div>
                  <div
                    className={`absolute ${
                      isRTL ? 'left-0' : 'right-0'
                    } mt-2.5 w-60 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl z-30 border border-slate-200/80 dark:border-slate-700 p-2 overflow-hidden animate-in fade-in zoom-in-95 duration-200`}
                  >
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="w-full text-start px-3.5 py-2.5 text-xs font-bold flex items-center gap-2.5 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 rounded-xl transition-colors cursor-pointer"
                    >
                      <FileText size={16} /> <span>Export CSV (Excel)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportPDF}
                      className="w-full text-start px-3.5 py-2.5 text-xs font-bold flex items-center gap-2.5 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-700 dark:text-rose-400 rounded-xl transition-colors cursor-pointer"
                    >
                      <FileBadge size={16} /> <span>Export PDF Document</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Tier 2: Class Cohort & Date Navigation */}
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50/70 dark:bg-slate-900/40 rounded-b-[2rem] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5 flex-1 justify-between">
            <div className="flex items-center bg-white dark:bg-slate-800 px-3.5 h-10 rounded-xl border border-slate-200/90 dark:border-slate-700 shadow-2xs gap-2.5 flex-1 md:max-w-sm">
              <Layers size={16} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 shrink-0 hidden sm:inline">
                {isRTL ? 'الفصل:' : 'Class:'}
              </span>
              <select
                value={selectedClassId}
                onChange={e => setSelectedClassId(e.target.value)}
                aria-label="Dooro Fasalka (Class)"
                className="w-full bg-transparent text-xs sm:text-sm font-bold text-slate-900 dark:text-white outline-none cursor-pointer"
              >
                {classes.map(c => (
                  <option key={c.id} value={c.id} className="dark:bg-slate-900 text-slate-900 dark:text-white">
                    {c.name} ({c.studentIds?.length || 0} arday)
                  </option>
                ))}
                <option value="All" className="dark:bg-slate-900 text-slate-900 dark:text-white">
                  {isRTL ? 'جميع الفصول (الكل)' : 'All Classes (All Students)'}
                </option>
              </select>
            </div>

            <div className="flex items-center justify-between sm:justify-start bg-white dark:bg-slate-800 px-1.5 h-10 rounded-xl border border-slate-200/90 dark:border-slate-700 shadow-2xs shrink-0">
              <button
                type="button"
                onClick={handlePrevDay}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                title="Maalintii Hore (Previous Day)"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="flex items-center gap-2 px-2">
                <Calendar size={15} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                <input
                  type="date"
                  aria-label="Taariikhda (Date)"
                  className="bg-transparent text-xs font-black uppercase outline-none text-slate-900 dark:text-white cursor-pointer tabular-nums"
                  value={selectedDate}
                  onChange={e => setSelectedDate(e.target.value)}
                />
              </div>
              <button
                type="button"
                onClick={handleNextDay}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                title="Maalinta Xigta (Next Day)"
              >
                <ChevronRight size={16} />
              </button>
              <button
                type="button"
                onClick={handleToday}
                className="ms-1 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/50 text-[var(--color-primary)] dark:text-indigo-300 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors cursor-pointer"
              >
                {isRTL ? 'اليوم' : 'Today'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* DAILY ATTENDANCE REGISTER */}
          {/* 2. Class Summary & Attendance Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                statusFilter === 'All'
                  ? 'border-[var(--color-primary)]/60 ring-2 ring-[var(--color-primary)]/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {isRTL ? 'إجمالي الطلاب' : 'Ardayda Fasalka'}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1 tabular-nums">
                  {stats.total}
                </p>
              </div>
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-[var(--color-primary)] dark:text-indigo-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <Users size={22} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === 'Present' ? 'All' : 'Present')}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                statusFilter === 'Present'
                  ? 'border-emerald-500/60 ring-2 ring-emerald-500/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {isRTL ? 'حاضر' : 'Jooga (Present)'}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                  {stats.present}
                </p>
              </div>
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <CheckCircle2 size={22} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === 'Absent' ? 'All' : 'Absent')}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                statusFilter === 'Absent'
                  ? 'border-rose-500/60 ring-2 ring-rose-500/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {isRTL ? 'غائب' : 'Maqan (Absent)'}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400 mt-1 tabular-nums">
                  {stats.absent}
                </p>
              </div>
              <div className="p-3 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <XCircle size={22} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === 'Excused' ? 'All' : 'Excused')}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                statusFilter === 'Excused'
                  ? 'border-amber-500/60 ring-2 ring-amber-500/15'
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                  {isRTL ? 'معذور' : 'Cudurdaar (Excused)'}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
                  {stats.excused}
                </p>
              </div>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <Clock size={22} />
              </div>
            </button>

            <div className="col-span-2 sm:col-span-1 bg-white dark:bg-slate-800/95 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">
                    {isRTL ? 'نسبة الحضور' : 'Heerka Joogitaanka'}
                  </p>
                  <p className="text-2xl sm:text-3xl font-black text-[var(--color-primary)] dark:text-indigo-400 mt-1 tabular-nums">
                    {stats.rate}%
                  </p>
                </div>
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-[var(--color-primary)] dark:text-indigo-400 rounded-xl shrink-0">
                  <UserCheck size={22} />
                </div>
              </div>
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-700/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[var(--color-primary)] to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Number(stats.rate) || 0)}%` }}
                />
              </div>
            </div>
          </div>

          {/* 3. Class Table Toolbar: Search, Batch Actions & Filters */}
          <div className="bg-white dark:bg-slate-800/95 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3">
            <div className="flex items-center gap-2.5 flex-1">
              <div className="relative flex-1 max-w-md group">
                <Search
                  className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[var(--color-primary)] transition-colors pointer-events-none"
                  size={16}
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Raadi magaca ama ID-ga ardayga... (Ctrl+K)"
                  className="w-full h-10 ps-10 pe-9 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] outline-none transition-all"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search"
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {stats.unmarked > 0 && (
                <button
                  type="button"
                  onClick={() => setStatusFilter(statusFilter === 'Unmarked' ? 'All' : 'Unmarked')}
                  className={`hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border text-[11px] font-black uppercase tracking-wider transition-all shrink-0 tabular-nums cursor-pointer ${
                    statusFilter === 'Unmarked'
                      ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <span>{stats.unmarked} Unmarked</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 justify-start xl:justify-end">
              <button
                type="button"
                onClick={() => handleMarkAll('Present')}
                className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-wider bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50 flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                title="Kala saar dhammaan ardayda fasalka: Dhammaan Jooga"
              >
                <CheckCircle2 size={15} />
                <span>Mark All Present</span>
              </button>

              <button
                type="button"
                onClick={() => handleMarkAll('Absent')}
                className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-wider bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/50 flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                title="Kala saar dhammaan ardayda fasalka: Dhammaan Maqan"
              >
                <XCircle size={15} />
                <span>Mark All Absent</span>
              </button>

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                aria-label="Kala saar xaaladda (Status Filter)"
                className="h-10 px-3.5 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]"
              >
                <option value="All">All Statuses</option>
                <option value="Present">Present Only</option>
                <option value="Absent">Absent Only</option>
                <option value="Excused">Excused Only</option>
                <option value="Unmarked">Unmarked Only</option>
              </select>

              {(searchTerm || statusFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('All');
                  }}
                  className="h-10 px-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200/80 dark:border-rose-800/60 text-rose-600 dark:text-rose-300 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                  title={isSomali ? 'Nadiifi' : 'Reset Filters'}
                >
                  <RotateCcw size={13} />
                  <span>{isSomali ? 'Nadiifi' : 'Reset'}</span>
                </button>
              )}
            </div>
          </div>

          {/* 4. Attendance Registry Table - High Performance with Memoized Rows */}
          <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] shadow-sm border border-slate-200/80 dark:border-slate-700/80 overflow-hidden">
            <div className="px-5 sm:px-7 py-3.5 border-b border-slate-100 dark:border-slate-700/70 bg-slate-50/60 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                <Calendar size={14} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                <span>{currentClass ? currentClass.name : isRTL ? 'جميع الفصول' : 'All Classes'}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                  ·
                </span>
                <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">{selectedDate}</span>
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 tabular-nums">
                {displayedStudents.length} {isRTL ? 'طالب' : 'Students'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start">
                <thead className="bg-slate-50/90 dark:bg-slate-900/50 border-b border-slate-200/70 dark:border-slate-700/70 text-slate-500 dark:text-slate-400 font-black text-[10px] uppercase tracking-[0.15em]">
                  <tr>
                    <th className="px-5 sm:px-7 py-4 text-start">STUDENT NAME</th>
                    <th className="px-5 py-4 text-start">ID</th>
                    <th className="px-5 py-4 text-start">CLASS</th>
                    <th className="px-5 sm:px-7 py-4 text-center sm:text-end">STATUS ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {paginatedStudents.map(student => {
                    const opt = optimisticOverrides.get(student.id);
                    const record = attendanceMapForDate.get(student.id);
                    const currentStatus = opt || record?.status;
                    const studentClass = getStudentClassName(student);

                    return (
                      <StudentRow
                        key={student.id}
                        student={student}
                        studentClass={studentClass}
                        currentStatus={currentStatus}
                        onSetStatus={handleSetStatus}
                        isRTL={isRTL}
                      />
                    );
                  })}

                  {displayedStudents.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-20 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-center mx-auto mb-3">
                          <Search size={28} className="text-slate-300 dark:text-slate-600" />
                        </div>
                        <p className="text-sm font-black text-slate-600 dark:text-slate-300">
                          {searchTerm
                            ? 'Ma jiro arday la helay oo magacan ama ID-gan leh'
                            : 'Fasalkan ma lahan arday ku qoran'}
                        </p>
                        {selectedClassId !== 'All' && (
                          <button
                            type="button"
                            onClick={() => setSelectedClassId('All')}
                            className="mt-3 px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/50 text-[var(--color-primary)] dark:text-indigo-300 text-xs font-black uppercase tracking-wider hover:bg-indigo-100 transition-colors cursor-pointer"
                          >
                            Eeg Dhammaan Fasalada
                          </button>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {totalPages > 1 && (
              <div className="px-5 sm:px-7 py-4 border-t border-slate-100 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
                <span className="tabular-nums">
                  Showing {Math.min(displayedStudents.length, (currentPage - 1) * pageSize + 1)} -{' '}
                  {Math.min(displayedStudents.length, currentPage * pageSize)} of {displayedStudents.length} students
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    title="Previous Page"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="font-black text-slate-800 dark:text-slate-200 px-2 tabular-nums">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    title="Next Page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>

      {/* BULK IMPORT ATTENDANCE POPUP MODAL */}
      {isBulkImportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setIsBulkImportOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="bulk-import-modal-title"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
          >
            <div className="h-1 w-full bg-gradient-to-r from-[var(--color-primary)] via-indigo-500 to-emerald-500 opacity-90 shrink-0" />

            {/* Popup Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-700/70 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-indigo-600 text-white shadow-lg shadow-[var(--color-primary)]/20 flex items-center justify-center shrink-0">
                  <FileSpreadsheet size={22} />
                </div>
                <div className="min-w-0">
                  <h3 id="bulk-import-modal-title" className="text-base sm:text-xl font-black text-slate-900 dark:text-white tracking-tight truncate">
                    {isSomali ? 'Soo Dejinta Wadareed ee Xaadirinta (Bulk Import)' : 'Bulk Attendance Synchronization Matrix'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5 truncate">
                    {t('attendanceMatrixFormatDesc') ||
                      'Format: Date (YYYY-MM-DD), StudentID, Status (Present / Absent / Excused / Late)'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsBulkImportOpen(false)}
                aria-label={isSomali ? 'Xir' : 'Close popup'}
                className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-700 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 sm:p-7 space-y-6 overflow-y-auto flex-1">
            {importStep === 'input' ? (
              <>
                {/* Top Two-Column Cards: Template & Roster Pre-fill vs CSV File Upload */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="p-6 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/50 flex flex-col justify-between gap-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-indigo-200/70 dark:border-indigo-700/60 text-[var(--color-primary)] dark:text-indigo-300 flex items-center justify-center shadow-2xs">
                          <FileSpreadsheet size={20} />
                        </div>
                        <div>
                          <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-primary)] dark:text-indigo-300">
                            {isSomali ? 'Qaabka Faylka (CSV / Excel)' : 'Attendance Matrix Protocol'}
                          </h4>
                          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            Date, StudentID, Status · or StudentID, Status
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {isSomali
                          ? 'Soo degso template-ka CSV oo ay ku jiraan ardayda fasalka aad dooratay, ama si toos ah ugu shub liiska fasalka si aad ugu beddesho xaaladahooda.'
                          : 'Download a pre-filled CSV template for the active class cohort, or load the current roster directly into the editor below.'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleDownloadImportTemplate}
                        className="h-10 px-4 rounded-xl bg-[var(--color-primary)] hover:opacity-95 text-white text-xs font-black uppercase tracking-wider shadow-md shadow-[var(--color-primary)]/20 flex items-center gap-2 transition-all cursor-pointer"
                      >
                        <FileDown size={15} />
                        <span>{t('downloadTemplate') || (isSomali ? 'Soo Degso Template CSV' : 'Download CSV Template')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleLoadClassRosterToImport}
                        className="h-10 px-4 rounded-xl bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700/60 text-[var(--color-primary)] dark:text-indigo-300 hover:bg-indigo-100/60 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Users size={15} />
                        <span>{isSomali ? 'Ku Shub Liiska Fasalka' : 'Load Class Roster'}</span>
                      </button>
                    </div>
                  </div>

                  {/* CSV Dropzone / Upload Box */}
                  <div className="p-6 rounded-2xl bg-slate-50/80 dark:bg-slate-900/50 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-[var(--color-primary)]/50 transition-colors flex flex-col items-center justify-center text-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[var(--color-primary)] dark:text-indigo-400 flex items-center justify-center shadow-xs">
                      <Upload size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-800 dark:text-white">
                        {uploadedFileName
                          ? uploadedFileName
                          : isSomali
                          ? 'Soo geli faylka CSV ama TXT'
                          : 'Upload CSV or Tab-Separated File'}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {isSomali
                          ? 'Waxaa la oggol yahay Present, Absent, Excused, Late (ama Jooga, Maqan, Cudurdaar)'
                          : 'Supports Present, Absent, Excused, Late (EN / SO / AR)'}
                      </p>
                    </div>
                    <label className="cursor-pointer">
                      <span className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] shadow-2xs transition-all">
                        <FileText size={14} />
                        <span>{t('selectCsvFile') || (isSomali ? 'Dooro Faylka CSV' : 'Select CSV File')}</span>
                      </span>
                      <input type="file" accept=".csv,.txt" className="hidden" onChange={handleImportFileUpload} />
                    </label>
                  </div>
                </div>

                {/* Matrix Textarea Editor */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label className="font-bold text-slate-600 dark:text-slate-300">
                      {isSomali
                        ? `Xogta Xaadirinta (Taariikhda Default: ${selectedDate})`
                        : `Attendance Data Matrix (Default Date: ${selectedDate})`}
                    </label>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {importText.trim() ? importText.trim().split(/\r?\n/).length : 0}{' '}
                      {isSomali ? 'sadar' : 'lines'}
                    </span>
                  </div>
                  <textarea
                    rows={8}
                    className="w-full p-4 rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all leading-relaxed"
                    placeholder={`Date, StudentID, Status\n${selectedDate}, UNI-2023-0001, Present\n${selectedDate}, UNI-2023-0002, Absent\nUNI-2023-0003, Excused`}
                    value={importText}
                    onChange={e => setImportText(e.target.value)}
                  />
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-700/70">
                  <button
                    type="button"
                    onClick={() => {
                      setImportText('');
                      setUploadedFileName(null);
                    }}
                    disabled={!importText.trim()}
                    className="h-10 px-4 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-40 text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Trash2 size={15} />
                    <span>{isSomali ? 'Nadiifi Qoraalka' : 'Clear Matrix'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleParseImport}
                    disabled={!importText.trim()}
                    className="h-11 px-7 rounded-xl bg-[var(--color-primary)] hover:opacity-95 disabled:opacity-40 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-[var(--color-primary)]/20 flex items-center gap-2 transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ShieldCheck size={17} />
                    <span>{isSomali ? 'Hubi & Falanqee Xogta' : 'Validate & Preview Records'}</span>
                  </button>
                </div>
              </>
            ) : (
              /* Preview & Audit Step */
              <div className="space-y-5">
                {/* Summary Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {isSomali ? 'Wadarta La Baaray' : 'Total Parsed'}
                    </span>
                    <span className="text-lg font-black text-slate-900 dark:text-white tabular-nums">
                      {parsedAttendance.length}
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      {isSomali ? 'Kuwa Saxda ah (Valid)' : 'Valid Records'}
                    </span>
                    <span className="text-lg font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {validImportCount}
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/50 flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      {isSomali ? 'Khaladaadka (Invalid)' : 'Invalid / Skipped'}
                    </span>
                    <span className="text-lg font-black text-rose-700 dark:text-rose-300 tabular-nums">
                      {invalidImportCount}
                    </span>
                  </div>
                </div>

                {/* Preview Table */}
                <div className="max-h-[420px] overflow-auto rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
                  <table className="w-full text-start">
                    <thead className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200/70 dark:border-slate-700/70 sticky top-0 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3 text-start">#</th>
                        <th className="px-4 py-3 text-start">{isSomali ? 'Taariikhda' : 'Date'}</th>
                        <th className="px-4 py-3 text-start">{isSomali ? 'ID Arday' : 'Student ID'}</th>
                        <th className="px-4 py-3 text-start">{isSomali ? 'Magaca Ardayga' : 'Student Name'}</th>
                        <th className="px-4 py-3 text-start">{isSomali ? 'Xaaladda' : 'Status'}</th>
                        <th className="px-4 py-3 text-end">{isSomali ? 'Hubinta' : 'Validation'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-xs">
                      {parsedAttendance.map((p, idx) => (
                        <tr
                          key={idx}
                          className={
                            p.valid
                              ? 'hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20'
                              : 'bg-rose-50/40 dark:bg-rose-950/20'
                          }
                        >
                          <td className="px-4 py-3 font-mono text-slate-400 tabular-nums">{p.rowNumber}</td>
                          <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                            {p.data?.date || selectedDate}
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-slate-700 dark:text-slate-200">
                            {p.studentIdDisplay || '—'}
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                            {p.studentName || p.raw}
                          </td>
                          <td className="px-4 py-3">
                            {p.valid ? (
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase border ${
                                  p.data?.status === 'Present'
                                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50'
                                    : p.data?.status === 'Absent'
                                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/50'
                                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/50'
                                }`}
                              >
                                {p.data?.status}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-end">
                            {p.valid ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 size={13} />
                                <span>{t('verified') || 'Verified'}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                                <AlertCircle size={13} />
                                <span>{p.message}</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Preview Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-700/70">
                  <button
                    type="button"
                    onClick={() => setImportStep('input')}
                    className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={14} />
                    <span>{isSomali ? 'Dib u Noqo & Beddel' : 'Back to Editor'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={confirmImport}
                    disabled={validImportCount === 0}
                    className="h-11 px-7 rounded-xl bg-[var(--color-primary)] hover:opacity-95 disabled:opacity-40 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-[var(--color-primary)]/20 flex items-center gap-2 transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Zap size={16} />
                    <span>
                      {isSomali
                        ? `Xaqiiji & Kaydi (${validImportCount})`
                        : `Commit Valid Records (${validImportCount})`}
                    </span>
                  </button>
                </div>
              </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
