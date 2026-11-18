import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useData } from '../services/dataService';
import { Certificate, CertificateType, RecipientType, CertificateStatus } from '../types';
import { Button, Input, Modal, Select } from '../components/ui';
import { 
  Award, 
  GraduationCap, 
  BookOpen, 
  Search, 
  Plus, 
  Printer, 
  Download, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  QrCode, 
  UserCheck, 
  Calendar, 
  Hash, 
  Sparkles, 
  Filter, 
  Building2, 
  Layers, 
  ExternalLink, 
  RotateCcw, 
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Eye,
  Trash2,
  AlertCircle,
  Copy,
  Check,
  Star,
  Scroll,
  Stamp,
  Users,
  Layout,
  X,
  LayoutGrid,
  List
} from 'lucide-react';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { CertificateTemplateDesigner } from '../components/CertificateTemplateDesigner';
import { 
  renderTemplateHTML, 
  getCertificateVariables, 
  exportElementToPDF, 
  exportClassicVectorPDF 
} from '../services/certificatePdfService';

export const Credentials = () => {
  const { 
    certificates, 
    addCertificate, 
    updateCertificate, 
    deleteCertificate, 
    revokeCertificate,
    certificateTemplates,
    addCertificateTemplate,
    updateCertificateTemplate,
    deleteCertificateTemplate,
    students, 
    instructors, 
    faculties, 
    currentUser, 
    universityInfo, 
    theme, 
    t 
  } = useData();

  const isRTL = theme.language === 'ar';
  const isSomali = theme.language === 'so';

  // Navigation Tabs: 'registry' | 'issue' | 'verify' | 'templates'
  const [activeTab, setActiveTab] = useState<'registry' | 'issue' | 'verify' | 'templates'>('registry');

  // Search & Filter State for Registry
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('All');
  const [filterRecipientType, setFilterRecipientType] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterFaculty, setFilterFaculty] = useState<string>('All');

  // View & Pagination for Registry
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  // View / Print Modal State
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [viewLayoutMode, setViewLayoutMode] = useState<'parchment' | 'custom-template'>('parchment');
  const [activeTemplateIdForView, setActiveTemplateIdForView] = useState<string>('');
  const [selectedTemplateIdForIssue, setSelectedTemplateIdForIssue] = useState<string>('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const modalDiplomaRef = useRef<HTMLDivElement>(null);

  // Revocation Modal State
  const [isRevokeModalOpen, setIsRevokeModalOpen] = useState(false);
  const [certToRevoke, setCertToRevoke] = useState<Certificate | null>(null);
  const [revokeReason, setRevokeReason] = useState('');

  // Verification Portal State
  const [verifyQuery, setVerifyQuery] = useState('');
  const [verifiedCert, setVerifiedCert] = useState<Certificate | null>(null);
  const [hasSearchedVerify, setHasSearchedVerify] = useState(false);

  // Issuance Form State
  const [targetRecipientType, setTargetRecipientType] = useState<RecipientType>('student');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedInstructorId, setSelectedInstructorId] = useState('');
  const [issueError, setIssueError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Certificate>>({
    certificateType: 'bachelor',
    recipientType: 'student',
    recipientName: '',
    recipientEmail: '',
    recipientNationalId: '',
    titleOrDegree: 'Bachelor of Science (B.Sc.) in Software Engineering',
    majorOrField: 'Software Engineering & Cloud Computing',
    faculty: 'Engineering & Computing Sciences',
    program: 'Software Engineering',
    honorsOrGrade: 'First Class Honours (Summa Cum Laude)',
    dissertationOrThesis: '',
    courseCode: '',
    citation: 'Having fulfilled all academic requirements, passed the prescribed examinations, and satisfied the Senate and Faculty Council, this degree is conferred with all honors, privileges, and rights pertaining thereto.',
    issueDate: new Date().toISOString().split('T')[0],
    graduationDate: new Date().toISOString().split('T')[0],
    institutionName: universityInfo?.name || 'EduBahsane University & Academic Registry',
    sealStyle: 'gold',
    templateTheme: 'classic-gold',
    signatories: [
      { name: 'Prof. Dr. Dahir Shire', title: 'President & Vice-Chancellor' },
      { name: 'Dr. Ahmed Koshin', title: 'University Chief Registrar' }
    ]
  });

  // Automatically select template matching certificate on view
  useEffect(() => {
    if (selectedCertificate) {
      if (selectedCertificate.templateId) {
        setActiveTemplateIdForView(selectedCertificate.templateId);
        setViewLayoutMode('custom-template');
      } else {
        const matchingTpl = certificateTemplates.find(t => t.category === selectedCertificate.certificateType);
        if (matchingTpl) {
          setActiveTemplateIdForView(matchingTpl.id);
        } else if (certificateTemplates.length > 0) {
          setActiveTemplateIdForView(certificateTemplates[0].id);
        }
      }
    }
  }, [selectedCertificate, certificateTemplates]);

  // Dynamic template variables for current viewed certificate
  const modalCertVariables = useMemo(() => {
    if (!selectedCertificate) return {};
    return getCertificateVariables(selectedCertificate, qrDataUrl, universityInfo?.name);
  }, [selectedCertificate, qrDataUrl, universityInfo]);

  const activeModalTemplate = useMemo(() => {
    if (!activeTemplateIdForView) {
      return certificateTemplates.find(t => t.category === selectedCertificate?.certificateType) || certificateTemplates[0] || null;
    }
    return certificateTemplates.find(t => t.id === activeTemplateIdForView) || certificateTemplates[0] || null;
  }, [certificateTemplates, activeTemplateIdForView, selectedCertificate]);

  const renderedModalCustomHtml = useMemo(() => {
    if (!activeModalTemplate || !selectedCertificate) return '';
    return renderTemplateHTML(activeModalTemplate.htmlContent, modalCertVariables);
  }, [activeModalTemplate, selectedCertificate, modalCertVariables]);

  // Generate QR code whenever selectedCertificate changes
  useEffect(() => {
    if (selectedCertificate) {
      const verifyPayload = JSON.stringify({
        institution: 'EduBahsane University',
        serial: selectedCertificate.serialNumber,
        recipient: selectedCertificate.recipientName,
        degree: selectedCertificate.titleOrDegree,
        code: selectedCertificate.verificationCode,
        status: selectedCertificate.status,
        issued: selectedCertificate.issueDate
      });

      QRCode.toDataURL(verifyPayload, { 
        width: 180, 
        margin: 1, 
        color: { dark: '#0f172a', light: '#ffffff' } 
      })
      .then(url => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
    }
  }, [selectedCertificate]);

  // Sync recipient details when choosing an existing student or instructor
  const handleStudentSelect = (studentId: string) => {
    setSelectedStudentId(studentId);
    if (!studentId) return;
    const std = students.find(s => s.id === studentId);
    if (std) {
      setFormData(prev => ({
        ...prev,
        recipientId: std.id,
        recipientName: `${std.firstName} ${std.lastName}`,
        recipientEmail: std.email,
        recipientNationalId: std.studentId,
        faculty: std.faculty || prev.faculty,
        program: std.program || prev.program
      }));
    }
  };

  const handleInstructorSelect = (instructorId: string) => {
    setSelectedInstructorId(instructorId);
    if (!instructorId) return;
    const inst = instructors.find(i => i.id === instructorId);
    if (inst) {
      setFormData(prev => ({
        ...prev,
        recipientId: inst.id,
        recipientName: `${inst.firstName} ${inst.lastName}`,
        recipientEmail: inst.email,
        recipientNationalId: inst.phone || `EMP-${inst.id.slice(0, 6)}`,
        faculty: inst.faculty || prev.faculty
      }));
    }
  };

  // Pre-fill smart defaults when switching Certificate Type
  const handleTypeChange = (type: CertificateType) => {
    let title = '';
    let citation = '';
    let honors = '';
    let seal: 'gold' | 'royal-blue' | 'emerald' | 'crimson' = 'gold';
    let theme: 'classic-gold' | 'modern-executive' | 'academic-emerald' | 'distinguished-crimson' = 'classic-gold';

    switch (type) {
      case 'doctorate':
        title = 'Doctor of Philosophy (Ph.D.) in Computer Science';
        citation = 'By authority of the Senate and Faculty Council, having satisfied all institutional requirements, passed the doctoral comprehensive examinations, and successfully defended the dissertation, the degree of Doctor of Philosophy is hereby conferred.';
        honors = 'Summa Cum Laude (High Honors)';
        seal = 'gold';
        theme = 'classic-gold';
        break;
      case 'master':
        title = 'Master of Science (M.Sc.) in Public Health';
        citation = 'Having completed all postgraduate coursework, clinical practicum requirements, and defended the graduate thesis with high distinction, the University Senate hereby confers the Degree of Master of Science.';
        honors = 'First Class with Distinction';
        seal = 'emerald';
        theme = 'academic-emerald';
        break;
      case 'bachelor':
        title = 'Bachelor of Science (B.Sc.) in Software Engineering';
        citation = 'Having diligently completed the prescribed curriculum, acquired required modular credit units, and complied with the academic regulations of this university, the Degree of Bachelor of Science is hereby awarded.';
        honors = 'First Class Honours (GPA: 3.90)';
        seal = 'royal-blue';
        theme = 'modern-executive';
        break;
      case 'diploma':
        title = 'Higher National Diploma in Enterprise Network Security';
        citation = 'This Diploma certifies that the candidate has completed all required laboratory practicals, technical proficiencies, and coursework examinations to the certified standards of this institution.';
        honors = 'Distinction';
        seal = 'royal-blue';
        theme = 'modern-executive';
        break;
      case 'course':
        title = 'Certificate of Modular Course Mastery';
        citation = 'This academic credential certifies successful completion of intensive professional training, capstone project execution, and examination requirements in Advanced Modular Systems.';
        honors = 'Grade: A+ (Outstanding)';
        seal = 'gold';
        theme = 'classic-gold';
        break;
      case 'honorary':
        title = 'Honorary Award of Institutional Distinction (Shahaado Sharaf)';
        citation = 'In profound recognition of exceptional dedication, ground-breaking research mentorship, visionary pedagogical leadership, and unwavering commitment to elevating educational excellence across this institution.';
        honors = 'Presidential Gold Citation for Academic Distinction';
        seal = 'crimson';
        theme = 'distinguished-crimson';
        break;
    }

    setFormData(prev => ({
      ...prev,
      certificateType: type,
      titleOrDegree: title,
      citation,
      honorsOrGrade: honors,
      sealStyle: seal,
      templateTheme: theme
    }));
  };

  // Helper to generate unique serial code
  const generateSerialNumber = (type: CertificateType) => {
    const year = new Date().getFullYear();
    const typeCode = type === 'doctorate' ? 'DOC' : 
                     type === 'master' ? 'MAS' : 
                     type === 'bachelor' ? 'BAC' : 
                     type === 'diploma' ? 'DIP' : 
                     type === 'course' ? 'CRS' : 'HON';
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `EDU-${typeCode}-${year}-${rand}`;
  };

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.recipientName?.trim()) {
      setIssueError(isSomali ? 'Fadlan geli magaca qofka shahaadada qaadanaya' : 'Please provide the recipient full name before issuing.');
      return;
    }
    setIssueError(null);

    const type = formData.certificateType || 'bachelor';
    const serial = generateSerialNumber(type);
    const verCode = `VER-${Math.floor(1000 + Math.random() * 9000)}-${type.slice(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`;

    const newCert: Certificate = {
      id: crypto.randomUUID(),
      serialNumber: serial,
      certificateType: type,
      recipientType: targetRecipientType,
      recipientId: formData.recipientId,
      recipientName: formData.recipientName.trim(),
      recipientEmail: formData.recipientEmail?.trim(),
      recipientNationalId: formData.recipientNationalId?.trim(),
      titleOrDegree: formData.titleOrDegree || 'Academic Degree',
      majorOrField: formData.majorOrField || '',
      faculty: formData.faculty || '',
      program: formData.program || '',
      honorsOrGrade: formData.honorsOrGrade || '',
      dissertationOrThesis: formData.dissertationOrThesis || '',
      courseCode: formData.courseCode || '',
      citation: formData.citation || '',
      issueDate: formData.issueDate || new Date().toISOString().split('T')[0],
      graduationDate: formData.graduationDate || formData.issueDate,
      institutionName: universityInfo?.name || 'EduBahsane University & Academic Registry',
      signatories: formData.signatories || [
        { name: 'Prof. Dr. Dahir Shire', title: 'President & Vice-Chancellor' },
        { name: 'Dr. Ahmed Koshin', title: 'University Chief Registrar' }
      ],
      sealStyle: formData.sealStyle || 'gold',
      templateTheme: formData.templateTheme || 'classic-gold',
      templateId: selectedTemplateIdForIssue || undefined,
      verificationCode: verCode,
      status: 'Valid',
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.fullName || 'Chief Registrar'
    };

    addCertificate(newCert);
    setSelectedCertificate(newCert);
    setIsViewModalOpen(true);
    setActiveTab('registry');
  };

  // Filtering Registry
  const filteredCertificates = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    return certificates.filter(c => {
      const matchSearch = !query || 
        c.serialNumber.toLowerCase().includes(query) ||
        c.recipientName.toLowerCase().includes(query) ||
        c.titleOrDegree.toLowerCase().includes(query) ||
        (c.majorOrField && c.majorOrField.toLowerCase().includes(query)) ||
        (c.recipientNationalId && c.recipientNationalId.toLowerCase().includes(query));

      const matchType = filterType === 'All' || c.certificateType === filterType;
      const matchRecipient = filterRecipientType === 'All' || c.recipientType === filterRecipientType;
      const matchStatus = filterStatus === 'All' || c.status === filterStatus;
      const matchFaculty = filterFaculty === 'All' || c.faculty === filterFaculty;

      return matchSearch && matchType && matchRecipient && matchStatus && matchFaculty;
    });
  }, [certificates, searchTerm, filterType, filterRecipientType, filterStatus, filterFaculty]);

  // Reset page on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterRecipientType, filterStatus, filterFaculty]);

  const totalPages = Math.max(1, Math.ceil(filteredCertificates.length / itemsPerPage));
  const paginatedCertificates = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredCertificates.slice(start, start + itemsPerPage);
  }, [filteredCertificates, currentPage, itemsPerPage]);

  // Metrics
  const metrics = useMemo(() => {
    const total = certificates.length;
    const doctorate = certificates.filter(c => c.certificateType === 'doctorate').length;
    const master = certificates.filter(c => c.certificateType === 'master').length;
    const bachelor = certificates.filter(c => c.certificateType === 'bachelor').length;
    const diploma = certificates.filter(c => c.certificateType === 'diploma').length;
    const course = certificates.filter(c => c.certificateType === 'course').length;
    const honorary = certificates.filter(c => c.certificateType === 'honorary').length;
    const valid = certificates.filter(c => c.status === 'Valid').length;
    const revoked = certificates.filter(c => c.status === 'Revoked').length;

    return { total, doctorate, master, bachelor, diploma, course, honorary, valid, revoked };
  }, [certificates]);

  // Verification Search Logic
  const handleVerify = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = verifyQuery.trim().toUpperCase();
    if (!q) return;

    setHasSearchedVerify(true);
    const found = certificates.find(c => 
      c.serialNumber.toUpperCase() === q || 
      c.verificationCode.toUpperCase() === q
    );
    setVerifiedCert(found || null);
  };

  // Export High-Res PDF Diploma (Supports Vector Parchment or Custom Template HTML via jsPDF)
  const handleExportPDF = async (cert: Certificate, targetElement?: HTMLElement | null) => {
    try {
      setIsExportingPdf(true);
      if (targetElement) {
        const safeName = `Credential_${cert.serialNumber}_${cert.recipientName.replace(/\s+/g, '_')}.pdf`;
        await exportElementToPDF(targetElement, safeName, 'landscape');
      } else {
        exportClassicVectorPDF(cert, universityInfo?.name);
      }
    } catch (err) {
      console.warn('Canvas export failed, falling back to vector PDF:', err);
      exportClassicVectorPDF(cert, universityInfo?.name);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Copy Verification Link
  const copyVerificationCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const getBadgeStyle = (type: CertificateType) => {
    switch (type) {
      case 'doctorate':
        return 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'master':
        return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'bachelor':
        return 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800';
      case 'diploma':
        return 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'course':
        return 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
      case 'honorary':
        return 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    }
  };

  const getCardAccentBar = (type: CertificateType) => {
    switch (type) {
      case 'doctorate':
        return 'from-amber-500 to-amber-600';
      case 'master':
        return 'from-emerald-500 to-teal-600';
      case 'bachelor':
        return 'from-indigo-500 to-blue-600';
      case 'diploma':
        return 'from-blue-500 to-sky-600';
      case 'course':
        return 'from-purple-500 to-indigo-600';
      case 'honorary':
        return 'from-rose-500 to-pink-600';
      default:
        return 'from-amber-500 to-amber-600';
    }
  };

  const getTypeLabel = (type: CertificateType) => {
    switch (type) {
      case 'doctorate': return isSomali ? 'Doctorate (Ph.D.)' : isRTL ? 'دكتوراه' : 'Doctorate (Ph.D.)';
      case 'master': return isSomali ? "Master's Degree (Mastarka)" : isRTL ? 'ماجستير' : "Master's Degree";
      case 'bachelor': return isSomali ? "Bachelor's Degree (Shahaadada Koowaad)" : isRTL ? 'بكالوريوس' : "Bachelor's Degree";
      case 'diploma': return isSomali ? 'Diploma (Diplomada)' : isRTL ? 'دبلوم' : 'Diploma';
      case 'course': return isSomali ? 'Course Certificate (Koorso)' : isRTL ? 'شهادة دورة' : 'Course Certificate';
      case 'honorary': return isSomali ? 'Shahaado Sharaf (Honorary Award)' : isRTL ? 'شهادة تقدير وشرف' : 'Honorary Award (Appreciation)';
    }
  };

  return (
    <div className={`space-y-8 pb-20 ${isRTL ? 'text-right font-cairo' : ''}`} dir={isRTL ? 'rtl' : 'ltr'}>
      
      {/* 1. Header Banner & Executive Actions */}
      <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm relative">
        <div className="overflow-hidden rounded-t-[2rem]">
          <div className={`h-1 w-full bg-gradient-to-r opacity-90 transition-colors duration-300 ${
            activeTab === 'issue'
              ? 'from-[var(--color-primary)] via-indigo-500 to-purple-500'
              : activeTab === 'verify'
              ? 'from-emerald-500 via-[var(--color-primary)] to-sky-500'
              : activeTab === 'templates'
              ? 'from-indigo-500 via-[var(--color-primary)] to-sky-500'
              : 'from-[var(--color-primary)] via-indigo-500 to-sky-500'
          }`} />
        </div>

        {/* Tier 1: Identity & Primary Actions */}
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-100 dark:border-slate-700/70">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-indigo-600 text-white shadow-lg shadow-[var(--color-primary)]/25 ring-1 ring-white/15 flex items-center justify-center shrink-0">
              <Award size={26} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-[var(--color-primary)] dark:text-indigo-400 mb-0.5">
                <ShieldCheck size={12} />
                <span>Official Senate Registry</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                  {isSomali ? 'Diiwaanka Shahaadooyinka & Shahaado Sharaf' : isRTL ? 'سجل الشهادات الأكاديمية وشهادات التقدير' : 'Academic Credentials & Certificates'}
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-black tabular-nums bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-600/70">
                  {metrics.total}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5 line-clamp-2">
                {isSomali
                  ? 'Nidaamka rasmiga ah ee maamulka, diyaarinta iyo xaqiijinta shahaadooyinka Doctorate, Master, Bachelor, Diploma, Courses & Shahaado Sharaf'
                  : isRTL
                    ? 'النظام الرسمي لإدارة وإعداد وتصديق شهادات الدكتوراه، الماجستير، البكالوريوس، الدبلوم، الدورات وشهادات الشرف'
                    : 'Institutional governance, issuance, and anti-fraud verification for Degrees, Diplomas, Course Records & Meritorious Awards'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto shrink-0">
            <button
              onClick={() => {
                setActiveTab('issue');
                handleTypeChange('bachelor');
              }}
              className="h-11 px-6 rounded-xl text-[11px] font-black uppercase tracking-wider bg-[var(--color-primary)] hover:opacity-95 text-white shadow-lg shadow-[var(--color-primary)]/20 transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
            >
              <Plus size={18} />
              <span>{isSomali ? 'Diyaari Shahaado Cusub' : isRTL ? 'إصدار شهادة جديدة' : 'Issue Credential'}</span>
            </button>
          </div>
        </div>

        {/* Tier 2: Integrated Segmented Navigation & Live Status Summary */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50/70 dark:bg-slate-900/40 rounded-b-[2rem] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 p-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs">
            {[
              { id: 'registry', label: isSomali ? 'Diiwaanka Rasmiga ah' : isRTL ? 'السجل المعتمد' : 'Issued Registry', icon: FileText, count: certificates.length },
              { id: 'issue', label: isSomali ? 'Diyaarinta Shahaado' : isRTL ? 'إعداد وثيقة جديدة' : 'Issue Studio', icon: Plus },
              { id: 'verify', label: isSomali ? 'Albaabka Xaqiijinta' : isRTL ? 'بوابة التحقق' : 'Verification Portal', icon: ShieldCheck },
              { id: 'templates', label: isSomali ? 'Naqshadaha Shahaadada' : isRTL ? 'قوالب وتصاميم الشهادات' : 'Templates', icon: Layout, count: certificateTemplates.length },
            ].map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[var(--color-primary)] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/70'
                  }`}
                >
                  <tab.icon size={14} />
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && (
                    <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {[
          {
            label: isSomali ? 'Wadarta Guud' : 'Total Issued',
            count: metrics.total,
            icon: Award,
            filterVal: 'All',
            color: 'text-[var(--color-primary)] dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40',
            ringColor: 'border-[var(--color-primary)]/70 ring-[var(--color-primary)]/15'
          },
          {
            label: isSomali ? 'Doctorate (Ph.D.)' : 'Doctorates',
            count: metrics.doctorate,
            icon: GraduationCap,
            filterVal: 'doctorate',
            color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40',
            ringColor: 'border-purple-500/70 ring-purple-500/15'
          },
          {
            label: isSomali ? "Master's Degrees" : "Master's",
            count: metrics.master,
            icon: BookOpen,
            filterVal: 'master',
            color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40',
            ringColor: 'border-emerald-500/70 ring-emerald-500/15'
          },
          {
            label: isSomali ? 'Bachelor & Diploma' : 'Bachelor / Diploma',
            count: metrics.bachelor + metrics.diploma,
            icon: Scroll,
            filterVal: 'bachelor',
            color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40',
            ringColor: 'border-indigo-500/70 ring-indigo-500/15'
          },
          {
            label: isSomali ? 'Koorsooyin' : 'Course Certs',
            count: metrics.course,
            icon: FileText,
            filterVal: 'course',
            color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40',
            ringColor: 'border-blue-500/70 ring-blue-500/15'
          },
          {
            label: isSomali ? 'Shahaado Sharaf' : 'Honorary Awards',
            count: metrics.honorary,
            icon: Star,
            filterVal: 'honorary',
            color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40',
            ringColor: 'border-rose-500/70 ring-rose-500/15'
          },
        ].map((item, idx) => {
          const isSelected = activeTab === 'registry' && (item.filterVal === 'All' ? filterType === 'All' : filterType === item.filterVal);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setActiveTab('registry');
                setFilterType(prev => (prev === item.filterVal && item.filterVal !== 'All' ? 'All' : item.filterVal));
              }}
              className={`text-start bg-white dark:bg-slate-800/95 p-4 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition-all duration-200 group cursor-pointer ${
                isSelected
                  ? `${item.ringColor} ring-2 shadow-md`
                  : 'border-slate-200/80 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 hover:-translate-y-0.5'
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider truncate" title={item.label}>
                  {item.label}
                </p>
                <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
                  {item.count}
                </p>
              </div>
              <div className={`p-2.5 rounded-xl shrink-0 group-hover:scale-105 transition-transform ${item.color}`}>
                <item.icon size={18} />
              </div>
            </button>
          );
        })}
      </div>

      {/* TAB 1: REGISTRY & GOVERNANCE */}
      {activeTab === 'registry' && (
        <div className="space-y-6">
          {/* Search & Filters */}
          <div className="bg-white dark:bg-slate-800/95 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                <input
                  type="text"
                  placeholder={isSomali ? "Raadi Serial Number, Magac, Lambarka Aqoonsiga, ama Takhasus..." : "Search serial number, recipient, national ID, or degree title..."}
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full h-10 ps-10 pe-9 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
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

              <span className="hidden sm:inline-flex items-center h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300 tabular-nums shrink-0">
                {filteredCertificates.length} / {metrics.total}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto justify-start xl:justify-end">
              {/* Type Filter */}
              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                aria-label="Filter by credential type"
                className="h-10 px-3 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] cursor-pointer"
              >
                <option value="All">{isSomali ? 'Dhammaan Noocyada' : 'All Types'}</option>
                <option value="doctorate">Doctorate (Ph.D.)</option>
                <option value="master">Master's Degree</option>
                <option value="bachelor">Bachelor's Degree</option>
                <option value="diploma">Diploma</option>
                <option value="course">Course Certificate</option>
                <option value="honorary">Shahaado Sharaf (Honorary)</option>
              </select>

              {/* Recipient Filter */}
              <select
                value={filterRecipientType}
                onChange={e => setFilterRecipientType(e.target.value)}
                aria-label="Filter by recipient type"
                className="h-10 px-3 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] cursor-pointer"
              >
                <option value="All">{isSomali ? 'Dhammaan Qaybaha' : 'All Recipients'}</option>
                <option value="student">{isSomali ? 'Ardayda (Students)' : 'Students'}</option>
                <option value="instructor">{isSomali ? 'Macallimiinta (Instructors)' : 'Instructors'}</option>
              </select>

              {/* Status Filter */}
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                aria-label="Filter by credential status"
                className="h-10 px-3 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] cursor-pointer"
              >
                <option value="All">{isSomali ? 'Dhammaan Xaaladaha' : 'All Status'}</option>
                <option value="Valid">Valid (Sax ah)</option>
                <option value="Revoked">Revoked (La Laalay)</option>
              </select>

              {(searchTerm || filterType !== 'All' || filterRecipientType !== 'All' || filterStatus !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setFilterType('All');
                    setFilterRecipientType('All');
                    setFilterStatus('All');
                  }}
                  className="h-10 px-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200/80 dark:border-rose-800/60 text-rose-600 dark:text-rose-300 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                  title={isSomali ? 'Nadiifi Shaandhada' : 'Reset Filters'}
                >
                  <RotateCcw size={13} />
                  <span>{isSomali ? 'Nadiifi' : 'Reset'}</span>
                </button>
              )}

              {/* Card / Table List View Toggle */}
              <div
                role="group"
                aria-label={isSomali ? 'Qaabka Muuqaalka' : isRTL ? 'نمط العرض' : 'View Mode'}
                className="inline-flex items-center p-1 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('card')}
                  aria-pressed={viewMode === 'card'}
                  className={`flex items-center gap-1.5 px-3 h-8 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'card'
                      ? 'bg-[var(--color-primary)] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <LayoutGrid size={14} />
                  <span>{isSomali ? 'Muuqaal Kaar' : isRTL ? 'عرض البطاقات' : theme.language === 'am' ? 'የካርድ እይታ' : 'Card View'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-pressed={viewMode === 'table'}
                  className={`flex items-center gap-1.5 px-3 h-8 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'table'
                      ? 'bg-[var(--color-primary)] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <List size={14} />
                  <span>{isSomali ? 'Liiska Shaxda' : isRTL ? 'عرض الجدول' : theme.language === 'am' ? 'የሰንጠረዥ ዝርዝር' : 'Table List'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Cards Grid or Table List of Certificates */}
          {viewMode === 'card' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {paginatedCertificates.map(cert => (
                <div
                  key={cert.id}
                  onClick={() => {
                    setSelectedCertificate(cert);
                    setIsViewModalOpen(true);
                  }}
                  className="bg-white dark:bg-slate-800/95 rounded-[1.5rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group relative overflow-hidden cursor-pointer"
                >
                  {/* Sleek Category Accent Bar */}
                  <div className={`h-1 w-full bg-gradient-to-r ${getCardAccentBar(cert.certificateType)} opacity-90`} />

                  {/* Card Content Body */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col">
                    {/* Top status & type banner */}
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border truncate ${getBadgeStyle(cert.certificateType)}`}>
                        {getTypeLabel(cert.certificateType)}
                      </span>

                      <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border flex items-center gap-1 shrink-0 ${
                        cert.status === 'Valid'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800/40'
                          : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200/70 dark:border-rose-800/40'
                      }`}>
                        {cert.status === 'Valid' ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                        <span>{cert.status}</span>
                      </span>
                    </div>

                    {/* Serial Number Pill */}
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/40 font-mono text-[11px] font-bold text-[var(--color-primary)] dark:text-indigo-300 w-fit mb-2.5">
                      <Hash size={12} className="shrink-0" />
                      <span>{cert.serialNumber}</span>
                    </div>

                    {/* Recipient Name & Degree */}
                    <h3 className="text-lg font-black text-slate-900 dark:text-white leading-snug mb-1 group-hover:text-[var(--color-primary)] dark:group-hover:text-indigo-400 transition-colors">
                      {cert.recipientName}
                    </h3>
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300 line-clamp-2 mb-4">
                      {cert.titleOrDegree}
                    </p>

                    {/* Structured Academic Metadata Strip */}
                    <div className="mt-auto bg-slate-50/80 dark:bg-slate-900/50 rounded-xl p-3 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5 text-[11px]">
                      {cert.majorOrField && (
                        <p className="line-clamp-1 text-slate-500 dark:text-slate-400">
                          <span className="font-black text-slate-700 dark:text-slate-200">{isSomali ? 'Takhasus:' : 'Major:'}</span> {cert.majorOrField}
                        </p>
                      )}
                      {cert.honorsOrGrade && (
                        <p className="line-clamp-1 font-bold text-amber-600 dark:text-amber-400">
                          ✧ {cert.honorsOrGrade}
                        </p>
                      )}
                      <div className="flex items-center justify-between gap-2 pt-0.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider tabular-nums">
                        <span>{isSomali ? 'Taariikhda:' : 'Issued:'} {cert.issueDate}</span>
                        <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-slate-500 dark:text-slate-300">
                          {cert.recipientType}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Actions Footer */}
                  <div className="px-5 py-3.5 bg-slate-50/60 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-700/70 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCertificate(cert);
                        setIsViewModalOpen(true);
                      }}
                      className="flex-1 h-9 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/50 text-[var(--color-primary)] dark:text-indigo-300 font-black text-xs hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye size={14} />
                      <span>{isSomali ? 'Eeg & Daabaco' : 'View Diploma'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExportPDF(cert);
                      }}
                      title={isSomali ? "Dhoofi PDF" : "Download PDF"}
                      className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[var(--color-primary)] hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Download size={15} />
                    </button>

                    {cert.status === 'Valid' ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCertToRevoke(cert);
                          setRevokeReason('');
                          setIsRevokeModalOpen(true);
                        }}
                        title={isSomali ? "Baabi'i Shahaadada" : "Revoke Credential"}
                        className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-400 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <XCircle size={15} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateCertificate({ ...cert, status: 'Valid', revocationReason: undefined });
                        }}
                        title={isSomali ? "Dib u celi (Restore to Valid)" : "Restore Credential"}
                        className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <RotateCcw size={15} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(isSomali ? 'Ma hubtaa inaad tirtirto diiwaankan?' : 'Delete this certificate record?')) {
                          deleteCertificate(cert.id);
                        }
                      }}
                      title={isSomali ? "Tirtir Diiwaanka" : "Delete Record"}
                      className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-400 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}

              {filteredCertificates.length === 0 && (
                <div className="col-span-full py-16 px-6 text-center bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-center mx-auto mb-4">
                    <Award size={32} className="text-slate-300 dark:text-slate-600" />
                  </div>
                  <p className="text-base font-black text-slate-800 dark:text-white">
                    {isSomali ? 'Wax shahaado ah oo ku habboon lama helin' : 'No credentials match your active filters'}
                  </p>
                  <button
                    type="button"
                    onClick={() => { setSearchTerm(''); setFilterType('All'); setFilterRecipientType('All'); setFilterStatus('All'); }}
                    className="mt-4 h-9 px-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/50 text-xs font-black uppercase tracking-wider text-[var(--color-primary)] dark:text-indigo-300 hover:bg-indigo-100 transition-colors cursor-pointer"
                  >
                    {isSomali ? 'Dib u celi shaandhada' : 'Reset filters'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-800/95 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden animate-in fade-in duration-300">
              <div className="overflow-x-auto">
                <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                  <thead className="bg-slate-50/80 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 font-black text-[10px] uppercase tracking-[0.16em] border-b border-slate-100 dark:border-slate-700/80">
                    <tr>
                      <th className="px-6 py-4">{isSomali ? 'Lambarka Taxanaha' : isRTL ? 'الرقم التسلسلي' : 'Serial Number'}</th>
                      <th className="px-6 py-4">{isSomali ? 'Qofka Qaadanaya' : isRTL ? 'المستفيد' : 'Recipient'}</th>
                      <th className="px-6 py-4">{isSomali ? 'Cinwaanka Shahaadada' : isRTL ? 'عنوان الشهادة' : 'Credential Title'}</th>
                      <th className="px-6 py-4">{isSomali ? 'Nooca' : isRTL ? 'النوع' : 'Type'}</th>
                      <th className="px-6 py-4 text-center">{isSomali ? 'Taariikhda' : isRTL ? 'التاريخ' : 'Issued'}</th>
                      <th className="px-6 py-4 text-center">{t('status')}</th>
                      <th className={`px-6 py-4 ${isRTL ? 'text-left' : 'text-right'}`}>{t('adminActions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                    {paginatedCertificates.map(cert => (
                      <tr
                        key={cert.id}
                        onClick={() => {
                          setSelectedCertificate(cert);
                          setIsViewModalOpen(true);
                        }}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-700/20 group transition-colors cursor-pointer"
                      >
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/40 font-mono text-[11px] font-bold text-[var(--color-primary)] dark:text-indigo-300 tabular-nums">
                            <Hash size={12} className="shrink-0" />
                            {cert.serialNumber}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-black text-sm text-slate-900 dark:text-white group-hover:text-[var(--color-primary)] dark:group-hover:text-indigo-400 transition-colors">
                            {cert.recipientName}
                          </p>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
                            {cert.recipientType}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-200 max-w-[260px] truncate">{cert.titleOrDegree}</p>
                          {cert.majorOrField && (
                            <p className="text-[11px] font-medium text-slate-400 truncate max-w-[260px] mt-0.5">{cert.majorOrField}</p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border inline-block ${getBadgeStyle(cert.certificateType)}`}>
                            {getTypeLabel(cert.certificateType)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">{cert.issueDate}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border inline-flex items-center gap-1 ${
                            cert.status === 'Valid'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800/40'
                              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200/70 dark:border-rose-800/40'
                          }`}>
                            {cert.status === 'Valid' ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                            <span>{cert.status}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4" onClick={e => e.stopPropagation()}>
                          <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'} gap-1`}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCertificate(cert);
                                setIsViewModalOpen(true);
                              }}
                              title={isSomali ? 'Eeg & Daabaco' : 'View Diploma'}
                              className="p-2 text-slate-400 hover:text-[var(--color-primary)] hover:bg-indigo-50 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleExportPDF(cert)}
                              title={isSomali ? "Dhoofi PDF" : "Download PDF"}
                              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
                            >
                              <Download size={16} />
                            </button>
                            {cert.status === 'Valid' ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setCertToRevoke(cert);
                                  setRevokeReason('');
                                  setIsRevokeModalOpen(true);
                                }}
                                title={isSomali ? "Baabi'i Shahaadada" : "Revoke Credential"}
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
                              >
                                <XCircle size={16} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => updateCertificate({ ...cert, status: 'Valid', revocationReason: undefined })}
                                title={isSomali ? "Dib u celi (Restore to Valid)" : "Restore Credential"}
                                className="p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
                              >
                                <RotateCcw size={16} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(isSomali ? 'Ma hubtaa inaad tirtirto diiwaankan?' : 'Delete this certificate record?')) {
                                  deleteCertificate(cert.id);
                                }
                              }}
                              title={isSomali ? "Tirtir Diiwaanka" : "Delete Record"}
                              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredCertificates.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-16 text-center">
                          <Award size={36} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
                          <p className="text-sm font-black text-slate-700 dark:text-slate-200">
                            {isSomali ? 'Wax shahaado ah oo ku habboon lama helin' : 'No credentials match your active filters'}
                          </p>
                          <button
                            type="button"
                            onClick={() => { setSearchTerm(''); setFilterType('All'); setFilterRecipientType('All'); setFilterStatus('All'); }}
                            className="mt-3 text-xs font-black uppercase tracking-wider text-[var(--color-primary)] dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            {isSomali ? 'Dib u celi shaandhada' : 'Reset filters'}
                          </button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="bg-white dark:bg-slate-800/95 px-5 py-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                {isSomali
                  ? `Bogga ${currentPage} ee ${totalPages}`
                  : `Page ${currentPage} of ${totalPages}`}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className="w-9 h-9 rounded-xl flex items-center justify-center bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className="w-9 h-9 rounded-xl flex items-center justify-center bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ISSUE & PREPARE CREDENTIAL */}
      {activeTab === 'issue' && (
        <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
          <div className="h-1 w-full bg-gradient-to-r from-[var(--color-primary)] via-indigo-500 to-sky-500 opacity-90" />

          {/* Studio Header Strip */}
          <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-indigo-600 text-white shadow-lg shadow-[var(--color-primary)]/20 flex items-center justify-center shrink-0">
                <Award size={22} />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  {isSomali ? 'Diyaarinta & Bixinta Shahaado Cusub' : 'Issue & Prepare Institutional Credential'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                  {isSomali
                    ? 'Dooro nooca shahaadada (Doctorate, Master, Bachelor, Diploma, Course, Shahaado Sharaf) iyo qofka qaadanaya'
                    : 'Configure academic rank, recipient credentials, honors, dissertation, and formal Senate conferring citations'}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/50 text-[11px] font-mono font-bold text-[var(--color-primary)] dark:text-indigo-300 shrink-0 self-start sm:self-center">
              <Hash size={13} />
              <span>
                EDU-{(formData.certificateType === 'doctorate' ? 'DOC' :
                  formData.certificateType === 'master' ? 'MAS' :
                  formData.certificateType === 'bachelor' ? 'BAC' :
                  formData.certificateType === 'diploma' ? 'DIP' :
                  formData.certificateType === 'course' ? 'CRS' : 'HON')}-{new Date().getFullYear()}-XXXX
              </span>
            </div>
          </div>

          <form onSubmit={handleIssueSubmit} className="p-5 sm:p-8 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            {/* Left Studio Workspace (8 cols) */}
            <div className="xl:col-span-8 space-y-8">
              {issueError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{issueError}</span>
                  </div>
                  <button type="button" onClick={() => setIssueError(null)} className="p-1 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-lg">
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* Step 01: Select Credential Rank */}
              <section className="space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/50 text-[10px] font-black text-[var(--color-primary)] dark:text-indigo-300 tabular-nums">
                    01
                  </span>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    {isSomali ? 'Nooca Shahaadada (Credential Rank)' : 'Credential Category'}
                  </h4>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {[
                    { id: 'doctorate', label: 'Doctorate (Ph.D.)', icon: GraduationCap },
                    { id: 'master', label: "Master's Degree", icon: BookOpen },
                    { id: 'bachelor', label: "Bachelor's Degree", icon: Scroll },
                    { id: 'diploma', label: 'Diploma', icon: FileText },
                    { id: 'course', label: 'Course Cert', icon: Award },
                    { id: 'honorary', label: 'Shahaado Sharaf', icon: Star },
                  ].map(cat => {
                    const isSelected = formData.certificateType === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleTypeChange(cat.id as CertificateType)}
                        className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-2 cursor-pointer relative ${
                          isSelected
                            ? 'border-[var(--color-primary)] bg-indigo-50/60 dark:bg-indigo-950/40 text-[var(--color-primary)] dark:text-indigo-200 ring-2 ring-[var(--color-primary)]/15 shadow-sm'
                            : 'border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-white dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-[var(--color-primary)] text-white shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-400 border border-slate-200/70 dark:border-slate-700'
                        }`}>
                          <cat.icon size={18} />
                        </div>
                        <span className="text-[11px] font-black leading-tight">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Step 02: Recipient Target & Autofill */}
              <section className="pt-6 border-t border-slate-100 dark:border-slate-700/70 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/50 text-[10px] font-black text-[var(--color-primary)] dark:text-indigo-300 tabular-nums">
                      02
                    </span>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      {isSomali ? 'Qofka Shahaadada Qaadanaya (Recipient Target)' : 'Recipient Entity'}
                    </h4>
                  </div>

                  <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 self-start sm:self-auto">
                    {[
                      { id: 'student', label: isSomali ? 'Arday (Student)' : 'Student' },
                      { id: 'instructor', label: isSomali ? 'Macallin / Shaqaale' : 'Instructor / Staff' },
                      { id: 'other', label: isSomali ? 'Qof Kale (Custom)' : 'External / Custom' },
                    ].map(target => (
                      <button
                        key={target.id}
                        type="button"
                        onClick={() => {
                          setTargetRecipientType(target.id as RecipientType);
                          setFormData(prev => ({ ...prev, recipientType: target.id as RecipientType }));
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition-all whitespace-nowrap cursor-pointer ${
                          targetRecipientType === target.id
                            ? 'bg-[var(--color-primary)] text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {target.label}
                      </button>
                    ))}
                  </div>
                </div>

                {targetRecipientType === 'student' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {isSomali ? 'Ka dooro ardayda nidaamka ku jirta (Autofill Student):' : 'Select existing student:'}
                    </label>
                    <select
                      value={selectedStudentId}
                      onChange={e => handleStudentSelect(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] cursor-pointer transition-all"
                    >
                      <option value="">-- {isSomali ? 'Dooro arday si xogtiisu otomaatig ugu buuxsanto' : 'Select a student to auto-populate'} --</option>
                      {students.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.firstName} {s.lastName} ({s.studentId}) — {s.faculty} / {s.program}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {targetRecipientType === 'instructor' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {isSomali ? 'Ka dooro macallimiinta (Autofill Instructor):' : 'Select existing instructor:'}
                    </label>
                    <select
                      value={selectedInstructorId}
                      onChange={e => handleInstructorSelect(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] cursor-pointer transition-all"
                    >
                      <option value="">-- {isSomali ? 'Dooro macallin si xogtiisu otomaatig ugu buuxsanto' : 'Select an instructor to auto-populate'} --</option>
                      {instructors.map(i => (
                        <option key={i.id} value={i.id}>
                          {i.firstName} {i.lastName} — {i.faculty} ({i.subject})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {isSomali ? 'Magaca Buuxa ee Qaataha *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. Marian Hassan Sheikh"
                      value={formData.recipientName}
                      onChange={e => {
                        setFormData({ ...formData, recipientName: e.target.value });
                        if (issueError) setIssueError(null);
                      }}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {isSomali ? 'Email-ka' : 'Email Address'}
                    </label>
                    <input
                      type="email"
                      placeholder="marian@university.edu"
                      value={formData.recipientEmail}
                      onChange={e => setFormData({ ...formData, recipientEmail: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {isSomali ? 'Lambarka Aqoonsiga / National ID' : 'National ID / Student ID'}
                    </label>
                    <input
                      type="text"
                      placeholder="SO-NID-992100"
                      value={formData.recipientNationalId}
                      onChange={e => setFormData({ ...formData, recipientNationalId: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-mono font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
                    />
                  </div>
                </div>
              </section>

              {/* Step 03: Degree & Academic Merit */}
              <section className="pt-6 border-t border-slate-100 dark:border-slate-700/70 space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/50 text-[10px] font-black text-[var(--color-primary)] dark:text-indigo-300 tabular-nums">
                    03
                  </span>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    {isSomali ? 'Cinwaanka Shahaadada & Takhasuska (Degree & Major)' : 'Degree & Specialization'}
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {isSomali ? 'Cinwaanka Rasmiga ah ee Shahaadada *' : 'Official Degree / Award Title *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Doctor of Philosophy (Ph.D.) in Computer Science"
                      value={formData.titleOrDegree}
                      onChange={e => setFormData({ ...formData, titleOrDegree: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {isSomali ? 'Takhasuska / Qaybta (Field of Study)' : 'Specialization / Field'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Distributed Computational Systems"
                      value={formData.majorOrField}
                      onChange={e => setFormData({ ...formData, majorOrField: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {isSomali ? 'Kulliyadda (Faculty)' : 'Faculty'}
                    </label>
                    <select
                      value={formData.faculty}
                      onChange={e => setFormData({ ...formData, faculty: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] cursor-pointer transition-all"
                    >
                      <option value="">-- {isSomali ? 'Dooro Kulliyad' : 'Select Faculty'} --</option>
                      {faculties.map(f => (
                        <option key={f.id} value={f.name}>{f.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {isSomali ? 'Darajada Sharafta / Natiijada (Honors)' : 'Honors / Distinction Grade'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Summa Cum Laude / First Class Honours"
                      value={formData.honorsOrGrade}
                      onChange={e => setFormData({ ...formData, honorsOrGrade: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {isSomali ? 'Taariikhda Bixinta (Issue Date)' : 'Issue Date'}
                    </label>
                    <input
                      type="date"
                      value={formData.issueDate}
                      onChange={e => setFormData({ ...formData, issueDate: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
                    />
                  </div>
                </div>

                {(formData.certificateType === 'doctorate' || formData.certificateType === 'master') && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {isSomali ? 'Cinwaanka Cilmi-baarista (Dissertation / Thesis Title):' : 'Dissertation / Thesis Defense Title:'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Resilience Protocols for High-Throughput Public Distributed Networks"
                      value={formData.dissertationOrThesis}
                      onChange={e => setFormData({ ...formData, dissertationOrThesis: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    {isSomali ? 'Qoraalka Rasmiga ah ee Shahaadada (Official Conferral Citation):' : 'Conferral Citation / Institutional Narrative:'}
                  </label>
                  <textarea
                    rows={3}
                    value={formData.citation}
                    onChange={e => setFormData({ ...formData, citation: e.target.value })}
                    className="w-full p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] leading-relaxed transition-all"
                  />
                </div>
              </section>

              {/* Step 04: Styling & Seal Palette */}
              <section className="pt-6 border-t border-slate-100 dark:border-slate-700/70 space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/50 text-[10px] font-black text-[var(--color-primary)] dark:text-indigo-300 tabular-nums">
                    04
                  </span>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    {isSomali ? 'Qaabka Shaabadda & Naqshadda (Seal & Theme)' : 'Seal & Template Palette'}
                  </h4>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: 'gold', label: 'Classic Royal Gold', bg: 'bg-amber-500' },
                    { id: 'royal-blue', label: 'Executive Blue', bg: 'bg-[var(--color-primary)]' },
                    { id: 'emerald', label: 'Academic Emerald', bg: 'bg-emerald-600' },
                    { id: 'crimson', label: 'Royal Crimson', bg: 'bg-rose-700' },
                  ].map(style => {
                    const isSelected = formData.sealStyle === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, sealStyle: style.id as any })}
                        className={`p-3 rounded-xl border flex items-center gap-2.5 text-start transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[var(--color-primary)] bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-[var(--color-primary)]/15'
                            : 'border-slate-200/80 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full ${style.bg} shrink-0 shadow-xs ring-2 ring-white dark:ring-slate-800`} />
                        <span className={`text-xs font-bold truncate ${isSelected ? 'text-[var(--color-primary)] dark:text-indigo-200' : 'text-slate-700 dark:text-slate-300'}`}>
                          {style.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Step 05: Reusable Certificate Template Layout */}
              <section className="pt-6 border-t border-slate-100 dark:border-slate-700/70 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/50 text-[10px] font-black text-[var(--color-primary)] dark:text-indigo-300 tabular-nums">
                      05
                    </span>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      {isSomali ? 'Habka Naqshadda Shahaadada (Template Layout)' : 'Certificate Template Layout'}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('templates')}
                    className="text-xs font-bold text-[var(--color-primary)] dark:text-indigo-400 hover:underline flex items-center gap-1.5 cursor-pointer"
                  >
                    <Layout size={13} />
                    <span>{isSomali ? 'Qorshee Naqshad Cusub' : 'Open Templates Studio'}</span>
                  </button>
                </div>

                <select
                  value={selectedTemplateIdForIssue}
                  onChange={e => setSelectedTemplateIdForIssue(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] cursor-pointer transition-all"
                >
                  <option value="">
                    {isSomali ? '-- Naqshadda Rasmiga ah (Default Parchment) --' : '-- Default Classical Parchment --'}
                  </option>
                  {certificateTemplates.map(tpl => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name} ({tpl.category.toUpperCase()} • {tpl.paperOrientation || 'landscape'})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 dark:text-slate-400">
                  {isSomali
                    ? 'Dooro mid ka mid ah naqshadaha dib-loo-isticmaali karo ee HTML/CSS oo ay ku jiraan magacyada iyo taariikhaha ardayda.'
                    : 'Choose a reusable designed HTML/CSS template with dynamic placeholders for this credential.'}
                </p>
              </section>
            </div>

            {/* Right Sticky Issuance Dossier Rail (4 cols) */}
            <aside className="xl:col-span-4 xl:sticky xl:top-6 bg-slate-50/80 dark:bg-slate-900/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 p-5 space-y-5">
              <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-200/80 dark:border-slate-700/80">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--color-primary)] dark:text-indigo-400">
                    {isSomali ? 'Koobitaanka Shahaadada' : 'Issuance Dossier'}
                  </p>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                    {getTypeLabel(formData.certificateType || 'bachelor')}
                  </h4>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/50 text-[var(--color-primary)] dark:text-indigo-300 flex items-center justify-center shrink-0">
                  <Stamp size={18} />
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-400 font-bold shrink-0">{isSomali ? 'Qaataha:' : 'Recipient:'}</span>
                  <span className="font-black text-slate-900 dark:text-white text-end">
                    {formData.recipientName?.trim() || (isSomali ? 'Lama gelin weli' : 'Not specified yet')}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-400 font-bold shrink-0">{isSomali ? 'Darajada:' : 'Award Title:'}</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200 text-end line-clamp-2">
                    {formData.titleOrDegree || '—'}
                  </span>
                </div>
                {formData.faculty && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-400 font-bold shrink-0">{isSomali ? 'Kulliyadda:' : 'Faculty:'}</span>
                    <span className="font-semibold text-slate-600 dark:text-slate-300 text-end">{formData.faculty}</span>
                  </div>
                )}
                {formData.honorsOrGrade && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-400 font-bold shrink-0">{isSomali ? 'Sharafta:' : 'Honors:'}</span>
                    <span className="font-bold text-[var(--color-primary)] dark:text-indigo-300 text-end">{formData.honorsOrGrade}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-400 font-bold shrink-0">{isSomali ? 'Taariikhda:' : 'Issue Date:'}</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">{formData.issueDate}</span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-400 font-bold shrink-0">{isSomali ? 'Naqshadda:' : 'Template:'}</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200 text-end">
                    {selectedTemplateIdForIssue
                      ? (certificateTemplates.find(tpl => tpl.id === selectedTemplateIdForIssue)?.name || 'Custom Template')
                      : (isSomali ? 'Parchment Rasmiga ah' : 'Classic Parchment')}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 flex items-start gap-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                <QrCode size={16} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0 mt-0.5" />
                <span>
                  {isSomali
                    ? 'Marka la diiwaangeliyo, shahaadadu waxay si otomaatig ah u yeelanaysaa Serial Number, Verification Hash, iyo QR Code la hubin karo.'
                    : 'Upon issuance, a unique Serial Number, cryptographic hash, and scannable QR code are permanently recorded.'}
                </span>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="submit"
                  className="w-full h-11 px-5 rounded-xl bg-[var(--color-primary)] hover:opacity-95 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-[var(--color-primary)]/20 transition-all flex items-center justify-center gap-2 active:scale-[0.99] cursor-pointer"
                >
                  <Award size={17} />
                  <span>{isSomali ? 'Diiwaangeli & Daabac Shahaadada' : 'Issue & Generate Credential'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('registry')}
                  className="w-full h-10 px-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  {isSomali ? 'Ka noqo' : 'Cancel'}
                </button>
              </div>
            </aside>
          </form>
        </div>
      )}

      {/* TAB 3: VERIFICATION PORTAL */}
      {activeTab === 'verify' && (
        <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
          <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-[var(--color-primary)] to-sky-500 opacity-90" />
          <div className="p-6 sm:p-10 max-w-2xl mx-auto text-center space-y-6">
            <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-emerald-600/15">
              <ShieldCheck size={34} />
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isSomali ? 'Albaabka Hubinta & Xaqiijinta Shahaadooyinka' : 'Public Credential Verification Portal'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-2">
                {isSomali
                  ? 'Geli Serial Number-ka shahaadada (tusaale: EDU-DOC-2026-0042) ama lambarka sirta ah ee verification-ka si aad u xaqiijiso saxnimadeeda'
                  : 'Instant tamper-proof cryptographic validation for all institutional academic credentials and awards'}
              </p>
            </div>

            <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                <input
                  type="text"
                  placeholder="e.g. EDU-DOC-2026-0042 or VER-8821-DOC-92"
                  value={verifyQuery}
                  onChange={e => setVerifyQuery(e.target.value)}
                  className="w-full h-11 ps-10 pe-9 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700 text-sm font-mono font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
                />
                {verifyQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setVerifyQuery('');
                      setHasSearchedVerify(false);
                      setVerifiedCert(null);
                    }}
                    aria-label="Clear verification query"
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="h-11 px-7 rounded-xl bg-[var(--color-primary)] hover:opacity-95 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-[var(--color-primary)]/20 transition-all cursor-pointer shrink-0"
              >
                {isSomali ? 'Hubi Hadda' : 'Verify'}
              </button>
            </form>

            {hasSearchedVerify && (
              <div className="pt-4 animate-in fade-in duration-300">
                {verifiedCert ? (
                  <div className={`p-6 rounded-2xl border text-start ${
                    verifiedCert.status === 'Valid'
                      ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                      : 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60'
                  }`}>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2.5">
                        {verifiedCert.status === 'Valid' ? (
                          <CheckCircle2 size={24} className="text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle size={24} className="text-rose-600 shrink-0" />
                        )}
                        <div>
                          <h4 className="text-base font-black text-slate-900 dark:text-white">
                            {verifiedCert.status === 'Valid' ? 'VERIFIED AUTHENTIC CREDENTIAL' : 'REVOKED / INVALID RECORD'}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                            {verifiedCert.serialNumber} • Verified with Senate Ledger
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCertificate(verifiedCert);
                          setIsViewModalOpen(true);
                        }}
                        className="h-9 px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-[var(--color-primary)] hover:border-[var(--color-primary)]/40 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye size={14} />
                        <span>{isSomali ? 'Eeg Shahaadada' : 'View Record'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 font-bold block">{isSomali ? 'Magaca Qaataha:' : 'Recipient:'}</span>
                        <span className="font-black text-slate-800 dark:text-slate-100">{verifiedCert.recipientName}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">{isSomali ? 'Darajada / Shahaadada:' : 'Degree / Title:'}</span>
                        <span className="font-black text-slate-800 dark:text-slate-100">{verifiedCert.titleOrDegree}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">{isSomali ? 'Kulliyadda & Takhasuska:' : 'Faculty & Field:'}</span>
                        <span className="text-slate-700 dark:text-slate-300">{verifiedCert.faculty} — {verifiedCert.majorOrField}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">{isSomali ? 'Taariikhda Bixinta:' : 'Issuance Date:'}</span>
                        <span className="text-slate-700 dark:text-slate-300 font-mono tabular-nums">{verifiedCert.issueDate}</span>
                      </div>
                    </div>

                    {verifiedCert.status === 'Revoked' && verifiedCert.revocationReason && (
                      <div className="mt-4 p-3 rounded-xl bg-rose-100/60 dark:bg-rose-900/40 text-rose-800 dark:text-rose-200 text-xs font-medium">
                        <strong>{isSomali ? 'Sababta loo baabi\'iyey:' : 'Revocation Reason:'}</strong> {verifiedCert.revocationReason}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-center">
                    <AlertCircle size={32} className="text-rose-500 mx-auto mb-2" />
                    <h4 className="text-sm font-black text-rose-700 dark:text-rose-300">
                      {isSomali ? 'Shahaado Laga Helo Ma Jirto' : 'No Verification Match Found'}
                    </h4>
                    <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                      {isSomali
                        ? 'Serial Number-ka aad gelisay kuma jiro diiwaanka rasmiga ah ee jaamacadda.'
                        : 'The supplied serial or verification code is not registered in the active university ledger.'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: CERTIFICATE TEMPLATES DESIGNER STUDIO */}
      {activeTab === 'templates' && (
        <CertificateTemplateDesigner 
          onSelectTemplateForIssuance={(tpl) => {
            setSelectedTemplateIdForIssue(tpl.id);
            if (tpl.category !== 'general') {
              handleTypeChange(tpl.category);
            }
            setActiveTab('issue');
          }}
        />
      )}

      {/* MODAL 1: VIEW & PRINT HIGH-FIDELITY CERTIFICATE */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={selectedCertificate ? `${selectedCertificate.titleOrDegree} — ${selectedCertificate.serialNumber}` : 'Certificate Preview'}
        size="4xl"
      >
        {selectedCertificate && (
          <div className="space-y-6">
            
            {/* Top Layout Switch Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-500">{isSomali ? 'Qaabka Daabacaadda:' : 'Layout Style:'}</span>
                <div className="flex rounded-xl bg-slate-200/80 dark:bg-slate-800 p-0.5">
                  <button
                    onClick={() => setViewLayoutMode('parchment')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewLayoutMode === 'parchment'
                        ? 'bg-white dark:bg-slate-700 text-[var(--color-primary)] dark:text-indigo-300 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isSomali ? 'Parchment Rasmiga ah' : 'Classic Parchment'}
                  </button>
                  <button
                    onClick={() => setViewLayoutMode('custom-template')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewLayoutMode === 'custom-template'
                        ? 'bg-white dark:bg-slate-700 text-[var(--color-primary)] dark:text-indigo-300 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isSomali ? 'Naqshadaha Gaarka ah (Template)' : 'Custom Template Layout'}
                  </button>
                </div>
              </div>

              {viewLayoutMode === 'custom-template' && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-500">{isSomali ? 'Dooro Naqshad:' : 'Select Template:'}</span>
                  <select
                    value={activeTemplateIdForView}
                    onChange={e => setActiveTemplateIdForView(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-xs font-semibold focus:outline-none"
                  >
                    {certificateTemplates.map(tpl => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name} ({tpl.category.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* View Container: Either Custom Template or Authentic Parchment */}
            {viewLayoutMode === 'custom-template' && activeModalTemplate ? (
              <div className="p-4 sm:p-6 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 overflow-x-auto">
                <div 
                  ref={modalDiplomaRef}
                  className="mx-auto shadow-2xl rounded-2xl overflow-hidden"
                  style={{
                    maxWidth: activeModalTemplate.paperOrientation === 'portrait' ? '640px' : '880px',
                    width: '100%'
                  }}
                >
                  <style dangerouslySetInnerHTML={{ __html: activeModalTemplate.cssStyles }} />
                  <div dangerouslySetInnerHTML={{ __html: renderedModalCustomHtml }} />
                </div>
              </div>
            ) : (
              /* The Authentic Classical Parchment / Diploma Frame */
              <div 
                ref={modalDiplomaRef}
                className="relative bg-[#FCFBF7] text-slate-900 p-8 sm:p-12 rounded-3xl border-8 border-amber-600/30 shadow-2xl overflow-hidden select-none"
              >
                {/* Classical Inner Thin Border */}
                <div className="absolute inset-3 border-2 border-amber-600/60 pointer-events-none rounded-2xl" />
                <div className="absolute inset-5 border border-slate-900/20 pointer-events-none rounded-xl" />

                {/* Watermark Crest in Background */}
                <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                  <GraduationCap size={400} />
                </div>

                {/* Header: University Name & Emblem */}
                <div className="text-center relative z-10 space-y-1 mb-6">
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-800 text-white flex items-center justify-center shadow-lg">
                      <GraduationCap size={24} />
                    </div>
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-widest text-slate-900 uppercase">
                        {universityInfo?.name || 'EDUMBAHSANE UNIVERSITY'}
                      </h1>
                      <p className="text-[10px] tracking-[0.25em] uppercase font-bold text-amber-700">
                        ACADEMIC SENATE & INSTITUTIONAL REGISTRY
                      </p>
                    </div>
                  </div>
                </div>

                {/* Title Badge / Degree Category */}
                <div className="text-center relative z-10 mb-4">
                  <span className="inline-block px-5 py-1 rounded-full text-xs font-black tracking-widest uppercase bg-amber-100 text-amber-800 border border-amber-300">
                    {getTypeLabel(selectedCertificate.certificateType)}
                  </span>
                </div>

                {/* Formula */}
                <div className="text-center relative z-10 mb-3">
                  <p className="text-xs sm:text-sm font-serif italic text-slate-600 max-w-xl mx-auto">
                    By the authority of the Senate and Faculty Council, having fulfilled all academic requirements, examinations, and institutional merits, this credential is conferred upon
                  </p>
                </div>

                {/* Recipient Full Name in Bold Classical Script */}
                <div className="text-center relative z-10 my-4">
                  <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-wide text-slate-950 uppercase border-b-2 border-amber-500/60 pb-2 inline-block px-8">
                    {selectedCertificate.recipientName}
                  </h2>
                </div>

                {/* Degree Title */}
                <div className="text-center relative z-10 mb-2">
                  <h3 className="text-xl sm:text-2xl font-serif font-black text-blue-950">
                    {selectedCertificate.titleOrDegree}
                  </h3>
                  {selectedCertificate.majorOrField && (
                    <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1">
                      {selectedCertificate.majorOrField} • {selectedCertificate.faculty}
                    </p>
                  )}
                  {selectedCertificate.honorsOrGrade && (
                    <p className="text-xs font-serif font-bold italic text-amber-700 mt-1">
                      ✧ {selectedCertificate.honorsOrGrade} ✧
                    </p>
                  )}
                </div>

                {/* Dissertation / Defense Title */}
                {selectedCertificate.dissertationOrThesis && (
                  <div className="text-center relative z-10 my-2">
                    <p className="text-xs font-serif italic text-slate-500 max-w-lg mx-auto">
                      Dissertation Defense: "{selectedCertificate.dissertationOrThesis}"
                    </p>
                  </div>
                )}

                {/* Conferral Narrative */}
                <div className="text-center relative z-10 my-4">
                  <p className="text-xs font-serif text-slate-600 max-w-2xl mx-auto leading-relaxed">
                    {selectedCertificate.citation}
                  </p>
                </div>

                {/* Bottom Signatories & Official Seal */}
                <div className="relative z-10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-slate-300">
                  {/* Signatory 1 */}
                  <div className="text-center">
                    <div className="w-40 border-b border-slate-400 pb-1 mb-1 mx-auto font-serif italic text-xs text-slate-600">
                      {selectedCertificate.signatories[0]?.name || 'Dahir Shire, Ph.D.'}
                    </div>
                    <p className="text-[10px] font-bold text-slate-800">{selectedCertificate.signatories[0]?.name}</p>
                    <p className="text-[9px] text-slate-500 uppercase">{selectedCertificate.signatories[0]?.title}</p>
                  </div>

                  {/* Central Embossed Seal & QR Code */}
                  <div className="flex items-center gap-4">
                    {/* Embossed Institutional Seal */}
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 p-1 shadow-lg flex items-center justify-center text-center text-amber-950 border-2 border-amber-300">
                      <div className="w-full h-full rounded-full border border-dashed border-amber-800 flex flex-col items-center justify-center">
                        <Star size={14} className="text-amber-900 mb-0.5" />
                        <span className="text-[8px] font-black uppercase tracking-tighter">OFFICIAL SEAL</span>
                        <span className="text-[7px] font-bold">EDUMBAHSANE</span>
                      </div>
                    </div>

                    {/* Verifiable QR Code */}
                    {qrDataUrl && (
                      <div className="p-1.5 bg-white rounded-xl shadow-sm border border-slate-200">
                        <img src={qrDataUrl} alt="QR Verification" className="w-16 h-16 object-contain" />
                      </div>
                    )}
                  </div>

                  {/* Signatory 2 */}
                  <div className="text-center">
                    <div className="w-40 border-b border-slate-400 pb-1 mb-1 mx-auto font-serif italic text-xs text-slate-600">
                      {selectedCertificate.signatories[1]?.name || 'Ahmed Koshin, Ph.D.'}
                    </div>
                    <p className="text-[10px] font-bold text-slate-800">{selectedCertificate.signatories[1]?.name}</p>
                    <p className="text-[9px] text-slate-500 uppercase">{selectedCertificate.signatories[1]?.title}</p>
                  </div>
                </div>

                {/* Footer Security Hashes */}
                <div className="mt-8 pt-4 border-t border-slate-200 text-center font-mono text-[9px] text-slate-400 flex flex-wrap items-center justify-between">
                  <span>SERIAL: {selectedCertificate.serialNumber}</span>
                  <span>SEC-HASH: {selectedCertificate.verificationCode}</span>
                  <span>CONFERRED: {selectedCertificate.issueDate}</span>
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t dark:border-slate-700">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyVerificationCode(selectedCertificate.verificationCode)}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 text-xs font-bold flex items-center gap-1.5"
                >
                  {copiedCode ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  <span>{copiedCode ? (isSomali ? 'Waa la guuriyey' : 'Copied!') : (isSomali ? 'Nuuxi Verification Code' : 'Copy Verification Hash')}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Button 
                  variant="secondary" 
                  onClick={() => window.print()} 
                  className="rounded-xl text-xs font-bold"
                >
                  <Printer size={16} className="mr-1.5" />
                  <span>{isSomali ? 'Daabac (Print)' : 'Print'}</span>
                </Button>

                <Button 
                  variant="secondary"
                  onClick={() => exportClassicVectorPDF(selectedCertificate, universityInfo?.name)}
                  className="rounded-xl text-xs font-bold"
                  title="Direct vector crisp PDF export"
                >
                  <span>Vector PDF</span>
                </Button>

                <Button 
                  onClick={() => handleExportPDF(selectedCertificate, modalDiplomaRef.current)} 
                  disabled={isExportingPdf}
                  className="rounded-xl text-xs font-black uppercase bg-[var(--color-primary)] hover:opacity-95 text-white shadow-lg shadow-[var(--color-primary)]/20"
                >
                  <Download size={16} className="mr-1.5" />
                  <span>{isExportingPdf ? (isSomali ? 'Diyaarinta PDF...' : 'Rendering...') : (isSomali ? 'Soo deji PDF (jsPDF)' : 'Download as PDF (jsPDF)')}</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL 2: REVOKE CERTIFICATE */}
      <Modal
        isOpen={isRevokeModalOpen}
        onClose={() => setIsRevokeModalOpen(false)}
        title={isSomali ? "Baabi'inta Shahaadada (Revocation Protocol)" : "Revoke Institutional Credential"}
        size="md"
      >
        {certToRevoke && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs">
              <p className="font-bold mb-1">
                {isSomali ? 'Digniin: Waxaad baabi\'inaysaa shahaadada:' : 'Security Warning: You are about to revoke credential:'}
              </p>
              <p className="font-mono">{certToRevoke.serialNumber} — {certToRevoke.recipientName}</p>
              <p className="mt-2 text-[11px] opacity-80">
                {isSomali 
                  ? 'Shahaadadani ma noqon doonto mid ansax ah marka laga baaro portal-ka xaqiijinta.' 
                  : 'Once revoked, any digital verification scans will alert inspectors of invalidity.'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                {isSomali ? 'Sababta Rasmiga ah ee Baabi\'inta *' : 'Official Reason for Revocation *'}
              </label>
              <textarea
                required
                rows={3}
                placeholder={isSomali ? "Geli sababta rasmiga ah (e.g. Khalad maamul, dib-u-eegis tacliimeed)..." : "Specify administrative reason or institutional audit note..."}
                value={revokeReason}
                onChange={e => setRevokeReason(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-xs font-semibold focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t dark:border-slate-700">
              <Button variant="ghost" onClick={() => setIsRevokeModalOpen(false)}>
                {isSomali ? 'Ka noqo' : 'Cancel'}
              </Button>
              <Button
                variant="danger"
                disabled={!revokeReason.trim()}
                onClick={() => {
                  revokeCertificate(certToRevoke.id, revokeReason.trim());
                  setIsRevokeModalOpen(false);
                  setCertToRevoke(null);
                }}
              >
                <span>{isSomali ? "Xaqiiji Baabi'inta" : "Confirm Revocation"}</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};
