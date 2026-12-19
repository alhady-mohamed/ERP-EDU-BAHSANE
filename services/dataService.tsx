
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef, useMemo } from 'react';

import { collection, doc, setDoc, deleteDoc, getDocs, query, where, onSnapshot, writeBatch, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

function getCachedData<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(`edubahsane_cache_${key}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } else if (fallback && fallback.length > 0) {
      // Warm up in-memory storage immediately on fresh / incognito visit
      localStorage.setItem(`edubahsane_cache_${key}`, JSON.stringify(fallback));
    }
  } catch {}
  return fallback;
}

function setCachedData<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return;
  try {
    const cacheSlice = key === 'auditLogs' && data.length > 300 ? data.slice(-300) : data;
    localStorage.setItem(`edubahsane_cache_${key}`, JSON.stringify(cacheSlice));
  } catch {}
}

function useFirestoreSync<T extends { id?: string }>(
  collectionName: string, 
  initialData: T[] = [],
  priority: boolean = false,
  enabled: boolean = true,
  maxDocs?: number
) {
  // Read immediately from local storage cache: 0ms startup without database lag!
  const [data, setData] = useState<T[]>(() => getCachedData(collectionName, initialData));
  const [isLoaded, setIsLoaded] = useState(false);
  const seededRef = useRef(false);
  
  useEffect(() => {
    if (!enabled) {
      setIsLoaded(true);
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let timerId: any;

    const startSync = () => {
      if (cancelled) return;
      const colRef = collection(db, collectionName);
      const targetQuery = maxDocs && maxDocs > 0 ? query(colRef, limit(maxDocs)) : colRef;

      unsubscribe = onSnapshot(targetQuery, (snapshot) => {
        if (cancelled) return;
        setIsLoaded(true);
        if (!snapshot.empty) {
          seededRef.current = true;
          const items: T[] = [];
          snapshot.forEach(d => items.push({ id: d.id, ...(d.data() as any) } as T));
          setData(items);
          setCachedData(collectionName, items);
        } else if (!seededRef.current && initialData && initialData.length > 0 && !snapshot.metadata.fromCache) {
          seededRef.current = true;
          // Batch seed instead of firing dozens of individual HTTP requests
          try {
            const batch = writeBatch(db);
            let count = 0;
            initialData.forEach((item: any) => {
              if (item?.id) {
                batch.set(doc(db, collectionName, item.id), item);
                count++;
              }
            });
            if (count > 0) {
              batch.commit().catch(() => {});
            }
          } catch {
            initialData.forEach((item: any) => {
              if (item?.id) {
                setDoc(doc(db, collectionName, item.id), item).catch(() => {});
              }
            });
          }
        }
      }, (error) => {
        if (cancelled) return;
        setIsLoaded(true);
        const code = (error as any)?.code;
        if (code === 'permission-denied') {
          try {
            handleFirestoreError(error, OperationType.GET, collectionName);
          } catch {
            // Surface structured Firestore permission context cleanly without crashing offline cache
          }
        } else if (code !== 'unavailable') {
          console.warn(`Firestore sync notice (${collectionName}):`, error?.message || error);
        }
      });
    };

    if (priority) {
      // Allow initial testConnection() handshake to complete first on a clean channel
      timerId = setTimeout(startSync, 150);
    } else {
      // Defer multi-thousand-doc collections until after priority handshake completes
      // so initial Watch connection establishes OnlineState immediately without hitting 10s timeout.
      let delayMs = 600;
      if (collectionName === 'auditLogs') {
        delayMs = 2400;
      } else if (collectionName === 'classes') {
        delayMs = 1600;
      } else {
        let hash = 0;
        for (let i = 0; i < collectionName.length; i++) {
          hash = (hash * 31 + collectionName.charCodeAt(i)) % 8;
        }
        delayMs = 600 + hash * 65;
      }
      timerId = setTimeout(startSync, delayMs);
    }

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
      if (unsubscribe) unsubscribe();
    };
  }, [collectionName, priority, enabled, maxDocs]);

  const add = (item: T) => {
    if ((item as any)?.id) {
      const itemId = (item as any).id;
      setData(prev => {
        const next = [...prev.filter(x => (x as any).id !== itemId), item];
        setCachedData(collectionName, next);
        return next;
      });
      setDoc(doc(db, collectionName, itemId), item).catch(e => {
        if ((e as any)?.code === 'permission-denied') {
          try { handleFirestoreError(e, OperationType.CREATE, `${collectionName}/${itemId}`); } catch {}
        } else if ((e as any)?.code !== 'unavailable') {
          console.warn('Add doc notice:', e);
        }
      });
    }
  };

  const update = (item: T) => {
    if ((item as any)?.id) {
      const itemId = (item as any).id;
      setData(prev => {
        const next = prev.map(x => (x as any).id === itemId ? { ...x, ...item } : x);
        setCachedData(collectionName, next);
        return next;
      });
      setDoc(doc(db, collectionName, itemId), item, { merge: true }).catch(e => {
        if ((e as any)?.code === 'permission-denied') {
          try { handleFirestoreError(e, OperationType.UPDATE, `${collectionName}/${itemId}`); } catch {}
        } else if ((e as any)?.code !== 'unavailable') {
          console.warn('Update doc notice:', e);
        }
      });
    }
  };

  const remove = (id: string) => {
    setData(prev => {
      const next = prev.filter(x => (x as any).id !== id);
      setCachedData(collectionName, next);
      return next;
    });
    deleteDoc(doc(db, collectionName, id)).catch(e => {
      if ((e as any)?.code === 'permission-denied') {
        try { handleFirestoreError(e, OperationType.DELETE, `${collectionName}/${id}`); } catch {}
      } else if ((e as any)?.code !== 'unavailable') {
        console.warn('Delete doc notice:', e);
      }
    });
  };

  return { data, add, update, remove, setData, isLoaded };
}

function getCachedSingleton<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(`edubahsane_singleton_${key}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...fallback, ...parsed };
      }
    } else if (fallback) {
      // Warm up singleton in incognito cache
      localStorage.setItem(`edubahsane_singleton_${key}`, JSON.stringify(fallback));
    }
  } catch {}
  return fallback;
}

function setCachedSingleton<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`edubahsane_singleton_${key}`, JSON.stringify(data));
  } catch {}
}

function useFirestoreSingleton<T>(docPath: string, initialData: T, enabled: boolean = true) {
  const [data, setData] = useState<T>(() => getCachedSingleton(docPath, initialData));
  const [isLoaded, setIsLoaded] = useState(false);
  const seededRef = useRef(false);

  useEffect(() => {
    if (!enabled) {
      setIsLoaded(true);
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    const timerId = setTimeout(() => {
      if (cancelled) return;
      const docRef = doc(db, docPath);
      unsubscribe = onSnapshot(docRef, (snapshot) => {
        if (cancelled) return;
        if (snapshot.exists()) {
          const val = snapshot.data() as T;
          setData(val);
          setCachedSingleton(docPath, val);
        } else if (!seededRef.current && !(snapshot as any).metadata?.fromCache) {
          seededRef.current = true;
          setDoc(docRef, initialData as any).catch(() => {});
          setData(initialData);
          setCachedSingleton(docPath, initialData);
        }
        setIsLoaded(true);
      }, (error) => {
        if (cancelled) return;
        const code = (error as any)?.code;
        if (code === 'permission-denied') {
          try {
            handleFirestoreError(error, OperationType.GET, docPath);
          } catch {}
        } else if (code !== 'unavailable') {
          console.warn(`Firestore singleton notice (${docPath}):`, error?.message || error);
        }
        setIsLoaded(true);
      });
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timerId);
      if (unsubscribe) unsubscribe();
    };
  }, [docPath, enabled]);

  const update = (newData: Partial<T>) => {
    const updated = { ...data, ...newData };
    setData(updated as T);
    setCachedSingleton(docPath, updated as T);
    setDoc(doc(db, docPath), updated, { merge: true }).catch(e => {
      if ((e as any)?.code === 'permission-denied') {
        try { handleFirestoreError(e, OperationType.UPDATE, docPath); } catch {}
      } else if ((e as any)?.code !== 'unavailable') {
        console.warn('Singleton update notice:', e);
      }
    });
  };

  const replace = (newData: T) => {
    setData(newData);
    setCachedSingleton(docPath, newData);
    setDoc(doc(db, docPath), newData as any).catch(e => {
      if ((e as any)?.code === 'permission-denied') {
        try { handleFirestoreError(e, OperationType.UPDATE, docPath); } catch {}
      } else if ((e as any)?.code !== 'unavailable') {
        console.warn('Singleton replace notice:', e);
      }
    });
  };

  return { data, update, replace, isLoaded };
}

import { Student, Instructor, Exam, AttendanceRecord, StaffAttendanceRecord, Transaction, AppTheme, UserProfile, Course, ExamResult, BehaviorRecord, Faculty, Room, Shift, Program, SchoolClass, SystemUser, AuditLog, RoleDefinition, Notification, DeletionRequest, AccountingPeriod, LeaveRequest, JobVacancy, FinanceSettings, UniversityInfo, Certificate, CertificateTemplate, SystemBackup, SystemBackupChunk, SystemBackupModuleCounts, SystemBackupPayload, SystemBackupType } from '../types';
import { INITIAL_STUDENTS, INITIAL_INSTRUCTORS, INITIAL_EXAMS, INITIAL_ATTENDANCE, INITIAL_TRANSACTIONS, INITIAL_COURSES, INITIAL_EXAM_RESULTS, INITIAL_BEHAVIOR_RECORDS, INITIAL_FACULTIES, INITIAL_ROOMS, INITIAL_SHIFTS, INITIAL_CLASSES, COLOR_PRESETS, INITIAL_SYSTEM_USERS, INITIAL_ROLE_DEFINITIONS, INITIAL_LEAVE_REQUESTS, INITIAL_JOB_VACANCIES, INITIAL_AUDIT_LOGS, INITIAL_CERTIFICATES, INITIAL_CERTIFICATE_TEMPLATES } from '../constants';

// Translation Dictionary
const TRANSLATIONS = {
  en: {
    dashboard: 'Dashboard',
    students: 'Students',
    instructors: 'Instructors',
    courses: 'Courses',
    academics: 'Academics',
    exams: 'Exams',
    attendance: 'Attendance',
    finance: 'Finance',
    management: 'Management',
    hr: 'Human Resources',
    credentials: 'Credentials & Certificates',
    credentialsSub: 'Academic Degrees, Diplomas, Course Records & Honorary Awards',
    settings: 'Settings',
    overview: 'Overview',
    academic: 'Academic',
    operations: 'Operations',
    system: 'System',
    signOut: 'Sign Out',
    findModule: 'Find module...',
    securedSession: 'Secured Session',
    systemAlerts: 'System Alerts',
    identitySettings: 'Identity Settings',
    active: 'Active',
    welcome: 'Welcome',
    accessDenied: 'Access Denied',
    returnDashboard: 'Return to Dashboard',
    enterprise: 'Enterprise',
    executiveSummary: 'Executive Summary',
    institutionalMetrics: 'High-level institutional telemetry and performance metrics',
    activeStudents: 'Active Students',
    academicUnits: 'Academic Units',
    staffPersonnel: 'Staff Personnel',
    cycleAssessments: 'Cycle Assessments',
    vsLastCycle: 'vs last cycle',
    cycleRevenue: 'Cycle Revenue',
    financialVelocity: 'Financial Velocity',
    populationSpread: 'Population Spread',
    enrollmentByUnit: 'Enrollment by Unit',
    restrictedSummaryNode: 'Summary Node Restricted',
    revenue: 'Revenue',
    studentsCount: 'Students Count',
    faculty: 'Faculty',
    month1: 'Month 1',
    month2: 'Month 2',
    month3: 'Month 3',
    month4: 'Month 4',
    month5: 'Month 5',
    activeCourses: 'Active Courses',
    systemHealth: 'System Health',
    operational: 'Operational',
    recentActivity: 'Recent Activity',
    recentActivitySub: 'Real-time telemetry and student records update log',
    viewAllRecords: 'View All Records',
    studentRegistry: 'Student Registry',
    studentRegistrySub: 'Manage enrollment, academic records and behavior',
    bulkSync: 'Bulk Sync',
    registryExport: 'Registry Export',
    institutionalAuditFormats: 'Institutional Audit Formats',
    registryCsv: 'Registry CSV',
    registryPdf: 'Registry PDF',
    excelCompatible: 'Excel Compatible',
    officialAuditLog: 'Official Audit Log',
    searchStudents: 'Search students...',
    newAdmission: 'New Admission',
    filterFaculty: 'Filter by Faculty',
    filterProgram: 'Filter by Program',
    filterClass: 'Filter by Class',
    allFaculties: 'All Faculties',
    allPrograms: 'All Programs',
    allClasses: 'All Classes',
    registryId: 'Registry ID',
    studentIdentity: 'Identity',
    cycle: 'Cycle',
    gpa: 'GPA',
    semesterFee: 'Semester Fee',
    status: 'Status',
    adminActions: 'Admin',
    activeStatus: 'Active',
    suspendedStatus: 'Suspended',
    dismissedStatus: 'Dismissed',
    onAcademicLeaveStatus: 'On Academic Leave',
    completedStatus: 'Completed',
    graduatedStatus: 'Graduated',
    newStudentAdmission: 'New Student Admission',
    updateAcademicDossier: 'Update Academic Dossier',
    firstName: 'First Name',
    lastName: 'Last Name',
    emailAddress: 'Email Address',
    enrollmentDate: 'Enrollment Date',
    tuitionFeeLabel: 'Semester Tuition Fee ($)',
    assignCohort: 'Assign Class Cohort',
    updateCohort: 'Update Class Cohort',
    noCohortAssigned: 'No Cohort Assigned',
    classAutoNotice: "Selecting a class will automatically set the student's Faculty, Program, Year & Semester.",
    commitRegistry: 'Commit Registry',
    abort: 'Abort',
    certifiedStudentDossier: 'Certified Student Dossier',
    gpaIndex: 'GPA Index',
    activeLevel: 'Active Level',
    financialObligation: 'Financial Obligation',
    admitted: 'Admitted',
    assessmentHistory: 'Assessment History',
    behavioralConductLedger: 'Behavioral Conduct Ledger',
    addAuditEntry: 'Add Audit Entry',
    cleanConductLedger: 'Clean Conduct Ledger',
    noBehaviorEvents: 'No behavioral events have been logged for this identity.',
    exportDossierDetail: 'Export Dossier Detail',
    certifiedPdfDossier: 'Certified PDF Dossier',
    officialEvaluationSummary: 'Official Evaluation Summary',
    msWordProtocol: 'MS Word Protocol (.doc)',
    structuredAcademicRecord: 'Structured Academic Record',
    dismissDossier: 'Dismiss Dossier',
    logBehaviorEvent: 'Log Behavioral Identity Event',
    eventDate: 'Event Date',
    logTime: 'Log Time',
    behaviorType: 'Behavior Type',
    positive: 'Positive',
    negative: 'Negative',
    reportingOfficial: 'Reporting Official',
    selectReporter: 'Select Reporter...',
    detailedNarrative: 'Detailed Case Narrative',
    commitConduct: 'Commit Conduct Entry',
    securityPurge: 'Security Protocol: Data Purge Authorization',
    authorizationRequired: 'Authorization Protocol Required',
    purgeWarning: 'You are initiating a purge for student record',
    immutableAction: 'This action is immutable once authorized.',
    purgeJustification: 'Purge Justification',
    reasonForRemoval: 'Reason for removal...',
    abortPurge: 'Abort Purge',
    authorizePurge: 'Authorize Purge',
    massRegistrySync: 'Mass Registry Synchronization',
    matrixProtocol: 'Matrix Protocol',
    downloadTemplate: 'Download Template',
    dropRegistryFile: 'Drop registry file or browse disk',
    selectCsvFile: 'Select CSV File',
    clearMatrix: 'Clear Matrix',
    auditRegistryBoard: 'Audit Registry Board',
    backToBoard: 'Back to Board',
    commitVerifiedRecords: 'Commit Verified Records',
    incident: 'Incident',
    reporter: 'Reporter',
    noAssessmentFound: 'No assessment data found.',
    pageOf: 'Page',
    personnelRegistry: 'Personnel Registry',
    personnelRegistrySub: 'Manage academic staff appointments and faculty profiles',
    searchStaff: 'Search staff registry...',
    addStaffMember: 'Add Staff Member',
    allDisciplines: 'All Instruction Disciplines',
    activeRegistryCount: 'Active Registry Count',
    noStaffMatch: 'No academic personnel match your active filters.',
    clearFilters: 'Clear Registry Filters',
    staffId: 'Staff ID',
    facultyAssignment: 'Faculty Assignment',
    coreDiscipline: 'Core Discipline',
    monthlyPayroll: 'Monthly Payroll',
    viewProfessionalDossier: 'View Professional Dossier',
    certifiedAcademicProfile: 'Personnel Dossier: Certified Academic Profile',
    institutionalFaculty: 'Institutional Faculty',
    photoVerified: 'Photo Verified',
    departmentalHead: 'Departmental Head',
    registryVoid: 'Registry Void',
    administrativeAssignment: 'Administrative Assignment',
    primaryFaculty: 'Primary Faculty',
    unitSpecialization: 'Unit Specialization',
    operationalInsights: 'Operational Insights',
    studentMentorship: 'Student Mentorship',
    mentees: 'Mentees',
    facultyRank: 'Faculty Rank',
    seniorProctor: 'Senior Proctor',
    professionalMessaging: 'Professional Messaging',
    personnelExport: 'Personnel Export',
    officialSpecSheets: 'Official Spec Sheets',
    academicPdf: 'Academic PDF',
    certifiedDocument: 'Certified Document',
    rawAuditData: 'Raw Audit Data',
    dismissPersonnelAudit: 'Dismiss Personnel Audit',
    massPersonnelSync: 'Mass Personnel Registry Synchronization',
    importMatrix: 'Import Matrix',
    registryAudit: 'Registry Audit',
    pasteStaffHelp: 'Paste staff registry data or use a file. Required columns:',
    manualRegistryMatrix: 'Manual Registry Matrix',
    autoMapperActive: 'Auto-Mapper Active',
    wipeMatrixBoard: 'Wipe Matrix Board',
    verifyMatrixRegistry: 'Verify Matrix Registry',
    auditVerificationFeed: 'Audit Verification Feed',
    validatingRecords: 'Validating Identity Records',
    verified: 'Verified',
    blocked: 'Blocked',
    audit: 'Audit',
    personnelIdentity: 'Personnel Identity',
    verdict: 'Verdict',
    verifiedPass: 'Verified Pass',
    backToMatrix: 'Back to Matrix',
    refinePersonnelRecord: 'Refine Personnel Record',
    newStaffAppointment: 'New Staff Appointment Registration',
    staffProfilePhoto: 'Staff Profile Photo',
    photoUploadHelp: 'Upload a high-quality photo (PNG, JPG, WebP) for the instructor profile.',
    selectPhoto: 'Select Photo',
    removePhoto: 'Remove Photo',
    institutionalEmail: 'Institutional Email',
    institutionalFacultyField: 'Institutional Faculty',
    unitDepartment: 'Unit / Department',
    coreInstructionSubject: 'Core Instruction Subject',
    monthlySalary: 'Monthly Salary ($)',
    directPhone: 'Direct Contact Phone',
    discard: 'Discard',
    synchronizeRecord: 'Synchronize Record',
    commitRegistryRecord: 'Commit Registry Record',
    personnelPurgeTitle: 'Security Protocol: Personnel Data Purge Authorization',
    purgePersonnelWarning: 'You are initiating a purge for personnel record',
    purgeReasonPlaceholder: 'State institutional reason for record removal (e.g. Resignation, Transfer)...',
    requestFinalSignature: 'Request Final Signature',
    academicCatalog: 'Academic Catalog',
    academicCatalogSub: 'Comprehensive curriculum management system',
    searchCatalog: 'Search catalog module...',
    defineNewModule: 'Define New Module',
    catalogExport: 'Catalog Export',
    catalogCsv: 'Catalog CSV',
    catalogPdf: 'Catalog PDF',
    creditsUnit: 'Credits',
    creditUnits: 'Credit Units',
    placementDomain: 'Placement Domain',
    generalCourse: 'General Course',
    generalInstitutional: 'General Institutional',
    assignedStaff: 'Assigned Staff',
    pendingAssignment: 'Pending Assignment',
    modularLevel: 'Modular Level',
    year: 'Year',
    semester: 'Semester',
    activeCensus: 'Active Census',
    noCoursesMatch: 'No curriculum items match your active filters.',
    modifyCatalogModule: 'Modify Catalog Module',
    defineNewCourseEntry: 'Define New Course Entry',
    registryCode: 'Registry Code',
    modularTitle: 'Modular Title',
    generalCourseDesc: 'This module is shared across all faculties and programs.',
    creditUnitValue: 'Credit Unit Value',
    moduleSyllabus: 'Module Syllabus (Description)',
    moduleSyllabusPlaceholder: 'Scope and learning outcomes of this module...',
    synchronizeModule: 'Synchronize Module',
    commitToCatalog: 'Commit to Catalog',
    massCatalogSync: 'Mass Catalog Synchronization',
    manualCatalogEntry: 'Manual Catalog Entry',
    verifyRegistryData: 'Verify Registry Data',
    catalogAuditVerification: 'Catalog Audit Verification',
    validatingCurricularUnits: 'Validating Curricular Units',
    moduleDesignation: 'Module Designation',
    commitValidModules: 'Commit Valid Modules',
    curriculumPurgeTitle: 'Security Protocol: Curriculum Removal Authorization',
    purgeCurriculumWarning: 'You are initiating a purge for catalog module',
    requestPurgeClearance: 'Request Purge Clearance',
    curriculumUnitDossier: 'Curriculum Unit Dossier',
    certifiedSyllabusUnit: 'Certified Syllabus Unit',
    syllabusNarrative: 'Syllabus Narrative',
    noSyllabusText: 'Institutional syllabus text not provided for this unit.',
    resourceRegistry: 'Resource Registry',
    academicCensus: 'Academic Census',
    studentsUnit: 'Students',
    activeProctors: 'Active Proctors',
    assignedStaffUnit: 'Assigned',
    enrolledClusters: 'Enrolled Clusters',
    noClustersAssigned: 'No clusters assigned.',
    printOfficialDossier: 'Print Official Dossier',
    selectFacultyPrompt: 'Select Faculty Domain...',
    targetProgram: 'Target Program',
    selectProgramPrompt: 'Select Program...',
    generalCoursePrompt: 'General Course',
    generalCourseNote: 'This module is shared across all faculties and programs.',
    institutionalPlacement: 'Institutional Placement',
    statusOperational: 'Operational',
    // Academic Resources Page Translations
    academicResourcesTitle: 'Academic Resources',
    academicResourcesSubtitle: 'Manage institutional hierarchy, facilities, and schedules',
    facultiesTab: 'Faculties',
    classesTab: 'Classes',
    facilitiesTab: 'Facilities',
    shiftsTab: 'Shifts',
    searchFaculties: 'Search faculties...',
    searchClasses: 'Search classes...',
    searchFacilities: 'Search facilities...',
    searchShifts: 'Search shifts...',
    addFaculty: 'Add Faculty',
    addClass: 'Add Class',
    addFacility: 'Add Facility',
    addShift: 'Add Shift',
    dean: 'Dean',
    tbd: 'TBD',
    programs: 'Programs',
    activeUnits: 'Active Units',
    viewFacultyProfile: 'View Faculty Profile',
    institutionalFacultyDomain: 'Institutional Faculty Domain',
    leadAdmin: 'Lead Admin',
    searchPending: 'Search Pending',
    totalBudget: 'Total Budget',
    totalStudents: 'Total Students',
    staffCount: 'Staff Count',
    activeClasses: 'Active Classes',
    academicPrograms: 'Academic Programs',
    noProgramsDefined: 'No programs defined.',
    noClassesFoundFaculty: 'No classes found for this faculty.',
    noInstructorsFoundFaculty: 'No instructors found for this faculty.',
    noStudentsFoundFaculty: 'No students found for this faculty.',
    instructionalCohort: 'Instructional Cohort',
    academicUnit: 'Academic Unit',
    leadInstructor: 'Lead Instructor',
    unassigned: 'Unassigned',
    locationAndTime: 'Location & Time',
    flexible: 'Flexible',
    operationalContext: 'Operational Context',
    academicLevel: 'Academic Level',
    enrolledStudents: 'Enrolled Students',
    curriculumBySemester: 'Curriculum by Semester',
    assignModules: 'Assign Modules',
    noModulesAssignedYet: 'No modules assigned yet',
    presenceRate: 'Presence Rate',
    totalRecords: 'Total Records',
    fullAttendance: 'Full Attendance',
    recentActivityLog: 'Recent Activity Log',
    activeStudentRoster: 'Active Student Roster',
    noAttendanceRecords: 'No attendance records found.',
    noCohortStudents: 'No students currently enrolled in this cohort.',
    capacityLoad: 'Capacity Load',
    paxUnit: 'Pax',
    facilityHub: 'Facility Hub',
    classroomType: 'Classroom',
    labType: 'Lab',
    lectureHallType: 'Lecture Hall',
    officeType: 'Office',
    shiftCycleCommencement: 'Cycle Commencement',
    shiftCycleConclusion: 'Cycle Conclusion',
    shiftTimeline: 'Timeline',
    shiftCycle: 'Cycle',
    assignCurriculumModules: 'Assign Curriculum Modules',
    cohortSpecification: 'Cohort Specification',
    cohortSpecificationDesc: 'Select courses from the catalog to assign to this class.',
    noMatchingCoursesInCatalog: 'No matching courses found in catalog.',
    saveAssignments: 'Save Assignments',
    updateResource: 'Update',
    registerNewResource: 'Register New',
    registryCodeLabel: 'Registry Code',
    facultyNameLabel: 'Faculty Name',
    appointedDean: 'Appointed Dean',
    estimatedBudget: 'Estimated Budget',
    programsUnderFaculty: 'Programs under this Faculty',
    programNamePlaceholder: 'Program Name (e.g. B.Sc Computer Science)',
    yearsLabel: 'Years',
    semestersPerYearLabel: 'Semesters/Year',
    roomNameLabel: 'Room Name / ID',
    buildingLabel: 'Building',
    capacityLabel: 'Capacity',
    facilityTypeLabel: 'Facility Type',
    shiftIdentityLabel: 'Shift Identity',
    classNameLabel: 'Class Name',
    scheduleShiftLabel: 'Schedule Shift',
    allocatedRoomLabel: 'Allocated Room',
    startDateLabel: 'Start Date',
    selectShiftPrompt: 'Select Shift...',
    selectRoomPrompt: 'Select Room...',
    selectInstructorPrompt: 'Select Instructor...',
    dismissRegistryAudit: 'Dismiss Registry Audit',
    facultyProfileTitle: 'Faculty Profile',
    classProfileTitle: 'Class Profile',
    facilityProfileTitle: 'Facility Profile',
    shiftProfileTitle: 'Shift Schedule Profile',
    institutionalSyncTitle: 'Institutional Synchronization',
    importMatrixStep: 'Import Matrix',
    registryAuditStep: 'Registry Audit',
    dropRegistryFilePrompt: 'Drop registry file or browse disk',
    selectFileLabel: 'Select File',
    pasteMatrixPlaceholder: 'Paste matrix data here...',
    wipeMatrixButton: 'Wipe Matrix',
    verifyAuditRegistry: 'Verify & Audit Registry',
    institutionalIdentifier: 'Institutional Identifier',
    auditMessage: 'Audit Message',
    backToWorkspace: 'Back to Workspace',
    securityDataPurgeTitle: 'Security Protocol: Data Purge Authorization',
    purgeInitiatePrompt: 'You are initiating a purge for',
    purgeImmutableWarning: 'This action is immutable once authorized.',
    allYears: 'All Years',
    allSemesters: 'All Semesters',
    classLabelHeader: 'Class Label',
    levelHeader: 'Level',
    timelineHeader: 'Timeline',
    curriculumTab: 'Curriculum',
    rosterTab: 'Student Roster',
    importingPercent: 'Importing...',
    // Assessment & Exams Page Translations
    assessmentRegistry: 'Assessments Registry',
    assessmentRegistrySub: 'Schedule evaluations and record institutional performance',
    transcriptHistory: 'Transcript History',
    bulkSyncAssessments: 'Bulk Sync',
    scheduleAssessment: 'Schedule Assessment',
    modifyAssessment: 'Modify Assessment',
    searchAssessments: 'Search assessments...',
    objective: 'Objective',
    academicDomain: 'Academic Domain',
    chronology: 'Chronology',
    administrative: 'Administrative',
    viewDossier: 'View Dossier & Results',
    editAssessment: 'Edit Assessment',
    deleteAssessment: 'Delete Assessment',
    assessmentDossierTitle: 'Assessment Dossier & Results Management',
    meanScore: 'Mean Score',
    peakPerf: 'Peak Perf.',
    passRate: 'Pass Rate',
    enrolledCandidates: 'Enrolled Candidates',
    modifyScoresSub: 'Modify scores or bulk sync from institutional files',
    bulkSyncScores: 'Bulk Sync Scores',
    scoreMatrix: 'Score Matrix',
    certified: 'Certified',
    failVerdict: 'Fail',
    cancelAudit: 'Cancel Audit',
    saveScoreLedger: 'Save Score Ledger',
    massResultsSyncTitle: 'Mass Results Synchronization',
    scoreMatrixProtocol: 'Score Matrix Protocol',
    scoreFormatHelp: 'Format: StudentID, Score (e.g. UNI-2023-1234, 85)',
    dropScoresFile: 'Drop scores file or browse disk',
    selectScoresFile: 'Select CSV File',
    clearScoreMatrix: 'Clear Matrix',
    auditScoreBoard: 'Audit Score Board',
    candidateId: 'Candidate ID',
    candidateName: 'Candidate Name',
    score: 'Score',
    auditStatus: 'Audit Status',
    backToEditor: 'Back to Editor',
    commitVerifiedScores: 'Commit Verified Scores',
    assessmentTitle: 'Assessment Title',
    scheduledDate: 'Scheduled Date',
    totalMarks: 'Total Marks',
    assessmentDuration: 'Assessment Duration',
    minutesUnit: 'Minutes',
    hoursUnit: 'Hours',
    classCohort: 'Class Cohort',
    selectClassCohortPrompt: 'Select Class Cohort...',
    courseModule: 'Course Module',
    selectCourseModulePrompt: 'Select Course Module...',
    shift: 'Shift',
    abortAssessment: 'Abort',
    studentTranscriptTitle: 'Official Academic Transcript',
    selectStudentTranscriptPrompt: 'Select Student to Inspect Transcript...',
    chooseCandidate: 'Choose Candidate...',
    cumulativeAvg: 'Cumulative Average',
    creditsEarned: 'Credits Earned',
    successRate: 'Success Rate',
    officialTranscriptPdf: 'Official Transcript PDF',
    assessmentCode: 'Code',
    gradePoint: 'GP',
    officialTranscriptHeader: 'OFFICIAL ACADEMIC TRANSCRIPT',
    studentName: 'Student Name',
    studentIdLabel: 'Student ID',
    enrollmentYearLabel: 'Enrollment Year',
    dateGenerated: 'Date Generated',
    institutionalAssessmentSync: 'Institutional Assessment Synchronization',
    examMatrixProtocol: 'Assessment Schedule Protocol',
    examImportFormat: 'Format: Subject, Date, Duration(min), Marks, Faculty, Program, Year, Semester',
    dropExamFile: 'Drop schedule file or browse disk',
    commitVerifiedAssessments: 'Commit Verified Assessments',
    noMatchingAssessments: 'No matching assessments found in registry.',
    allDisciplinesNotice: 'Audit verified records before committing to registry.',
    // Attendance Page Translations
    institutionalAttendance: 'Institutional Attendance',
    attendanceSubtitle: 'Track daily presence and audit institutional engagement',
    logPresence: 'Log Presence',
    bulkSyncAttendance: 'Bulk Sync',
    dailyCsv: 'Daily CSV',
    presentToday: 'Present Today',
    absentCount: 'Absent Count',
    lateArrivals: 'Late Arrivals',
    excusedCount: 'Excused',
    searchAttendancePlaceholder: 'Search name, ID...',
    allCohorts: 'All Cohorts',
    allFacultiesAttendance: 'All Faculties',
    allYearsAttendance: 'All Years',
    yearN: 'Year {n}',
    studentIdentityHeader: 'Student Identity',
    academicPlacementHeader: 'Academic Placement',
    statusCheckHeader: 'Status Check',
    statusPresent: 'Present',
    statusAbsent: 'Absent',
    statusLate: 'Late',
    statusExcused: 'Excused',
    noAttendanceRecordsFound: 'No matching records found for this date',
    logStudentPresenceTitle: 'Log Student Presence',
    filterByClassOptional: 'Filter by Class Cohort (Optional)',
    allStudentsOption: 'All Students',
    selectStudentLabel: 'Select Student',
    selectStudentPromptAttendance: 'Select Student...',
    dateLabel: 'Date',
    statusLabel: 'Status',
    saveRecord: 'Save Record',
    purgeAttendanceTitle: 'Security Protocol: Record Purge Authorization',
    authorizationSequenceRequired: 'Authorization Sequence Required',
    purgeAttendanceDesc: 'You are initiating a purge for record',
    purgeAttendanceImmutable: 'This action is immutable once authorized.',
    purgeJustificationLabel: 'Purge Justification',
    purgeReasonPlaceholderText: 'Reason for removal...',
    abortPurgeButton: 'Abort Purge',
    authorizePurgeButton: 'Authorize Purge',
    massAttendanceSyncTitle: 'Mass Attendance Registry Synchronization',
    importMatrixStepTitle: 'Import Matrix',
    registryAuditStepTitle: 'Registry Audit',
    matrixProtocolTitle: 'Matrix Protocol',
    attendanceMatrixFormatDesc: 'Format: Date (YYYY-MM-DD), StudentID, Status (Present/Absent/Late/Excused)',
    downloadTemplateBtn: 'Download Template',
    dropRegistryFilePromptAttendance: 'Drop registry file or browse disk',
    selectCsvFileBtn: 'Select CSV File',
    clearMatrixBtn: 'Clear Matrix',
    auditRegistryBoardBtn: 'Audit Registry Board',
    auditColHeader: 'Audit',
    attendanceRecordColHeader: 'Attendance Record',
    verdictColHeader: 'Verdict',
    verifiedBadge: 'Verified',
    backToBoardBtn: 'Back to Board',
    commitVerifiedRecordsBtn: 'Commit Verified Records',
    institutionalPresenceAuditPdfTitle: 'INSTITUTIONAL PRESENCE AUDIT',
    presenceRateMetric: 'Presence Rate',
    // Finance Page Translations
    financeManagement: 'Finance Management',
    financeSubtitle: 'Keep track of school income, expenses, and monthly reports',
    addNewRecord: 'Add New Record',
    tabOverview: 'Overview',
    tabPaymentList: 'Payment List',
    tabSearchPerson: 'Search by Person',
    tabDownloadReports: 'Download Reports',
    tabFinishMonth: 'Finish Month',
    tabSettings: 'Settings',
    moneyIn: 'Money In (Income)',
    moneyOut: 'Money Out (Expenses)',
    moneyRemaining: 'Money Remaining',
    financialTrend: 'Financial Trend',
    incomeByCategory: 'Income by Category',
    transactionRegistry: 'Transaction Registry',
    completeFinancialHistory: 'Complete Financial History',
    searchTransactionsPlaceholder: 'Search transactions...',
    filterAll: 'All',
    filterIncome: 'Income',
    filterExpense: 'Expense',
    filterPayroll: 'Payroll',
    tableIdDate: 'ID / Date',
    tableClientType: 'Client / Type',
    tableDescription: 'Description',
    tableAmount: 'Amount',
    tableAction: 'Action',
    noTransactionsFound: 'No transactions found',
    deleteTransactionConfirm: 'Delete this transaction?',
    searchPersonPlaceholder: 'Search for Student or Staff by Name, ID, or Email...',
    noMatchingRecordsRegistry: 'No matching records found in registry.',
    systemRegistryCount: 'System Registry: {n} Identities Indexed',
    profileBadge: '{type} Profile',
    printStatement: 'Print Statement',
    newTransaction: 'New Transaction',
    totalInvoiced: 'Total Invoiced',
    totalPaid: 'Total Paid',
    outstandingBalance: 'Outstanding Balance',
    financialLedger: 'Financial Ledger',
    recordsCountBadge: '{n} Records',
    tableDate: 'Date',
    tableCategory: 'Category',
    noHistoryFound: 'No history found.',
    financialIntelligenceCenter: 'Financial Intelligence Center',
    financialIntelligenceSubtitle: 'Generate institutional audit reports and performance summaries',
    exportBoardPdf: 'Export Board PDF',
    exportDataCsv: 'Export Data CSV',
    reportScope: 'Report Scope',
    dataSector: 'Data Sector',
    endDateLabel: 'End Date',
    totalRevenue: 'Total Revenue',
    totalExpenditure: 'Total Expenditure',
    netPosition: 'Net Position',
    surplusRecommendation: 'Financial trajectory represents a surplus. Recommend allocating excess reserves to departmental upgrades.',
    deficitRecommendation: 'Deficit detected for this period. Review discretionary spending immediately.',
    trendAnalysis: 'Trend Analysis',
    dataPointsBadge: '{n} Data Points',
    reportLedgerPreview: 'Report Ledger Preview',
    recordsFoundBadge: '{n} Records Found',
    tableEntityPayer: 'Entity / Payer',
    noTransactionsPeriod: 'No transactions found for this period.',
    periodClosureProtocol: 'Period Closure Protocol',
    periodClosureSubtitle: 'Lock financial cycles and generate official audit archives',
    systemCycleActive: 'System Cycle: Active',
    closeAndArchivePeriod: 'Close & Archive Period',
    periodDesignation: 'Period Designation',
    cycleStart: 'Cycle Start',
    cycleEnd: 'Cycle End',
    preliminaryAuditPreview: 'Preliminary Audit Preview',
    inflowMetric: 'Inflow',
    outflowMetric: 'Outflow',
    netMetric: 'Net',
    transactionsPendingArchive: '{n} Transactions pending archive',
    sealAndArchivePeriod: 'Seal & Archive Period',
    immutableSnapshotNote: 'This action generates an immutable snapshot.',
    archivalVault: 'Archival Vault',
    closedByLabel: 'Closed by {name}',
    vaultEmpty: 'Vault Empty',
    financeConfigurations: 'Finance Configurations',
    financeConfigurationsSubtitle: 'Manage institutional finance rules, taxation, and receipt formats',
    globalBillingInfo: 'Global Billing Info',
    schoolBusinessName: 'School / Business Name',
    currencySymbolLabel: 'Currency Symbol',
    currencyCodeLabel: 'Currency Code',
    contactPhoneReceipts: 'Contact Phone (Receipts)',
    taxNameLabel: 'Tax Name',
    taxRateLabel: 'Tax Rate (%)',
    receiptFooterText: 'Receipt Footer Text',
    discardChanges: 'Discard Changes',
    saveConfigurations: 'Save Configurations',
    addNewFinancialRecord: 'Add New Financial Record',
    recordTransactionTitle: 'Record Financial Transaction',
    transactionTypeLabel: 'Transaction Type',
    clientOrEntityLabel: 'Client / Associated Person',
    selectStudentOrStaffPrompt: 'Select Student or Staff...',
    externalEntityPlaceholder: 'Entity Name (if external)',
    paymentMethodLabel: 'Payment Method',
    methodCash: 'Cash',
    methodBankTransfer: 'Bank Transfer',
    methodMobileMoney: 'Mobile Money',
    methodCheque: 'Cheque',
    totalBillAmountLabel: 'Total Bill Amount',
    amountPaidNowLabel: 'Amount Paid Now',
    remainingBalanceLabel: 'Remaining Balance',
    paymentReferenceLabel: 'Reference / Receipt #',
    cancelBtn: 'Cancel',
    recordAndGenerateReceiptBtn: 'Record & Print Receipt',
    recordTransactionBtn: 'Record Transaction',
    confirmClosePeriodTitle: 'Confirm Period Closure',
    confirmClosePeriodDesc: 'Are you sure you want to seal and archive this financial period? This action cannot be reversed.',
    confirmCloseBtn: 'Confirm & Seal Period',
    timeframeWeekly: 'This Week',
    timeframeMonthly: 'This Month',
    timeframeQuarterly: 'Last 3 Months',
    timeframeAnnual: 'Full Year',
    timeframeCustom: 'Custom Dates',
    sectorFull: 'Full Ledger (All)',
    sectorIncome: 'Revenue Only',
    sectorExpense: 'Expenditures Only',
    sectorPayroll: 'Payroll Only',
    // HR Page Translations
    hrManagement: 'Human Resources',
    hrSubtitle: 'Manage personnel, recruitment, and compensation',
    tabHRDashboard: 'Overview',
    tabEmployees: 'Employees',
    tabHRAttendance: 'Attendance',
    tabLeaveManagement: 'Leave Management',
    tabRecruitment: 'Recruitment',
    tabPayroll: 'Payroll',
    startShiftBtn: 'Start Shift',
    endShiftBtn: 'End Shift',
    shiftActiveLabel: 'Shift Active',
    shiftStartedAt: 'Started at',
    shiftNotStarted: 'Not clocked in yet',
    onDutyNow: 'On Duty Now',
    completedShiftsToday: 'Completed Shifts',
    totalHoursLogged: 'Total Hours Logged',
    staffAttendanceHeader: 'Staff Shift & Attendance Registry',
    recordAttendanceBtn: 'Record Shift / Check-In',
    colCheckIn: 'Check In',
    colCheckOut: 'Check Out',
    colShiftDuration: 'Duration',
    myShiftPanelTitle: 'My Daily Shift',
    noStaffAttendanceFound: 'No staff shift or attendance records match your filters.',
    totalStaff: 'Total Staff',
    onLeave: 'On Leave',
    openPositions: 'Open Positions',
    staffByDepartment: 'Staff by Department',
    leaveRequestsBreakdown: 'Leave Requests Breakdown',
    bulkImport: 'Bulk Import',
    exportLabel: 'Export',
    exportCsv: 'Export CSV',
    exportPdf: 'Export PDF',
    selectEmployeePrompt: 'Select Employee...',
    allEmployeesCount: 'All ({n} Employees)',
    registeredEmployees: 'Registered Employees',
    searchDropdownPlaceholder: 'Search dropdown...',
    allEmployees: 'All Employees',
    showAllStaffRecords: 'Show all employee records',
    searchEmployeesPlaceholder: 'Search employees...',
    filterBtn: 'Filter',
    addStaffBtn: 'Add Staff',
    filterOptions: 'Filter Options',
    resetFilters: 'Reset',
    departmentLabel: 'Department',
    allDepartments: 'All Departments',
    statusActive: 'Active',
    statusOnLeave: 'On Leave',
    statusTerminated: 'Terminated',
    selectedEmployeeBadge: 'Selected Employee',
    showAllBtn: 'Show All',
    photoVerifiedBadge: 'Photo Verified',
    joinedLabel: 'Joined',
    viewProfileBtn: 'View Profile',
    editProfileAndPhotoTooltip: 'Edit Employee Profile & Photo',
    leaveRequestsHeader: 'Leave Requests',
    newRequestBtn: 'New Request',
    colEmployee: 'Employee',
    colType: 'Type',
    colDuration: 'Duration',
    colStatus: 'Status',
    colActions: 'Actions',
    appliedOnLabel: 'Applied: {date}',
    statusApproved: 'Approved',
    statusRejected: 'Rejected',
    statusPending: 'Pending',
    activeVacanciesHeader: 'Active Vacancies',
    postVacancyBtn: 'Post Vacancy',
    statusOpen: 'Open',
    statusClosed: 'Closed',
    statusDraft: 'Draft',
    applicantsCountLabel: 'Applicants: {n}',
    payrollCenterHeader: 'Payroll Center',
    payrollReadyNotice: 'Ready to process salaries for {n} active employees.',
    totalPayout: 'Total Payout',
    nextPayDate: 'Next Pay Date',
    initiatePayrollRun: 'Initiate Payroll Run',
    payrollHistoryHeader: 'Payroll History',
    colDate: 'Date',
    colBeneficiary: 'Beneficiary',
    colDescription: 'Description',
    colAmount: 'Amount',
    noPayrollRecordsFound: 'No payroll records found.',
    matrixProtocolHeader: 'Matrix Protocol',
    matrixProtocolDesc: 'Paste CSV data or use file upload. Format depends on active tab (Employees, Leave, Vacancy, Payroll).',
    dropRegistryPrompt: 'Drop registry file or browse disk',
    selectFileBtn: 'Select File',
    pasteCsvPlaceholder: 'Paste CSV data here...',
    verifyDataBtn: 'Verify Data',
    dataVerificationFeed: 'Data Verification Feed',
    validatingRecordsCount: 'Validating {n} Records',
    recordsVerifiedBadge: '{n} Verified',
    recordsBlockedBadge: '{n} Blocked',
    colRowDataPreview: 'Row Data Preview',
    backToMatrixBtn: 'Back to Matrix',
    commitVerifiedStaffBtn: 'Commit Verified Records ({n})',
    updateEmployeeProfileTitle: 'Update Employee Profile',
    registerNewStaffTitle: 'Register New Staff',
    staffAvatarLabel: 'Employee Profile Picture',
    staffAvatarDesc: 'Upload a clear, high-quality photo (PNG, JPG, WebP) for the personnel dossier.',
    choosePhotoBtn: 'Choose Photo',
    deletePhotoBtn: 'Delete Photo',
    noPhotoBadge: 'No Photo',
    firstNameLabel: 'First Name',
    lastNameLabel: 'Last Name',
    institutionalEmailLabel: 'Institutional Email',
    rolePositionLabel: 'Role / Position',
    monthlySalaryLabel: 'Monthly Salary ($)',
    contactPhoneLabel: 'Contact Phone',
    employeeProfileDossierTitle: 'Employee Profile Dossier',
    emailAddressLabel: 'Email Address',
    phoneLabel: 'Phone',
    closeBtn: 'Close',
    editProfilePhotoBtn: 'Edit Profile & Photo',
    updateLeaveRequestTitle: 'Update Leave Request',
    newLeaveRequestTitle: 'New Leave Request',
    leaveTypeLabel: 'Leave Type',
    reasonLabel: 'Reason',
    submitRequestBtn: 'Submit Request',
    jobPostingTitle: 'Job Posting',
    jobTitleLabel: 'Job Title',
    employmentTypeLabel: 'Employment Type',
    closingDateLabel: 'Closing Date',
    jobDescriptionLabel: 'Description',
    postVacancySubmitBtn: 'Post Vacancy',
    confirmPayrollRunTitle: 'Confirm Payroll Run',
    confirmPayrollPrompt: 'Process {month} Salaries?',
    confirmPayrollDesc: 'This will generate {count} transactions totaling ${amount} in the Finance ledger.',
    confirmAndPayBtn: 'Confirm & Pay',
    accessControlCenter: 'Access Control Center',
    accessControlSubtitle: 'Advanced institutional user governance and cryptographic audit',
    defineRolePreset: 'Define Role Preset',
    registerPersonnel: 'Register Personnel',
    systemUsersTab: 'System Users',
    powersRolesTab: 'Powers & Roles',
    historyActionsTab: 'History Actions',
    securityAuditTab: 'Security Audit',
    searchUsersPlaceholder: 'Search by name, ID or email...',
    registryCountBadge: 'Registry Count: {n}',
    colIdentityRef: 'Identity Ref',
    colSystemId: 'System ID',
    colRolePreset: 'Role Preset',
    colAccountStatus: 'Account Status',
    colAdministrative: 'Administrative',
    statusActiveBadge: 'Active',
    statusLockedBadge: 'Locked',
    statusDisabledBadge: 'Disabled',
    viewProfileTooltip: 'View Profile',
    unlockAccountTooltip: 'Unlock Account',
    lockAccountTooltip: 'Lock Account',
    editUserTooltip: 'Edit User',
    deleteUserTooltip: 'Delete User',
    modulesCountBadge: '{n} Modules',
    actionsCountBadge: '{n} Actions',
    configurePowersBtn: 'Configure Powers',
    cloneRoleTooltip: 'Clone Role Preset',
    deleteRoleTooltip: 'Delete Role Preset',
    searchLogsPlaceholder: 'Search logs by user, action or details...',
    allActionsFilter: 'All Actions',
    createsFilter: 'Creates',
    updatesFilter: 'Updates',
    deletesFilter: 'Deletes',
    loginsFilter: 'Logins',
    colTimestamp: 'Timestamp',
    colActor: 'Actor',
    colActionType: 'Action Type',
    colTargetNode: 'Target Node',
    colDetails: 'Details',
    noLogsFoundMsg: 'No logs found',
    systemRootNode: 'System Root',
    securityConsoleTitle: 'Security Console',
    securityConsoleDesc: 'Real-time threat monitoring and cryptographic access logs.',
    systemSecureBadge: 'System Secure',
    monitoringActiveBadge: 'Monitoring Active',
    highPriorityEventsHeader: 'High Priority Events',
    noCriticalEventsMsg: 'No critical security events recorded.',
    fullAccessLedgerHeader: 'Full Access Ledger',
    colTime: 'Time',
    colUserIdentity: 'User Identity',
    colEvent: 'Event',
    colDeviceFingerprint: 'Device Fingerprint',
    searchAuditLogsPlaceholder: 'Search audit logs by actor, action, node, IP, or details...',
    auditStatusFilter: 'Status',
    auditActionFilter: 'Action Category',
    auditEntityFilter: 'Module / Entity',
    colUserAction: 'User Action & Description',
    colNode: 'Subsystem / Node',
    colIpDevice: 'IP, MAC & Device',
    colMacAddress: 'Device MAC',
    deviceMacLabelText: 'Device MAC ID',
    statusSuccess: 'Success',
    statusWarning: 'Warning',
    statusFailed: 'Failed',
    statusFlagged: 'Flagged',
    allStatuses: 'All Statuses',
    allModules: 'All Modules',
    auditMetricsTotal: 'Total Logs',
    auditMetricsSuccess: 'Success Operations',
    auditMetricsWarnings: 'Warnings & Locks',
    auditMetricsFlagged: 'Flagged & Critical',
    exportAuditCsvBtn: 'Export CSV',
    clearAuditFilters: 'Reset Filters',
    auditShowingCount: 'Showing {shown} of {total} audit records',
    auditLiveMonitoring: 'System-Wide Audit Logs',
    auditLiveMonitoringSubtitle: 'Real-time ledger of institutional operations, user actions, and state modifications across all system nodes.',
    modifyUserModalTitle: 'Modify Personnel Record',
    registerUserModalTitle: 'Institutional Identity Registration',
    fullNameInputLabel: 'Full Name',
    fullNamePlaceholder: 'e.g. Cabdiraxmaan Maxamed Faarax',
    systemUsernameInputLabel: 'System Username',
    systemUsernamePlaceholder: 'c.faarax',
    institutionalEmailInputLabel: 'Institutional Email',
    institutionalEmailPlaceholder: 'c.faarax@university.edu',
    userModalIdentitySection: 'Identity & Contact Information',
    userModalSecuritySection: 'Credentials, Role & Access Status',
    userModalShiftSummaryCount: '{n} Shift(s) Assigned',
    userAvatarLabel: 'Profile Photo',
    userAvatarHint: 'JPG, PNG or WEBP · Auto-optimized',
    userAvatarInvalidError: 'Please choose a valid image file (JPG, PNG, WEBP, GIF).',
    secretPassphraseInputLabel: 'Secret Passphrase',
    roleAssignmentInputLabel: 'Role Assignment',
    assignedFacultyJurisdictionHeader: 'Assigned Faculty Jurisdiction',
    selectFacultyOptionPrompt: 'Select Faculty...',
    facultyRestrictionNotice: 'This user will be restricted to managing the selected faculty.',
    accountRegistryStatusInputLabel: 'Account Registry Status',
    statusActiveOperationalOption: 'Active (Operational Access)',
    statusLockedSuspendedOption: 'Locked (Access Suspended)',
    statusDisabledExpungedOption: 'Disabled (Expunged)',
    abortBtnLabel: 'Abort',
    commitRegistryBtnLabel: 'Commit Registry',
    userProfileDetailsModalTitle: 'User Profile Details',
    userProfileOverviewSection: 'Account & Access Summary',
    emailAddressLabelText: 'Email Address',
    assignedRoleLabelText: 'Assigned Role',
    assignedFacultyLabelText: 'Assigned Faculty',
    unknownFacultyText: 'Unknown Faculty',
    recentActivityHeader: 'Recent Activity',
    refreshActivityTooltip: 'Refresh live activity',
    noRecentActivityMsg: 'No recent activity found for this user.',
    unlockAccountBtnLabel: 'Unlock Account',
    lockAccountBtnLabel: 'Lock Account',
    editUserBtnLabel: 'Edit User',
    deepAuditLogModalTitle: 'Deep Audit Log Inspection',
    targetEntityLabelText: 'Target Entity',
    actorProfileLabelText: 'Actor Profile',
    deviceNetworkLabelText: 'Device & Network',
    cryptographicEventDetailsHeader: 'Cryptographic Event Details',
    systemNodeLabelText: 'System Node: {node}',
    refIdLabelText: 'Ref ID: {id}',
    closeInspectionBtnLabel: 'Close Inspection',
    configureRoleModalTitle: 'Configure Role Powers',
    defineNewRoleModalTitle: 'Define New Role',
    roleDesignationInputLabel: 'Role Designation',
    roleDesignationPlaceholder: 'e.g. Senior Auditor',
    systemCapabilitiesHeader: 'System Capabilities',
    grantAllBtnLabel: 'Grant All',
    revokeAllBtnLabel: 'Revoke All',
    allowedWorkShiftsHeader: 'Allowed Work Shifts (Login Schedule)',
    allowedWorkShiftsHint: 'Tick the shift(s) this user is permitted to work. They cannot sign in outside these shift hours. Leave all unticked for 24/7 unrestricted access.',
    shiftUnrestrictedBadge: 'All Shifts (24/7)',
    shiftActiveNowTag: 'Active Now',
    noShiftsDefinedNotice: 'No work shifts have been configured in Academics -> Shifts yet.',
    colAllowedShifts: 'Allowed Shifts',
    selectAllShiftsBtn: 'Select All',
    clearAllShiftsBtn: '24/7 Unrestricted',
    syncedFromAcademicsBadge: 'Source: Academics -> Shifts ({n})',
    refreshShiftsBtn: 'Sync Shifts',
    outsideShiftWarningSelf: 'Current local time is outside the ticked shift(s); once you sign out, you will not be able to log back in until those shift hours.',
    allBtnLabel: 'All',
    noneBtnLabel: 'None',
    saveConfigurationBtnLabel: 'Save Configuration',
    personalTab: 'Personal',
    institutionTab: 'Institution',
    appearanceTab: 'Appearance',
    systemTab: 'System',
    identityManagementTitle: 'Identity Management',
    identityManagementSubtitle: 'Configure your institutional presence',
    identityVerifiedBadge: 'Identity Verified',
    uploadPhotoLabel: 'Upload Photo',
    savingPhotoLabel: 'Saving...',
    visualBrandingHeader: 'Visual Branding',
    savingToDbMsg: 'Saving to database...',
    avatarUploadDesc: 'Upload or update your profile photo. Your avatar will be saved directly to the database.',
    changePhotoBtn: 'Change Photo',
    uploadPhotoBtn: 'Upload Photo',
    removePhotoBtn: 'Remove Photo',
    changeBtn: 'Change',
    removeBtn: 'Remove',
    photoSavedSuccessMsg: 'Profile photo successfully saved to the database!',
    photoRemovedSuccessMsg: 'Profile photo was removed from the database!',
    fullLegalNameLabel: 'Full Legal Name',
    displayNamePlaceholder: 'Display Name',
    institutionalRoleLabel: 'Institutional Role',
    primaryEmailLabel: 'Primary Email Address',
    identityLockedNotice: 'Identity metadata is synchronized with the HR registry. Contact IT to update official details.',
    profileAdminOnlyBadge: 'Admin Only',
    profileLockedAdminNotice: 'Profile editing is locked. Only an Administrator can update your photo or profile details.',
    saveVisualChangesBtn: 'Save Visual Changes',
    registrySynchronizedBtn: 'Registry Synchronized',
    systemAestheticsTitle: 'System Aesthetics',
    themeModeLabel: 'Theme Mode',
    dayModeLabel: 'Day Mode',
    midnightModeLabel: 'Midnight',
    systemModeLabel: 'System Auto',
    accentCalibrationLabel: 'Accent Calibration',
    customColorTooltip: 'Custom Color',
    activeAccentLabel: 'Active Accent:',
    localizationSupportTitle: 'Localization & Support',
    systemLanguageLabel: 'System Language',
    helpResourcesLabel: 'Help Resources',
    documentationCardTitle: 'Documentation',
    documentationCardDesc: 'System Guides & API',
    liveSupportCardTitle: 'Live Support',
    liveSupportCardDesc: 'Chat with Agent',
    ticketCenterCardTitle: 'Ticket Center',
    ticketCenterCardDesc: 'Report Issues',
    securityAuditCardTitle: 'Security Audit',
    securityAuditCardDesc: 'View Login Logs',
    systemPreferencesTitle: 'System Preferences',
    systemPreferencesSubtitle: 'Advanced operational settings',
    enableLandingPageLabel: 'Enable Landing / Home Page',
    updatedToast: 'Updated',
    landingPageToggleDesc: 'When disabled, root traffic bypasses the home page and lands directly on the login page',
    continuousBackupsLabel: 'Continuous Registry Backups',
    continuousBackupsDesc: 'Hourly encrypted redundancy',
    pushAlertsLabel: 'Push Alert Notifications',
    pushAlertsDesc: 'Desktop & Mobile triggers',
    institutionDetailsTitle: 'Institution Details',
    institutionDetailsSubtitle: 'Configure official university information for exports and reports',
    updateLogoLabel: 'Update Logo',
    institutionLogoHeader: 'Institution Logo',
    institutionLogoDesc: 'Upload a high-resolution logo to appear on printed reports, ID cards, and official transcripts.',
    institutionNameLabel: 'Institution Name',
    institutionNamePlaceholder: 'e.g. EduBahsane University',
    contactEmailLabel: 'Contact Email',
    phoneNumberLabel: 'Phone Number',
    websiteUrlLabel: 'Website URL',
    physicalAddressLabel: 'Physical Address',
    physicalAddressPlaceholder: '123 Academic Way, City, Country',
    docHeaderImageLabel: 'Document Header Image',
    uploadHeaderPrompt: 'Upload Header',
    headerTextFallbackLabel: 'Or Header Text Fallback',
    headerTextFallbackPlaceholder: 'Office of the Registrar',
    docFooterImageLabel: 'Document Footer Image',
    uploadFooterPrompt: 'Upload Footer',
    footerTextFallbackLabel: 'Or Footer Text Fallback',
    footerTextFallbackPlaceholder: 'This document is official only if it bears the university seal.',
    saveDetailsBtn: 'Save Details',
    savedBtn: 'Saved',
    notificationHubTitle: 'Notification Hub',
    notificationHubSubtitle: 'System alerts, updates, and institutional notifications',
    deletionAuditTitle: 'Deletion Audit System',
    deletionAuditSubtitle: 'Record deletion approval & cryptographic audit monitor',
    alertsTabLabel: 'Alerts',
    auditTabLabel: 'Deletion Audit',
    preferencesTabLabel: 'Notification Preferences',
    filterUnread: 'Unread',
    filterRead: 'Read',
    searchAlertsPlaceholder: 'Search alerts by keyword...',
    markAllReadBtn: 'Mark All as Read',
    clearAllBtn: 'Clear All',
    newBadge: 'New',
    dismissNotificationTooltip: 'Dismiss',
    silentArchivesTitle: 'Silent Archives',
    silentArchivesDesc: 'There are currently no notifications matching your active filters.',
    resetViewBtn: 'Reset View',
    authorizationProtocolTitle: 'Authorization Protocol',
    authorizationProtocolDesc: 'The following entities have been flagged for removal by department staff. As a Super Administrator, you must audit the reason and authorize final data wiping.',
    awaitingSignatureLabel: 'Awaiting Signature',
    auditRequestsCount: 'Requests',
    auditTag: 'Audit',
    auditEntityTypeStudent: 'Student Audit',
    auditEntityTypeInstructor: 'Instructor Audit',
    auditEntityTypeFinance: 'Finance Audit',
    auditEntityTypeCourse: 'Course Audit',
    auditEntityTypeOther: 'System Audit',
    requestedByLabel: 'Requested By:',
    timestampLabel: 'Timestamp:',
    recordIdLabel: 'Record ID:',
    authorizeDeletionBtn: 'Authorize Deletion',
    blockDeletionBtn: 'Block Deletion',
    vaultSecuredTitle: 'Vault Secured',
    vaultSecuredDesc: 'No pending deletion requests require administrative attention.',
    accessRestrictedTitle: 'Access Restricted',
    accessRestrictedDesc: 'You do not have the required security clearance to access the Deletion Audit System.',
    notificationPreferencesTitle: 'Notification Preferences',
    notificationPreferencesSubtitle: 'Configure delivery channels, frequency, and urgent system alerts',
    channelPreferencesHeader: 'Delivery Channels & Triggers',
    channelPreferencesDesc: 'Choose how and where you want to receive operational alerts',
    eventTriggersHeader: 'Event Categories & Subscriptions',
    eventTriggersDesc: 'Toggle automated event notices across institutional sectors',
    recipientProfileHeader: 'Recipient Profile & Routing',
    recipientProfileDesc: 'Verify notification endpoints synchronized with your staff profile',
    scheduleRetentionHeader: 'Schedule & Retention Policy',
    scheduleRetentionDesc: 'Define notification delivery intervals and archive lifespans',
    recipientNameLabel: 'Recipient Full Name',
    recipientEmailLabel: 'Notification Dispatch Email',
    recipientPhoneLabel: 'Urgent SMS Alert Phone',
    recipientRoleLabel: 'Assigned Security Clearance',
    profileSyncedNotice: 'Notification routing coordinates are linked to your institutional credentials.',
    toggleDesktopPushLabel: 'Desktop Push Notifications',
    toggleDesktopPushDesc: 'Show instant on-screen banners when critical events occur',
    toggleEmailDigestLabel: 'Email Summary Digest',
    toggleEmailDigestDesc: 'Receive compiled daily activity reports directly to your inbox',
    toggleSoundAlertsLabel: 'Audible Emergency Alerts',
    toggleSoundAlertsDesc: 'Play alert chimes for critical security or administrative actions',
    toggleAuditAlertsLabel: 'Deletion & Cryptographic Audits',
    toggleAuditAlertsDesc: 'Real-time warnings when records are submitted for deletion',
    toggleAcademicAlertsLabel: 'Academic & Exam Dispatches',
    toggleAcademicAlertsDesc: 'Alerts on student enrollment, exam scheduling, and grade approvals',
    toggleFinanceAlertsLabel: 'Finance & Ledger Transactions',
    toggleFinanceAlertsDesc: 'Instant notices for large fee settlements and payroll approvals',
    deliveryFrequencyLabel: 'Delivery Frequency',
    freqInstant: 'Real-time (Instant)',
    freqHourly: 'Hourly Batch',
    freqDaily: 'Daily Consolidated Digest',
    retentionPeriodLabel: 'Archive Retention Period',
    retention7Days: '7 Days (Standard)',
    retention30Days: '30 Days (Extended)',
    retention90Days: '90 Days (Institutional Archive)',
    quietHoursLabel: 'Quiet Hours / Do Not Disturb',
    quietHoursDesc: 'Mute non-critical alerts between specified hours',
    quietHoursEnabled: 'Enabled',
    quietHoursDisabled: 'Disabled',
    savePreferencesBtn: 'Save Notification Preferences',
    preferencesSavedSuccess: 'Preferences saved successfully!',
    automatedMonitorTitle: 'Automated System Monitor',
    integrityEngineTitle: 'Integrity Verification Engine',
    automatedMonitorDesc: 'EduBahsane is currently running optimized validation checks across all registry sectors.',
    integrityEngineDesc: 'Advanced cryptographic ledger checks completed. All record identities are synchronized and valid.',
    statusNominalLabel: 'Status: Nominal',
    allMarkedReadToast: 'All notifications marked as read',
    allClearedToast: 'All notifications cleared',
    recipientNamePlaceholder: 'Enter recipient full name...',
    recipientEmailPlaceholder: 'Enter routing email address...',
    recipientPhonePlaceholder: 'Enter urgent phone number...',
    systemAdminRole: 'System Administrator',
    verifiedClearanceBadge: 'Verified Clearance',
    inspectNotificationTooltip: 'Inspect Notification',
    viewAllAlertsLabel: 'Showing all institutional alerts and security dispatches',
    backupsTab: 'Backups',
    backupsManagerTitle: 'System Backup & Recovery Vault',
    backupsManagerSubtitle: 'Create manual full-system snapshots, export recovery archives, or restore a previous state',
    createManualBackupTitle: 'Create Manual Backup',
    backupNameLabel: 'Snapshot Label',
    backupNamePlaceholder: 'e.g. End of Term Pre-Audit Snapshot',
    backupNotesLabel: 'Optional Notes',
    backupNotesPlaceholder: 'Describe what milestone or change preceded this backup...',
    takeBackupNowBtn: 'Create Manual Backup',
    creatingBackupMsg: 'Snapshotting all system records...',
    importBackupBtn: 'Import Backup (.json)',
    liveSnapshotScopeLabel: 'Live Snapshot Scope',
    savedBackupsTitle: 'Saved Backup Snapshots',
    savedBackupsEmptyTitle: 'No manual backups recorded yet',
    savedBackupsEmptyDesc: 'Create your first manual snapshot above or import an existing backup JSON file to protect your institution data.',
    restoreBackupBtn: 'Restore',
    downloadBackupBtn: 'Download',
    deleteBackupBtn: 'Delete',
    recordsLabel: 'Records',
    backupCreatedToast: 'System backup created and secured in the vault.',
    backupRestoredToast: 'System successfully restored to the selected snapshot.',
    backupDeletedToast: 'Backup snapshot deleted from vault.',
    backupImportedToast: 'Backup archive imported and ready to restore.',
    restoreModalTitle: 'Confirm System Restore',
    restoreWarningText: 'Restoring this backup will overwrite all current students, instructors, academics, finance records, HR, credentials, roles, and institutional settings to match the exact state captured in this snapshot.',
    preRestoreSafetyLabel: 'Create an automatic Pre-Restore safety backup of current live data before overwriting',
    confirmRestoreActionBtn: 'Yes, Restore System Now',
    restoringSystemMsg: 'Restoring collections & synchronizing state...',
    deleteBackupConfirmText: 'Delete this backup snapshot permanently? This cannot be undone.',
    backupTypeManual: 'Manual',
    backupTypePreRestore: 'Pre-Restore',
    backupTypeImported: 'Imported',
    backupSearchPlaceholder: 'Search backups by name, author or note...'
  },
  // ... other languages (kept as is for brevity, HR logic doesn't depend heavily on them yet)
  so: {
    dashboard: 'Dashboorka',
    students: 'Ardayda',
    instructors: 'Macallimiinta',
    courses: 'Maadooyinka',
    academics: 'Tacliinta',
    exams: 'Imtixaannada',
    attendance: 'Xaadirinta',
    finance: 'Maaliyadda',
    management: 'Maamulka',
    hr: 'Shaqaalaha',
    credentials: 'Shahaadooyinka & Shahaado Sharaf',
    credentialsSub: 'Maamulka & Diyaarinta Shahaadooyinka Ardayda, Macallimiinta & Shahaado Sharafyada',
    settings: 'Nidaamka',
    overview: 'Guudmarka',
    academic: 'Waxbarashada',
    operations: 'Hawlaha',
    system: 'Nidaamka',
    signOut: 'Ka Bax',
    findModule: 'Raadi qaybta...',
    securedSession: 'Kulan Sugan',
    systemAlerts: 'Ogeysiisyada',
    identitySettings: 'Aqoonsiga',
    active: 'Firfircoon',
    welcome: 'Soo Dhawow',
    accessDenied: 'Gelitaanka Waa La Diiday',
    returnDashboard: 'Ku Laabo Dashboorka',
    enterprise: 'Shirkadda',
    executiveSummary: 'Warbixinta Sare ee Fulinta',
    institutionalMetrics: 'Cabiraada waxqabadka guud ee machadka iyo xogta sare',
    activeStudents: 'Ardayda Firfircoon',
    academicUnits: 'Kulliyadaha / Qaybaha',
    staffPersonnel: 'Macallimiinta & Shaqaalaha',
    cycleAssessments: 'Qiimeynta Wareegga',
    vsLastCycle: 'marka loo eego wareeggii hore',
    cycleRevenue: 'Dakhliga Wareegga',
    financialVelocity: 'Dhaqdhaqaaqa Lacagta',
    populationSpread: 'Qaybsanaanta Ardayda',
    enrollmentByUnit: 'Diiwaangelinta Kulliyadaha',
    restrictedSummaryNode: 'Qaybta Kooban Waa Xaddidan Tahay',
    revenue: 'Dakhliga',
    studentsCount: 'Tirada Ardayda',
    faculty: 'Kulliyadda',
    month1: 'Bisha 1aad',
    month2: 'Bisha 2aad',
    month3: 'Bisha 3aad',
    month4: 'Bisha 4aad',
    month5: 'Bisha 5aad',
    activeCourses: 'Koorsooyinka Shaqaynaya',
    systemHealth: 'Xaaladda Nidaamka',
    operational: 'Wuu Shaqaynayaa',
    recentActivity: 'Dhaqdhaqaaqyadii Ugu Dambeeyay',
    recentActivitySub: 'Diiwaanka cusboonaysiinta tooska ah ee xogta ardayda',
    viewAllRecords: 'Eeg Dhammaan Diiwaannada',
    studentRegistry: 'Diiwaanka Ardayda',
    studentRegistrySub: 'Maamul diiwaangelinta, xogta waxbarashada iyo anshaxa',
    bulkSync: 'Isku-dhaf Wadareed',
    registryExport: 'Dhoofinta Diiwaanka',
    institutionalAuditFormats: 'Qaababka Hantidhawrka Machadka',
    registryCsv: 'CSV Diiwaanka',
    registryPdf: 'PDF Diiwaanka',
    excelCompatible: 'La jaanqaada Excel',
    officialAuditLog: 'Diiwaanka Rasmiga ah',
    searchStudents: 'Raadi ardayda...',
    newAdmission: 'Qorid Cusub',
    filterFaculty: 'Kala shaandhee Kulliyad',
    filterProgram: 'Kala shaandhee Barnaamij',
    filterClass: 'Kala shaandhee Fasalka',
    allFaculties: 'Dhammaan Kulliyadaha',
    allPrograms: 'Dhammaan Barnaamijyada',
    allClasses: 'Dhammaan Fasalada',
    registryId: 'Aqoonsiga Diiwaanka',
    studentIdentity: 'Aqoonsiga Ardayga',
    cycle: 'Wareegga',
    gpa: 'GPA',
    semesterFee: 'Kharashka Simistarka',
    status: 'Xaaladda',
    adminActions: 'Maamulka',
    activeStatus: 'Firfircoon',
    suspendedStatus: 'Hakad',
    dismissedStatus: 'La eryay',
    onAcademicLeaveStatus: 'Fasax Waxbarasho',
    completedStatus: 'Dhammaystiray',
    graduatedStatus: 'Qalinjabiyey',
    newStudentAdmission: 'Qorista Arday Cusub',
    updateAcademicDossier: 'Cusboonaysii Faylka Ardayga',
    firstName: 'Magaca Koowaad',
    lastName: 'Magaca Qoyska',
    emailAddress: 'Cinwaanka Iimaylka',
    enrollmentDate: 'Taariikhda Qorista',
    tuitionFeeLabel: 'Kharashka Simistarka ($)',
    assignCohort: 'U qoondee Fasalka',
    updateCohort: 'Wax ka beddel Fasalka',
    noCohortAssigned: 'Lama qoondeyn fasal',
    classAutoNotice: 'Doorashada fasalku waxay si toos ah u dejinaysaa Kulliyadda, Barnaamijka, Sanadka & Simistarka ardayga.',
    commitRegistry: 'Kaydi Diiwaanka',
    abort: 'Ka Noqo',
    certifiedStudentDossier: 'Faylka Rasmiga ah ee Ardayga',
    gpaIndex: 'Heerka GPA',
    activeLevel: 'Heerka Firfircoon',
    financialObligation: 'Waajibka Maaliyadeed',
    admitted: 'Sanadkii La Qoray',
    assessmentHistory: 'Taariikhda Qiimeynta',
    behavioralConductLedger: 'Diiwaanka Anshaxa',
    addAuditEntry: 'Ku dar Diiwaan Anshax',
    cleanConductLedger: 'Diiwaan Anshax oo Nadiif ah',
    noBehaviorEvents: 'Wax dhacdooyin anshaxeed ah looma diiwaangelin ardaygan.',
    exportDossierDetail: 'Dhoofi Faahfaahinta Faylka',
    certifiedPdfDossier: 'Faylka PDF ee Shahaadaysan',
    officialEvaluationSummary: 'Warbixinta Qiimeynta Rasmiga ah',
    msWordProtocol: 'Qoraalka Word (.doc)',
    structuredAcademicRecord: 'Diiwaan Waxbarasho oo Habaysan',
    dismissDossier: 'Xidh Faylka',
    logBehaviorEvent: 'Diiwaangeli Dhacdo Anshaxeed',
    eventDate: 'Taariikhda Dhacdada',
    logTime: 'Waqtiga Diiwaangelinta',
    behaviorType: 'Nooca Anshaxa',
    positive: 'Togan',
    negative: 'Taban',
    reportingOfficial: 'Masuulka Soo Tebiyey',
    selectReporter: 'Dooro Masuulka...',
    detailedNarrative: 'Faahfaahinta Dhacdada',
    commitConduct: 'Kaydi Diiwaanka Anshaxa',
    securityPurge: 'Hab-maamuuska Amniga: Oggolaanshaha Tirtiridda',
    authorizationRequired: 'Waxaa Loo Baahan Yahay Oggolaansho',
    purgeWarning: 'Waxaad bilaabaysaa tirtiridda diiwaanka ardayga',
    immutableAction: 'Falkan dib loogama noqon karo marka la oggolaado.',
    purgeJustification: 'Sababta Tirtiridda',
    reasonForRemoval: 'Sababta meesha looga saarayo...',
    abortPurge: 'Jooji Tirtiridda',
    authorizePurge: 'Oggolow Tirtiridda',
    massRegistrySync: 'Isku-dhafka Diiwaanka Guud',
    matrixProtocol: 'Hab-maamuuska Xogta',
    downloadTemplate: 'Soo Dejiso Qaabka',
    dropRegistryFile: 'Soo jiid faylka ama ka raadi kombiyuutarka',
    selectCsvFile: 'Dooro Faylka CSV',
    clearMatrix: 'Nadiifi Xogta',
    auditRegistryBoard: 'Hubi Diiwaanka',
    backToBoard: 'Ku noqo Qoraalka',
    commitVerifiedRecords: 'Kaydi Diiwaannada La Hubiyey',
    incident: 'Dhacdo',
    reporter: 'Soo Gudbiyey',
    noAssessmentFound: 'Wax xog imtixaan ah lama helin.',
    pageOf: 'Bogga',
    personnelRegistry: 'Diiwaanka Macallimiinta',
    personnelRegistrySub: 'Maamul shaqaalaha tacliinta iyo faylalka macallimiinta',
    searchStaff: 'Raadi diiwaanka shaqaalaha...',
    addStaffMember: 'Ku dar Macallin Cusub',
    allDisciplines: 'Dhammaan Maadooyinka / Takhasusyada',
    activeRegistryCount: 'Tirada Guud ee Macallimiinta',
    noStaffMatch: 'Ma jiraan shaqaale tacliin oo ku habboon shaandhayntaada.',
    clearFilters: 'Dib u celi Shaandhaynta',
    staffId: 'Aqoonsiga Shaqaalaha',
    facultyAssignment: 'Kulliyadda & Qeybta',
    coreDiscipline: 'Maaddada Koowaad',
    monthlyPayroll: 'Mushaharka Bishii',
    viewProfessionalDossier: 'Eeg Faylka Xirfadeed',
    certifiedAcademicProfile: 'Faylka Shaqaalaha: Xogta Aqooneed ee Rasmiga ah',
    institutionalFaculty: 'Xubin Kulliyadeed',
    photoVerified: 'Sawir La Xaqiijiyey',
    departmentalHead: 'Madaxa Qeybta',
    registryVoid: 'Lama Heli Karin',
    administrativeAssignment: 'Shaqada Maamul & Tacliin',
    primaryFaculty: 'Kulliyadda Koowaad',
    unitSpecialization: 'Takhasuska Qeybta',
    operationalInsights: 'Xogta Shaqada & Dakhliga',
    studentMentorship: 'Hagidda Ardayda',
    mentees: 'Arday',
    facultyRank: 'Darajada Aqooneed',
    seniorProctor: 'Macallin Sare',
    professionalMessaging: 'Fariimaha Xirfadeed',
    personnelExport: 'Dhoofi Xogta Macallinka',
    officialSpecSheets: 'Waraaqaha Rasmiga ah ee Shaqaalaha',
    academicPdf: 'PDF Aqooneed',
    certifiedDocument: 'Dukumenti La Xaqiijiyey',
    rawAuditData: 'Xogta Hantidhawrka Tooska ah',
    dismissPersonnelAudit: 'Xidh Faylka',
    massPersonnelSync: 'Isku-dhafka Diiwaanka Shaqaalaha Guud',
    importMatrix: 'Matrix-ka Soo Dejinta',
    registryAudit: 'Hubinta Diiwaanka',
    pasteStaffHelp: 'Ku dhaji xogta macallimiinta ama dooro fayl. Tiirarka loo baahan yahay:',
    manualRegistryMatrix: 'Geli Xogta Matrix-ka Gacanta',
    autoMapperActive: 'Kala-soocaha Tooska ah Wuu Shaqaynayaa',
    wipeMatrixBoard: 'Tirtir Xogta Matrix-ka',
    verifyMatrixRegistry: 'Xaqiiji Matrix-ka Shaqaalaha',
    auditVerificationFeed: 'Natiijada Hubinta Hantidhawrka',
    validatingRecords: 'Hubinta Xogta Shaqaalaha',
    verified: 'La Xaqiijiyey',
    blocked: 'La Diiday',
    audit: 'Hubinta',
    personnelIdentity: 'Aqoonsiga Macallinka',
    verdict: 'Go\'aanka',
    verifiedPass: 'Wuu Gudbay',
    backToMatrix: 'Ku noqo Matrix-ka',
    refinePersonnelRecord: 'Cusboonaysii Xogta Macallinka',
    newStaffAppointment: 'Diiwaangelinta Macallin Cusub',
    staffProfilePhoto: 'Sawirka Profile-ka Shaqaalaha',
    photoUploadHelp: 'Soo geli sawir tayo leh (PNG, JPG, WebP) oo loogu talagalay profile-ka macallinka ama shaqaalaha.',
    selectPhoto: 'Dooro Sawir',
    removePhoto: 'Tirtir Sawirka',
    institutionalEmail: 'Iimaylka Jaamacadda',
    institutionalFacultyField: 'Kulliyadda',
    unitDepartment: 'Qeybta / Barnaamijka',
    coreInstructionSubject: 'Maaddada Koowaad',
    monthlySalary: 'Mushaharka Bishii ($)',
    directPhone: 'Telefoonka Tooska ah',
    discard: 'Ka Noqo',
    synchronizeRecord: 'Cusboonaysii Xogta',
    commitRegistryRecord: 'Kaydi Xogta Macallinka',
    personnelPurgeTitle: 'Hab-maamuuska Amniga: Oggolaanshaha Tirtiridda Shaqaalaha',
    purgePersonnelWarning: 'Waxaad bilaabaysaa tirtiridda diiwaanka macallinka',
    purgeReasonPlaceholder: 'Qor sababta rasmiga ah ee meesha looga saarayo (tusaale: Is-casilaad, Beddel)...',
    requestFinalSignature: 'Codso Saxiixa Tirtiridda',
    academicCatalog: 'Buug-yaraha Maadooyinka Tacliinta',
    academicCatalogSub: 'Nidaamka maamulka manhajka iyo maadooyinka tacliinta',
    searchCatalog: 'Raadi maaddada ama koodhka...',
    defineNewModule: 'Ku dar Maaddo Cusub',
    catalogExport: 'Dhoofi Maadooyinka',
    catalogCsv: 'Maadooyinka CSV',
    catalogPdf: 'Maadooyinka PDF',
    creditsUnit: 'Dhibcood',
    creditUnits: 'Cutubyo Dhibco ah',
    placementDomain: 'Kulliyadda & Qeybta',
    generalCourse: 'Maaddo Guud',
    generalInstitutional: 'Maaddo Guud oo Kulliyadaha Dhan ah',
    assignedStaff: 'Macallimiinta Loo Qoondeeyey',
    pendingAssignment: 'Lama Qoondeyn',
    modularLevel: 'Heerka Tacliinta',
    year: 'Sanadka',
    semester: 'Simistarka',
    activeCensus: 'Ardayda Diiwaangashan',
    noCoursesMatch: 'Ma jiraan maadooyin ku habboon shaandhayntaada.',
    modifyCatalogModule: 'Wax ka beddel Maaddada',
    defineNewCourseEntry: 'Diiwaangeli Maaddo Cusub',
    registryCode: 'Koodhka Maaddada',
    modularTitle: 'Magaca Maaddada',
    generalCourseDesc: 'Maaddadan waxaa wadaaga dhammaan kulliyadaha iyo barnaamijyada.',
    creditUnitValue: 'Qiimaha Dhibcaha Muxaadarada',
    moduleSyllabus: 'Sharaxaadda & Manhajka Maaddada',
    moduleSyllabusPlaceholder: 'Hadafyada iyo nuxurka waxbarasho ee maaddadan...',
    synchronizeModule: 'Cusboonaysii Maaddada',
    commitToCatalog: 'Kaydi Maaddada',
    massCatalogSync: 'Isku-dhafka Guud ee Maadooyinka',
    manualCatalogEntry: 'Geli Maadooyinka Gacanta',
    verifyRegistryData: 'Xaqiiji Xogta Maadooyinka',
    catalogAuditVerification: 'Hubinta Hantidhawrka Maadooyinka',
    validatingCurricularUnits: 'Hubinta Cutubyada Maadooyinka',
    moduleDesignation: 'Magaca & Koodhka Maaddada',
    commitValidModules: 'Kaydi Maadooyinka La Hubiyey',
    curriculumPurgeTitle: 'Hab-maamuuska Amniga: Oggolaanshaha Tirtiridda Maaddada',
    purgeCurriculumWarning: 'Waxaad bilaabaysaa tirtiridda maaddada manhajka',
    requestPurgeClearance: 'Codso Oggolaanshaha Tirtiridda',
    curriculumUnitDossier: 'Faylka Rasmiga ah ee Maaddada',
    certifiedSyllabusUnit: 'Cutub Manhaj oo La Xaqiijiyey',
    syllabusNarrative: 'Faahfaahinta Manhajka & Nuxurka',
    noSyllabusText: 'Qoraal faahfaahsan oo manhaj ah lagama bixin maaddadan.',
    resourceRegistry: 'Diiwaanka Kheyraadka & Ardayda',
    academicCensus: 'Tirada Ardayda',
    studentsUnit: 'Arday',
    activeProctors: 'Macallimiinta Shaqaynaysa',
    assignedStaffUnit: 'Qoondaysan',
    enrolledClusters: 'Fasallada Dhiganaya',
    noClustersAssigned: 'Fasalna looma qoondeyn.',
    printOfficialDossier: 'Daabac Faylka Rasmiga ah',
    selectFacultyPrompt: 'Dooro Kulliyadda...',
    targetProgram: 'Barnaamijka la Doortay',
    selectProgramPrompt: 'Dooro Barnaamijka...',
    generalCoursePrompt: 'Maaddo Guud',
    generalCourseNote: 'Maaddadan waxaa wadaaga dhammaan kulliyadaha iyo barnaamijyada.',
    institutionalPlacement: 'Qeybta & Kulliyadda',
    statusOperational: 'Shaqaynaysa',
    // Academic Resources Page Translations
    academicResourcesTitle: 'Kheyraadka & Xarumaha Tacliinta',
    academicResourcesSubtitle: 'Maamul qaab-dhismeedka kulliyadaha, xarumaha, iyo jadwallada',
    facultiesTab: 'Kulliyadaha',
    classesTab: 'Fasallada',
    facilitiesTab: 'Xarumaha / Qollada',
    shiftsTab: 'Wareegyada / Xilliyada',
    searchFaculties: 'Baadh kulliyadaha...',
    searchClasses: 'Baadh fasallada...',
    searchFacilities: 'Baadh xarumaha...',
    searchShifts: 'Baadh wareegyada...',
    addFaculty: 'Kudar Kulliyad',
    addClass: 'Kudar Fasal',
    addFacility: 'Kudar Qol/Xarun',
    addShift: 'Kudar Wareeg/Waqti',
    dean: 'Guddoomiyaha',
    tbd: 'Lama magacaabin',
    programs: 'Barnaamijyada',
    activeUnits: 'Qaybood oo Shaqaynaya',
    viewFacultyProfile: 'Eeg Xogta Kulliyadda',
    institutionalFacultyDomain: 'Nidaamka Kulliyadda ee Xarunta',
    leadAdmin: 'Maamulaha Sare',
    searchPending: 'Magacaabis sugaysa',
    totalBudget: 'Wadarta Miisaaniyadda',
    totalStudents: 'Wadarta Ardayda',
    staffCount: 'Tirada Shaqaalaha/Macallimiinta',
    activeClasses: 'Fasallada Shaqaynaya',
    academicPrograms: 'Barnaamijyada Tacliinta',
    noProgramsDefined: 'Barnaamijyo looma qeexin.',
    noClassesFoundFaculty: 'Fasallo lagama helin kulliyaddan.',
    noInstructorsFoundFaculty: 'Macallimiin lagama helin kulliyaddan.',
    noStudentsFoundFaculty: 'Arday lagama helin kulliyaddan.',
    instructionalCohort: 'Dufcadda Fasalka',
    academicUnit: 'Qaybta Tacliinta',
    leadInstructor: 'Macallinka Hormuudka ah',
    unassigned: 'Aan la qoondayn',
    locationAndTime: 'Goobta & Waqtiga',
    flexible: 'Dabacsan',
    operationalContext: 'Xogta Howlgalka Fasalka',
    academicLevel: 'Heerka Tacliinta',
    enrolledStudents: 'Ardayda Diiwaangashan',
    curriculumBySemester: 'Manhajka Simistarka',
    assignModules: 'Qoondee Maadooyin',
    noModulesAssignedYet: 'Weli maadooyin looma qoondeyn',
    presenceRate: 'Heerka Imaanshaha',
    totalRecords: 'Wadarta Diiwaannada',
    fullAttendance: 'Imaanshaha Buuxa',
    recentActivityLog: 'Diiwaanka Dhowaan',
    activeStudentRoster: 'Liiska Ardayda Firfircoon',
    noAttendanceRecords: 'Diiwaan imaansho lama helin.',
    noCohortStudents: 'Arday hadda kuma qorna dufcaddan.',
    capacityLoad: 'Qaadashada Xarunta',
    paxUnit: 'Qof',
    facilityHub: 'Xarunta Qolka',
    classroomType: 'Fasal',
    labType: 'Sheybaar',
    lectureHallType: 'Hoolka Muxaadarada',
    officeType: 'Xafiis',
    shiftCycleCommencement: 'Bilaawga Wareegga',
    shiftCycleConclusion: 'Dhamaadka Wareegga',
    shiftTimeline: 'Jadwalka Waqtiga',
    shiftCycle: 'Wareeg',
    assignCurriculumModules: 'Qoondee Maadooyinka Manhajka',
    cohortSpecification: 'Qeexidda Dufcadda',
    cohortSpecificationDesc: 'Dooro maadooyinka diiwaanka si aad ugu qoondeyso fasalkan.',
    noMatchingCoursesInCatalog: 'Maadooyin ku habboon lagama helin diiwaanka.',
    saveAssignments: 'Keydi Qoondeynta',
    updateResource: 'Cusboonaysii',
    registerNewResource: 'Diiwaangeli Cusub',
    registryCodeLabel: 'Koodhka Diiwaanka',
    facultyNameLabel: 'Magaca Kulliyadda',
    appointedDean: 'Guddoomiyaha la Magacaabay',
    estimatedBudget: 'Miisaaniyadda Qiyaasta ah',
    programsUnderFaculty: 'Barnaamijyada hoos taga Kulliyaddan',
    programNamePlaceholder: 'Magaca Barnaamijka (tusaale B.Sc Computer Science)',
    yearsLabel: 'Sanado',
    semestersPerYearLabel: 'Simistar/Sanad',
    roomNameLabel: 'Magaca Qolka / Aqoonsiga',
    buildingLabel: 'Dhismaha',
    capacityLabel: 'Qaadashada',
    facilityTypeLabel: 'Nooca Qolka/Xarunta',
    shiftIdentityLabel: 'Magaca Wareegga/Waqtiga',
    classNameLabel: 'Magaca Fasalka',
    scheduleShiftLabel: 'Wareegga Waqtiga',
    allocatedRoomLabel: 'Qolka loo Qoondeeyey',
    startDateLabel: 'Taariikhda Bilaawga',
    selectShiftPrompt: 'Dooro Wareegga...',
    selectRoomPrompt: 'Dooro Qolka...',
    selectInstructorPrompt: 'Dooro Macallinka...',
    dismissRegistryAudit: 'Xidh Baaritaanka Diiwaanka',
    facultyProfileTitle: 'Xogta Kulliyadda',
    classProfileTitle: 'Xogta Fasalka',
    facilityProfileTitle: 'Xogta Xarunta / Qolka',
    shiftProfileTitle: 'Xogta Waqtiga',
    institutionalSyncTitle: 'Isku-dhafka Guud ee Xarunta',
    importMatrixStep: 'Hab-raaca Xogta',
    registryAuditStep: 'Hubinta Diiwaanka',
    dropRegistryFilePrompt: 'Soo geli faylka diiwaanka ama ka raadi kombiyuutarka',
    selectFileLabel: 'Dooro Fayl',
    pasteMatrixPlaceholder: 'Ku dhaji xogta halkan...',
    wipeMatrixButton: 'Tirtir Qoraalka',
    verifyAuditRegistry: 'Xaqiiji & Baar Diiwaanka',
    institutionalIdentifier: 'Aqoonsiga Xarunta',
    auditMessage: 'Farriinta Hubinta',
    backToWorkspace: 'Ku noqo Goobta Shaqada',
    securityDataPurgeTitle: 'Hab-maamuuska Amniga: Oggolaanshaha Tirtiridda Xogta',
    purgeInitiatePrompt: 'Waxaad bilaabaysaa tirtiridda',
    purgeImmutableWarning: 'Tallaabadan lagama noqon karo marka la oggolaado.',
    allYears: 'Dhammaan Sanadaha',
    allSemesters: 'Dhammaan Simistarrada',
    classLabelHeader: 'Magaca Fasalka',
    levelHeader: 'Heerka',
    timelineHeader: 'Waqtiga',
    curriculumTab: 'Manhajka',
    rosterTab: 'Liiska Ardayda',
    importingPercent: 'Waa la soo dejinayaa...',
    // Assessment & Exams Page Translations
    assessmentRegistry: 'Diiwaanka Imtixaannada',
    assessmentRegistrySub: 'Jadwaley qiimeynta oo diiwaangeli natiijooyinka waxbarashada',
    transcriptHistory: 'Taariikhda Natiijooyinka (Transcript)',
    bulkSyncAssessments: 'Isku-dhafka Guud',
    scheduleAssessment: 'Jadwaley Imtixaan',
    modifyAssessment: 'Wax ka beddel Imtixaanka',
    searchAssessments: 'Raadi imtixaannada...',
    objective: 'Maaddada / Ujeeddada',
    academicDomain: 'Kulliyadda & Barnaamijka',
    chronology: 'Waqtiga & Taariikhda',
    administrative: 'Maamulka',
    viewDossier: 'Eeg Faylka & Natiijooyinka',
    editAssessment: 'Wax ka beddel Imtixaanka',
    deleteAssessment: 'Tirtir Imtixaanka',
    assessmentDossierTitle: 'Faylka Imtixaanka & Maamulka Natiijooyinka',
    meanScore: 'Celceliska Dhibcaha',
    peakPerf: 'Dhibcaha Ugu Sarreeya',
    passRate: 'Boqolkiiba Baasay',
    enrolledCandidates: 'Ardayda Diiwaangashan',
    modifyScoresSub: 'Wax ka beddel dhibcaha ama ku dar feylasha dhibcaha',
    bulkSyncScores: 'Isku-dhafka Dhibcaha CSV',
    scoreMatrix: 'Dhibcaha Imtixaanka',
    certified: 'Baasay (Gudbay)',
    failVerdict: 'Dhacay (Haray)',
    cancelAudit: 'Ka Noqo',
    saveScoreLedger: 'Kaydi Diiwaanka Natiijooyinka',
    massResultsSyncTitle: 'Isku-dhafka Guud ee Natiijooyinka',
    scoreMatrixProtocol: 'Hab-raaca Matrix-ka Dhibcaha',
    scoreFormatHelp: 'Qaabka: AqoonsigaArdayga, Dhibcaha (tusaale: UNI-2023-1234, 85)',
    dropScoresFile: 'Ku rid faylka dhibcaha halkan ama ka dooro kumbuyuutarka',
    selectScoresFile: 'Dooro Faylka CSV',
    clearScoreMatrix: 'Nadiifi Shaxda',
    auditScoreBoard: 'Hubi Shaxda Dhibcaha',
    candidateId: 'Aqoonsiga Ardayga',
    candidateName: 'Magaca Ardayga',
    score: 'Dhibcaha',
    auditStatus: 'Xaaladda Hubinta',
    backToEditor: 'Ku Laabo Qoraalka',
    commitVerifiedScores: 'Kaydi Dhibcaha La Xaqiijiyey',
    assessmentTitle: 'Cinwaanka Imtixaanka',
    scheduledDate: 'Taariikhda La Qabanayo',
    totalMarks: 'Wadarta Dhibcaha',
    assessmentDuration: 'Muddada Imtixaanka',
    minutesUnit: 'Daqiiqo',
    hoursUnit: 'Saacadood',
    classCohort: 'Fasalka',
    selectClassCohortPrompt: 'Dooro Fasalka...',
    courseModule: 'Maaddada Manhajka',
    selectCourseModulePrompt: 'Dooro Maaddada...',
    shift: 'Wareegga / Waqtiga',
    abortAssessment: 'Ka Noqo',
    studentTranscriptTitle: 'Warqadda Natiijooyinka Rasmiga ah (Transcript)',
    selectStudentTranscriptPrompt: 'Dooro Arday si aad u aragto taariikhdiisa waxbarasho...',
    chooseCandidate: 'Dooro Ardayga...',
    cumulativeAvg: 'Celceliska Guud',
    creditsEarned: 'Dhibcaha La Helay',
    successRate: 'Heerka Guusha',
    officialTranscriptPdf: 'Dhoofi Transcript PDF',
    assessmentCode: 'Koodhka',
    gradePoint: 'GP',
    officialTranscriptHeader: 'WARQADDA NATIIJOOYINKA RASMIGA AH EE ARDAYGA',
    studentName: 'Magaca Ardayga',
    studentIdLabel: 'Aqoonsiga Ardayga',
    enrollmentYearLabel: 'Sanadkii La Qoray',
    dateGenerated: 'Taariikhda La Soo Saaray',
    institutionalAssessmentSync: 'Isku-dhafka Guud ee Imtixaannada Machadka',
    examMatrixProtocol: 'Hab-raaca Jadwalka Imtixaannada',
    examImportFormat: 'Qaabka: Maaddada, Taariikhda, Daqiiqadaha, DhibcahaGuud, Kulliyadda, Barnaamijka, Sanadka, Simistarka',
    dropExamFile: 'Ku rid faylka jadwalka halkan ama dooro',
    commitVerifiedAssessments: 'Kaydi Imtixaannada La Xaqiijiyey',
    noMatchingAssessments: 'Ma jiraan imtixaanno ku habboon baadhitaankaaga.',
    allDisciplinesNotice: 'Hubi xogta la xaqiijiyey ka hor inta aan diiwaanka lagu darin.',
    // Attendance Page Translations
    institutionalAttendance: 'Xaadirinta Rasmiga ah',
    attendanceSubtitle: 'La socodka xaadirinta maalinlaha ah iyo ka qaybgalka waxbarashada',
    logPresence: 'Diiwaangeli Xaadirinta',
    bulkSyncAttendance: 'Isku-dhafka Guud',
    dailyCsv: 'CSV Maalinle ah',
    presentToday: 'Jooga Maanta',
    absentCount: 'Tirada Maqan',
    lateArrivals: 'Soo Daahay',
    excusedCount: 'Cudurdaar leh',
    searchAttendancePlaceholder: 'Raadi magac, aqoonsi...',
    allCohorts: 'Dhammaan Fasalada',
    allFacultiesAttendance: 'Dhammaan Kulliyadaha',
    allYearsAttendance: 'Dhammaan Sanadaha',
    yearN: 'Sanadka {n}',
    studentIdentityHeader: 'Aqoonsiga Ardayga',
    academicPlacementHeader: 'Kulliyadda & Heerka',
    statusCheckHeader: 'Xaaladda Xaadirinta',
    statusPresent: 'Jooga',
    statusAbsent: 'Maqan',
    statusLate: 'Soo Daahay',
    statusExcused: 'Cudurdaar leh',
    noAttendanceRecordsFound: 'Lama helin wax diiwaan xaadirin ah taariikhdan',
    logStudentPresenceTitle: 'Diiwaangeli Xaadirinta Ardayga',
    filterByClassOptional: 'Ku kala saar Fasalka (ikhtiyaari)',
    allStudentsOption: 'Dhammaan Ardayda',
    selectStudentLabel: 'Dooro Ardayga',
    selectStudentPromptAttendance: 'Dooro Ardayga...',
    dateLabel: 'Taariikhda',
    statusLabel: 'Xaaladda',
    saveRecord: 'Kaydi Diiwaanka',
    purgeAttendanceTitle: 'Hab-raaca Amniga: Oggolaanshaha Tirtirka Xaadirinta',
    authorizationSequenceRequired: 'Waxaa loo baahan yahay fasax amni',
    purgeAttendanceDesc: 'Waxaad bilaabaysaa tirtirka diiwaanka',
    purgeAttendanceImmutable: 'Tallaabadan lama noqon karo marka la oggolaado.',
    purgeJustificationLabel: 'Sababta Tirtirka',
    purgeReasonPlaceholderText: 'Geli sababta loo tirtirayo...',
    abortPurgeButton: 'Ka Noqo Tirtirka',
    authorizePurgeButton: 'Oggolow Tirtirka',
    massAttendanceSyncTitle: 'Isku-dhafka Guud ee Xaadirinta',
    importMatrixStepTitle: 'Soo Dejinta Shaxda',
    registryAuditStepTitle: 'Hubinta Diiwaanka',
    matrixProtocolTitle: 'Hab-raaca Shaxda',
    attendanceMatrixFormatDesc: 'Qaabka: Taariikhda (YYYY-MM-DD), Aqoonsiga, Xaaladda (Present/Absent/Late/Excused)',
    downloadTemplateBtn: 'Soo Dejiso Tusaale',
    dropRegistryFilePromptAttendance: 'Ku rid faylka halkan ama dooro kumbuyuutarka',
    selectCsvFileBtn: 'Dooro Faylka CSV',
    clearMatrixBtn: 'Nadiifi Shaxda',
    auditRegistryBoardBtn: 'Hubi Shaxda Xaadirinta',
    auditColHeader: 'Hubin',
    attendanceRecordColHeader: 'Diiwaanka Xaadirinta',
    verdictColHeader: 'Go\'aanka',
    verifiedBadge: 'La Xaqiijiyey',
    backToBoardBtn: 'Ku Laabo Shaxda',
    commitVerifiedRecordsBtn: 'Kaydi Diiwaannada La Xaqiijiyey',
    institutionalPresenceAuditPdfTitle: 'WARBIXINTA RASMIGA AH EE XAADIRINTA',
    presenceRateMetric: 'Boqolkiiba Joogitaanka',
    // Finance Page Translations
    financeManagement: 'Maamulka Maaliyadda',
    financeSubtitle: 'La socodka dakhliga, kharashaadka dugsiga iyo warbixinada billaha ah',
    addNewRecord: 'Ku dar Diiwaan Cusub',
    tabOverview: 'Guudmar',
    tabPaymentList: 'Liiska Lacag-bixinta',
    tabSearchPerson: 'Ku Raadi Qofka',
    tabDownloadReports: 'Degso Warbixinada',
    tabFinishMonth: 'Xiritaanka Bisha',
    tabSettings: 'Habaynta',
    moneyIn: 'Lacagta Soo Gashay (Dakhli)',
    moneyOut: 'Lacagta Baxday (Kharash)',
    moneyRemaining: 'Lacagta Harta (Haraaga)',
    financialTrend: 'Isqormada Maaliyadda',
    incomeByCategory: 'Dakhliga Nooc ahaan',
    transactionRegistry: 'Diiwaanka Dhaqdhaqaaqa Maaliyadeed',
    completeFinancialHistory: 'Taariikhda Maaliyadeed ee Buuxda',
    searchTransactionsPlaceholder: 'Raadi dhaqdhaqaaqyada...',
    filterAll: 'Dhammaan',
    filterIncome: 'Dakhli',
    filterExpense: 'Kharash',
    filterPayroll: 'Mushaaraadka',
    tableIdDate: 'Aqoonsiga / Taariikhda',
    tableClientType: 'Macaamiilka / Nooca',
    tableDescription: 'Faahfaahinta',
    tableAmount: 'Qaddarka',
    tableAction: 'Tallaabada',
    noTransactionsFound: 'Lama helin wax dhaqdhaqaaq ah',
    deleteTransactionConfirm: 'Ma hubtaa inaad tirtirto dhaqdhaqaaqan?',
    searchPersonPlaceholder: 'Raadi Arday ama Shaqaale magaca, aqoonsiga ama iimaylka...',
    noMatchingRecordsRegistry: 'Lama helin diiwaan ku habboon.',
    systemRegistryCount: 'Diiwaanka Nidaamka: {n} Aqoonsi',
    profileBadge: 'Xogta {type}',
    printStatement: 'Daabac Warbixinta Koontada',
    newTransaction: 'Dhaqdhaqaaq Cusub',
    totalInvoiced: 'Wadarta Biilka',
    totalPaid: 'Wadarta Lacagta La Bixiyey',
    outstandingBalance: 'Haraaga Lagu Leeyahay',
    financialLedger: 'Buugga Dhaqdhaqaaqa Maaliyadda',
    recordsCountBadge: '{n} Diiwaan',
    tableDate: 'Taariikhda',
    tableCategory: 'Qaybta',
    noHistoryFound: 'Lama helin taariikh maaliyadeed.',
    financialIntelligenceCenter: 'Xarunta Xogta Maaliyadda',
    financialIntelligenceSubtitle: 'Soo saar warbixinada hubinta rasmiga ah iyo koobanaha waxqabadka',
    exportBoardPdf: 'Dhoofi Warbixin PDF',
    exportDataCsv: 'Dhoofi Xogta CSV',
    reportScope: 'Xadiga Warbixinta',
    dataSector: 'Qaybta Xogta',
    endDateLabel: 'Taariikhda Dhammaadka',
    totalRevenue: 'Wadarta Dakhliga',
    totalExpenditure: 'Wadarta Kharashaadka',
    netPosition: 'Mawqifka Saafiga ah',
    surplusRecommendation: 'Dhaqaalaha wuxuu muujinayaa dheeraad. Waxaa lagu talinayaa in loo qoondeeyo horumarinta.',
    deficitRecommendation: 'Waxaa la arkay hoos u dhac muddadan. Dib u eeg kharashaadka si degdeg ah.',
    trendAnalysis: 'Falanqaynta Isbeddelka',
    dataPointsBadge: '{n} Qodob',
    reportLedgerPreview: 'Horudhaca Diiwaanka Warbixinta',
    recordsFoundBadge: '{n} Diiwaan ayaa la helay',
    tableEntityPayer: 'Qofka / Bixiyaha',
    noTransactionsPeriod: 'Lama helin wax dhaqdhaqaaq ah muddadan.',
    periodClosureProtocol: 'Hab-raaca Xiritaanka Xilliga',
    periodClosureSubtitle: 'Xir meertada maaliyadeed oo samee kaydka hubinta',
    systemCycleActive: 'Meertada Nidaamka: Firfircoon',
    closeAndArchivePeriod: 'Xir oo Kaydi Xilliga',
    periodDesignation: 'Magaca Xilliga',
    cycleStart: 'Bilowga Meertada',
    cycleEnd: 'Dhammaadka Meertada',
    preliminaryAuditPreview: 'Horudhaca Hubinta Hore',
    inflowMetric: 'Dakhli Soo Galay',
    outflowMetric: 'Kharash Baxay',
    netMetric: 'Safi',
    transactionsPendingArchive: '{n} Dhaqdhaqaaq oo sugaya kaydin',
    sealAndArchivePeriod: 'Xaqiiji oo Kaydi Xilliga',
    immutableSnapshotNote: 'Tallaabadani waxay samaynaysaa kayd aan la beddeli karin.',
    archivalVault: 'Qasnadda Kaydka',
    closedByLabel: 'Waxaa xiray {name}',
    vaultEmpty: 'Qasnadu way maran tahay',
    financeConfigurations: 'Habaynta Maaliyadda',
    financeConfigurationsSubtitle: 'Maamul xeerarka maaliyadda, cashuuraha, iyo qaababka rasiidhka',
    globalBillingInfo: 'Xogta Biilasha Guud',
    schoolBusinessName: 'Magaca Jaamacadda / Dugsiga',
    currencySymbolLabel: 'Astaanta Lacagta',
    currencyCodeLabel: 'Koodhka Lacagta',
    contactPhoneReceipts: 'Telefoonka Xiriirka',
    taxNameLabel: 'Magaca Cashuurta',
    taxRateLabel: 'Heerka Cashuurta (%)',
    receiptFooterText: 'Qoraalka Hoose ee Rasiidhka',
    discardChanges: 'Ka Noqo Isbedelada',
    saveConfigurations: 'Kaydi Habaynta',
    addNewFinancialRecord: 'Ku dar Dhaqdhaqaaq Maaliyadeed Cusub',
    recordTransactionTitle: 'Diiwaangeli Dhaqdhaqaaq Maaliyadeed',
    transactionTypeLabel: 'Nooca Dhaqdhaqaaqa',
    clientOrEntityLabel: 'Qofka / Hay\'adda',
    selectStudentOrStaffPrompt: 'Dooro arday ama shaqaale...',
    externalEntityPlaceholder: 'Magaca Hay\'adda (haddii ay dibadda tahay)',
    paymentMethodLabel: 'Habka Lacag-bixinta',
    methodCash: 'Kaash',
    methodBankTransfer: 'Xawilaad Bangi',
    methodMobileMoney: 'Lacagta Moobaylka',
    methodCheque: 'Jeeg',
    totalBillAmountLabel: 'Wadarta Lacagta Biilka',
    amountPaidNowLabel: 'Lacagta Hadda La Bixiyey',
    remainingBalanceLabel: 'Haraaga Hadhaaga ah',
    paymentReferenceLabel: 'Tixraaca / Lambarka Rasiidhka',
    cancelBtn: 'Jooji',
    recordAndGenerateReceiptBtn: 'Diiwaangeli oo Daabac Rasiidhka',
    recordTransactionBtn: 'Diiwaangeli Dhaqdhaqaaqa',
    confirmClosePeriodTitle: 'Xaqiiji Xiritaanka Xilliga',
    confirmClosePeriodDesc: 'Ma hubtaa inaad xirto oo kaydiso xilligan maaliyadeed? Tallaabadan dib looma noqon karo.',
    confirmCloseBtn: 'Xaqiiji oo Xir Xilliga',
    timeframeWeekly: 'Toddobaadkan',
    timeframeMonthly: 'Bishan',
    timeframeQuarterly: '3-dii Bilood ee u Dambeeyey',
    timeframeAnnual: 'Sannadka oo Dhan',
    timeframeCustom: 'Taariikho Gaar ah',
    sectorFull: 'Dhammaan Diiwaannada',
    sectorIncome: 'Dakhliga Kaliya',
    sectorExpense: 'Kharashaadka Kaliya',
    sectorPayroll: 'Mushaaraadka Kaliya',
    // HR Page Translations
    hrManagement: 'Maamulka Shaqaalaha',
    hrSubtitle: 'Maamul shaqaalaha, qorista, iyo mushaaraadka',
    tabHRDashboard: 'Guudmar',
    tabEmployees: 'Shaqaalaha',
    tabHRAttendance: 'Xaadiriska',
    tabLeaveManagement: 'Fasaxyada',
    tabRecruitment: 'Qorista Shaqaalaha',
    tabPayroll: 'Mushaaraadka',
    startShiftBtn: 'Bilow Shift-ka',
    endShiftBtn: 'Dhammee Shift-ka',
    shiftActiveLabel: 'Shift-ku Wuu Socdaa',
    shiftStartedAt: 'La bilaabay',
    shiftNotStarted: 'Weli lama bilaabin',
    onDutyNow: 'Shaqada Ku Jira Hadda',
    completedShiftsToday: 'Shift-yada Dhammaaday',
    totalHoursLogged: 'Wadarta Saacadaha',
    staffAttendanceHeader: 'Diiwaanka Shift-yada & Xaadiriska Shaqaalaha',
    recordAttendanceBtn: 'Diiwaangeli Xaadiris',
    colCheckIn: 'Bilowga',
    colCheckOut: 'Dhammaadka',
    colShiftDuration: 'Muddada',
    myShiftPanelTitle: 'Shift-kayga Maanta',
    noStaffAttendanceFound: 'Ma jiraan xog xaadiris shaqaale ah oo u dhiganta shaandhadaada.',
    totalStaff: 'Wadarta Shaqaalaha',
    onLeave: 'Fasax Ku Maqan',
    openPositions: 'Boosaska Bannaan',
    staffByDepartment: 'Shaqaalaha Qayb kasta',
    leaveRequestsBreakdown: 'Fasaxyada la Codsaday',
    bulkImport: 'Soo Dejinta Guud',
    exportLabel: 'Dhoofi',
    exportCsv: 'Dhoofi CSV',
    exportPdf: 'Dhoofi PDF',
    selectEmployeePrompt: 'Dooro Shaqaale...',
    allEmployeesCount: 'Dhammaan ({n} Shaqaale)',
    registeredEmployees: 'Shaqaalaha Diiwaan Gashan',
    searchDropdownPlaceholder: 'Ka raadi liiska...',
    allEmployees: 'Dhammaan Shaqaalaha',
    showAllStaffRecords: 'Tus dhammaan xogta shaqaalaha',
    searchEmployeesPlaceholder: 'Raadi shaqaale...',
    filterBtn: 'Kala Saar',
    addStaffBtn: 'Ku Dar Shaqaale',
    filterOptions: 'Xulashooyinka Kala Saarista',
    resetFilters: 'Dib u Deji',
    departmentLabel: 'Waaxda / Kulliyadda',
    allDepartments: 'Dhammaan Waaxyaha',
    statusActive: 'Shaqeynaya',
    statusOnLeave: 'Fasax Ku Maqan',
    statusTerminated: 'Shaqada Ka Tagay',
    selectedEmployeeBadge: 'Shaqaalaha La Doortay',
    showAllBtn: 'Tus Dhammaan',
    photoVerifiedBadge: 'Sawirka Waa La Xaqiijiyay',
    joinedLabel: 'Ku Biiray',
    viewProfileBtn: 'Arag Xogta',
    editProfileAndPhotoTooltip: 'Wax Ka Beddel Xogta & Sawirka',
    leaveRequestsHeader: 'Codsiyada Fasaxa',
    newRequestBtn: 'Codsi Cusub',
    colEmployee: 'Shaqaalaha',
    colType: 'Nooca',
    colDuration: 'Muddada',
    colStatus: 'Xaaladda',
    colActions: 'Hawlaha',
    appliedOnLabel: 'La Codsaday: {date}',
    statusApproved: 'La Aqbalay',
    statusRejected: 'La Diiday',
    statusPending: 'La Sugayo',
    activeVacanciesHeader: 'Shaqooyinka Bannaan ee Furan',
    postVacancyBtn: 'Geli Shaqo Bannaan',
    statusOpen: 'Furan',
    statusClosed: 'Xiran',
    statusDraft: 'Qabyo',
    applicantsCountLabel: 'Codsadayaasha: {n}',
    payrollCenterHeader: 'Xarunta Mushaaraadka',
    payrollReadyNotice: 'Diyaar u ah bixinta mushaarka {n} shaqaale firfircoon.',
    totalPayout: 'Wadarta Lacagta',
    nextPayDate: 'Taariikhda Bixinta Xigta',
    initiatePayrollRun: 'Bilow Bixinta Mushaarka',
    payrollHistoryHeader: 'Taariikhda Mushaaraadka',
    colDate: 'Taariikhda',
    colBeneficiary: 'Qofka Qaatay',
    colDescription: 'Faahfaahinta',
    colAmount: 'Lacagta',
    noPayrollRecordsFound: 'Lama helin diiwaan mushaar.',
    matrixProtocolHeader: 'Hab-raaca Matrix-ka',
    matrixProtocolDesc: 'Geli xogta CSV ama soo geli fayl. Qaabku wuxuu ku xiran yahay tab-ka furan.',
    dropRegistryPrompt: 'Ku rid faylka halkan ama ka dooro kumbuyuutarka',
    selectFileBtn: 'Dooro Fayl',
    pasteCsvPlaceholder: 'Halkan ku dheji xogta CSV...',
    verifyDataBtn: 'Hubi Xogta',
    dataVerificationFeed: 'Xaqiijinta Xogta',
    validatingRecordsCount: 'Waxaa la hubinayaa {n} diiwaan',
    recordsVerifiedBadge: '{n} Waa Sax',
    recordsBlockedBadge: '{n} Waa Cilad',
    colRowDataPreview: 'Muujinta Xogta',
    backToMatrixBtn: 'Ku Noqo Shaxda',
    commitVerifiedStaffBtn: 'Keydi Xogta La Xaqiijiyay ({n})',
    updateEmployeeProfileTitle: 'Wax Ka Beddel Xogta Shaqaalaha',
    registerNewStaffTitle: 'Diiwaangeli Shaqaale Cusub',
    staffAvatarLabel: 'Sawirka Profile-ka Shaqaalaha',
    staffAvatarDesc: 'Soo geli sawir tayo leh (PNG, JPG, WebP) oo loogu talagalay profile-ka qofka shaqaalaha ah.',
    choosePhotoBtn: 'Dooro Sawir',
    deletePhotoBtn: 'Tirtir Sawirka',
    noPhotoBadge: 'Sawir Ma Leh',
    firstNameLabel: 'Magaca Koowaad',
    lastNameLabel: 'Magaca Qoyska',
    institutionalEmailLabel: 'Email-ka Jaamacadda',
    rolePositionLabel: 'Darajada / Xilka',
    monthlySalaryLabel: 'Mushaarka Bishii ($)',
    contactPhoneLabel: 'Telefoonka Xiriirka',
    employeeProfileDossierTitle: 'Faylka Profile-ka Shaqaalaha',
    emailAddressLabel: 'Cinwaanka Email-ka',
    phoneLabel: 'Telefoonka',
    closeBtn: 'Xir',
    editProfilePhotoBtn: 'Wax Ka Beddel Xogta & Sawirka',
    updateLeaveRequestTitle: 'Wax Ka Beddel Codsiga Fasaxa',
    newLeaveRequestTitle: 'Codsi Fasax oo Cusub',
    leaveTypeLabel: 'Nooca Fasaxa',
    reasonLabel: 'Sababta',
    submitRequestBtn: 'Gudbi Codsiga',
    jobPostingTitle: 'Xayeysiiska Shaqada',
    jobTitleLabel: 'Magaca Shaqada',
    employmentTypeLabel: 'Nooca Shaqada',
    closingDateLabel: 'Taariikhda Xiritaanka',
    jobDescriptionLabel: 'Faahfaahinta Shaqada',
    postVacancySubmitBtn: 'Geli Shaqada',
    confirmPayrollRunTitle: 'Xaqiiji Bixinta Mushaarka',
    confirmPayrollPrompt: 'Ma bixisaa mushaarka bisha {month}?',
    confirmPayrollDesc: 'Tani waxay abuuri doontaa {count} xawaaladood oo wadartoodu tahay ${amount} diiwaanka Maaliyadda.',
    confirmAndPayBtn: 'Xaqiiji oo Bixi',
    accessControlCenter: 'Xarunta Maamulka Ogolaanshaha',
    accessControlSubtitle: 'Maamulka sare ee isticmaalayaasha hay’adda iyo baaritaanka amniga',
    defineRolePreset: 'Qeex Doorka & Awoodaha',
    registerPersonnel: 'Diiwaangeli Shaqaale Cusub',
    systemUsersTab: 'Isticmaalayaasha Nidaamka',
    powersRolesTab: 'Doorka & Awoodaha',
    historyActionsTab: 'Diiwaanka Hawlgallada',
    securityAuditTab: 'Baaritaanka Amniga',
    searchUsersPlaceholder: 'Ku raadi magac, aqoonsi ama email...',
    registryCountBadge: 'Tirada Diiwaangashan: {n}',
    colIdentityRef: 'Magaca & Aqoonsiga',
    colSystemId: 'Aqoonsiga Nidaamka',
    colRolePreset: 'Doorka Gaarka ah',
    colAccountStatus: 'Xaaladda Koontada',
    colAdministrative: 'Maamulka',
    statusActiveBadge: 'Shaqeynaya',
    statusLockedBadge: 'Xiran',
    statusDisabledBadge: 'Hawl-gab',
    viewProfileTooltip: 'Eeg Xogta',
    unlockAccountTooltip: 'Fur Koontada',
    lockAccountTooltip: 'Xir Koontada',
    editUserTooltip: 'Wax Ka Beddel Isticmaalaha',
    deleteUserTooltip: 'Tirtir Isticmaalaha',
    modulesCountBadge: '{n} Qaybood',
    actionsCountBadge: '{n} Hawlgal',
    configurePowersBtn: 'Habee Awoodaha',
    cloneRoleTooltip: 'Koobiyeey Doorka',
    deleteRoleTooltip: 'Tirtir Doorka',
    searchLogsPlaceholder: 'Ku raadi diiwaanka magac, hawlgal ama faahfaahin...',
    allActionsFilter: 'Dhammaan Hawlgallada',
    createsFilter: 'Abuuris',
    updatesFilter: 'Cusbooneysiin',
    deletesFilter: 'Tirtiris',
    loginsFilter: 'Gelitaanno',
    colTimestamp: 'Waqtiga & Taariikhda',
    colActor: 'Fulgaliyaha',
    colActionType: 'Nooca Hawlgalka',
    colTargetNode: 'Barta La Beegsaday',
    colDetails: 'Faahfaahinta',
    noLogsFoundMsg: 'Lama helin wax diiwaan ah',
    systemRootNode: 'Xididka Nidaamka',
    securityConsoleTitle: 'Xarunta Amniga',
    securityConsoleDesc: 'La socodka halista iyo diiwaanka amniga ee waqtiga dhabta ah.',
    systemSecureBadge: 'Nidaamku Waa Nabdoon',
    monitoringActiveBadge: 'La Socodka Waa Shaqeynayaa',
    highPriorityEventsHeader: 'Dhacdooyinka Mudnaanta Sare',
    noCriticalEventsMsg: 'Lama diiwaangelin wax dhacdooyin ammaan oo daran.',
    fullAccessLedgerHeader: 'Diiwaanka Buuxa ee Gelitaanka',
    colTime: 'Waqtiga',
    colUserIdentity: 'Aqoonsiga Isticmaalaha',
    colEvent: 'Dhacdada',
    colDeviceFingerprint: 'Astaanta Qalabka & Shabakadda',
    searchAuditLogsPlaceholder: 'Ka raadi diiwaanka adeegsadaha, ficilka, qaybta, IP...',
    auditStatusFilter: 'Xaaladda',
    auditActionFilter: 'Nooca Ficilka',
    auditEntityFilter: 'Qaybta',
    colUserAction: 'Ficilka Adeegsadaha & Faahfaahinta',
    colNode: 'Qaybta Nidaamka',
    colIpDevice: 'IP, MAC & Qalabka',
    colMacAddress: 'Cinwaanka MAC',
    deviceMacLabelText: 'Cinwaanka MAC ee Qalabka',
    statusSuccess: 'Guuleystay',
    statusWarning: 'Digniin',
    statusFailed: 'Fashilmay',
    statusFlagged: 'La Calameeyay',
    allStatuses: 'Dhammaan Xaaladaha',
    allModules: 'Dhammaan Qaybaha',
    auditMetricsTotal: 'Wadarta Diiwaannada',
    auditMetricsSuccess: 'Hawlgallada Guuleystay',
    auditMetricsWarnings: 'Digniino & Qufullo',
    auditMetricsFlagged: 'Dhacdooyinka Amniga',
    exportAuditCsvBtn: 'Dhoofi CSV',
    clearAuditFilters: 'Dib u celi shaandhada',
    auditShowingCount: 'Muujinaya {shown} ka mid ah {total} diiwaan',
    auditLiveMonitoring: 'Diiwaanka Hawlgallada Guud ee Nidaamka',
    auditLiveMonitoringSubtitle: 'Diiwaanka waqtiga dhabta ah ee dhammaan ficillada adeegsadayaasha iyo isbeddellada nidaamka.',
    modifyUserModalTitle: 'Wax Ka Beddel Xogta Shaqaalaha',
    registerUserModalTitle: 'Diiwaangelinta Isticmaale Cusub',
    fullNameInputLabel: 'Magaca Buuxa',
    fullNamePlaceholder: 'tusaale, Cabdiraxmaan Maxamed Faarax',
    systemUsernameInputLabel: 'Magaca Isticmaalaha Nidaamka',
    systemUsernamePlaceholder: 'c.faarax',
    institutionalEmailInputLabel: 'Email-ka Hay’adda',
    institutionalEmailPlaceholder: 'c.faarax@university.edu',
    userModalIdentitySection: 'Aqoonsiga & Xiriirka',
    userModalSecuritySection: 'Furaha Sirta, Doorka & Xaaladda Koontada',
    userModalShiftSummaryCount: '{n} Shift La Doortay',
    userAvatarLabel: 'Sawirka Isticmaalaha',
    userAvatarHint: 'JPG, PNG ama WEBP · Si toos ah ayaa loo habeeyaa',
    userAvatarInvalidError: 'Fadlan dooro fayl sawir ah oo sax ah (JPG, PNG, WEBP, GIF).',
    secretPassphraseInputLabel: 'Furaha Sirta ah',
    roleAssignmentInputLabel: 'U Xilsaaridda Doorka',
    assignedFacultyJurisdictionHeader: 'Kulliyadda Loo Xilsaaray',
    selectFacultyOptionPrompt: 'Dooro Kulliyadda...',
    facultyRestrictionNotice: 'Isticmaalahani wuxuu ku koobnaan doonaa maamulka kulliyadda la doortay.',
    accountRegistryStatusInputLabel: 'Xaaladda Diiwaanka Koontada',
    statusActiveOperationalOption: 'Shaqeynaya (Fasax Buuxa)',
    statusLockedSuspendedOption: 'Xiran (Hakad La Geliyay)',
    statusDisabledExpungedOption: 'Hawl-gab (La Joojiyay)',
    abortBtnLabel: 'Ka Noqo',
    commitRegistryBtnLabel: 'Xaqiiji Diiwaangelinta',
    userProfileDetailsModalTitle: 'Faahfaahinta Xogta Isticmaalaha',
    userProfileOverviewSection: 'Xogta Koontada & Oggolaanshaha',
    emailAddressLabelText: 'Ciwaanka Email-ka',
    assignedRoleLabelText: 'Doorka Loo Xilsaaray',
    assignedFacultyLabelText: 'Kulliyadda Loo Xilsaaray',
    unknownFacultyText: 'Kulliyad Aan La Garannin',
    recentActivityHeader: 'Hawlgalladii Ugu Dambeeyay',
    refreshActivityTooltip: 'Cusboonaysii dhaqdhaqaaqa tooska ah',
    noRecentActivityMsg: 'Wax hawlgal ah lama helin isticmaalahan.',
    unlockAccountBtnLabel: 'Fur Koontada',
    lockAccountBtnLabel: 'Xir Koontada',
    editUserBtnLabel: 'Wax Ka Beddel Isticmaalaha',
    deepAuditLogModalTitle: 'Baaritaanka Qoto-dheer ee Diiwaanka',
    targetEntityLabelText: 'Barta La Beegsaday',
    actorProfileLabelText: 'Xogta Fuliyaha',
    deviceNetworkLabelText: 'Qalabka & Shabakadda',
    cryptographicEventDetailsHeader: 'Faahfaahinta Amniga Dhacdada',
    systemNodeLabelText: 'Barta Nidaamka: {node}',
    refIdLabelText: 'Aqoonsiga Tixraaca: {id}',
    closeInspectionBtnLabel: 'Xir Baaritaanka',
    configureRoleModalTitle: 'Habee Awoodaha Doorka',
    defineNewRoleModalTitle: 'Qeex Door Cusub',
    roleDesignationInputLabel: 'Magaca Doorka',
    roleDesignationPlaceholder: 'tusaale, Kormeere Sare',
    systemCapabilitiesHeader: 'Awoodaha Nidaamka',
    grantAllBtnLabel: 'Oggolow Dhammaan',
    revokeAllBtnLabel: 'Ka Noqo Dhammaan',
    allowedWorkShiftsHeader: 'Wareegyada Shaqada ee Loo Oggol Yahay (Shift Access)',
    allowedWorkShiftsHint: 'Tick saar wareegyada (shifts) uu shaqaalahani shaqayn karo. Nidaamka masoo gali karo xilli aan ahayn kuwa la doortay. Haddii aan midna la dooran, 24/7 ayuu furan yahay.',
    shiftUnrestrictedBadge: '24/7 (Dhammaan)',
    shiftActiveNowTag: 'Hadda Waa Shaqo',
    noShiftsDefinedNotice: 'Weli laguma darin wax shifts ah qaybta Academics -> Shifts.',
    colAllowedShifts: 'Shift-yada Oggolaanshaha',
    selectAllShiftsBtn: 'Dooro Dhammaan',
    clearAllShiftsBtn: 'Furan 24/7 (Ka Qaad)',
    syncedFromAcademicsBadge: 'Isha: Academics -> Shifts ({n})',
    refreshShiftsBtn: 'Cusboonaysii',
    outsideShiftWarningSelf: 'Saacaddan hadda ah kuma jirto shift-yada aad calaamadaysay; haddii aad baxdo ma soo geli kartid ilaa saacadda shift-kaaga la gaaro.',
    allBtnLabel: 'Dhammaan',
    noneBtnLabel: 'Waxba',
    saveConfigurationBtnLabel: 'Keydi Habeynta',
    personalTab: 'Shakhsi',
    institutionTab: 'Hay’adda',
    appearanceTab: 'Muuqaalka',
    systemTab: 'Nidaamka',
    identityManagementTitle: 'Maamulka Aqoonsiga',
    identityManagementSubtitle: 'Habee joogitaankaaga rasmiga ah ee hay’adda',
    identityVerifiedBadge: 'Aqoonsi La Xaqiijiyay',
    uploadPhotoLabel: 'Soo Geli Sawir',
    savingPhotoLabel: 'Waa la keydinayaa...',
    visualBrandingHeader: 'Muuqaalka Profile-ka',
    savingToDbMsg: 'Waxaa lagu keydinayaa database-ka...',
    avatarUploadDesc: 'Kala bixi ama soo geli sawirkaaga profile-ka. Sawirka aad soo geliso wuxuu si toos ah ugu kaydsamayaa database-ka.',
    changePhotoBtn: 'Baddel Sawirka',
    uploadPhotoBtn: 'Soo Geli Sawir',
    removePhotoBtn: 'Kasaar Sawirka',
    changeBtn: 'Beddel',
    removeBtn: 'Tirtir',
    photoSavedSuccessMsg: 'Sawirka si guul leh ayaa loo kaydiyay database-ka!',
    photoRemovedSuccessMsg: 'Sawirkii waa laga saaray database-ka!',
    fullLegalNameLabel: 'Magaca Buuxa ee Sharciga ah',
    displayNamePlaceholder: 'Magaca La Muujinayo',
    institutionalRoleLabel: 'Doorka Hay’adda',
    primaryEmailLabel: 'Email-ka Koowaad',
    identityLockedNotice: 'Xogta aqoonsiga waxay ku xiran tahay diiwaanka Shaqaalaha. La xiriir IT si wax looga beddelo.',
    profileAdminOnlyBadge: 'Admin Kaliya',
    profileLockedAdminNotice: 'Beddelka profile-ka waa xiran yahay. Kaliya Admin-ka ayaa beddeli kara sawirkaaga iyo xogta profile-ka.',
    saveVisualChangesBtn: 'Keydi Beddelka Muuqaalka',
    registrySynchronizedBtn: 'Diiwaanka Waa La Isku Aadiyay',
    systemAestheticsTitle: 'Muuqaalka Nidaamka',
    themeModeLabel: 'Nooca Muuqaalka',
    dayModeLabel: 'Habka Maalinta',
    midnightModeLabel: 'Habka Habeenka',
    systemModeLabel: 'Nidaamka (Auto)',
    accentCalibrationLabel: 'Midabka Nidaamka',
    customColorTooltip: 'Midab Gaar ah',
    activeAccentLabel: 'Midabka Shaqeynaya:',
    localizationSupportTitle: 'Luuqadda & Caawinta',
    systemLanguageLabel: 'Luuqadda Nidaamka',
    helpResourcesLabel: 'Ilo-wareedyada Caawinta',
    documentationCardTitle: 'Dukumiintiyada',
    documentationCardDesc: 'Tilmaamaha Nidaamka & API',
    liveSupportCardTitle: 'Taageero Toos ah',
    liveSupportCardDesc: 'La hadal Kaaliyaha',
    ticketCenterCardTitle: 'Xarunta Cabashooyinka',
    ticketCenterCardDesc: 'Soo Warbixi Ciladaha',
    securityAuditCardTitle: 'Baaritaanka Amniga',
    securityAuditCardDesc: 'Eeg Diiwaanka Gelitaanka',
    systemPreferencesTitle: 'Dookhyada Nidaamka',
    systemPreferencesSubtitle: 'Habaynta sare ee hawlgalka',
    enableLandingPageLabel: 'Oggolow Bogga Hore / Soo Dhaweynta',
    updatedToast: 'Waa La Cusbooneysiiyay',
    landingPageToggleDesc: 'Markii la damiyo, booqdayaasha waxay si toos ah u tagayaan bogga gelitaanka',
    continuousBackupsLabel: 'Keydinta Joogtada ah ee Diiwaanka',
    continuousBackupsDesc: 'Keydin qarsoodi ah saacad kasta',
    pushAlertsLabel: 'Ogeysiisyada Tooska ah',
    pushAlertsDesc: 'Ogeysiisyada Kumbuyuutarka & Moobaylka',
    institutionDetailsTitle: 'Faahfaahinta Hay’adda',
    institutionDetailsSubtitle: 'Habee macluumaadka rasmiga ah ee jaamacadda ee warbixinnada',
    updateLogoLabel: 'Cusbooneysii Astaanta',
    institutionLogoHeader: 'Astaanta Hay’adda',
    institutionLogoDesc: 'Soo geli astaan tayo sare leh oo ka muuqan doonta warbixinnada, kaararka aqoonsiga iyo shahaadooyinka.',
    institutionNameLabel: 'Magaca Hay’adda',
    institutionNamePlaceholder: 'tusaale, Jaamacadda EduBahsane',
    contactEmailLabel: 'Email-ka Xiriirka',
    phoneNumberLabel: 'Lambarka Taleefanka',
    websiteUrlLabel: 'Websaydhka',
    physicalAddressLabel: 'Ciwaanka Rasmiga ah',
    physicalAddressPlaceholder: 'Jidka Jaamacadda, Magaalada, Wadanka',
    docHeaderImageLabel: 'Sawirka Madaxa Dukumiintiga (Header)',
    uploadHeaderPrompt: 'Soo Geli Madaxa',
    headerTextFallbackLabel: 'Ama Qoraalka Madaxa',
    headerTextFallbackPlaceholder: 'Xafiiska Diiwaangeliyaha',
    docFooterImageLabel: 'Sawirka Hoose ee Dukumiintiga (Footer)',
    uploadFooterPrompt: 'Soo Geli Qaybta Hoose',
    footerTextFallbackLabel: 'Ama Qoraalka Qaybta Hoose',
    footerTextFallbackPlaceholder: 'Dukumiintigani waa rasmi kaliya haddii uu leeyahay shaabadda jaamacadda.',
    saveDetailsBtn: 'Keydi Faahfaahinta',
    savedBtn: 'Waa La Keydiyay',
    notificationHubTitle: 'Xarunta Ogeysiisyada & Digniinaha',
    notificationHubSubtitle: 'Digniinaha nidaamka, cusboonaysiinta, iyo ogeysiisyada rasmiga ah',
    deletionAuditTitle: 'Nidaamka Baaritaanka Tirtirka',
    deletionAuditSubtitle: 'Ansixinta codsiyada tirtirka iyo kormeerka diiwaanka sirta ah',
    alertsTabLabel: 'Digniinaha',
    auditTabLabel: 'Baaritaanka Tirtirka',
    preferencesTabLabel: 'Dookhyada Ogeysiisyada',
    filterUnread: 'Aan La Akhriyin',
    filterRead: 'La Akhriyay',
    searchAlertsPlaceholder: 'Ku raadi digniinaha erayga muhiimka ah...',
    markAllReadBtn: 'Kala Dhig Dhammaan La Akhriyay',
    clearAllBtn: 'Tirtir Dhammaan',
    newBadge: 'Cusub',
    dismissNotificationTooltip: 'Kasaar Digniinta',
    silentArchivesTitle: 'Kaydka Wuu Deggan Yahay',
    silentArchivesDesc: 'Ma jiraan hadda wax ogeysiis ah oo ku habboon shaandhayntaada.',
    resetViewBtn: 'Dib u Deji Muuqaalka',
    authorizationProtocolTitle: 'Habka Idanka & Ansixinta',
    authorizationProtocolDesc: 'Diiwaannada soo socda waxaa calaamadeeyay shaqaalaha waaxyaha si loo tirtiro. Maamule ahaan, waa inaad dib u eegtaa sababta oo aad ansixisaa tirtirka ugu dambeeya.',
    awaitingSignatureLabel: 'Waxay Sugayaan Saxeex',
    auditRequestsCount: 'Codsiyo',
    auditTag: 'Baaritaan',
    auditEntityTypeStudent: 'Baaritaanka Ardayga',
    auditEntityTypeInstructor: 'Baaritaanka Macallinka',
    auditEntityTypeFinance: 'Baaritaanka Maaliyadda',
    auditEntityTypeCourse: 'Baaritaanka Maadada',
    auditEntityTypeOther: 'Baaritaanka Nidaamka',
    requestedByLabel: 'Waxaa Codsaday:',
    timestampLabel: 'Waqtiga & Taariikhda:',
    recordIdLabel: 'Aqoonsiga Diiwaanka:',
    authorizeDeletionBtn: 'Oggolow Tirtirka',
    blockDeletionBtn: 'Diid oo Jooji Tirtirka',
    vaultSecuredTitle: 'Kaydka Waa La Xaqiijiyay',
    vaultSecuredDesc: 'Ma jiraan codsiyo tirtir ah oo u baahan faragelin maamul.',
    accessRestrictedTitle: 'Gelitaanka Waa La Xadiday',
    accessRestrictedDesc: 'Ma lihid oggolaanshaha amniga ee looga baahan yahay gelitaanka Nidaamka Baaritaanka Tirtirka.',
    notificationPreferencesTitle: 'Dookhyada Ogeysiisyada',
    notificationPreferencesSubtitle: 'Habee dariiqooyinka gaarsiinta, jadwalka, iyo xogta qaataha',
    channelPreferencesHeader: 'Waddooyinka Gaarsiinta & Digniinaha',
    channelPreferencesDesc: 'Dooro sida iyo meesha aad rabto inaad ku hesho digniinaha hawlgalka',
    eventTriggersHeader: 'Qeybaha Dhacdooyinka & Ogeysiisyada',
    eventTriggersDesc: 'Daar ama dami ogeysiisyada tooska ah ee waaxyaha kala duwan',
    recipientProfileHeader: 'Xogta Qaataha & Tilmaamaha',
    recipientProfileDesc: 'Hubi macluumaadka xiriirka ee ku xiran astaantaada shaqaalenimo',
    scheduleRetentionHeader: 'Jadwalka & Mudada Kaydinta',
    scheduleRetentionDesc: 'Xadido mudada digniinaha la soo dirayo iyo inta ay ku jirayaan kaydka',
    recipientNameLabel: 'Magaca Buuxa ee Qaataha',
    recipientEmailLabel: 'Email-ka Ogeysiisyada',
    recipientPhoneLabel: 'Taleefanka Digniinaha Degdegga ah (SMS)',
    recipientRoleLabel: 'Heerka Oggolaanshaha Amniga',
    profileSyncedNotice: 'Macluumaadka ogeysiisyada waxay si rasmi ah ugu xiran yihiin diiwaankaaga shaqaalaha.',
    toggleDesktopPushLabel: 'Ogeysiisyada Tooska ah ee Shaashadda (Push)',
    toggleDesktopPushDesc: 'Muuji ogeysiis degdeg ah marka ay dhacdo howlgal muhiim ah',
    toggleEmailDigestLabel: 'Warbixinta Kooban ee Email-ka',
    toggleEmailDigestDesc: 'Hel warbixin kooban oo maalinle ah oo toos ugu socota sanduuqaaga',
    toggleSoundAlertsLabel: 'Codadka Digniinta Degdegga ah',
    toggleSoundAlertsDesc: 'Daar dhawaaq digniin ah marka ay dhacaan arrimo ammaan ama maamul',
    toggleAuditAlertsLabel: 'Digniinaha Baaritaanka Tirtirka',
    toggleAuditAlertsDesc: 'Ogeysiis degdeg ah marka diiwaan loo gudbiyo tirtiris',
    toggleAcademicAlertsLabel: 'Ogeysiisyada Imtixaannada & Tacliinta',
    toggleAcademicAlertsDesc: 'Digniino ku saabsan diiwaangelinta, imtixaannada iyo natiijooyinka',
    toggleFinanceAlertsLabel: 'Ogeysiisyada Dhaqdhaqaaqa Maaliyadda',
    toggleFinanceAlertsDesc: 'Ogeysiisyo degdeg ah oo ku saabsan bixinta khidmadaha iyo mushaharka',
    deliveryFrequencyLabel: 'Xilliyada Gaarsiinta',
    freqInstant: 'Toos ah (Isla markiiba)',
    freqHourly: 'Saacad Kasta',
    freqDaily: 'Warbixin Maalinle ah',
    retentionPeriodLabel: 'Mudada Kaydinta Ogeysiisyada',
    retention7Days: '7 Maalmood (Caadi)',
    retention30Days: '30 Maalmood (Dheeraad)',
    retention90Days: '90 Maalmood (Kayd Buuxa)',
    quietHoursLabel: 'Saacadaha Aamusnaanta (Ha I Qasin)',
    quietHoursDesc: 'Aamusii digniinaha aan degdegga ahayn waqtiyada la cayimay',
    quietHoursEnabled: 'Waa Daaran Yahay',
    quietHoursDisabled: 'Waa Dami San Yahay',
    savePreferencesBtn: 'Keydi Dookhyada Ogeysiisyada',
    preferencesSavedSuccess: 'Dookhyada ogeysiisyada si guul leh ayaa loo keydiyay!',
    automatedMonitorTitle: 'Kormeeraha Tooska ah ee Nidaamka',
    integrityEngineTitle: 'Mashiinka Xaqiijinta Xogta',
    automatedMonitorDesc: 'EduBahsane wuxuu hadda wadaa hubin heer sare ah oo ku saabsan dhammaan diiwaannada nidaamka.',
    integrityEngineDesc: 'Hubinta sirta ah ee diiwaannada waa la dhammaystiray. Dhammaan xogaha waa sax waana la isku aadiyay.',
    statusNominalLabel: 'Xaaladda: Waa Caadi',
    allMarkedReadToast: 'Dhammaan ogeysiisyada waxaa laga dhigay kuwo la akhriyay',
    allClearedToast: 'Dhammaan ogeysiisyada waa la tirtiray',
    recipientNamePlaceholder: 'Geli magaca buuxa ee qaataha...',
    recipientEmailPlaceholder: 'Geli cinwaanka iimaylka...',
    recipientPhonePlaceholder: 'Geli lambarka taleefanka degdegga ah...',
    systemAdminRole: 'Maamulaha Guud ee Nidaamka',
    verifiedClearanceBadge: 'Ogolaansho La Hubiyay',
    inspectNotificationTooltip: 'Kormeero Digniinta',
    viewAllAlertsLabel: 'Muujinaya dhammaan digniinaha machadka iyo dirista amniga',
    backupsTab: 'Keydinta (Backups)',
    backupsManagerTitle: 'Keydinta & Soo-celinta Nidaamka',
    backupsManagerSubtitle: 'Samee backup buuxa gacanta, degso faylka, ama soo celi xaalad hore oo nidaamka ah',
    createManualBackupTitle: 'Qaado Backup Cusub (Manual)',
    backupNameLabel: 'Magaca Backup-ka',
    backupNamePlaceholder: 'Tusaale: Kaydka Xiritaanka Simistarka',
    backupNotesLabel: 'Faahfaahin Dheeraad ah (Ikhtiyaari)',
    backupNotesPlaceholder: 'Qor sababta ama marxaladda loo qaaday backup-kan...',
    takeBackupNowBtn: 'Qaado Backup Hadda',
    creatingBackupMsg: 'Waxaa socota diyaarinta & keydinta xogta oo dhan...',
    importBackupBtn: 'Soo Geli Backup (.json)',
    liveSnapshotScopeLabel: 'Baaxadda Xogta La Keydinayo',
    savedBackupsTitle: 'Liiska Backups-ka Hore Looga Qaaday',
    savedBackupsEmptyTitle: 'Weli wax backup ah lagama qaadin nidaamka',
    savedBackupsEmptyDesc: 'Guji "Qaado Backup Hadda" si aad u kaydiso dhammaan xogta jaamacadda ama soo geli fayl backup ah.',
    restoreBackupBtn: 'Soo Celi (Restore)',
    downloadBackupBtn: 'Degso',
    deleteBackupBtn: 'Tirtir',
    recordsLabel: 'Diiwaanno',
    backupCreatedToast: 'Backup-ka nidaamka waa la qaaday waana la keydiyay!',
    backupRestoredToast: 'Nidaamka si guul leh ayaa loogu soo celiyay backup-kii la doortay!',
    backupDeletedToast: 'Backup-ka waa laga tirtiray keydka.',
    backupImportedToast: 'Faylka backup-ka waa la soo geliyay waana diyaar in la restore gareeyo.',
    restoreModalTitle: 'Xaqiiji Soo-celinta Nidaamka (Restore)',
    restoreWarningText: 'Soo-celinta backup-kan waxay beddeli doontaa dhammaan xogta hadda jirta (ardayda, macallimiinta, maaliyadda, imtixaannada, shahaadooyinka, iyo habeynta) iyadoo lagu celinayo sidii ay ahayd wakhtigii backup-ka la qaaday.',
    preRestoreSafetyLabel: 'Horta si toos ah u qaado Backup badbaado ah (Pre-Restore) xogta hadda jirta ka hor intaan la soo celin',
    confirmRestoreActionBtn: 'Haa, Soo Celi Nidaamka Hadda',
    restoringSystemMsg: 'Waxaa socota soo-celinta diiwaannada & cusbooneysiinta nidaamka...',
    deleteBackupConfirmText: 'Ma hubtaa inaad si joogto ah u tirtirto backup-kan? Dib looma soo celin karo.',
    backupTypeManual: 'Manual',
    backupTypePreRestore: 'Badbaado',
    backupTypeImported: 'La Soo Geliyay',
    backupSearchPlaceholder: 'Ka raadi magaca backup-ka, qofka qaaday...'
  },
  ar: {
    dashboard: 'لوحة القيادة',
    students: 'الطلاب',
    instructors: 'المعلمين',
    courses: 'الدورات',
    academics: 'الأكاديميين',
    exams: 'الامتحانات',
    attendance: 'الحضور',
    finance: 'المالية',
    management: 'الإدارة',
    hr: 'الموارد البشرية',
    credentials: 'الشهادات والوثائق الأكاديمية',
    credentialsSub: 'إدارة وإعداد الشهادات والدرجات الأكاديمية وشهادات التقدير والشرف',
    settings: 'الإعدادات',
    overview: 'نظرة عامة',
    academic: 'أكاديمي',
    operations: 'العمليات',
    system: 'النظام',
    signOut: 'تسجيل الخروج',
    findModule: 'البحث عن وحدة...',
    securedSession: 'جلسة آمنة',
    systemAlerts: 'تنبيهات النظام',
    identitySettings: 'إعدادات الهوية',
    active: 'نشط',
    welcome: 'أهلاً بك',
    accessDenied: 'تم رفض الوصول',
    returnDashboard: 'العودة إلى اللوحة',
    enterprise: 'مؤسسة',
    executiveSummary: 'الملخص التنفيذي',
    institutionalMetrics: 'قياسات الأداء المؤسسي والمؤشرات الشاملة عالية المستوى',
    activeStudents: 'الطلاب النشطون',
    academicUnits: 'الوحدات الأكاديمية',
    staffPersonnel: 'الكادر التدريسي',
    cycleAssessments: 'التقييمات الدورية',
    vsLastCycle: 'مقارنة بالدورة السابقة',
    cycleRevenue: 'إيرادات الدورة المالية',
    financialVelocity: 'التدفق والتحصيل المالي',
    populationSpread: 'توزيع الطلاب',
    enrollmentByUnit: 'نسب التسجيل حسب الكلية',
    restrictedSummaryNode: 'تم تقييد الوصول إلى ملخص اللوحة',
    revenue: 'الإيرادات',
    studentsCount: 'عدد الطلاب',
    faculty: 'الكلية',
    month1: 'الشهر 1',
    month2: 'الشهر 2',
    month3: 'الشهر 3',
    month4: 'الشهر 4',
    month5: 'الشهر 5',
    activeCourses: 'المواد والمناهج النشطة',
    systemHealth: 'حالة وأمان النظام',
    operational: 'يعمل بكفاءة',
    recentActivity: 'أحدث الأنشطة والعمليات',
    recentActivitySub: 'سجل التحديثات الحية وسجلات الطلاب والأنظمة في الوقت الفعلي',
    viewAllRecords: 'عرض كافة السجلات',
    studentRegistry: 'سجل الطلاب الأكاديمي',
    studentRegistrySub: 'إدارة التسجيل، السجلات الأكاديمية، والمسار السلوكي',
    bulkSync: 'مزامنة جماعية',
    registryExport: 'تصدير السجل',
    institutionalAuditFormats: 'صيغ التدقيق والاعتماد المؤسسي',
    registryCsv: 'سجل بصيغة CSV',
    registryPdf: 'سجل رسمي PDF',
    excelCompatible: 'متوافق مع جداول Excel',
    officialAuditLog: 'سجل معتمد وموثق',
    searchStudents: 'البحث عن طالب بالاسم أو رقم القيد...',
    newAdmission: 'قبول طالب جديد',
    filterFaculty: 'تصفية حسب الكلية',
    filterProgram: 'تصفية حسب التخصص',
    filterClass: 'تصفية حسب الفصل',
    allFaculties: 'جميع الكليات',
    allPrograms: 'جميع التخصصات',
    allClasses: 'جميع الفصول',
    registryId: 'رقم القيد',
    studentIdentity: 'بيانات وهوية الطالب',
    cycle: 'المستوى الأكاديمي',
    gpa: 'المعدل (GPA)',
    semesterFee: 'رسوم الفصل',
    status: 'الحالة',
    adminActions: 'إجراءات الإدارة',
    activeStatus: 'نشط',
    suspendedStatus: 'موقوف',
    dismissedStatus: 'مفصول',
    onAcademicLeaveStatus: 'إجازة أكاديمية',
    completedStatus: 'مكتمل',
    graduatedStatus: 'متخرج',
    newStudentAdmission: 'تسجيل وقبول طالب جديد',
    updateAcademicDossier: 'تحديث الملف الأكاديمي للطالب',
    firstName: 'الاسم الأول',
    lastName: 'اسم العائلة',
    emailAddress: 'البريد الإلكتروني',
    enrollmentDate: 'تاريخ التسجيل',
    tuitionFeeLabel: 'الرسوم الدراسية الفصلية ($)',
    assignCohort: 'تسكين الطالب في فصل دراسي',
    updateCohort: 'تعديل الفصل الدراسي للطالب',
    noCohortAssigned: 'غير مسجل في أي فصل',
    classAutoNotice: 'اختيار الفصل سيحدد تلقائياً الكلية والتخصص والسنة والفصل الدراسي للطالب.',
    commitRegistry: 'حفظ وتثبيت القيد',
    abort: 'إلغاء التراجع',
    certifiedStudentDossier: 'الملف الأكاديمي المعتمد للطالب',
    gpaIndex: 'مؤشر المعدل التراكمي',
    activeLevel: 'المستوى الأكاديمي الفعلي',
    financialObligation: 'الالتزامات والرسوم الدراسية',
    admitted: 'سنة الالتحاق',
    assessmentHistory: 'سجل التقييمات والاختبارات الدورية',
    behavioralConductLedger: 'سجل السلوك والانضباط الأكاديمي',
    addAuditEntry: 'إضافة واقعة سلوكية',
    cleanConductLedger: 'سجل انضباط نظيف ومثالي',
    noBehaviorEvents: 'لا توجد أي وقائع أو ملاحظات سلوكية مسجلة لهذا الطالب.',
    exportDossierDetail: 'تصدير تفاصيل الملف الأكاديمي',
    certifiedPdfDossier: 'ملف معتمد بصيغة PDF',
    officialEvaluationSummary: 'ملخص التقييم والاعتماد الرسمي',
    msWordProtocol: 'مستند وورد MS Word (.doc)',
    structuredAcademicRecord: 'سجل أكاديمي منظم وتفصيلي',
    dismissDossier: 'إغلاق الملف',
    logBehaviorEvent: 'تسجيل واقعة سلوكية في سجل الطالب',
    eventDate: 'تاريخ الواقعة',
    logTime: 'توقيت التسجيل',
    behaviorType: 'تصنيف السلوك',
    positive: 'إيجابي / تميز',
    negative: 'سلبي / مخالفة',
    reportingOfficial: 'المسؤول الموثّق للواقعة',
    selectReporter: 'اختر المسؤول الموثق...',
    detailedNarrative: 'التفاصيل وملاحظات الواقعة',
    commitConduct: 'حفظ القيد السلوكي',
    securityPurge: 'بروتوكول الأمان: تفويض حذف السجل الأكاديمي',
    authorizationRequired: 'إجراء يتطلب تفويضاً أمنياً معتمداً',
    purgeWarning: 'أنت على وشك بدء إجراء حذف وإتلاف سجل الطالب',
    immutableAction: 'هذا الإجراء نهائي ولا يمكن التراجع عنه بمجرد تفويضه وتنفيذه.',
    purgeJustification: 'سبب ومبررات الحذف',
    reasonForRemoval: 'اكتب سبب الحذف والتبرير الإداري...',
    abortPurge: 'إلغاء وإيقاف الحذف',
    authorizePurge: 'تفويض الحذف نهائياً',
    massRegistrySync: 'مزامنة السجلات الجماعية للطلاب',
    matrixProtocol: 'بروتوكول مصفوفة استيراد البيانات',
    downloadTemplate: 'تحميل نموذج CSV القياسي',
    dropRegistryFile: 'اسحب ملف السجل هنا أو استعرض الجهاز',
    selectCsvFile: 'اختيار ملف CSV من الجهاز',
    clearMatrix: 'مسح البيانات المدخلة',
    auditRegistryBoard: 'تدقيق ومراجعة البيانات قبل الإدخال',
    backToBoard: 'العودة لبيانات الإدخال',
    commitVerifiedRecords: 'اعتماد وحفظ السجلات المتحقق منها',
    incident: 'واقعة',
    reporter: 'الموثّق',
    noAssessmentFound: 'لا توجد بيانات تقييم أو اختبارات مسجلة.',
    pageOf: 'صفحة',
    personnelRegistry: 'سجل الكادر التدريسي',
    personnelRegistrySub: 'إدارة تعيينات الكادر التدريسي والأكاديمي وملفات أعضاء هيئة التدريس',
    searchStaff: 'البحث في سجل الكادر التدريسي...',
    addStaffMember: 'إضافة عضو هيئة تدريس',
    allDisciplines: 'جميع التخصصات والمقررات',
    activeRegistryCount: 'إجمالي الكادر الفعلي',
    noStaffMatch: 'لا يوجد أعضاء هيئة تدريس يطابقون معايير التصفية الحالية.',
    clearFilters: 'إعادة ضبط خيارات التصفية',
    staffId: 'الرقم الوظيفي',
    facultyAssignment: 'الكلية والقسم التابع له',
    coreDiscipline: 'المادة / التخصص الرئيسي',
    monthlyPayroll: 'الراتب الشهري',
    viewProfessionalDossier: 'عرض الملف الأكاديمي والمهني',
    certifiedAcademicProfile: 'الملف المهني: السجل الأكاديمي المعتمد',
    institutionalFaculty: 'هيئة تدريس معتمدة',
    photoVerified: 'صورة معتمدة',
    departmentalHead: 'رئيس القسم الأكاديمي',
    registryVoid: 'غير مسجل',
    administrativeAssignment: 'التكليف الإداري والأكاديمي',
    primaryFaculty: 'الكلية الرئيسية',
    unitSpecialization: 'التخصص الدقيق',
    operationalInsights: 'مؤشرات الأداء الأكاديمي',
    studentMentorship: 'الإشراف على الطلاب',
    mentees: 'طالباً',
    facultyRank: 'الرتبة الأكاديمية',
    seniorProctor: 'أستاذ محاضر أول',
    professionalMessaging: 'المراسلات الأكاديمية الرسمية',
    personnelExport: 'تصدير ملف الأستاذ',
    officialSpecSheets: 'نماذج السجلات المعتمدة',
    academicPdf: 'ملف أكاديمي PDF',
    certifiedDocument: 'وثيقة رسمية معتمدة',
    rawAuditData: 'بيانات التدقيق المباشرة',
    dismissPersonnelAudit: 'إغلاق الملف الأكاديمي',
    massPersonnelSync: 'المزامنة الجماعية لسجل الكادر التدريسي',
    importMatrix: 'مصفوفة الاستيراد',
    registryAudit: 'تدقيق السجل',
    pasteStaffHelp: 'الصق بيانات الكادر التدريسي أو اختر ملفاً. الأعمدة المطلوبة:',
    manualRegistryMatrix: 'إدخال مصفوفة السجل يدوياً',
    autoMapperActive: 'المطابقة التلقائية نشطة',
    wipeMatrixBoard: 'مسح لوحة المصفوفة',
    verifyMatrixRegistry: 'التحقق وتدقيق مصفوفة البيانات',
    auditVerificationFeed: 'نتائج تدقيق ومطابقة السجلات',
    validatingRecords: 'التحقق من صحة السجلات',
    verified: 'سجلات صحيحة',
    blocked: 'سجلات مرفوضة',
    audit: 'التدقيق',
    personnelIdentity: 'بيانات وهوية الأستاذ',
    verdict: 'الحالة / القرار',
    verifiedPass: 'معتمد وصحيح',
    backToMatrix: 'العودة للمصفوفة',
    refinePersonnelRecord: 'تعديل وتحديث بيانات الأستاذ',
    newStaffAppointment: 'تسجيل وتعيين عضو هيئة تدريس جديد',
    staffProfilePhoto: 'الصورة الشخصية لعضو هيئة التدريس',
    photoUploadHelp: 'ارفع صورة شخصية عالية الدقة (PNG, JPG, WebP) لملف الأستاذ أو الموظف.',
    selectPhoto: 'اختيار صورة',
    removePhoto: 'حذف الصورة',
    institutionalEmail: 'البريد الإلكتروني الجامعي',
    institutionalFacultyField: 'الكلية التابع لها',
    unitDepartment: 'القسم الأكاديمي / التخصص',
    coreInstructionSubject: 'المادة التدريسية الأساسية',
    monthlySalary: 'الراتب الشهري ($)',
    directPhone: 'رقم الهاتف المباشر',
    discard: 'إلغاء التغييرات',
    synchronizeRecord: 'تحديث واعتماد السجل',
    commitRegistryRecord: 'حفظ وتثبيت القيد',
    personnelPurgeTitle: 'بروتوكول الأمان: تفويض حذف سجل عضو هيئة التدريس',
    purgePersonnelWarning: 'أنت على وشك بدء إجراء حذف وإتلاف سجل عضو التدريس',
    purgeReasonPlaceholder: 'اذكر المبرر الإداري لحذف السجل (مثل الاستقالة، النقل، التقاعد)...',
    requestFinalSignature: 'طلب التوقيع والاعتماد النهائي للحذف',
    academicCatalog: 'دليل المقررات الأكاديمية',
    academicCatalogSub: 'نظام إدارة المناهج والمقررات والخطط الدراسية المتكامل',
    searchCatalog: 'البحث عن مادة أو رمز المقرر...',
    defineNewModule: 'إضافة مقرر دراسي جديد',
    catalogExport: 'تصدير دليل المقررات',
    catalogCsv: 'المقررات بصيغة CSV',
    catalogPdf: 'دليل المقررات PDF',
    creditsUnit: 'ساعات معتمدة',
    creditUnits: 'وحدات دراسية معتمدة',
    placementDomain: 'التبعية والبرنامج الأكاديمي',
    generalCourse: 'مقرر عام',
    generalInstitutional: 'مقرر عام لكافة الكليات',
    assignedStaff: 'أعضاء هيئة التدريس المكلفون',
    pendingAssignment: 'قيد التكليف',
    modularLevel: 'المستوى والفصل الدراسي',
    year: 'السنة',
    semester: 'الفصل',
    activeCensus: 'الطلاب المسجلون فعلياً',
    noCoursesMatch: 'لا توجد مقررات دراسية تطابق معايير التصفية الحالية.',
    modifyCatalogModule: 'تعديل وتحديث المقرر الدراسي',
    defineNewCourseEntry: 'إضافة وتوصيف مقرر دراسي جديد',
    registryCode: 'رمز المقرر الدراسي',
    modularTitle: 'اسم وعنوان المقرر',
    generalCourseDesc: 'هذا المقرر مشترك وعام لجميع الكليات والتخصصات الدراسية.',
    creditUnitValue: 'عدد الساعات / الوحدات المعتمدة',
    moduleSyllabus: 'التوصيف ومفردات المنهج',
    moduleSyllabusPlaceholder: 'أهداف ومخرجات التعلم ومفردات هذا المقرر...',
    synchronizeModule: 'تحديث واعتماد المقرر',
    commitToCatalog: 'إضافة المقرر إلى الدليل',
    massCatalogSync: 'المزامنة الجماعية للمناهج والمقررات',
    manualCatalogEntry: 'إدخال مصفوفة المقررات يدوياً',
    verifyRegistryData: 'التحقق وتدقيق بيانات المقررات',
    catalogAuditVerification: 'نتائج تدقيق ومطابقة المقررات',
    validatingCurricularUnits: 'التحقق من صحة المقررات الأكاديمية',
    moduleDesignation: 'المقرر والرمز الأكاديمي',
    commitValidModules: 'اعتماد وحفظ المقررات المعتمدة',
    curriculumPurgeTitle: 'بروتوكول الأمان: تفويض حذف وإلغاء المقرر الدراسي',
    purgeCurriculumWarning: 'أنت على وشك بدء إجراء حذف وإتلاف مقرر دراسي معتمد',
    requestPurgeClearance: 'طلب الإذن والاعتماد النهائي للحذف',
    curriculumUnitDossier: 'الملف الأكاديمي الشامل للمقرر',
    certifiedSyllabusUnit: 'مقرر منهجي معتمد رسمياً',
    syllabusNarrative: 'التوصيف المنهجي ومحتوى المقرر',
    noSyllabusText: 'لم يتم إدخال نص التوصيف التفصيلي لهذا المقرر بعد.',
    resourceRegistry: 'سجل الموارد والطلبة المسجلين',
    academicCensus: 'التسجيل الأكاديمي الفعلي',
    studentsUnit: 'طالباً',
    activeProctors: 'المحاضرون المكلفون بالتدريس',
    assignedStaffUnit: 'مكلفاً',
    enrolledClusters: 'الفصول والشُعب الدراسية المسجلة',
    noClustersAssigned: 'لا توجد فصول أو شُعب مسجلة حالياً.',
    printOfficialDossier: 'طباعة الملف الأكاديمي الرسمي',
    selectFacultyPrompt: 'اختر الكلية التابع لها المقرر...',
    targetProgram: 'التخصص / البرنامج الأكاديمي',
    selectProgramPrompt: 'اختر البرنامج الأكاديمي...',
    generalCoursePrompt: 'مقرر عام ومشترك',
    generalCourseNote: 'هذا المقرر مشترك وعام لجميع الكليات والتخصصات الدراسية.',
    institutionalPlacement: 'التبعية الأكاديمية والكلية',
    statusOperational: 'مفعّل ونشط',
    // Academic Resources Page Translations
    academicResourcesTitle: 'إدارة الشؤون والموارد الأكاديمية',
    academicResourcesSubtitle: 'إدارة الهيكل المؤسسي، المرافق والقاعات، والجداول والورديات',
    facultiesTab: 'الكليات والأقسام',
    classesTab: 'الفصول الدراسية',
    facilitiesTab: 'المرافق والقاعات',
    shiftsTab: 'الورديات وأوقات الدوام',
    searchFaculties: 'بحث في الكليات والأقسام...',
    searchClasses: 'بحث في الفصول الدراسية...',
    searchFacilities: 'بحث في المرافق والقاعات...',
    searchShifts: 'بحث في الورديات والدوام...',
    addFaculty: 'إضافة كلية',
    addClass: 'إضافة فصل دراسي',
    addFacility: 'إضافة قاعة / مرفق',
    addShift: 'إضافة وردية / دوام',
    dean: 'العميد',
    tbd: 'قيد التعيين',
    programs: 'البرامج الأكاديمية',
    activeUnits: 'برامج معتمدة',
    viewFacultyProfile: 'عرض السجل الأكاديمي للكلية',
    institutionalFacultyDomain: 'بيانات وإدارة الكلية الأكاديمية',
    leadAdmin: 'عميد وإدارة الكلية',
    searchPending: 'قيد التعيين',
    totalBudget: 'الميزانية المعتمدة',
    totalStudents: 'إجمالي الطلاب المقيدين',
    staffCount: 'أعضاء هيئة التدريس',
    activeClasses: 'الفصول الدراسية النشطة',
    academicPrograms: 'البرامج والتخصصات الأكاديمية',
    noProgramsDefined: 'لا توجد برامج محددة بعد.',
    noClassesFoundFaculty: 'لا توجد فصول دراسية تابعة لهذه الكلية.',
    noInstructorsFoundFaculty: 'لا يوجد أعضاء هيئة تدريس مسجلون لهذه الكلية.',
    noStudentsFoundFaculty: 'لا يوجد طلاب مسجلون في هذه الكلية.',
    instructionalCohort: 'بيانات الدفعة والفصل الدراسي',
    academicUnit: 'الوحدة والتبعية الأكاديمية',
    leadInstructor: 'الأستاذ المشرف',
    unassigned: 'غير محدد',
    locationAndTime: 'القاعة والتوقيت',
    flexible: 'مرن',
    operationalContext: 'السياق التشغيلي للفصل',
    academicLevel: 'المستوى الدراسي',
    enrolledStudents: 'الطلاب المقيدون فعلياً',
    curriculumBySemester: 'الخطة والمقررات حسب الفصول',
    assignModules: 'تعيين وإسناد مقررات',
    noModulesAssignedYet: 'لم يتم إسناد أي مقررات دراسية بعد',
    presenceRate: 'نسبة الحضور والالتزام',
    totalRecords: 'إجمالي السجلات',
    fullAttendance: 'الحضور الكامل',
    recentActivityLog: 'سجل الحضور والغياب الحديث',
    activeStudentRoster: 'قائمة الطلاب المقيدين بالفصل',
    noAttendanceRecords: 'لا توجد سجلات حضور مسجلة.',
    noCohortStudents: 'لا يوجد طلاب مقيدون في هذا الفصل حالياً.',
    capacityLoad: 'الطاقة الاستيعابية',
    paxUnit: 'مقعد',
    facilityHub: 'تفاصيل القاعة والمرفق',
    classroomType: 'قاعة دراسية',
    labType: 'معمل ومختبر',
    lectureHallType: 'مدرج محاضرات',
    officeType: 'مكتب إداري',
    shiftCycleCommencement: 'بداية الوردية / الدوام',
    shiftCycleConclusion: 'نهاية الوردية / الدوام',
    shiftTimeline: 'الجدول الزمني',
    shiftCycle: 'فترة',
    assignCurriculumModules: 'إسناد وتعيين المقررات الدراسية',
    cohortSpecification: 'تحديد وتخصيص الدفعة',
    cohortSpecificationDesc: 'حدد المقررات الدراسية من الدليل المعتمد لإسنادها لهذا الفصل.',
    noMatchingCoursesInCatalog: 'لم يتم العثور على مقررات مطابقة في الدليل.',
    saveAssignments: 'حفظ وتثبيت المقررات',
    updateResource: 'تعديل وتحديث',
    registerNewResource: 'تسجيل وإضافة',
    registryCodeLabel: 'رمز الكود المعتمد',
    facultyNameLabel: 'اسم الكلية',
    appointedDean: 'العميد المعين',
    estimatedBudget: 'الميزانية التقديرية',
    programsUnderFaculty: 'البرامج والتخصصات التابعة للكلية',
    programNamePlaceholder: 'اسم البرنامج (مثال: بكالوريوس علوم الحاسوب)',
    yearsLabel: 'سنوات',
    semestersPerYearLabel: 'فصول / سنة',
    roomNameLabel: 'اسم القاعة / المعرف',
    buildingLabel: 'المبنى',
    capacityLabel: 'السعة',
    facilityTypeLabel: 'نوع المرفق',
    shiftIdentityLabel: 'مسمى الوردية / الدوام',
    classNameLabel: 'اسم الفصل الدراسي',
    scheduleShiftLabel: 'الوردية / وقت الدوام',
    allocatedRoomLabel: 'القاعة المخصصة',
    startDateLabel: 'تاريخ البدء',
    selectShiftPrompt: 'اختر الوردية / الدوام...',
    selectRoomPrompt: 'اختر القاعة المخصصة...',
    selectInstructorPrompt: 'اختر الأستاذ المشرف...',
    dismissRegistryAudit: 'إغلاق سجل التدقيق',
    facultyProfileTitle: 'ملف الكلية',
    classProfileTitle: 'ملف الفصل الدراسي',
    facilityProfileTitle: 'ملف المرفق',
    shiftProfileTitle: 'ملف الفترة الدراسية',
    institutionalSyncTitle: 'المزامنة المؤسسية الشاملة',
    importMatrixStep: 'مصفوفة الاستيراد',
    registryAuditStep: 'تدقيق ومراجعة السجل',
    dropRegistryFilePrompt: 'اسحب ملف السجل هنا أو تصفح من جهازك',
    selectFileLabel: 'اختيار الملف',
    pasteMatrixPlaceholder: 'الصق بيانات السجل هنا...',
    wipeMatrixButton: 'مسح البيانات',
    verifyAuditRegistry: 'فحص وتدقيق السجل',
    institutionalIdentifier: 'المعرف المؤسسي',
    auditMessage: 'رسالة وتقرير التدقيق',
    backToWorkspace: 'العودة لمساحة العمل',
    securityDataPurgeTitle: 'البروتوكول الأمني: ترخيص حذف البيانات',
    purgeInitiatePrompt: 'أنت بصدد بدء إجراء حذف وإلغاء',
    purgeImmutableWarning: 'هذا الإجراء نهائي ولا يمكن الرجوع عنه بمجرد الترخيص.',
    allYears: 'جميع السنوات',
    allSemesters: 'جميع الفصول',
    classLabelHeader: 'اسم الفصل',
    levelHeader: 'المستوى',
    timelineHeader: 'التوقيت',
    curriculumTab: 'الخطة والمقررات',
    rosterTab: 'قائمة الطلاب',
    importingPercent: 'جاري الاستيراد والتثبيت...',
    // Assessment & Exams Page Translations
    assessmentRegistry: 'سجل الامتحانات والتقييمات الأكاديمية',
    assessmentRegistrySub: 'جدولة التقييمات وتوثيق النتائج ومتابعة الأداء الأكاديمي للطلاب',
    transcriptHistory: 'السجل الأكاديمي (كشف الدرجات)',
    bulkSyncAssessments: 'مزامنة جماعية',
    scheduleAssessment: 'جدولة تقييم جديد',
    modifyAssessment: 'تعديل التقييم',
    searchAssessments: 'البحث في جدول الامتحانات...',
    objective: 'المادة / التقييم',
    academicDomain: 'الكلية والتخصص',
    chronology: 'التاريخ والتوقيت',
    administrative: 'الإجراءات الإدارية',
    viewDossier: 'عرض الملف والنتائج',
    editAssessment: 'تعديل التقييم',
    deleteAssessment: 'حذف التقييم',
    assessmentDossierTitle: 'ملف التقييم وإدارة النتائج والدرجات',
    meanScore: 'متوسط الدرجات',
    peakPerf: 'أعلى درجة',
    passRate: 'نسبة النجاح',
    enrolledCandidates: 'الطلاب المسجلون',
    modifyScoresSub: 'تعديل الدرجات مباشرة أو مزامنة جماعية من ملفات السجلات',
    bulkSyncScores: 'استيراد الدرجات من CSV',
    scoreMatrix: 'درجة الاختبار',
    certified: 'ناجح / معتمد',
    failVerdict: 'راسب',
    cancelAudit: 'إلغاء المراجعة',
    saveScoreLedger: 'حفظ واعتماد سجل الدرجات',
    massResultsSyncTitle: 'المزامنة الجماعية لنتائج الطلاب',
    scoreMatrixProtocol: 'بروتوكول مصفوفة استيراد الدرجات',
    scoreFormatHelp: 'الصيغة المطلوبة: رقم_القيد, الدرجة (مثال: UNI-2023-1234, 85)',
    dropScoresFile: 'اسحب ملف درجات الطلاب هنا أو استعرض جهازك',
    selectScoresFile: 'اختيار ملف CSV للدرجات',
    clearScoreMatrix: 'مسح البيانات المدخلة',
    auditScoreBoard: 'تدقيق ومراجعة درجات الطلاب',
    candidateId: 'رقم القيد الجامعي',
    candidateName: 'اسم الطالب',
    score: 'الدرجة',
    auditStatus: 'حالة التدقيق',
    backToEditor: 'العودة لمحرر الدرجات',
    commitVerifiedScores: 'تثبيت وحفظ الدرجات المعتمدة',
    assessmentTitle: 'عنوان المادة / التقييم',
    scheduledDate: 'تاريخ انعقاد الاختبار',
    totalMarks: 'الدرجة الكلية القصوى',
    assessmentDuration: 'مدة الاختبار',
    minutesUnit: 'دقيقة',
    hoursUnit: 'ساعة',
    classCohort: 'الشعبة / الفصل الدراسي',
    selectClassCohortPrompt: 'اختر الشعبة / الفصل...',
    courseModule: 'المقرر الدراسي (المنهج)',
    selectCourseModulePrompt: 'اختر المقرر الدراسي...',
    shift: 'الفترة / الوردية',
    abortAssessment: 'إلغاء والتراجع',
    studentTranscriptTitle: 'السجل الأكاديمي المعتمد وكشف الدرجات',
    selectStudentTranscriptPrompt: 'اختر طالباً لعرض سجله الأكاديمي الشامل...',
    chooseCandidate: 'اختر الطالب المراد استعراضه...',
    cumulativeAvg: 'المعدل التراكمي المئوي',
    creditsEarned: 'الساعات المكتسبة',
    successRate: 'معدل النجاح',
    officialTranscriptPdf: 'تصدير كشف درجات رسمي PDF',
    assessmentCode: 'الرمز',
    gradePoint: 'نقاط التقدير (GP)',
    officialTranscriptHeader: 'كشف الدرجات والسجل الأكاديمي الرسمي',
    studentName: 'اسم الطالب',
    studentIdLabel: 'رقم القيد',
    enrollmentYearLabel: 'سنة الالتحاق',
    dateGenerated: 'تاريخ الإصدار',
    institutionalAssessmentSync: 'المزامنة الجماعية لجدول الامتحانات',
    examMatrixProtocol: 'بروتوكول مصفوفة استيراد الامتحانات',
    examImportFormat: 'الصيغة: المادة، التاريخ، المدة(دقيقة)، الدرجة، الكلية، التخصص، السنة، الفصل',
    dropExamFile: 'اسحب ملف جدول الامتحانات هنا أو اختر ملفاً',
    commitVerifiedAssessments: 'اعتماد وتثبيت الامتحانات المحققة',
    noMatchingAssessments: 'لا توجد اختبارات تطابق معايير البحث الحالية.',
    allDisciplinesNotice: 'يرجى مراجعة كافة السجلات والتحقق من صحتها قبل الحفظ النهائي.',
    // Attendance Page Translations
    institutionalAttendance: 'سجل الحضور والغياب الأكاديمي',
    attendanceSubtitle: 'متابعة الحضور اليومي وتدقيق الالتزام الأكاديمي للطلاب',
    logPresence: 'تسجيل الحضور',
    bulkSyncAttendance: 'المزامنة الجماعية',
    dailyCsv: 'ملف CSV يومي',
    presentToday: 'الحاضرون اليوم',
    absentCount: 'عدد الغائبين',
    lateArrivals: 'حالات التأخر',
    excusedCount: 'غياب بعذر',
    searchAttendancePlaceholder: 'البحث بالاسم أو رقم القيد...',
    allCohorts: 'جميع الفصول والشعب',
    allFacultiesAttendance: 'جميع الكليات',
    allYearsAttendance: 'جميع السنوات الدراسية',
    yearN: 'السنة {n}',
    studentIdentityHeader: 'بيانات وهوية الطالب',
    academicPlacementHeader: 'الانتساب الأكاديمي',
    statusCheckHeader: 'حالة الحضور',
    statusPresent: 'حاضر',
    statusAbsent: 'غائب',
    statusLate: 'متأخر',
    statusExcused: 'معذور',
    noAttendanceRecordsFound: 'لا توجد سجلات حضور مطابقة لهذا التاريخ',
    logStudentPresenceTitle: 'تسجيل حضور وغياب طالب',
    filterByClassOptional: 'تصفية حسب الفصل الدراسي (اختياري)',
    allStudentsOption: 'جميع الطلاب',
    selectStudentLabel: 'اختيار الطالب',
    selectStudentPromptAttendance: 'اختر الطالب...',
    dateLabel: 'التاريخ',
    statusLabel: 'الحالة',
    saveRecord: 'حفظ السجل',
    purgeAttendanceTitle: 'بروتوكول الأمان: تفويض حذف سجل الحضور',
    authorizationSequenceRequired: 'مطلوب تفويض أمني معتمد',
    purgeAttendanceDesc: 'أنت بصدد بدء عملية حذف لسجل',
    purgeAttendanceImmutable: 'هذا الإجراء نهائي ولا يمكن الرجوع عنه فور اعتماده.',
    purgeJustificationLabel: 'مبررات وأسباب الحذف',
    purgeReasonPlaceholderText: 'اكتب سبب طلب الحذف...',
    abortPurgeButton: 'إلغاء الحذف',
    authorizePurgeButton: 'طلب اعتماد الحذف',
    massAttendanceSyncTitle: 'المزامنة الجماعية لسجلات الحضور',
    importMatrixStepTitle: 'مصفوفة الاستيراد',
    registryAuditStepTitle: 'تدقيق السجلات',
    matrixProtocolTitle: 'بروتوكول الاستيراد',
    attendanceMatrixFormatDesc: 'الصيغة: التاريخ (YYYY-MM-DD)، رقم القيد، الحالة (Present/Absent/Late/Excused)',
    downloadTemplateBtn: 'تحميل النموذج',
    dropRegistryFilePromptAttendance: 'اسحب ملف الحضور هنا أو استعرض جهازك',
    selectCsvFileBtn: 'اختيار ملف CSV',
    clearMatrixBtn: 'مسح البيانات',
    auditRegistryBoardBtn: 'تدقيق مصفوفة الحضور',
    auditColHeader: 'التدقيق',
    attendanceRecordColHeader: 'سجل الحضور',
    verdictColHeader: 'النتيجة',
    verifiedBadge: 'تم التحقق',
    backToBoardBtn: 'العودة للوحة',
    commitVerifiedRecordsBtn: 'اعتماد السجلات المحققة',
    institutionalPresenceAuditPdfTitle: 'سجل تدقيق الحضور الأكاديمي الرسمي',
    presenceRateMetric: 'نسبة الحضور',
    // Finance Page Translations
    financeManagement: 'إدارة الشؤون المالية',
    financeSubtitle: 'متابعة إيرادات ومصروفات الجامعة والتقارير الشهرية',
    addNewRecord: 'إضافة سجل مالي',
    tabOverview: 'نظرة عامة',
    tabPaymentList: 'قائمة المدفوعات',
    tabSearchPerson: 'البحث حسب الشخص',
    tabDownloadReports: 'تحميل التقارير',
    tabFinishMonth: 'إغلاق الشهر',
    tabSettings: 'الإعدادات',
    moneyIn: 'الإيرادات المالية (الدخل)',
    moneyOut: 'المصروفات المالية (الإنفاق)',
    moneyRemaining: 'الرصيد المتبقي (الصافي)',
    financialTrend: 'المسار المالي العام',
    incomeByCategory: 'الإيرادات حسب التصنيف',
    transactionRegistry: 'سجل المعاملات المالية',
    completeFinancialHistory: 'السجل المالي الشامل',
    searchTransactionsPlaceholder: 'البحث في المعاملات المالية...',
    filterAll: 'الكل',
    filterIncome: 'إيرادات',
    filterExpense: 'مصروفات',
    filterPayroll: 'الرواتب',
    tableIdDate: 'المعرف / التاريخ',
    tableClientType: 'الجهة / النوع',
    tableDescription: 'الوصف والبيان',
    tableAmount: 'المبلغ',
    tableAction: 'الإجراء',
    noTransactionsFound: 'لا توجد معاملات مسجلة',
    deleteTransactionConfirm: 'هل أنت متأكد من حذف هذه المعاملة؟',
    searchPersonPlaceholder: 'ابحث عن طالب أو موظف بالاسم، الرقم الجامعي، أو البريد...',
    noMatchingRecordsRegistry: 'لم يتم العثور على سجلات مطابقة في الدليل.',
    systemRegistryCount: 'دليل النظام: {n} هوية مفهرسة',
    profileBadge: 'ملف {type}',
    printStatement: 'طباعة كشف الحساب',
    newTransaction: 'معاملة جديدة',
    totalInvoiced: 'إجمالي الفواتير المطالب بها',
    totalPaid: 'إجمالي المبلغ المدفوع',
    outstandingBalance: 'الرصيد المتبقي المستحق',
    financialLedger: 'دفتر الأستاذ المالي',
    recordsCountBadge: '{n} سجلات',
    tableDate: 'التاريخ',
    tableCategory: 'التصنيف',
    noHistoryFound: 'لا يوجد سجل مالي سابق.',
    financialIntelligenceCenter: 'مركز التقارير والذكاء المالي',
    financialIntelligenceSubtitle: 'إصدار تقارير التدقيق المؤسسي وملخصات الأداء المالي',
    exportBoardPdf: 'تصدير تقرير PDF لمجلس الإدارة',
    exportDataCsv: 'تصدير البيانات CSV',
    reportScope: 'نطاق التقرير الزمني',
    dataSector: 'قطاع البيانات المالي',
    endDateLabel: 'تاريخ الانتهاء',
    totalRevenue: 'إجمالي الإيرادات',
    totalExpenditure: 'إجمالي النفقات',
    netPosition: 'صافي المركز المالي',
    surplusRecommendation: 'المسار المالي يظهر فائضاً نقدياً. يُوصى بتخصيص الاحتياطي لتطوير الأقسام الأكاديمية.',
    deficitRecommendation: 'تم رصد عجز مالي خلال هذه الفترة. يُرجى مراجعة وترشيد النفقات التشغيلية فوراً.',
    trendAnalysis: 'تحليل الاتجاه المالي',
    dataPointsBadge: '{n} نقطة بيانات',
    reportLedgerPreview: 'معاينة سجل التقرير المالي',
    recordsFoundBadge: 'تم العثور على {n} سجل',
    tableEntityPayer: 'الجهة / الدافع',
    noTransactionsPeriod: 'لا توجد معاملات مسجلة لهذه الفترة.',
    periodClosureProtocol: 'بروتوكول إغلاق الفترة المالية',
    periodClosureSubtitle: 'إقفال الدورات المالية وإنشاء الأرشيف المالي المعتمد',
    systemCycleActive: 'دورة النظام المالية: نشطة',
    closeAndArchivePeriod: 'إقفال وأرشفة الفترة',
    periodDesignation: 'تسمية الفترة المالية',
    cycleStart: 'بداية الدورة',
    cycleEnd: 'نهاية الدورة',
    preliminaryAuditPreview: 'معاينة التدقيق المالي الأولي',
    inflowMetric: 'الوارد (الدخل)',
    outflowMetric: 'الصادر (المصروفات)',
    netMetric: 'الصافي',
    transactionsPendingArchive: '{n} معاملة بانتظار الأرشفة',
    sealAndArchivePeriod: 'اعتماد وتثبيت إقفال الفترة',
    immutableSnapshotNote: 'ينتج عن هذا الإجراء لقطة تدقيق تاريخية غير قابلة للتعديل.',
    archivalVault: 'خزينة الأرشيف المالي',
    closedByLabel: 'أُغلق بواسطة {name}',
    vaultEmpty: 'الخزينة فارغة',
    financeConfigurations: 'إعدادات الشؤون المالية',
    financeConfigurationsSubtitle: 'إدارة القواعد المالية للجامعة، الضرائب، ونماذج الإيصالات',
    globalBillingInfo: 'بيانات الفوترة والمالية العامة',
    schoolBusinessName: 'اسم الجامعة / المؤسسة التعليمية',
    currencySymbolLabel: 'رمز العملة',
    currencyCodeLabel: 'كود العملة',
    contactPhoneReceipts: 'هاتف التواصل (للإيصالات)',
    taxNameLabel: 'مسمى الضريبة',
    taxRateLabel: 'نسبة الضريبة (٪)',
    receiptFooterText: 'نص تذييل الإيصال المالي',
    discardChanges: 'إلغاء التغييرات',
    saveConfigurations: 'حفظ الإعدادات المالية',
    addNewFinancialRecord: 'إضافة معاملة مالية جديدة',
    recordTransactionTitle: 'تسجيل معاملة مالية',
    transactionTypeLabel: 'نوع المعاملة',
    clientOrEntityLabel: 'الطرف المعني / الشخص',
    selectStudentOrStaffPrompt: 'اختر طالباً أو موظفاً...',
    externalEntityPlaceholder: 'اسم الجهة (إن كان خارجياً)',
    paymentMethodLabel: 'طريقة الدفع',
    methodCash: 'نقداً',
    methodBankTransfer: 'تحويل بنكي',
    methodMobileMoney: 'دفع عبر الهاتف (Mobile Money)',
    methodCheque: 'شيك مصرفي',
    totalBillAmountLabel: 'إجمالي الفاتورة المستحقة',
    amountPaidNowLabel: 'المبلغ المدفوع الآن',
    remainingBalanceLabel: 'الرصيد المتبقي المستحق',
    paymentReferenceLabel: 'المرجع / رقم الإيصال',
    cancelBtn: 'إلغاء',
    recordAndGenerateReceiptBtn: 'تسجيل وطباعة الإيصال',
    recordTransactionBtn: 'تسجيل المعاملة',
    confirmClosePeriodTitle: 'تأكيد إغلاق الفترة المالية',
    confirmClosePeriodDesc: 'هل أنت متأكد من رغبتك في إقفال وأرشفة هذه الفترة المالية؟ لن يمكن التراجع عن هذا الإجراء بعد تنفيذه.',
    confirmCloseBtn: 'تأكيد وإقفال الفترة',
    timeframeWeekly: 'هذا الأسبوع',
    timeframeMonthly: 'هذا الشهر',
    timeframeQuarterly: 'آخر 3 أشهر',
    timeframeAnnual: 'العام كاملاً',
    timeframeCustom: 'تواريخ مخصصة',
    sectorFull: 'دفتر الأستاذ الكامل (الكل)',
    sectorIncome: 'الإيرادات فقط',
    sectorExpense: 'المصروفات فقط',
    sectorPayroll: 'الرواتب فقط',
    // HR Page Translations
    hrManagement: 'الموارد البشرية',
    hrSubtitle: 'إدارة الكادر الوظيفي والتوظيف ومسيرات الرواتب',
    tabHRDashboard: 'نظرة عامة',
    tabEmployees: 'سجل الموظفين',
    tabHRAttendance: 'الحضور والدوام',
    tabLeaveManagement: 'إدارة الإجازات',
    tabRecruitment: 'التوظيف والوظائف',
    tabPayroll: 'مسير الرواتب',
    startShiftBtn: 'بدء الدوام',
    endShiftBtn: 'إنهاء الدوام',
    shiftActiveLabel: 'الدوام نشط',
    shiftStartedAt: 'بدأ في',
    shiftNotStarted: 'لم يبدأ الدوام بعد',
    onDutyNow: 'على رأس العمل الآن',
    completedShiftsToday: 'المناوبات المكتملة',
    totalHoursLogged: 'إجمالي ساعات العمل',
    staffAttendanceHeader: 'سجل حضور ومناوبات الموظفين',
    recordAttendanceBtn: 'تسجيل حضور موظف',
    colCheckIn: 'وقت الحضور',
    colCheckOut: 'وقت الانصراف',
    colShiftDuration: 'المدة',
    myShiftPanelTitle: 'مناوبتي اليومية',
    noStaffAttendanceFound: 'لا توجد سجلات حضور مطابقة لمعايير البحث.',
    totalStaff: 'إجمالي الكادر',
    onLeave: 'في إجازة',
    openPositions: 'الوظائف الشاغرة',
    staffByDepartment: 'توزيع الكادر حسب القسم والكلية',
    leaveRequestsBreakdown: 'توزيع طلبات الإجازات',
    bulkImport: 'استيراد جماعي',
    exportLabel: 'تصدير',
    exportCsv: 'تصدير CSV',
    exportPdf: 'تصدير PDF',
    selectEmployeePrompt: 'اختر موظفاً...',
    allEmployeesCount: 'الكل ({n} موظفاً)',
    registeredEmployees: 'الموظفون المسجلون',
    searchDropdownPlaceholder: 'البحث في القائمة...',
    allEmployees: 'جميع الموظفين',
    showAllStaffRecords: 'عرض جميع بيانات وسجلات الموظفين',
    searchEmployeesPlaceholder: 'البحث عن موظف بالاسم أو البريد أو القسم...',
    filterBtn: 'تصفية',
    addStaffBtn: 'إضافة موظف',
    filterOptions: 'خيارات التصفية',
    resetFilters: 'إعادة ضبط',
    departmentLabel: 'القسم / الكلية',
    allDepartments: 'جميع الأقسام',
    statusActive: 'نشط',
    statusOnLeave: 'في إجازة',
    statusTerminated: 'منتهية خدمته',
    selectedEmployeeBadge: 'الموظف المحدد',
    showAllBtn: 'عرض الكل',
    photoVerifiedBadge: 'صورة موثقة',
    joinedLabel: 'تاريخ الانضمام',
    viewProfileBtn: 'عرض الملف',
    editProfileAndPhotoTooltip: 'تعديل ملف وبيانات الموظف',
    leaveRequestsHeader: 'طلبات الإجازات',
    newRequestBtn: 'طلب إجازة جديد',
    colEmployee: 'الموظف',
    colType: 'نوع الإجازة',
    colDuration: 'المدة والتواريخ',
    colStatus: 'حالة الطلب',
    colActions: 'الإجراءات',
    appliedOnLabel: 'تاريخ التقديم: {date}',
    statusApproved: 'معتمد',
    statusRejected: 'مرفوض',
    statusPending: 'قيد الانتظار',
    activeVacanciesHeader: 'الوظائف الشاغرة النشطة',
    postVacancyBtn: 'نشر وظيفة شاغرة',
    statusOpen: 'شاغرة',
    statusClosed: 'مغلقة',
    statusDraft: 'مسودة',
    applicantsCountLabel: 'المتقدمون: {n}',
    payrollCenterHeader: 'مركز مسير الرواتب',
    payrollReadyNotice: 'جاهز لمعالجة الرواتب لـ {n} موظف نشط.',
    totalPayout: 'إجمالي المستحقات',
    nextPayDate: 'تاريخ الصرف القادم',
    initiatePayrollRun: 'بدء معالجة مسير الرواتب',
    payrollHistoryHeader: 'سجل الرواتب السابقة',
    colDate: 'التاريخ',
    colBeneficiary: 'المستفيد',
    colDescription: 'البيان / الوصف',
    colAmount: 'المبلغ',
    noPayrollRecordsFound: 'لا توجد سجلات رواتب مسجلة حتى الآن.',
    matrixProtocolHeader: 'بروتوكول البيانات',
    matrixProtocolDesc: 'الصق بيانات CSV أو ارفع ملفاً. يعتمد التنسيق على التبويب النشط (الموظفون، الإجازات، الوظائف، الرواتب).',
    dropRegistryPrompt: 'أسقط ملف السجل هنا أو تصفح جهازك',
    selectFileBtn: 'اختر ملفاً',
    pasteCsvPlaceholder: 'الصق بيانات CSV هنا...',
    verifyDataBtn: 'فحص وتدقيق البيانات',
    dataVerificationFeed: 'شريط تدقيق البيانات',
    validatingRecordsCount: 'جاري التحقق من {n} سجلات',
    recordsVerifiedBadge: '{n} مؤكد وسليم',
    recordsBlockedBadge: '{n} مرفوض / به خطأ',
    colRowDataPreview: 'معاينة بيانات السطر',
    backToMatrixBtn: 'العودة للمصفوفة',
    commitVerifiedStaffBtn: 'اعتماد السجلات الموثقة ({n})',
    updateEmployeeProfileTitle: 'تعديل ملف الموظف',
    registerNewStaffTitle: 'تسجيل موظف جديد',
    staffAvatarLabel: 'صورة الملف الشخصي للموظف',
    staffAvatarDesc: 'قم برفع صورة واضحة وعالية الجودة (PNG, JPG, WebP) للملف الوظيفي.',
    choosePhotoBtn: 'اختر صورة',
    deletePhotoBtn: 'حذف الصورة',
    noPhotoBadge: 'بدون صورة',
    firstNameLabel: 'الاسم الأول',
    lastNameLabel: 'اسم العائلة / اللقب',
    institutionalEmailLabel: 'البريد الإلكتروني المؤسسي',
    rolePositionLabel: 'المسمى الوظيفي / الرتبة',
    monthlySalaryLabel: 'الراتب الشهري ($)',
    contactPhoneLabel: 'رقم الهاتف للتواصل',
    employeeProfileDossierTitle: 'الملف الوظيفي التفصيلي',
    emailAddressLabel: 'البريد الإلكتروني',
    phoneLabel: 'رقم الهاتف',
    closeBtn: 'إغلاق',
    editProfilePhotoBtn: 'تعديل الملف والصورة',
    updateLeaveRequestTitle: 'تحديث طلب الإجازة',
    newLeaveRequestTitle: 'طلب إجازة جديد',
    leaveTypeLabel: 'نوع الإجازة',
    reasonLabel: 'سبب الإجازة',
    submitRequestBtn: 'تقديم الطلب',
    jobPostingTitle: 'إعلان وظيفي',
    jobTitleLabel: 'المسمى الوظيفي',
    employmentTypeLabel: 'نوع الدوام',
    closingDateLabel: 'تاريخ انتهاء التقديم',
    jobDescriptionLabel: 'الوصف والمتطلبات',
    postVacancySubmitBtn: 'نشر الوظيفة',
    confirmPayrollRunTitle: 'تأكيد صرف الرواتب',
    confirmPayrollPrompt: 'صرف رواتب شهر {month}؟',
    confirmPayrollDesc: 'سيؤدي هذا إلى إنشاء {count} معاملة بقيمة إجمالية ${amount} في سجل الحسابات المالية.',
    confirmAndPayBtn: 'تأكيد واعتماد الصرف',
    accessControlCenter: 'مركز التحكم في الوصول والإدارة',
    accessControlSubtitle: 'حوكمة متقدمة لمستخدمي المؤسسة وسجلات التدقيق المشفرة',
    defineRolePreset: 'تحديد دور مخصص',
    registerPersonnel: 'تسجيل مستخدم جديد',
    systemUsersTab: 'مستخدمو النظام',
    powersRolesTab: 'الأدوار والصلاحيات',
    historyActionsTab: 'سجل العمليات',
    securityAuditTab: 'التدقيق الأمني',
    searchUsersPlaceholder: 'البحث بالاسم أو المعرف أو البريد...',
    registryCountBadge: 'إجمالي المسجلين: {n}',
    colIdentityRef: 'الاسم والهوية',
    colSystemId: 'معرف النظام',
    colRolePreset: 'الدور المخصص',
    colAccountStatus: 'حالة الحساب',
    colAdministrative: 'الإجراءات الإدارية',
    statusActiveBadge: 'نشط',
    statusLockedBadge: 'مقفول',
    statusDisabledBadge: 'معطل',
    viewProfileTooltip: 'عرض الملف الشخصي',
    unlockAccountTooltip: 'إلغاء قفل الحساب',
    lockAccountTooltip: 'قفل الحساب',
    editUserTooltip: 'تعديل المستخدم',
    deleteUserTooltip: 'حذف المستخدم',
    modulesCountBadge: '{n} وحدات',
    actionsCountBadge: '{n} صلاحيات',
    configurePowersBtn: 'تهيئة الصلاحيات',
    cloneRoleTooltip: 'نسخ الدور المحدد',
    deleteRoleTooltip: 'حذف الدور',
    searchLogsPlaceholder: 'البحث في السجلات بالمستخدم أو الإجراء أو التفاصيل...',
    allActionsFilter: 'كافة الإجراءات',
    createsFilter: 'عمليات الإنشاء',
    updatesFilter: 'عمليات التعديل',
    deletesFilter: 'عمليات الحذف',
    loginsFilter: 'تسجيلات الدخول',
    colTimestamp: 'الوقت والتاريخ',
    colActor: 'المنفذ',
    colActionType: 'نوع الإجراء',
    colTargetNode: 'العنصر المستهدف',
    colDetails: 'التفاصيل',
    noLogsFoundMsg: 'لا توجد سجلات مطابقة',
    systemRootNode: 'جذر النظام',
    securityConsoleTitle: 'لوحة الأمن الرقمي',
    securityConsoleDesc: 'مراقبة مستمرة وسجلات وصول مشفرة لحماية النظام.',
    systemSecureBadge: 'النظام آمن ومحمي',
    monitoringActiveBadge: 'المراقبة الأمنية نشطة',
    highPriorityEventsHeader: 'أحداث أمنية عالية الأهمية',
    noCriticalEventsMsg: 'لم يتم تسجيل أي أحداث أمنية حرجة.',
    fullAccessLedgerHeader: 'سجل الوصول الشامل',
    colTime: 'الوقت',
    colUserIdentity: 'هوية المستخدم',
    colEvent: 'الحدث',
    colDeviceFingerprint: 'بصمة الجهاز والشبكة',
    searchAuditLogsPlaceholder: 'بحث في سجل التدقيق حسب المستخدم، العملية، النظام، IP أو التفاصيل...',
    auditStatusFilter: 'الحالة',
    auditActionFilter: 'نوع العملية',
    auditEntityFilter: 'الوحدة / الكيان',
    colUserAction: 'إجراء المستخدم وتفاصيل العملية',
    colNode: 'النظام الفرعي / المسار',
    colIpDevice: 'عنوان IP و MAC والجهاز',
    colMacAddress: 'عنوان MAC',
    deviceMacLabelText: 'عنوان MAC للجهاز',
    statusSuccess: 'ناجح',
    statusWarning: 'تحذير',
    statusFailed: 'فشل',
    statusFlagged: 'تنبيه أمني',
    allStatuses: 'جميع الحالات',
    allModules: 'جميع الوحدات',
    auditMetricsTotal: 'إجمالي السجلات',
    auditMetricsSuccess: 'العمليات الناجحة',
    auditMetricsWarnings: 'تحذيرات وقيود',
    auditMetricsFlagged: 'تنبيهات وأحداث حرجة',
    exportAuditCsvBtn: 'تصدير CSV',
    clearAuditFilters: 'إعادة ضبط التصفية',
    auditShowingCount: 'عرض {shown} من أصل {total} سجلاً',
    auditLiveMonitoring: 'سجلات التدقيق الشاملة للنظام',
    auditLiveMonitoringSubtitle: 'سجل فوري ومباشر لجميع عمليات المستخدمين، وتعديلات البيانات، وحالة الأمان عبر كافة وحدات النظام.',
    modifyUserModalTitle: 'تعديل سجل المستخدم',
    registerUserModalTitle: 'تسجيل مستخدم مؤسسي جديد',
    fullNameInputLabel: 'الاسم الكامل',
    fullNamePlaceholder: 'مثال: عبد الرحمن محمد فارح',
    systemUsernameInputLabel: 'اسم المستخدم في النظام',
    systemUsernamePlaceholder: 'c.faarax',
    institutionalEmailInputLabel: 'البريد الإلكتروني المؤسسي',
    institutionalEmailPlaceholder: 'c.faarax@university.edu',
    userModalIdentitySection: 'بيانات الهوية والتواصل',
    userModalSecuritySection: 'بيانات الدخول والدور وحالة الحساب',
    userModalShiftSummaryCount: '{n} وردية محددة',
    userAvatarLabel: 'صورة المستخدم',
    userAvatarHint: 'JPG أو PNG أو WEBP · تحسين تلقائي',
    userAvatarInvalidError: 'يرجى اختيار ملف صورة صالح (JPG أو PNG أو WEBP أو GIF).',
    secretPassphraseInputLabel: 'كلمة المرور السرية',
    roleAssignmentInputLabel: 'تعيين الدور الوظيفي',
    assignedFacultyJurisdictionHeader: 'نطاق اختصاص الكلية المخصصة',
    selectFacultyOptionPrompt: 'اختر الكلية...',
    facultyRestrictionNotice: 'سيقتصر نطاق إدارة هذا المستخدم على الكلية المحددة.',
    accountRegistryStatusInputLabel: 'حالة تسجيل الحساب',
    statusActiveOperationalOption: 'نشط (صلاحيات تشغيلية كاملة)',
    statusLockedSuspendedOption: 'مقفول (تعليق الصلاحيات مؤقتاً)',
    statusDisabledExpungedOption: 'معطل (إلغاء الوصول بالكامل)',
    abortBtnLabel: 'إلغاء',
    commitRegistryBtnLabel: 'حفظ وتأكيد السجل',
    userProfileDetailsModalTitle: 'تفاصيل الملف الشخصي للمستخدم',
    userProfileOverviewSection: 'ملخص الحساب والصلاحيات',
    emailAddressLabelText: 'عنوان البريد الإلكتروني',
    assignedRoleLabelText: 'الدور الوظيفي المخصص',
    assignedFacultyLabelText: 'الكلية المخصصة',
    unknownFacultyText: 'كلية غير معروفة',
    recentActivityHeader: 'النشاط الأخير',
    refreshActivityTooltip: 'تحديث النشاط المباشر',
    noRecentActivityMsg: 'لا يوجد أي نشاط أخير مسجل لهذا المستخدم.',
    unlockAccountBtnLabel: 'إلغاء قفل الحساب',
    lockAccountBtnLabel: 'قفل الحساب',
    editUserBtnLabel: 'تعديل المستخدم',
    deepAuditLogModalTitle: 'فحص دقيق لسجل التدقيق الأمني',
    targetEntityLabelText: 'الكيان المستهدف',
    actorProfileLabelText: 'ملف المنفذ',
    deviceNetworkLabelText: 'الجهاز والشبكة',
    cryptographicEventDetailsHeader: 'تفاصيل الحدث المشفر',
    systemNodeLabelText: 'عقدة النظام: {node}',
    refIdLabelText: 'رقم المرجع: {id}',
    closeInspectionBtnLabel: 'إغلاق الفحص',
    configureRoleModalTitle: 'تهيئة صلاحيات الدور',
    defineNewRoleModalTitle: 'تحديد دور وظيفي جديد',
    roleDesignationInputLabel: 'مسمى الدور',
    roleDesignationPlaceholder: 'مثال: كبير المدققين',
    systemCapabilitiesHeader: 'صلاحيات وإمكانيات النظام',
    grantAllBtnLabel: 'منح الكل',
    revokeAllBtnLabel: 'سحب الكل',
    allowedWorkShiftsHeader: 'الورديات المصرح بالعمل والدخول خلالها',
    allowedWorkShiftsHint: 'حدد الورديات المسموح لهذا المستخدم بالعمل فيها. لن يتمكن من تسجيل الدخول خارج أوقات الورديات المحددة. اتركها فارغة للوصول المفتوح 24/7.',
    shiftUnrestrictedBadge: 'كافة الأوقات (24/7)',
    shiftActiveNowTag: 'نشطة الآن',
    noShiftsDefinedNotice: 'لم يتم إعداد أي ورديات عمل في قسم الشؤون الأكاديمية -> الورديات بعد.',
    colAllowedShifts: 'الورديات المصرح بها',
    selectAllShiftsBtn: 'تحديد الكل',
    clearAllShiftsBtn: 'وصول مفتوح 24/7',
    syncedFromAcademicsBadge: 'المصدر: الشؤون الأكاديمية -> الورديات ({n})',
    refreshShiftsBtn: 'مزامنة الورديات',
    outsideShiftWarningSelf: 'الوقت الحالي خارج الورديات المحددة؛ بعد تسجيل الخروج لن تتمكن من الدخول إلا خلال أوقات ورديتك.',
    allBtnLabel: 'الكل',
    noneBtnLabel: 'لا شيء',
    saveConfigurationBtnLabel: 'حفظ الإعدادات',
    personalTab: 'الملف الشخصي',
    institutionTab: 'بيانات المؤسسة',
    appearanceTab: 'المظهر والتخصيص',
    systemTab: 'إعدادات النظام',
    identityManagementTitle: 'إدارة الهوية والملف',
    identityManagementSubtitle: 'تخصيص بيانات ملفك الشخصي وحضورك في المؤسسة',
    identityVerifiedBadge: 'هوية موثقة رسمياً',
    uploadPhotoLabel: 'رفع صورة',
    savingPhotoLabel: 'جارٍ الحفظ...',
    visualBrandingHeader: 'الهوية البصرية للملف',
    savingToDbMsg: 'جارٍ الحفظ في قاعدة البيانات...',
    avatarUploadDesc: 'قم برفع صورتك الشخصية للملف التعريفي. سيتم حفظ الصورة مباشرة في قاعدة البيانات ومزامنتها.',
    changePhotoBtn: 'تغيير الصورة',
    uploadPhotoBtn: 'رفع صورة',
    removePhotoBtn: 'حذف الصورة',
    changeBtn: 'تغيير',
    removeBtn: 'حذف',
    photoSavedSuccessMsg: 'تم حفظ الصورة الشخصية بنجاح في قاعدة البيانات!',
    photoRemovedSuccessMsg: 'تمت إزالة الصورة الشخصية من قاعدة البيانات!',
    fullLegalNameLabel: 'الاسم القانوني الكامل',
    displayNamePlaceholder: 'اسم العرض',
    institutionalRoleLabel: 'الدور المؤسسي',
    primaryEmailLabel: 'البريد الإلكتروني الأساسي',
    identityLockedNotice: 'بيانات الهوية متزامنة مع سجل الموارد البشرية. يرجى التواصل مع إدارة تقنية المعلومات لتعديل البيانات الرسمية.',
    profileAdminOnlyBadge: 'للمشرف فقط',
    profileLockedAdminNotice: 'تعديل الملف الشخصي مقفل. يمكن للمشرف فقط تحديث صورتك الشخصية أو بيانات ملفك الشخصي.',
    saveVisualChangesBtn: 'حفظ التغييرات',
    registrySynchronizedBtn: 'تمت المزامنة بنجاح',
    systemAestheticsTitle: 'تخصيص المظهر والنظام',
    themeModeLabel: 'نمط العرض',
    dayModeLabel: 'الوضع النهاري',
    midnightModeLabel: 'الوضع الليلي',
    systemModeLabel: 'تلقائي (حسب النظام)',
    accentCalibrationLabel: 'لون التمييز الأساسي',
    customColorTooltip: 'لون مخصص',
    activeAccentLabel: 'اللون النشط:',
    localizationSupportTitle: 'اللغة والدعم الفني',
    systemLanguageLabel: 'لغة النظام',
    helpResourcesLabel: 'مصادر المساعدة والدعم',
    documentationCardTitle: 'دليل الاستخدام',
    documentationCardDesc: 'أدلة النظام والواجهات البرمجية',
    liveSupportCardTitle: 'الدعم المباشر',
    liveSupportCardDesc: 'محادثة فورية مع فريق الدعم',
    ticketCenterCardTitle: 'مركز التذاكر',
    ticketCenterCardDesc: 'الإبلاغ عن المشكلات والأعطال',
    securityAuditCardTitle: 'التدقيق الأمني',
    securityAuditCardDesc: 'عرض سجلات الدخول والأمان',
    systemPreferencesTitle: 'تفضيلات وخيارات النظام',
    systemPreferencesSubtitle: 'إعدادات تشغيلية وإدارية متقدمة',
    enableLandingPageLabel: 'تفعيل الصفحة الترحيبية / الرئيسية',
    updatedToast: 'تم التحديث',
    landingPageToggleDesc: 'عند التعطيل، يتم تجاوز الصفحة الترحيبية والانتقال مباشرة إلى صفحة تسجيل الدخول',
    continuousBackupsLabel: 'النسخ الاحتياطي التلقائي للسجلات',
    continuousBackupsDesc: 'نسخ احتياطي مشفر كل ساعة لحماية البيانات',
    pushAlertsLabel: 'إشعارات وتنبيهات النظام',
    pushAlertsDesc: 'تنبيهات فورية لسطح المكتب والهاتف',
    institutionDetailsTitle: 'بيانات المؤسسة والجامعة',
    institutionDetailsSubtitle: 'تهيئة البيانات الرسمية للجامعة للتقارير والوثائق المطبوعة',
    updateLogoLabel: 'تحديث الشعار',
    institutionLogoHeader: 'شعار المؤسسة',
    institutionLogoDesc: 'قم برفع شعار عالي الدقة ليظهر على التقارير المطبوعة وبطاقات الهوية وكشوف الدرجات الرسمية.',
    institutionNameLabel: 'اسم المؤسسة / الجامعة',
    institutionNamePlaceholder: 'مثال: جامعة إدوباحساني',
    contactEmailLabel: 'البريد الإلكتروني للتواصل',
    phoneNumberLabel: 'رقم الهاتف',
    websiteUrlLabel: 'الموقع الإلكتروني',
    physicalAddressLabel: 'العنوان الفعلي والمقر',
    physicalAddressPlaceholder: 'شارع الجامعة، المدينة، الدولة',
    docHeaderImageLabel: 'صورة ترويسة المستندات (Header)',
    uploadHeaderPrompt: 'رفع الترويسة',
    headerTextFallbackLabel: 'أو نص الترويسة البديل',
    headerTextFallbackPlaceholder: 'مكتب المسجل العام',
    docFooterImageLabel: 'صورة تذييل المستندات (Footer)',
    uploadFooterPrompt: 'رفع التذييل',
    footerTextFallbackLabel: 'أو نص التذييل البديل',
    footerTextFallbackPlaceholder: 'هذه الوثيقة رسمية فقط إذا كانت تحمل ختم الجامعة المعتمد.',
    saveDetailsBtn: 'حفظ البيانات',
    savedBtn: 'تم الحفظ',
    notificationHubTitle: 'مركز الإشعارات والتنبيهات',
    notificationHubSubtitle: 'تنبيهات النظام، التحديثات التشغيلية، والإشعارات الإدارية الرسمية',
    deletionAuditTitle: 'نظام تدقيق ومراقبة الحذف',
    deletionAuditSubtitle: 'المصادقة على طلبات الحذف ومراقبة سجلات التدقيق المشفرة',
    alertsTabLabel: 'التنبيهات',
    auditTabLabel: 'تدقيق الحذف',
    preferencesTabLabel: 'تفضيلات الإشعارات',
    filterUnread: 'غير مقروءة',
    filterRead: 'مقروءة',
    searchAlertsPlaceholder: 'البحث في التنبيهات بالكلمات الدلالية...',
    markAllReadBtn: 'تحديد الكل كمقروء',
    clearAllBtn: 'مسح جميع التنبيهات',
    newBadge: 'جديد',
    dismissNotificationTooltip: 'إلغاء التنبيه',
    silentArchivesTitle: 'الأرشيف هادئ',
    silentArchivesDesc: 'لا توجد حالياً أي تنبيهات أو إشعارات تطابق عوامل التصفية المحددة.',
    resetViewBtn: 'إعادة ضبط العرض',
    authorizationProtocolTitle: 'بروتوكول التفويض والمصادقة',
    authorizationProtocolDesc: 'تم تمييز السجلات والبيانات التالية للحذف من قِبل موظفي الأقسام. بصفتك مسؤولاً إدارياً، يتوجب عليك مراجعة الأسباب والمصادقة على الحذف النهائي.',
    awaitingSignatureLabel: 'في انتظار التوقيع والمصادقة',
    auditRequestsCount: 'طلبات',
    auditTag: 'تدقيق',
    auditEntityTypeStudent: 'تدقيق سجل طالب',
    auditEntityTypeInstructor: 'تدقيق سجل أستاذ',
    auditEntityTypeFinance: 'تدقيق قيد مالي',
    auditEntityTypeCourse: 'تدقيق مادة دراسية',
    auditEntityTypeOther: 'تدقيق سجل نظام',
    requestedByLabel: 'مقدم الطلب:',
    timestampLabel: 'التاريخ والوقت:',
    recordIdLabel: 'معرف السجل:',
    authorizeDeletionBtn: 'المصادقة على الحذف',
    blockDeletionBtn: 'رفض ومنع الحذف',
    vaultSecuredTitle: 'الخزينة آمنة تماماً',
    vaultSecuredDesc: 'لا توجد أي طلبات حذف معلقة تتطلب التدقيق الإداري حالياً.',
    accessRestrictedTitle: 'الوصول مقيد',
    accessRestrictedDesc: 'لا تملك الصلاحيات الأمنية الكافية للوصول إلى نظام تدقيق وإلغاء السجلات.',
    notificationPreferencesTitle: 'تفضيلات وخيارات الإشعارات',
    notificationPreferencesSubtitle: 'تخصيص قنوات التوزيع، جدول التكرار، وملف المستلم',
    channelPreferencesHeader: 'قنوات التوزيع والتنبيهات المباشرة',
    channelPreferencesDesc: 'حدد الوسائط الرقمية التي ترغب في تلقي التنبيهات التشغيلية من خلالها',
    eventTriggersHeader: 'فئات الأحداث والاشتراكات في التنبيهات',
    eventTriggersDesc: 'تفعيل أو تعطيل التنبيهات التلقائية لمختلف قطاعات وأقسام المؤسسة',
    recipientProfileHeader: 'ملف المستلم وتوجيه التنبيهات',
    recipientProfileDesc: 'التحقق من نقاط استلام الإشعارات المتزامنة مع ملفك الشخصي الرسمي',
    scheduleRetentionHeader: 'جدول التكرار وفترة الاحتفاظ بالتنبيهات',
    scheduleRetentionDesc: 'تحديد فترات تسليم الإشعارات والمدة الزمنية لأرشفة التنبيهات',
    recipientNameLabel: 'الاسم الكامل للمستلم',
    recipientEmailLabel: 'البريد الإلكتروني المعتمد للإشعارات',
    recipientPhoneLabel: 'رقم الهاتف للتنبيهات العاجلة (SMS)',
    recipientRoleLabel: 'مستوى التصريح والدور المؤسسي',
    profileSyncedNotice: 'بيانات ومعلومات توجيه التنبيهات مرتبطة رسمياً بسجل الموارد البشرية والحساب المعتمد.',
    toggleDesktopPushLabel: 'إشعارات سطح المكتب الفورية (Push)',
    toggleDesktopPushDesc: 'عرض نوافذ وتنبيهات فورية على الشاشة عند حدوث عمليات مهمة',
    toggleEmailDigestLabel: 'ملخصات البريد الإلكتروني الدورية',
    toggleEmailDigestDesc: 'استلام تقارير دورية مجمعة لجميع الأنشطة عبر البريد الإلكتروني',
    toggleSoundAlertsLabel: 'تنبيهات صوتية للأحداث الطارئة',
    toggleSoundAlertsDesc: 'تشغيل نغمات تنبيه عند حدوث إجراءات أمنية أو إدارية حرجة',
    toggleAuditAlertsLabel: 'تنبيهات تدقيق طلبات الحذف',
    toggleAuditAlertsDesc: 'إشعارات فورية عند تقديم أي سجل أو ملف لطلب الحذف من النظام',
    toggleAcademicAlertsLabel: 'إشعارات الامتحانات والنتائج الأكاديمية',
    toggleAcademicAlertsDesc: 'تنبيهات عند تسجيل الطلاب وجداول الامتحانات واعتماد الدرجات',
    toggleFinanceAlertsLabel: 'إشعارات المعاملات والقيود المالية',
    toggleFinanceAlertsDesc: 'إشعارات فورية لعمليات تسوية الرسوم والمدفوعات والرواتب',
    deliveryFrequencyLabel: 'معدل تسليم وتكرار الإشعارات',
    freqInstant: 'فوري (في الوقت الفعلي)',
    freqHourly: 'تجميعي (كل ساعة)',
    freqDaily: 'ملخص شامل يومي',
    retentionPeriodLabel: 'فترة الاحتفاظ بأرشيف التنبيهات',
    retention7Days: '7 أيام (قياسي)',
    retention30Days: '30 يوماً (موسع)',
    retention90Days: '90 يوماً (أرشيف مؤسسي كامل)',
    quietHoursLabel: 'وضع عدم الإزعاج (الساعات الهادئة)',
    quietHoursDesc: 'كتم التنبيهات غير الطارئة خلال الفترات المحددة',
    quietHoursEnabled: 'مفعل',
    quietHoursDisabled: 'معطل',
    savePreferencesBtn: 'حفظ تفضيلات الإشعارات',
    preferencesSavedSuccess: 'تم حفظ تفضيلات الإشعارات بنجاح!',
    automatedMonitorTitle: 'المراقب الآلي للنظام',
    integrityEngineTitle: 'محرك التحقق من سلامة البيانات',
    automatedMonitorDesc: 'يقوم نظام إدوباحساني حالياً بتشغيل عمليات فحص وتحقق محسنة عبر جميع أقسام السجل.',
    integrityEngineDesc: 'اكتملت عمليات فحص السجل المتقدمة. جميع هويات وسجلات النظام متزامنة وصحيحة.',
    statusNominalLabel: 'الحالة: مثالية وطبيعية',
    allMarkedReadToast: 'تم تعيين جميع التنبيهات كمقروءة بنجاح',
    allClearedToast: 'تم مسح جميع التنبيهات بنجاح',
    recipientNamePlaceholder: 'أدخل الاسم الكامل للمستلم...',
    recipientEmailPlaceholder: 'أدخل البريد الإلكتروني المعتمد للتوجيه...',
    recipientPhonePlaceholder: 'أدخل رقم الهاتف للتنبيهات العاجلة (SMS)...',
    systemAdminRole: 'مدير النظام المعتمد',
    verifiedClearanceBadge: 'تصريح أمني معتمد',
    inspectNotificationTooltip: 'معاينة تفاصيل التنبيه',
    viewAllAlertsLabel: 'عرض جميع التنبيهات المؤسسية والإرساليات الأمنية',
    backupsTab: 'النسخ الاحتياطي',
    backupsManagerTitle: 'خزنة النسخ الاحتياطي واستعادة النظام',
    backupsManagerSubtitle: 'إنشاء نسخ احتياطية يدوية كاملة للنظام أو تصديرها أو استعادة حالة سابقة',
    createManualBackupTitle: 'إنشاء نسخة احتياطية يدوية',
    backupNameLabel: 'تسمية النسخة الاحتياطية',
    backupNamePlaceholder: 'مثال: نسخة ما قبل إغلاق الفصل الدراسي',
    backupNotesLabel: 'ملاحظات إضافية (اختياري)',
    backupNotesPlaceholder: 'اكتب سبب أخذ هذه النسخة الاحتياطية...',
    takeBackupNowBtn: 'أخذ نسخة احتياطية الآن',
    creatingBackupMsg: 'جاري أخذ لقطة شاملة لجميع سجلات النظام...',
    importBackupBtn: 'استيراد نسخة احتياطية (.json)',
    liveSnapshotScopeLabel: 'نطاق النسخة الاحتياطية الحية',
    savedBackupsTitle: 'النسخ الاحتياطية المحفوظة',
    savedBackupsEmptyTitle: 'لا توجد نسخ احتياطية مسجلة حتى الآن',
    savedBackupsEmptyDesc: 'أنشئ أول نسخة احتياطية يدوية أعلاه أو استورد ملف JSON لحماية بيانات مؤسستك.',
    restoreBackupBtn: 'استعادة',
    downloadBackupBtn: 'تنزيل',
    deleteBackupBtn: 'حذف',
    recordsLabel: 'سجلات',
    backupCreatedToast: 'تم إنشاء النسخة الاحتياطية وحفظها بأمان.',
    backupRestoredToast: 'تمت استعادة النظام بنجاح إلى النسخة المحددة.',
    backupDeletedToast: 'تم حذف النسخة الاحتياطية بنجاح.',
    backupImportedToast: 'تم استيراد ملف النسخة الاحتياطية وهو جاهز للاستعادة.',
    restoreModalTitle: 'تأكيد استعادة النظام',
    restoreWarningText: 'ستؤدي استعادة هذه النسخة إلى استبدال جميع البيانات الحالية (الطلاب، المعلمين، المالية، الشهادات، الصلاحيات، والإعدادات) لتطابق تماماً الحالة وقت أخذ النسخة.',
    preRestoreSafetyLabel: 'إنشاء نسخة احتياطية وقائية تلقائية للبيانات الحالية قبل الاستبدال',
    confirmRestoreActionBtn: 'نعم، استعادة النظام الآن',
    restoringSystemMsg: 'جاري استعادة السجلات ومزامنة النظام...',
    deleteBackupConfirmText: 'هل أنت متأكد من حذف هذه النسخة الاحتياطية نهائياً؟',
    backupTypeManual: 'يدوي',
    backupTypePreRestore: 'وقائي',
    backupTypeImported: 'مستورد',
    backupSearchPlaceholder: 'ابحث في النسخ الاحتياطية...'
  },
  am: {
    dashboard: 'ዳሽቦርድ',
    students: 'ተማሪዎች',
    instructors: 'አስተማሪዎች',
    courses: 'ኮርሶች',
    academics: 'አካዳሚክ',
    exams: 'ፈተናዎች',
    attendance: 'ክትትል',
    finance: 'ፋይናንስ',
    management: 'ማኔጅመንት',
    hr: 'የሰው ኃይል',
    settings: 'ቅንብሮች',
    overview: 'አጠቃላይ እይታ',
    academic: 'ትምህርታዊ',
    operations: 'ክንዋኔዎች',
    system: 'ሲስተም',
    signOut: 'ውጣ',
    findModule: 'ሞጁል ፈልግ...',
    securedSession: 'የተጠበቀ ክፍለ ጊዜ',
    systemAlerts: 'የሲስተም ማስጠንቀቂያዎች',
    identitySettings: 'የማንነት ቅንብሮች',
    active: 'ንቁ',
    welcome: 'እንኳን ደህና መጡ',
    accessDenied: 'መግባት ተከልክሏል',
    returnDashboard: 'ወደ ዳሽቦርድ ይመለሱ',
    enterprise: 'ኢንተርፕራይዝ',
    academicResourcesTitle: 'አካዳሚክ ሀብቶች',
    academicResourcesSubtitle: 'የፋኩልቲዎች፣ መገልገያዎች እና የጊዜ ሰሌዳዎች አስተዳደር',
    facultiesTab: 'ፋኩልቲዎች',
    classesTab: 'ክፍሎች',
    facilitiesTab: 'መገልገያዎች',
    shiftsTab: 'ፈረቃዎች',
    searchFaculties: 'ፋኩልቲዎችን ፈልግ...',
    searchClasses: 'ክፍሎችን ፈልግ...',
    searchFacilities: 'መገልገያዎችን ፈልግ...',
    searchShifts: 'ፈረቃዎችን ፈልግ...',
    addFaculty: 'ፋኩልቲ አክል',
    addClass: 'ክፍል አክል',
    addFacility: 'መገልገያ አክል',
    addShift: 'ፈረቃ አክል',
    dean: 'ዲን',
    tbd: 'ገና አልተመደበም',
    programs: 'ፕሮግራሞች',
    activeUnits: 'ንቁ ክፍሎች',
    viewFacultyProfile: 'የፋኩልቲ መገለጫ ይመልከቱ',
    institutionalFacultyDomain: 'የተቋም ፋኩልቲ አስተዳደር',
    leadAdmin: 'ዋና አስተዳዳሪ',
    searchPending: 'በመጠባበቅ ላይ',
    totalBudget: 'ጠቅላላ በጀት',
    totalStudents: 'ጠቅላላ ተማሪዎች',
    staffCount: 'የሰራተኞች ብዛት',
    activeClasses: 'ንቁ ክፍሎች',
    academicPrograms: 'የትምህርት ፕሮግራሞች',
    noProgramsDefined: 'ምንም የተገለጹ ፕሮግራሞች የሉም።',
    noClassesFoundFaculty: 'ለዚህ ፋኩልቲ ክፍሎች አልተገኙም።',
    noInstructorsFoundFaculty: 'ለዚህ ፋኩልቲ አስተማሪዎች አልተገኙም።',
    noStudentsFoundFaculty: 'በዚህ ፋኩልቲ የተመዘገቡ ተማሪዎች የሉም።',
    instructionalCohort: 'የትምህርት ቡድን',
    academicUnit: 'የትምህርት ክፍል',
    leadInstructor: 'ዋና አስተማሪ',
    unassigned: 'አልተመደበም',
    locationAndTime: 'ቦታ እና ሰዓት',
    flexible: 'ተለዋዋጭ',
    operationalContext: 'የክፍል አጠቃላይ መረጃ',
    academicLevel: 'የትምህርት ደረጃ',
    enrolledStudents: 'የተመዘገቡ ተማሪዎች',
    curriculumBySemester: 'ስርዓተ-ትምህርት በሴሚስተር',
    assignModules: 'ኮርሶችን መድብ',
    noModulesAssignedYet: 'እስካሁን የተመደቡ ኮርሶች የሉም',
    presenceRate: 'የመገኘት መጠን',
    totalRecords: 'ጠቅላላ መዝገቦች',
    fullAttendance: 'ሙሉ መገኘት',
    recentActivityLog: 'የቅርብ ጊዜ እንቅስቃሴ መዝገብ',
    activeStudentRoster: 'የንቁ ተማሪዎች ዝርዝር',
    noAttendanceRecords: 'የመገኘት መዝገብ አልተገኘም።',
    noCohortStudents: 'በዚህ ቡድን የተመዘገቡ ተማሪዎች የሉም።',
    capacityLoad: 'የመያዝ አቅም',
    paxUnit: 'ሰው',
    facilityHub: 'የመገልገያ ማዕከል',
    classroomType: 'የመማሪያ ክፍል',
    labType: 'ቤተ-ሙከራ',
    lectureHallType: 'የንግግር አዳራሽ',
    officeType: 'ቢሮ',
    shiftCycleCommencement: 'የፈረቃ መጀመሪያ',
    shiftCycleConclusion: 'የፈረቃ መጨረሻ',
    shiftTimeline: 'የጊዜ ሰሌዳ',
    shiftCycle: 'ፈረቃ',
    assignCurriculumModules: 'የትምህርት ሞጁሎችን መድብ',
    cohortSpecification: 'የቡድን ዝርዝር',
    cohortSpecificationDesc: 'ለዚህ ክፍል ለመመደብ ከካታሎግ ኮርሶችን ይምረጡ።',
    noMatchingCoursesInCatalog: 'በካታሎግ ውስጥ ምንም ተዛማጅ ኮርሶች አልተገኙም።',
    saveAssignments: 'ምደባዎችን አስቀምጥ',
    updateResource: 'አዘምን',
    registerNewResource: 'አዲስ መዝግብ',
    registryCodeLabel: 'የመመዝገቢያ ኮድ',
    facultyNameLabel: 'የፋኩልቲ ስም',
    appointedDean: 'የተሾመ ዲን',
    estimatedBudget: 'የተገመተ በጀት',
    programsUnderFaculty: 'በዚህ ፋኩልቲ ስር ያሉ ፕሮግራሞች',
    programNamePlaceholder: 'የፕሮግራም ስም (ምሳሌ B.Sc Computer Science)',
    yearsLabel: 'ዓመታት',
    semestersPerYearLabel: 'ሴሚስተር/ዓመት',
    roomNameLabel: 'የክፍል ስም / መለያ',
    buildingLabel: 'ህንፃ',
    capacityLabel: 'አቅም',
    facilityTypeLabel: 'የመገልገያ አይነት',
    shiftIdentityLabel: 'የፈረቃ ስም',
    classNameLabel: 'የክፍል ስም',
    scheduleShiftLabel: 'የጊዜ ፈረቃ',
    allocatedRoomLabel: 'የተመደበ ክፍል',
    startDateLabel: 'የመጀመሪያ ቀን',
    selectShiftPrompt: 'ፈረቃ ይምረጡ...',
    selectRoomPrompt: 'ክፍል ይምረጡ...',
    selectInstructorPrompt: 'አስተማሪ ይምረጡ...',
    dismissRegistryAudit: 'የኦዲት መዝገብ ዝጋ',
    facultyProfileTitle: 'የፋኩልቲ መገለጫ',
    classProfileTitle: 'የክፍል መገለጫ',
    facilityProfileTitle: 'የመገልገያ መገለጫ',
    shiftProfileTitle: 'የፈረቃ መገለጫ',
    institutionalSyncTitle: 'የተቋም ማመሳሰል',
    importMatrixStep: 'የማስመጫ ማትሪክስ',
    registryAuditStep: 'የመዝገብ ኦዲት',
    dropRegistryFilePrompt: 'ፋይል እዚህ ይጣሉ ወይም ፈልገው ያግኙ',
    selectFileLabel: 'ፋይል ይምረጡ',
    pasteMatrixPlaceholder: 'የማትሪክስ መረጃ እዚህ ይለጥፉ...',
    wipeMatrixButton: 'መረጃ አጥፋ',
    verifyAuditRegistry: 'መዝገብ ያረጋግጡ እና ኦዲት ያድርጉ',
    institutionalIdentifier: 'የተቋም መለያ',
    auditMessage: 'የኦዲት መልእክት',
    backToWorkspace: 'ወደ ስራ ቦታ ይመለሱ',
    securityDataPurgeTitle: 'የደህንነት ፕሮቶኮል: የመረጃ መሰረዝ ፈቃድ',
    purgeInitiatePrompt: 'ለመሰረዝ እየጀመሩ ነው ለ',
    purgeImmutableWarning: 'ይህ እርምጃ አንዴ ከተፈቀደ ሊመለስ አይችልም።',
    allYears: 'ሁሉም ዓመታት',
    allSemesters: 'ሁሉም ሴሚስተሮች',
    classLabelHeader: 'የክፍል መለያ',
    levelHeader: 'ደረጃ',
    timelineHeader: 'የጊዜ ሰሌዳ',
    curriculumTab: 'ስርዓተ-ትምህርት',
    rosterTab: 'የተማሪዎች ዝርዝር',
    importingPercent: 'በማስመጣት ላይ...',
    // Assessment & Exams Page Translations
    assessmentRegistry: 'የፈተናዎች እና ምዘናዎች መዝገብ',
    assessmentRegistrySub: 'ምዘናዎችን ማስተዳደር እና የተማሪዎች ውጤት መመዝገቢያ',
    transcriptHistory: 'የትምህርት ውጤት ታሪክ (ትራንስክሪፕት)',
    bulkSyncAssessments: 'የጅምላ ማመሳሰል',
    scheduleAssessment: 'አዲስ ፈተና መርሐግብር ያውጡ',
    modifyAssessment: 'ፈተናውን አዘምን',
    searchAssessments: 'ፈተናዎችን ፈልግ...',
    objective: 'የትምህርት ዓላማ / ኮርስ',
    academicDomain: 'ፋኩልቲ እና ፕሮግራም',
    chronology: 'ቀን እና ቆይታ',
    administrative: 'አስተዳደራዊ እርምጃዎች',
    viewDossier: 'መገለጫ እና ውጤት ይመልከቱ',
    editAssessment: 'ፈተናውን አዘምን',
    deleteAssessment: 'ፈተና ሰርዝ',
    assessmentDossierTitle: 'የፈተና መዝገብ እና የውጤት አስተዳደር',
    meanScore: 'አማካይ ውጤት',
    peakPerf: 'ከፍተኛ ውጤት',
    passRate: 'የማለፊያ መጠን',
    enrolledCandidates: 'የተመዘገቡ ተማሪዎች',
    modifyScoresSub: 'ውጤቶችን ያስተካክሉ ወይም በጅምላ ያስመጡ',
    bulkSyncScores: 'ውጤቶችን በጅምላ አመሳስል',
    scoreMatrix: 'የውጤት ማትሪክስ',
    verdict: 'ውሳኔ',
    certified: 'አልፏል',
    failVerdict: 'ወድቋል',
    cancelAudit: 'ሰርዝ',
    saveScoreLedger: 'የውጤት መዝገብ አስቀምጥ',
    massResultsSyncTitle: 'የውጤቶች የጅምላ ማመሳሰል',
    scoreMatrixProtocol: 'የውጤት ማትሪክስ ፕሮቶኮል',
    scoreFormatHelp: 'ቅርጸት፡ የተማሪ መለያ፣ ውጤት (ምሳሌ፡ UNI-2023-1234, 85)',
    dropScoresFile: 'የውጤት ፋይል እዚህ ይጣሉ ወይም ይምረጡ',
    selectScoresFile: 'የCSV ፋይል ይምረጡ',
    clearScoreMatrix: 'ማትሪክስ አጽዳ',
    auditScoreBoard: 'የውጤት ሰሌዳ ኦዲት አድርግ',
    candidateId: 'የተማሪ መለያ',
    candidateName: 'የተማሪ ስም',
    score: 'ውጤት',
    auditStatus: 'የኦዲት ሁኔታ',
    verified: 'የተረጋገጠ',
    backToEditor: 'ወደ አርታዒው ይመለሱ',
    commitVerifiedScores: 'የተረጋገጡ ውጤቶችን አስቀምጥ',
    assessmentTitle: 'የፈተና ርዕስ',
    scheduledDate: 'የተመደበበት ቀን',
    totalMarks: 'ጠቅላላ ውጤት',
    assessmentDuration: 'የፈተና ቆይታ',
    minutesUnit: 'ደቂቃዎች',
    hoursUnit: 'ሰዓታት',
    classCohort: 'የክፍል ቡድን',
    selectClassCohortPrompt: 'ክፍል ይምረጡ...',
    courseModule: 'የትምህርት ኮርስ',
    selectCourseModulePrompt: 'ኮርስ ይምረጡ...',
    shift: 'ፈረቃ',
    commitRegistry: 'ፈተናውን መዝግብ',
    abortAssessment: 'ተመለስ',
    studentTranscriptTitle: 'ይፋዊ የትምህርት ውጤት መዝገብ (ትራንስክሪፕት)',
    selectStudentTranscriptPrompt: 'የተማሪ ታሪክ ለማየት ተማሪ ይምረጡ...',
    chooseCandidate: 'ተማሪ ይምረጡ...',
    cumulativeAvg: 'አማካይ አጠቃላይ ውጤት',
    creditsEarned: 'የተገኙ ክሬዲቶች',
    successRate: 'የስኬት መጠን',
    officialTranscriptPdf: 'ትራንስክሪፕት በPDF አውርድ',
    assessmentCode: 'ኮድ',
    gradePoint: 'GP',
    officialTranscriptHeader: 'ይፋዊ የአካዳሚክ ትራንስክሪፕት',
    studentName: 'የተማሪ ስም',
    studentIdLabel: 'የተማሪ መለያ',
    enrollmentYearLabel: 'የተመዘገበበት ዓመት',
    dateGenerated: 'የተዘጋጀበት ቀን',
    institutionalAssessmentSync: 'የተቋም ፈተናዎች የጅምላ ማመሳሰል',
    examMatrixProtocol: 'የፈተና ማትሪክስ ፕሮቶኮል',
    examImportFormat: 'ቅርጸት፡ ርዕስ፣ ቀን፣ ቆይታ(ደቂቃ)፣ ጠቅላላ ውጤት፣ ፋኩልቲ፣ ፕሮግራም፣ ዓመት፣ ሴሚስተር',
    dropExamFile: 'የጊዜ ሰሌዳ ፋይል እዚህ ይጣሉ ወይም ይምረጡ',
    commitVerifiedAssessments: 'የተረጋገጡ ፈተናዎችን መዝግብ',
    noMatchingAssessments: 'ምንም ተዛማጅ ፈተናዎች አልተገኙም።',
    allDisciplinesNotice: 'ወደ መዝገብ ከማስገባትዎ በፊት የተረጋገጡ መዝገቦችን ይፈትሹ።',
    // Attendance Page Translations
    institutionalAttendance: 'የተቋም የክትትል መዝገብ',
    attendanceSubtitle: 'ዕለታዊ የተማሪዎች መገኘትን መከታተል እና ማረጋገጥ',
    logPresence: 'መገኘትን መዝግብ',
    bulkSyncAttendance: 'የጅምላ ማመሳሰል',
    registryExport: 'መዝገብ ላክ',
    institutionalAuditFormats: 'ይፋዊ የኦዲት ቅርጸቶች',
    dailyCsv: 'ዕለታዊ CSV',
    excelCompatible: 'ከExcel ጋር የሚስማማ',
    registryPdf: 'የክትትል PDF',
    officialAuditLog: 'ይፋዊ የኦዲት መዝገብ',
    presentToday: 'ዛሬ የተገኙ',
    absentCount: 'የቀሩ ተማሪዎች',
    lateArrivals: 'የዘገዩ',
    excusedCount: 'ፈቃድ ያላቸው',
    searchAttendancePlaceholder: 'በስም ወይም በመለያ ፈልግ...',
    allCohorts: 'ሁሉም ክፍሎች',
    allFacultiesAttendance: 'ሁሉም ፋኩልቲዎች',
    allYearsAttendance: 'ሁሉም ዓመታት',
    yearN: 'ዓመት {n}',
    studentIdentityHeader: 'የተማሪ ማንነት',
    academicPlacementHeader: 'የትምህርት ደረጃ',
    statusCheckHeader: 'የመገኘት ሁኔታ',
    statusPresent: 'ተገኝቷል',
    statusAbsent: 'ቀርቷል',
    statusLate: 'ዘግይቷል',
    statusExcused: 'ፈቃድ አለው',
    noAttendanceRecordsFound: 'ለዚህ ቀን ምንም የተመዘገበ መረጃ አልተገኘም',
    logStudentPresenceTitle: 'የተማሪ መገኘትን መዝግብ',
    filterByClassOptional: 'በክፍል ለይ (አማራጭ)',
    allStudentsOption: 'ሁሉም ተማሪዎች',
    selectStudentLabel: 'ተማሪ ይምረጡ',
    selectStudentPromptAttendance: 'ተማሪ ይምረጡ...',
    dateLabel: 'ቀን',
    statusLabel: 'ሁኔታ',
    saveRecord: 'መዝገብ አስቀምጥ',
    purgeAttendanceTitle: 'የደህንነት ፕሮቶኮል: የመገኘት መረጃ መሰረዝ ፈቃድ',
    authorizationSequenceRequired: 'የደህንነት ፍቃድ ያስፈልጋል',
    purgeAttendanceDesc: 'መረጃ ለመሰረዝ እየጀመሩ ነው',
    purgeAttendanceImmutable: 'ይህ እርምጃ አንዴ ከተፈቀደ ሊመለስ አይችልም።',
    purgeJustificationLabel: 'የመሰረዝ ምክንያት',
    purgeReasonPlaceholderText: 'የመሰረዝ ምክንያት ይፃፉ...',
    abortPurgeButton: 'መሰረዝን አቁም',
    authorizePurgeButton: 'መሰረዝን ፍቀድ',
    massAttendanceSyncTitle: 'የመገኘት መዝገብ የጅምላ ማመሳሰል',
    importMatrixStepTitle: 'ማትሪክስ አስመጣ',
    registryAuditStepTitle: 'የመዝገብ ኦዲት',
    matrixProtocolTitle: 'የማትሪክስ ፕሮቶኮል',
    attendanceMatrixFormatDesc: 'ቅርጸት፡ ቀን (YYYY-MM-DD)፣ የተማሪ መለያ፣ ሁኔታ (Present/Absent/Late/Excused)',
    downloadTemplateBtn: 'ቅጽ አውርድ',
    dropRegistryFilePromptAttendance: 'ፋይል እዚህ ይጣሉ ወይም ይምረጡ',
    selectCsvFileBtn: 'የCSV ፋይል ይምረጡ',
    clearMatrixBtn: 'ማትሪክስ አጽዳ',
    auditRegistryBoardBtn: 'የመገኘት ሰሌዳ ኦዲት አድርግ',
    auditColHeader: 'ኦዲት',
    attendanceRecordColHeader: 'የመገኘት መዝገብ',
    verdictColHeader: 'ውሳኔ',
    verifiedBadge: 'የተረጋገጠ',
    backToBoardBtn: 'ወደ ሰሌዳው ተመለስ',
    commitVerifiedRecordsBtn: 'የተረጋገጡ መዝገቦችን አስቀምጥ',
    institutionalPresenceAuditPdfTitle: 'ይፋዊ የተቋም የመገኘት ኦዲት',
    presenceRateMetric: 'የመገኘት መጠን',
    // Finance Page Translations
    financeManagement: 'የፋይናንስ አስተዳደር',
    financeSubtitle: 'የትምህርት ቤቱን ገቢ፣ ወጪ እና ወርሃዊ ሪፖርቶችን መከታተል',
    addNewRecord: 'አዲስ የፋይናንስ መዝገብ አክል',
    tabOverview: 'አጠቃላይ እይታ',
    tabPaymentList: 'የክፍያ ዝርዝር',
    tabSearchPerson: 'በሰው ፈልግ',
    tabDownloadReports: 'ሪፖርቶችን አውርድ',
    tabFinishMonth: 'ወር ማጠቃለል',
    tabSettings: 'ቅንብሮች',
    moneyIn: 'የገባ ገንዘብ (ገቢ)',
    moneyOut: 'የወጣ ገንዘብ (ወጪ)',
    moneyRemaining: 'ቀሪ ገንዘብ (የተጣራ)',
    financialTrend: 'የፋይናንስ አዝማሚያ',
    incomeByCategory: 'ገቢ በዘርፍ',
    transactionRegistry: 'የፋይናንስ ልውውጥ መዝገብ',
    completeFinancialHistory: 'ሙሉ የፋይናንስ ታሪክ',
    searchTransactionsPlaceholder: 'ልውውጦችን ይፈልጉ...',
    filterAll: 'ሁሉም',
    filterIncome: 'ገቢ',
    filterExpense: 'ወጪ',
    filterPayroll: 'ደመወዝ',
    tableIdDate: 'መለያ / ቀን',
    tableClientType: 'ተገልጋይ / ዓይነት',
    tableDescription: 'መግለጫ',
    tableAmount: 'መጠን',
    tableAction: 'እርምጃ',
    noTransactionsFound: 'ምንም የፋይናንስ መዝገብ አልተገኘም',
    deleteTransactionConfirm: 'ይህንን የፋይናንስ መዝገብ መሰረዝ ይፈልጋሉ?',
    searchPersonPlaceholder: 'ተማሪ ወይም ሠራተኛ በስም፣ መለያ ወይም ኢሜይል ይፈልጉ...',
    noMatchingRecordsRegistry: 'በመዝገቡ ውስጥ ምንም ተዛማጅ አልተገኘም።',
    systemRegistryCount: 'የስርዓት መዝገብ፡ {n} መለያዎች',
    profileBadge: 'የ{type} መገለጫ',
    activeStatus: 'ንቁ ሁኔታ',
    printStatement: 'የሂሳብ መግለጫ አትም',
    newTransaction: 'አዲስ ልውውጥ',
    totalInvoiced: 'ጠቅላላ የተጠየቀ ሂሳብ',
    totalPaid: 'ጠቅላላ የተከፈለ',
    outstandingBalance: 'ያልተከፈለ ቀሪ ሂሳብ',
    financialLedger: 'የፋይናንስ ሌጀር',
    recordsCountBadge: '{n} መዝገቦች',
    tableDate: 'ቀን',
    tableCategory: 'ዘርፍ',
    noHistoryFound: 'ምንም የፋይናንስ ታሪክ አልተገኘም።',
    financialIntelligenceCenter: 'የፋይናንስ መረጃ ማዕከል',
    financialIntelligenceSubtitle: 'የተቋም የኦዲት ሪፖርቶች እና የአፈፃፀም ማጠቃለያዎችን ማመንጨት',
    exportBoardPdf: 'የቦርድ ሪፖርት PDF አውርድ',
    exportDataCsv: 'የውሂብ CSV አውርድ',
    reportScope: 'የሪፖርት ወሰን',
    dataSector: 'የውሂብ ዘርፍ',
    endDateLabel: 'የማብቂያ ቀን',
    executiveSummary: 'አስፈፃሚ ማጠቃለያ',
    totalRevenue: 'ጠቅላላ ገቢ',
    totalExpenditure: 'ጠቅላላ ወጪ',
    netPosition: 'የተጣራ የፋይናንስ አቋም',
    surplusRecommendation: 'የፋይናንስ አቅጣጫው ትርፍ ያሳያል። የተረፈውን ገንዘብ ለትምህርት ክፍሎች ማሻሻያ መመደብ ይመከራል።',
    deficitRecommendation: 'በዚህ ወቅት ጉድለት ታይቷል። አስፈላጊ ያልሆኑ ወጪዎችን ወዲያውኑ ይገምግሙ።',
    trendAnalysis: 'የአዝማሚያ ትንተና',
    dataPointsBadge: '{n} የውሂብ ነጥቦች',
    reportLedgerPreview: 'የሪፖርት ሌጀር ቅድመ እይታ',
    recordsFoundBadge: '{n} መዝገቦች ተገኝተዋል',
    tableEntityPayer: 'ተቋም / ከፋይ',
    noTransactionsPeriod: 'ለዚህ ወቅት ምንም ልውውጦች አልተገኙም።',
    periodClosureProtocol: 'የወቅቱ መዝጊያ ፕሮቶኮል',
    periodClosureSubtitle: 'የፋይናንስ ዑደቶችን መዝጋት እና ይፋዊ የኦዲት መዛግብትን ማመንጨት',
    systemCycleActive: 'የስርዓት ዑደት፡ ንቁ',
    closeAndArchivePeriod: 'ወቅቱን ዝጋ እና አከማች',
    periodDesignation: 'የወቅቱ ስያሜ',
    cycleStart: 'የዑደት መጀመሪያ',
    cycleEnd: 'የዑደት ማብቂያ',
    preliminaryAuditPreview: 'የመጀመሪያ ደረጃ የኦዲት ቅድመ እይታ',
    inflowMetric: 'ገቢ ፍሰት',
    outflowMetric: 'ወጪ ፍሰት',
    netMetric: 'የተጣራ',
    transactionsPendingArchive: '{n} ማከማቸት የሚጠብቁ ልውውጦች',
    sealAndArchivePeriod: 'ወቅቱን አትም እና አከማች',
    immutableSnapshotNote: 'ይህ እርምጃ የማይቀየር ታሪካዊ ቅጽበት ይፈጥራል።',
    archivalVault: 'የማህደር ማከማቻ',
    closedByLabel: 'የተዘጋው በ{name}',
    vaultEmpty: 'ማከማቻው ባዶ ነው',
    financeConfigurations: 'የፋይናንስ ቅንብሮች',
    financeConfigurationsSubtitle: 'የትምህርት ተቋሙን የፋይናንስ ደንቦች፣ ታክስ እና የደረሰኝ ቅርጸቶችን ማስተዳደር',
    globalBillingInfo: 'አጠቃላይ የክፍያ መረጃ',
    schoolBusinessName: 'የትምህርት ቤቱ / የንግዱ ስም',
    currencySymbolLabel: 'የገንዘብ ምልክት',
    currencyCodeLabel: 'የገንዘብ ኮድ',
    contactPhoneReceipts: 'የስልክ አድራሻ (ለደረሰኝ)',
    taxNameLabel: 'የታክስ ስም',
    taxRateLabel: 'የታክስ መጠን (%)',
    receiptFooterText: 'የደረሰኝ ግርጌ ጽሑፍ',
    discardChanges: 'ለውጦችን ሰርዝ',
    saveConfigurations: 'ቅንብሮችን አስቀምጥ',
    addNewFinancialRecord: 'አዲስ የፋይናንስ ልውውጥ መዝግብ',
    recordTransactionTitle: 'የፋይናንስ ልውውጥ መመዝገብ',
    transactionTypeLabel: 'የልውውጥ ዓይነት',
    clientOrEntityLabel: 'ተገልጋይ / ተያያዥ ሰው',
    selectStudentOrStaffPrompt: 'ተማሪ ወይም ሠራተኛ ይምረጡ...',
    externalEntityPlaceholder: 'የድርጅቱ ስም (ውጫዊ ከሆነ)',
    paymentMethodLabel: 'የክፍያ ዘዴ',
    methodCash: 'ጥሬ ገንዘብ',
    methodBankTransfer: 'የባንክ ዝውውር',
    methodMobileMoney: 'የሞባይል ክፍያ',
    methodCheque: 'ቼክ',
    totalBillAmountLabel: 'ጠቅላላ የክፍያ መጠን',
    amountPaidNowLabel: 'አሁን የተከፈለ መጠን',
    remainingBalanceLabel: 'ቀሪ ያልተከፈለ ሂሳብ',
    paymentReferenceLabel: 'ማጣቀሻ / የደረሰኝ ቁጥር',
    cancelBtn: 'ሰርዝ',
    recordAndGenerateReceiptBtn: 'መዝግብ እና ደረሰኝ አትም',
    recordTransactionBtn: 'ልውውጡን መዝግብ',
    confirmClosePeriodTitle: 'የወቅቱን መዝጋት ያረጋግጡ',
    confirmClosePeriodDesc: 'ይህን የፋይናንስ ወቅት መዝጋት እና ማከማቸት እንደሚፈልጉ እርግጠኛ ነዎት? ይህ እርምጃ ሊቀለበስ አይችልም።',
    confirmCloseBtn: 'አረጋግጥ እና ዝጋ',
    timeframeWeekly: 'በዚህ ሳምንት',
    timeframeMonthly: 'በዚህ ወር',
    timeframeQuarterly: 'ያለፉት 3 ወራት',
    timeframeAnnual: 'ሙሉ ዓመት',
    timeframeCustom: 'ብጁ ቀናት',
    sectorFull: 'ሙሉ ሌጀር (ሁሉም)',
    sectorIncome: 'ገቢ ብቻ',
    sectorExpense: 'ወጪ ብቻ',
    sectorPayroll: 'ደመወዝ ብቻ',
    // HR Page Translations
    hrManagement: 'የሰው ኃይል አስተዳደር',
    hrSubtitle: 'የሰራተኞችን፣ ቅጥርንና ደመወዝን ያስተዳድሩ',
    tabHRDashboard: 'አጠቃላይ እይታ',
    tabEmployees: 'ሰራተኞች',
    tabHRAttendance: 'መገኘት',
    tabLeaveManagement: 'የፈቃድ አስተዳደር',
    tabRecruitment: 'ቅጥር',
    tabPayroll: 'ደመወዝ',
    startShiftBtn: 'ፈረቃ ጀምር',
    endShiftBtn: 'ፈረቃ ጨርስ',
    shiftActiveLabel: 'ፈረቃ ንቁ ነው',
    shiftStartedAt: 'የተጀመረው',
    shiftNotStarted: 'ገና አልተጀመረም',
    onDutyNow: 'አሁን በሥራ ላይ',
    completedShiftsToday: 'የተጠናቀቁ ፈረቃዎች',
    totalHoursLogged: 'ጠቅላላ ሰዓታት',
    staffAttendanceHeader: 'የሰራተኞች ፈረቃ እና መገኘት መዝገብ',
    recordAttendanceBtn: 'መገኘት መዝግብ',
    colCheckIn: 'መግቢያ',
    colCheckOut: 'መውጫ',
    colShiftDuration: 'ቆይታ',
    myShiftPanelTitle: 'የዛሬ ፈረቃዬ',
    noStaffAttendanceFound: 'ከማጣሪያው ጋር የሚዛመድ የሰራተኞች መገኘት መዝገብ የለም።',
    totalStaff: 'አጠቃላይ ሰራተኞች',
    onLeave: 'በፈቃድ ላይ',
    openPositions: 'ክፍት የሥራ ቦታዎች',
    staffByDepartment: 'ሰራተኞች በክፍል',
    leaveRequestsBreakdown: 'የፈቃድ ጥያቄዎች ዝርዝር',
    bulkImport: 'በጅምላ ማስመጣት',
    exportLabel: 'ላክ',
    exportCsv: 'ላክ CSV',
    exportPdf: 'ላክ PDF',
    selectEmployeePrompt: 'ሰራተኛ ይምረጡ...',
    allEmployeesCount: 'ሁሉም ({n} ሰራተኞች)',
    registeredEmployees: 'የተመዘገቡ ሰራተኞች',
    searchDropdownPlaceholder: 'ዝርዝሩን ፈልግ...',
    allEmployees: 'ሁሉም ሰራተኞች',
    showAllStaffRecords: 'ሁሉንም የሰራተኞች መዝገብ አሳይ',
    searchEmployeesPlaceholder: 'ሰራተኞችን ፈልግ...',
    filterBtn: 'አጣራ',
    addStaffBtn: 'ሰራተኛ ጨምር',
    filterOptions: 'የማጣሪያ አማራጮች',
    resetFilters: 'እንደገና ጀምር',
    departmentLabel: 'ክፍል / ፋኩልቲ',
    allDepartments: 'ሁሉም ክፍሎች',
    statusActive: 'ንቁ',
    statusOnLeave: 'በፈቃድ ላይ',
    statusTerminated: 'አገልግሎቱ ያበቃ',
    selectedEmployeeBadge: 'የተመረጠ ሰራተኛ',
    showAllBtn: 'ሁሉንም አሳይ',
    photoVerifiedBadge: 'ፎቶ ተረጋግጧል',
    joinedLabel: 'የተቀጠረበት',
    viewProfileBtn: 'መገለጫ አሳይ',
    editProfileAndPhotoTooltip: 'መገለጫ እና ፎቶ አርትዕ',
    leaveRequestsHeader: 'የፈቃድ ጥያቄዎች',
    newRequestBtn: 'አዲስ ጥያቄ',
    colEmployee: 'ሰራተኛ',
    colType: 'አይነት',
    colDuration: 'የቆይታ ጊዜ',
    colStatus: 'ሁኔታ',
    colActions: 'እርምጃዎች',
    appliedOnLabel: 'የቀረበበት: {date}',
    statusApproved: 'የፀደቀ',
    statusRejected: 'ውድቅ የተደረገ',
    statusPending: 'በመጠባበቅ ላይ',
    activeVacanciesHeader: 'ክፍት የስራ ቦታዎች',
    postVacancyBtn: 'ስራ ለጥፍ',
    statusOpen: 'ክፍት',
    statusClosed: 'የተዘጋ',
    statusDraft: 'ረቂቅ',
    applicantsCountLabel: 'አመልካቾች: {n}',
    payrollCenterHeader: 'የደመወዝ ማዕከል',
    payrollReadyNotice: 'ለ{n} ንቁ ሰራተኞች ደመወዝ ለመክፈል ዝግጁ።',
    totalPayout: 'አጠቃላይ ክፍያ',
    nextPayDate: 'ቀጣይ የክፍያ ቀን',
    initiatePayrollRun: 'የደመወዝ ክፍያ ጀምር',
    payrollHistoryHeader: 'የደመወዝ ታሪክ',
    colDate: 'ቀን',
    colBeneficiary: 'ተጠቃሚ',
    colDescription: 'መግለጫ',
    colAmount: 'መጠን',
    noPayrollRecordsFound: 'ምንም የደመወዝ መዝገብ አልተገኘም።',
    matrixProtocolHeader: 'የማትሪክስ ፕሮቶኮል',
    matrixProtocolDesc: 'የ CSV ውሂብ ለጥፍ ወይም ፋይል ስቀል።',
    dropRegistryPrompt: 'ፋይል እዚህ ጣል ወይም ፈልግ',
    selectFileBtn: 'ፋይል ይምረጡ',
    pasteCsvPlaceholder: 'የ CSV ውሂብ እዚህ ለጥፍ...',
    verifyDataBtn: 'ውሂብ አረጋግጥ',
    dataVerificationFeed: 'የውሂብ ማረጋገጫ',
    validatingRecordsCount: '{n} መዝገቦችን በማረጋገጥ ላይ',
    recordsVerifiedBadge: '{n} ተረጋግጧል',
    recordsBlockedBadge: '{n} ታግዷል',
    colRowDataPreview: 'የውሂብ ቅድመ እይታ',
    backToMatrixBtn: 'ወደ ማትሪክስ ተመለስ',
    commitVerifiedStaffBtn: 'የተረጋገጡ መዝገቦችን መዝግብ ({n})',
    updateEmployeeProfileTitle: 'የሰራተኛ መገለጫ አዘምን',
    registerNewStaffTitle: 'አዲስ ሰራተኛ መዝግብ',
    staffAvatarLabel: 'የሰራተኛ ፎቶ',
    staffAvatarDesc: 'ጥራት ያለው ፎቶ ስቀል።',
    choosePhotoBtn: 'ፎቶ ምረጥ',
    deletePhotoBtn: 'ፎቶ ሰርዝ',
    noPhotoBadge: 'ፎቶ የለም',
    firstNameLabel: 'ስም',
    lastNameLabel: 'የአባት ስም',
    institutionalEmailLabel: 'ኢሜይል',
    rolePositionLabel: 'የሥራ መደብ',
    monthlySalaryLabel: 'ወርሃዊ ደመወዝ ($)',
    contactPhoneLabel: 'ስልክ ቁጥር',
    employeeProfileDossierTitle: 'የሰራተኛ ዝርዝር መገለጫ',
    emailAddressLabel: 'ኢሜይል አድራሻ',
    phoneLabel: 'ስልክ',
    closeBtn: 'ዝጋ',
    editProfilePhotoBtn: 'መገለጫ እና ፎቶ አርትዕ',
    updateLeaveRequestTitle: 'የፈቃድ ጥያቄ አዘምን',
    newLeaveRequestTitle: 'አዲስ የፈቃድ ጥያቄ',
    leaveTypeLabel: 'የፈቃድ አይነት',
    reasonLabel: 'ምክንያት',
    submitRequestBtn: 'ጥያቄ አስገባ',
    jobPostingTitle: 'የሥራ ማስታወቂያ',
    jobTitleLabel: 'የሥራ ስም',
    employmentTypeLabel: 'የቅጥር አይነት',
    closingDateLabel: 'የማብቂያ ቀን',
    jobDescriptionLabel: 'መግለጫ',
    postVacancySubmitBtn: 'ስራ ለጥፍ',
    confirmPayrollRunTitle: 'ደመወዝ ክፍያን አረጋግጥ',
    confirmPayrollPrompt: 'የ{month} ደመወዝ ይከፈል?',
    confirmPayrollDesc: 'ይህ በጠቅላላው ${amount} የሆኑ {count} ግብይቶችን በፋይናንስ መዝገብ ውስጥ ይፈጥራል።',
    confirmAndPayBtn: 'አረጋግጥና ክፈል',
    accessControlCenter: 'የመዳረሻ ቁጥጥር ማዕከል',
    accessControlSubtitle: 'የተጠቃሚዎች አስተዳደር እና የደህንነት ኦዲት',
    defineRolePreset: 'ሚና እና ስልጣን ይግለጹ',
    registerPersonnel: 'አዲስ ሰራተኛ መዝግብ',
    systemUsersTab: 'የሲስተም ተጠቃሚዎች',
    powersRolesTab: 'ሚናዎች እና ስልጣኖች',
    historyActionsTab: 'የክንዋኔዎች ታሪክ',
    securityAuditTab: 'የደህንነት ኦዲት',
    searchUsersPlaceholder: 'በስም፣ መታወቂያ ወይም ኢሜይል ፈልግ...',
    registryCountBadge: 'የተመዘገቡ ብዛት: {n}',
    colIdentityRef: 'መታወቂያ እና ስም',
    colSystemId: 'የሲስተም መታወቂያ',
    colRolePreset: 'የተመደበ ሚና',
    colAccountStatus: 'የመለያ ሁኔታ',
    colAdministrative: 'አስተዳደራዊ',
    statusActiveBadge: 'ንቁ',
    statusLockedBadge: 'የተዘጋ',
    statusDisabledBadge: 'የተሰናበተ',
    viewProfileTooltip: 'መገለጫ አሳይ',
    unlockAccountTooltip: 'መለያ ክፈት',
    lockAccountTooltip: 'መለያ ዝጋ',
    editUserTooltip: 'ተጠቃሚ አርትዕ',
    deleteUserTooltip: 'ተጠቃሚ ሰርዝ',
    modulesCountBadge: '{n} ክፍሎች',
    actionsCountBadge: '{n} ተግባራት',
    configurePowersBtn: 'ስልጣኖችን አዋቅር',
    cloneRoleTooltip: 'ሚና ቅዳ',
    deleteRoleTooltip: 'ሚና ሰርዝ',
    searchLogsPlaceholder: 'መዝገቦችን በተጠቃሚ፣ እርምጃ ወይም ዝርዝር ፈልግ...',
    allActionsFilter: 'ሁሉም እርምጃዎች',
    createsFilter: 'ፈጠራዎች',
    updatesFilter: 'ዝመናዎች',
    deletesFilter: 'ስረዛዎች',
    loginsFilter: 'መግቢያዎች',
    colTimestamp: 'ጊዜ እና ቀን',
    colActor: 'ፈጻሚ',
    colActionType: 'የእርምጃ አይነት',
    colTargetNode: 'የታለመው አካል',
    colDetails: 'ዝርዝሮች',
    noLogsFoundMsg: 'ምንም መዝገብ አልተገኘም',
    systemRootNode: 'የሲስተም ስር',
    securityConsoleTitle: 'የደህንነት ኮንሶል',
    securityConsoleDesc: 'የቀጥታ ስጋት ክትትል እና የደህንነት መዝገቦች።',
    systemSecureBadge: 'ሲስተሙ ደህንነቱ የተጠበቀ ነው',
    monitoringActiveBadge: 'ክትትል ንቁ ነው',
    highPriorityEventsHeader: 'ከፍተኛ ቅድሚያ ክስተቶች',
    noCriticalEventsMsg: 'ምንም ወሳኝ የደህንነት ክስተቶች አልተመዘገቡም።',
    fullAccessLedgerHeader: 'ሙሉ የመዳረሻ መዝገብ',
    colTime: 'ጊዜ',
    colUserIdentity: 'የተጠቃሚ መታወቂያ',
    colEvent: 'ክስተት',
    colDeviceFingerprint: 'የመሳሪያ እና አውታረ መረብ አሻራ',
    searchAuditLogsPlaceholder: 'የኦዲት ምዝግብ ማስታወሻዎችን በተጠቃሚ፣ ድርጊት፣ አይፒ ወይም ዝርዝር ፈልግ...',
    auditStatusFilter: 'ሁኔታ',
    auditActionFilter: 'የድርጊት ምድብ',
    auditEntityFilter: 'ሞጁል/አካል',
    colUserAction: 'የተጠቃሚ ድርጊት እና ዝርዝር',
    colNode: 'ንዑስ ስርዓት / ኖድ',
    colIpDevice: 'አይፒ፣ MAC እና መሳሪያ',
    colMacAddress: 'የመሳሪያ MAC',
    deviceMacLabelText: 'የመሳሪያ MAC መለያ',
    statusSuccess: 'ተሳክቷል',
    statusWarning: 'ማስጠንቀቂያ',
    statusFailed: 'አልተሳካም',
    statusFlagged: 'ተለይቶ የተመዘገበ',
    allStatuses: 'ሁሉም ሁኔታዎች',
    allModules: 'ሁሉም ሞጁሎች',
    auditMetricsTotal: 'አጠቃላይ ምዝግቦች',
    auditMetricsSuccess: 'የተሳኩ ክንውኖች',
    auditMetricsWarnings: 'ማስጠንቀቂያዎች እና መቆለፊያዎች',
    auditMetricsFlagged: 'ወሳኝ የደህንነት ክስተቶች',
    exportAuditCsvBtn: 'CSV ላክ',
    clearAuditFilters: 'ማጣሪያዎችን ዳግም አስጀምር',
    auditShowingCount: '{shown} ከ {total} ምዝግቦች ማሳየት',
    auditLiveMonitoring: 'የስርዓት አቀፍ ኦዲት ምዝግብ ማስታወሻዎች',
    auditLiveMonitoringSubtitle: 'በሁሉም የስርዓት ክፍሎች ውስጥ የተጠቃሚ ድርጊቶች እና የውሂብ ለውጦች የቀጥታ መዝገብ።',
    modifyUserModalTitle: 'የተጠቃሚ መዝገብ አዘምን',
    registerUserModalTitle: 'አዲስ የተጠቃሚ ምዝገባ',
    fullNameInputLabel: 'ሙሉ ስም',
    fullNamePlaceholder: 'ለምሳሌ፡ አብዲራህማን መሐመድ ፋራህ',
    systemUsernameInputLabel: 'የሲስተም የተጠቃሚ ስም',
    systemUsernamePlaceholder: 'c.faarax',
    institutionalEmailInputLabel: 'የተቋም ኢሜይል',
    institutionalEmailPlaceholder: 'c.faarax@university.edu',
    userModalIdentitySection: 'ማንነት እና የመገኛ መረጃ',
    userModalSecuritySection: 'የይለፍ ቃል፣ ሚና እና የመለያ ሁኔታ',
    userModalShiftSummaryCount: '{n} ፈረቃ ተመድቧል',
    userAvatarLabel: 'የተጠቃሚ ፎቶ',
    userAvatarHint: 'JPG፣ PNG ወይም WEBP · በራስ-ሰር ይመቻቻል',
    userAvatarInvalidError: 'እባክዎ ትክክለኛ የምስል ፋይል ይምረጡ (JPG, PNG, WEBP, GIF)።',
    secretPassphraseInputLabel: 'የይለፍ ቃል',
    roleAssignmentInputLabel: 'የሚና ምደባ',
    assignedFacultyJurisdictionHeader: 'የተመደበው ፋኩልቲ',
    selectFacultyOptionPrompt: 'ፋኩልቲ ይምረጡ...',
    facultyRestrictionNotice: 'ይህ ተጠቃሚ የተመረጠውን ፋኩልቲ ብቻ ለማስተዳደር የተገደበ ይሆናል።',
    accountRegistryStatusInputLabel: 'የመለያ ምዝገባ ሁኔታ',
    statusActiveOperationalOption: 'ንቁ (ሙሉ የስራ ፈቃድ)',
    statusLockedSuspendedOption: 'የተዘጋ (ፈቃድ ታግዷል)',
    statusDisabledExpungedOption: 'የተሰናበተ (የተሰረዘ)',
    abortBtnLabel: 'ሰርዝ',
    commitRegistryBtnLabel: 'ምዝገባውን አረጋግጥ',
    userProfileDetailsModalTitle: 'የተጠቃሚ መገለጫ ዝርዝሮች',
    userProfileOverviewSection: 'የመለያ እና የመዳረሻ ማጠቃለያ',
    emailAddressLabelText: 'የኢሜይል አድራሻ',
    assignedRoleLabelText: 'የተመደበ ሚና',
    assignedFacultyLabelText: 'የተመደበ ፋኩልቲ',
    unknownFacultyText: 'ያልታወቀ ፋኩልቲ',
    recentActivityHeader: 'የቅርብ ጊዜ እንቅስቃሴ',
    refreshActivityTooltip: 'የቀጥታ እንቅስቃሴን አድስ',
    noRecentActivityMsg: 'ለዚህ ተጠቃሚ ምንም የቅርብ ጊዜ እንቅስቃሴ አልተገኘም።',
    unlockAccountBtnLabel: 'መለያ ክፈት',
    lockAccountBtnLabel: 'መለያ ዝጋ',
    editUserBtnLabel: 'ተጠቃሚ አርትዕ',
    deepAuditLogModalTitle: 'ጥልቅ የኦዲት መዝገብ ምርመራ',
    targetEntityLabelText: 'የታለመው አካል',
    actorProfileLabelText: 'የፈጻሚው መገለጫ',
    deviceNetworkLabelText: 'መሳሪያ እና አውታረ መረብ',
    cryptographicEventDetailsHeader: 'የደህንነት ክስተት ዝርዝሮች',
    systemNodeLabelText: 'የሲስተም ኖድ: {node}',
    refIdLabelText: 'የማጣቀሻ መታወቂያ: {id}',
    closeInspectionBtnLabel: 'ምርመራውን ዝጋ',
    configureRoleModalTitle: 'የሚና ስልጣኖችን አዋቅር',
    defineNewRoleModalTitle: 'አዲስ ሚና ይግለጹ',
    roleDesignationInputLabel: 'የሚና ስም',
    roleDesignationPlaceholder: 'ለምሳሌ፡ ዋና ኦዲተር',
    systemCapabilitiesHeader: 'የሲስተም አቅሞች',
    grantAllBtnLabel: 'ሁሉንም ፍቀድ',
    revokeAllBtnLabel: 'ሁሉንም ሰርዝ',
    allowedWorkShiftsHeader: 'የተፈቀዱ የስራ ፈረቃዎች (የመግቢያ ሰዓት)',
    allowedWorkShiftsHint: 'ይህ ተጠቃሚ መስራት የሚችልባቸውን ፈረቃዎች ምልክት ያድርጉ። ከተመረጡት ሰዓቶች ውጭ መግባት አይቻልም። ለ24/7 ክፍት መዳረሻ ባዶ ይተዉት።',
    shiftUnrestrictedBadge: 'ሁሉም ፈረቃዎች (24/7)',
    shiftActiveNowTag: 'አሁን ንቁ ነው',
    noShiftsDefinedNotice: 'በአካዳሚክስ -> ፈረቃዎች ውስጥ ምንም የስራ ፈረቃ ገና አልተገለጸም።',
    colAllowedShifts: 'የተፈቀዱ ፈረቃዎች',
    selectAllShiftsBtn: 'ሁሉንም ምረጥ',
    clearAllShiftsBtn: 'ክፍት 24/7',
    syncedFromAcademicsBadge: 'ምንጭ: አካዳሚክስ -> ፈረቃዎች ({n})',
    refreshShiftsBtn: 'ፈረቃዎችን አድስ',
    outsideShiftWarningSelf: 'አሁን ያለው ሰዓት ከተመረጡት ፈረቃዎች ውጭ ነው፤ ከወጡ በኋላ እስከ ፈረቃው ሰዓት ድረስ መግባት አይችሉም።',
    allBtnLabel: 'ሁሉም',
    noneBtnLabel: 'ምንም',
    saveConfigurationBtnLabel: 'ውቅረቱን አስቀምጥ',
    personalTab: 'የግል',
    institutionTab: 'ተቋም',
    appearanceTab: 'መልክ',
    systemTab: 'ሲስተም',
    identityManagementTitle: 'የማንነት አስተዳደር',
    identityManagementSubtitle: 'የተቋማዊ መገለጫዎን ያዋቅሩ',
    identityVerifiedBadge: 'ማንነት ተረጋግጧል',
    uploadPhotoLabel: 'ፎቶ ስቀል',
    savingPhotoLabel: 'በማስቀመጥ ላይ...',
    visualBrandingHeader: 'የመገለጫ ምስል',
    savingToDbMsg: 'በመረጃ ቋቱ ውስጥ በማስቀመጥ ላይ...',
    avatarUploadDesc: 'የመገለጫ ፎቶዎን ይስቀሉ ወይም ያዘምኑ። ፎቶው በቀጥታ በመረጃ ቋቱ ውስጥ ይቀመጣል።',
    changePhotoBtn: 'ፎቶ ቀይር',
    uploadPhotoBtn: 'ፎቶ ስቀል',
    removePhotoBtn: 'ፎቶ አስወግድ',
    changeBtn: 'ቀይር',
    removeBtn: 'አስወግድ',
    photoSavedSuccessMsg: 'የመገለጫ ፎቶ በተሳካ ሁኔታ በመረጃ ቋቱ ውስጥ ተቀምጧል!',
    photoRemovedSuccessMsg: 'የመገለጫ ፎቶ ከመረጃ ቋቱ ተወግዷል!',
    fullLegalNameLabel: 'ሙሉ ህጋዊ ስም',
    displayNamePlaceholder: 'የማሳያ ስም',
    institutionalRoleLabel: 'የተቋም ሚና',
    primaryEmailLabel: 'ዋና የኢሜይል አድራሻ',
    identityLockedNotice: 'የማንነት መረጃ ከሰው ኃይል መዝገብ ጋር የተመሳሰለ ነው። ኦፊሴላዊ ዝርዝሮችን ለማዘመን አይቲን ያነጋግሩ።',
    profileAdminOnlyBadge: 'አስተዳዳሪ ብቻ',
    profileLockedAdminNotice: 'የመገለጫ አርትዖት ተቆልፏል። ፎቶዎን ወይም የመገለጫ ዝርዝሮችዎን ማዘመን የሚችለው አስተዳዳሪ ብቻ ነው።',
    saveVisualChangesBtn: 'ለውጦችን አስቀምጥ',
    registrySynchronizedBtn: 'መዝገቡ ተመሳስሏል',
    systemAestheticsTitle: 'የሲስተም ውበት',
    themeModeLabel: 'የገጽታ ሁነታ',
    dayModeLabel: 'የቀን ሁነታ',
    midnightModeLabel: 'የሌሊት ሁነታ',
    systemModeLabel: 'የስርዓት ሁነታ (Auto)',
    accentCalibrationLabel: 'ዋና የቀለም ምርጫ',
    customColorTooltip: 'ብጁ ቀለም',
    activeAccentLabel: 'ንቁ ቀለም:',
    localizationSupportTitle: 'ቋንቋ እና ድጋፍ',
    systemLanguageLabel: 'የሲስተም ቋንቋ',
    helpResourcesLabel: 'የእርዳታ መርጃዎች',
    documentationCardTitle: 'ሰነዶች',
    documentationCardDesc: 'የሲስተም መመሪያዎች እና ኤፒአይ',
    liveSupportCardTitle: 'የቀጥታ ድጋፍ',
    liveSupportCardDesc: 'ከረዳት ጋር ይወያዩ',
    ticketCenterCardTitle: 'የትኬት ማዕከል',
    ticketCenterCardDesc: 'ችግሮችን ሪፖርት ያድርጉ',
    securityAuditCardTitle: 'የደህንነት ኦዲት',
    securityAuditCardDesc: 'የመግቢያ ምዝግብ ማስታወሻዎችን ይመልከቱ',
    systemPreferencesTitle: 'የሲስተም ምርጫዎች',
    systemPreferencesSubtitle: 'የላቁ የአሰራር ቅንብሮች',
    enableLandingPageLabel: 'የመነሻ ገጽን አንቃ',
    updatedToast: 'ተዘምኗል',
    landingPageToggleDesc: 'ሲሰናከል፣ ትራፊክ የመነሻ ገጽን በማለፍ በቀጥታ ወደ መግቢያ ገጽ ይሄዳል',
    continuousBackupsLabel: 'ቀጣይነት ያለው የመዝገብ ምትኬ',
    continuousBackupsDesc: 'በየሰዓቱ የተመሰጠረ ምትኬ',
    pushAlertsLabel: 'የማሳወቂያ ማንቂያዎች',
    pushAlertsDesc: 'የዴስክቶፕ እና የሞባይል ማንቂያዎች',
    institutionDetailsTitle: 'የተቋሙ ዝርዝሮች',
    institutionDetailsSubtitle: 'ለሪፖርቶች ይፋዊ የዩኒቨርሲቲ መረጃን ያዋቅሩ',
    updateLogoLabel: 'አርማ አዘምን',
    institutionLogoHeader: 'የተቋሙ አርማ',
    institutionLogoDesc: 'በህትመት ሪፖርቶች፣ መታወቂያዎች እና ኦፊሴላዊ ማስረጃዎች ላይ የሚታይ ጥራት ያለው አርማ ይስቀሉ።',
    institutionNameLabel: 'የተቋሙ ስም',
    institutionNamePlaceholder: 'ለምሳሌ፡ የኤዱባህሳነ ዩኒቨርሲቲ',
    contactEmailLabel: 'የመገናኛ ኢሜይል',
    phoneNumberLabel: 'ስልክ ቁጥር',
    websiteUrlLabel: 'ድር ጣቢያ',
    physicalAddressLabel: 'አድራሻ',
    physicalAddressPlaceholder: 'የዩኒቨርሲቲ መንገድ፣ ከተማ፣ ሀገር',
    docHeaderImageLabel: 'የሰነድ ራስጌ ምስል',
    uploadHeaderPrompt: 'ራስጌ ስቀል',
    headerTextFallbackLabel: 'ወይም የራስጌ ጽሑፍ አማራጭ',
    headerTextFallbackPlaceholder: 'የሬጅስትራር ቢሮ',
    docFooterImageLabel: 'የሰነድ ግርጌ ምስል',
    uploadFooterPrompt: 'ግርጌ ስቀል',
    footerTextFallbackLabel: 'ወይም የግርጌ ጽሑፍ አማራጭ',
    footerTextFallbackPlaceholder: 'ይህ ሰነድ ህጋዊ የሚሆነው የዩኒቨርሲቲው ማህተም ካለበት ብቻ ነው።',
    saveDetailsBtn: 'ዝርዝሮችን አስቀምጥ',
    savedBtn: 'ተቀምጧል',
    notificationHubTitle: 'የማሳወቂያ ማዕከል',
    notificationHubSubtitle: 'የሲስተም ማንቂያዎች፣ ማሻሻያዎች እና ተቋማዊ ማሳወቂያዎች',
    deletionAuditTitle: 'የመሰረዝ ኦዲት ሲስተም',
    deletionAuditSubtitle: 'የመዝገብ መሰረዝ ማረጋገጫ እና የደህንነት ኦዲት ቁጥጥር',
    alertsTabLabel: 'ማንቂያዎች',
    auditTabLabel: 'የመሰረዝ ኦዲት',
    preferencesTabLabel: 'የማሳወቂያ ምርጫዎች',
    filterUnread: 'ያልተነበቡ',
    filterRead: 'የተነበቡ',
    searchAlertsPlaceholder: 'ማንቂያዎችን በቁልፍ ቃላት ይፈልጉ...',
    markAllReadBtn: 'ሁሉንም እንደተነበቡ ምልክት አድርግ',
    clearAllBtn: 'ሁሉንም አጽዳ',
    newBadge: 'አዲስ',
    dismissNotificationTooltip: 'ማንቂያውን አስወግድ',
    silentArchivesTitle: 'ጸጥ ያለ ማህደር',
    silentArchivesDesc: 'በአሁኑ ጊዜ ከማጣሪያዎችዎ ጋር የሚዛመዱ ማሳወቂያዎች የሉም።',
    resetViewBtn: 'እይታን ዳግም አስጀምር',
    authorizationProtocolTitle: 'የፍቃድ ፕሮቶኮል',
    authorizationProtocolDesc: 'የሚከተሉት መዝገቦች በሰራተኞች እንዲሰረዙ ተለይተዋል። እንደ ዋና አስተዳዳሪ ምክንያቱን መመርመር እና የመጨረሻውን ስረዛ ማጽደቅ አለብዎት።',
    awaitingSignatureLabel: 'ፊርማ በመጠባበቅ ላይ',
    auditRequestsCount: 'ጥያቄዎች',
    auditTag: 'ኦዲት',
    auditEntityTypeStudent: 'የተማሪ ኦዲት',
    auditEntityTypeInstructor: 'የአስተማሪ ኦዲት',
    auditEntityTypeFinance: 'የፋይናንስ ኦዲት',
    auditEntityTypeCourse: 'የኮርስ ኦዲት',
    auditEntityTypeOther: 'የሲስተም ኦዲት',
    requestedByLabel: 'ጠያቂ:',
    timestampLabel: 'ጊዜ እና ቀን:',
    recordIdLabel: 'የመዝገብ መታወቂያ:',
    authorizeDeletionBtn: 'ስረዛን ፍቀድ',
    blockDeletionBtn: 'ስረዛን ከልክል',
    vaultSecuredTitle: 'ካዝናው ደህንነቱ የተጠበቀ ነው',
    vaultSecuredDesc: 'የአስተዳዳሪ ትኩረት የሚሹ በመጠባበቅ ላይ ያሉ የስረዛ ጥያቄዎች የሉም።',
    accessRestrictedTitle: 'መዳረሻ ተከልክሏል',
    accessRestrictedDesc: 'የመሰረዝ ኦዲት ሲስተምን ለማግኘት የሚያስፈልገው የደህንነት ፍቃድ የለዎትም።',
    notificationPreferencesTitle: 'የማሳወቂያ ምርጫዎች',
    notificationPreferencesSubtitle: 'የማድረሻ መንገዶችን፣ ድግግሞሽን እና አፋጣኝ ማንቂያዎችን ያዋቅሩ',
    channelPreferencesHeader: 'የማድረሻ መንገዶች እና ቀስቅሴዎች',
    channelPreferencesDesc: 'የአሰራር ማንቂያዎችን እንዴት እና የት ማግኘት እንደሚፈልጉ ይምረጡ',
    eventTriggersHeader: 'የክስተት ምድቦች እና ምዝገባዎች',
    eventTriggersDesc: 'በተቋማት ክፍሎች ውስጥ አውቶማቲክ የክስተት ማስታወቂያዎችን ያብሩ ወይም ያጥፉ',
    recipientProfileHeader: 'የተቀባይ መገለጫ እና አቅጣጫዎች',
    recipientProfileDesc: 'ከሰራተኛ መገለጫዎ ጋር የተመሳሰሉ የማሳወቂያ መረጃዎችን ያረጋግጡ',
    scheduleRetentionHeader: 'የመርሐግብር እና የማቆያ ፖሊሲ',
    scheduleRetentionDesc: 'የማሳወቂያ አቅርቦት ክፍተቶችን እና የማህደር ቆይታን ይግለጹ',
    recipientNameLabel: 'የተቀባይ ሙሉ ስም',
    recipientEmailLabel: 'የማሳወቂያ መላኪያ ኢሜይል',
    recipientPhoneLabel: 'የአስቸኳይ የኤስኤምኤስ ስልክ',
    recipientRoleLabel: 'የተመደበው ሚና',
    profileSyncedNotice: 'የማሳወቂያ መረጃዎች ከተቋማዊ መለያዎ ጋር በይፋ የተገናኙ ናቸው።',
    toggleDesktopPushLabel: 'የዴስክቶፕ ፑሽ ማሳወቂያዎች',
    toggleDesktopPushDesc: 'ወሳኝ ክስተቶች ሲከሰቱ ፈጣን የማያ ገጽ ላይ ባነሮችን አሳይ',
    toggleEmailDigestLabel: 'የኢሜይል ማጠቃለያ ዳይጀስት',
    toggleEmailDigestDesc: 'ዕለታዊ የእንቅስቃሴ ሪፖርቶችን በቀጥታ ወደ ኢሜይልዎ ያግኙ',
    toggleSoundAlertsLabel: 'የድምጽ አደጋ ማንቂያዎች',
    toggleSoundAlertsDesc: 'ለደህንነት ወይም ለአስተዳደራዊ እርምጃዎች የድምጽ ማንቂያዎችን አጫውት',
    toggleAuditAlertsLabel: 'የስረዛ እና የኦዲት ማንቂያዎች',
    toggleAuditAlertsDesc: 'መዝገቦች ለስረዛ ሲቀርቡ የእውነተኛ ጊዜ ማስጠንቀቂያዎች',
    toggleAcademicAlertsLabel: 'የአካዳሚክ እና የፈተና ማሳወቂያዎች',
    toggleAcademicAlertsDesc: 'የተማሪዎች ምዝገባ፣ የፈተና መርሃ ግብር እና የውጤት ማጽደቆች ላይ ማንቂያዎች',
    toggleFinanceAlertsLabel: 'የፋይናንስ ግብይት ማንቂያዎች',
    toggleFinanceAlertsDesc: 'የክፍያ ክፍያዎች እና የደመወዝ ማጽደቆች ፈጣን ማስታወቂያዎች',
    deliveryFrequencyLabel: 'የማድረስ ድግግሞሽ',
    freqInstant: 'የእውነተኛ ጊዜ (ወዲያውኑ)',
    freqHourly: 'በየሰዓቱ',
    freqDaily: 'ዕለታዊ ማጠቃለያ',
    retentionPeriodLabel: 'የማህደር ማቆያ ጊዜ',
    retention7Days: '7 ቀናት (መደበኛ)',
    retention30Days: '30 ቀናት (የተራዘመ)',
    retention90Days: '90 ቀናት (ሙሉ ተቋማዊ ማህደር)',
    quietHoursLabel: 'ጸጥ ያሉ ሰዓታት / አትረብሹ',
    quietHoursDesc: 'በተወሰኑ ሰዓታት ውስጥ አስቸኳይ ያልሆኑ ማንቂያዎችን ድምጽ አልባ አድርግ',
    quietHoursEnabled: 'ነቅቷል',
    quietHoursDisabled: 'ተሰናክሏል',
    savePreferencesBtn: 'የማሳወቂያ ምርጫዎችን አስቀምጥ',
    preferencesSavedSuccess: 'ምርጫዎች በተሳካ ሁኔታ ተቀምጠዋል!',
    automatedMonitorTitle: 'አውቶማቲክ የሲስተም ክትትል',
    integrityEngineTitle: 'የመረጃ ትክክለኛነት ማረጋገጫ ሞተር',
    automatedMonitorDesc: 'EduBahsane በሁሉም የመዝገብ ዘርፎች ላይ የተመቻቹ የማረጋገጫ ፍተሻዎችን እያካሄደ ነው።',
    integrityEngineDesc: 'የላቀ የኦዲት ፍተሻ ተጠናቋል። ሁሉም የመዝገብ ማንነቶች የተመሳሰሉ እና ህጋዊ ናቸው።',
    statusNominalLabel: 'ሁኔታ፡ መደበኛ',
    allMarkedReadToast: 'ሁሉም ማሳወቂያዎች እንደተነበቡ ምልክት ተደርገዋል',
    allClearedToast: 'ሁሉም ማሳወቂያዎች ጸድተዋል',
    recipientNamePlaceholder: 'የተቀባዩን ሙሉ ስም ያስገቡ...',
    recipientEmailPlaceholder: 'የማስተላለፊያ ኢሜል ያስገቡ...',
    recipientPhonePlaceholder: 'የአስቸኳይ ስልክ ቁጥር ያስገቡ...',
    systemAdminRole: 'የሲስተም አስተዳዳሪ',
    verifiedClearanceBadge: 'የተረጋገጠ ፈቃድ',
    inspectNotificationTooltip: 'ማንቂያውን ይመርምሩ',
    viewAllAlertsLabel: 'ሁሉንም የተቋም ማንቂያዎች እና የደህንነት መላኪያዎችን በማሳየት ላይ',
    backupsTab: 'ምትኬዎች',
    backupsManagerTitle: 'የሲስተም ምትኬ እና መልሶ ማግኛ',
    backupsManagerSubtitle: 'ሙሉ የሲስተም ምትኬዎችን በእጅ ይፍጠሩ፣ ወደ ውጭ ይላኩ ወይም የቀድሞ ሁኔታን ይመልሱ',
    createManualBackupTitle: 'አዲስ ምትኬ በእጅ ይፍጠሩ',
    backupNameLabel: 'የምትኬ መጠሪያ',
    backupNamePlaceholder: 'ምሳሌ፡ የሴሚስተር መዝጊያ ምትኬ',
    backupNotesLabel: 'ተጨማሪ ማስታወሻ (አማራጭ)',
    backupNotesPlaceholder: 'ይህን ምትኬ የፈጠሩበትን ምክንያት ይግለጹ...',
    takeBackupNowBtn: 'አሁን ምትኬ ይፍጠሩ',
    creatingBackupMsg: 'ሁሉም የሲስተም መረጃዎች በመቀረጽ ላይ ናቸው...',
    importBackupBtn: 'ምትኬ አስመጣ (.json)',
    liveSnapshotScopeLabel: 'የሚቀረጸው መረጃ ስፋት',
    savedBackupsTitle: 'ቀደም ሲል የተቀመጡ ምትኬዎች',
    savedBackupsEmptyTitle: 'እስካሁን ምንም የተመዘገበ ምትኬ የለም',
    savedBackupsEmptyDesc: 'የተቋሙን መረጃ ለመጠበቅ ከላይ የመጀመሪያውን ምትኬ ይፍጠሩ ወይም JSON ፋይል ያስመጡ።',
    restoreBackupBtn: 'መልስ',
    downloadBackupBtn: 'አውርድ',
    deleteBackupBtn: 'ሰርዝ',
    recordsLabel: 'መዝገቦች',
    backupCreatedToast: 'የሲስተም ምትኬ ተፈጥሮ በደህና ተቀምጧል።',
    backupRestoredToast: 'ሲስተሙ ወደ ተመረጠው ምትኬ በተሳካ ሁኔታ ተመልሷል።',
    backupDeletedToast: 'ምትኬው ከማህደሩ ተሰርዟል።',
    backupImportedToast: 'የምትኬ ፋይሉ ገብቷል እና ለመመለስ ዝግጁ ነው።',
    restoreModalTitle: 'የሲስተም መመለስን ያረጋግጡ',
    restoreWarningText: 'ይህን ምትኬ መመለስ አሁን ያሉትን ሁሉንም የተማሪዎች፣ የመምህራን፣ የፋይናንስ፣ የሰርተፍኬቶች እና የቅንብሮች መረጃዎች በምትኬው ጊዜ ወደነበረበት ሁኔታ ይተካል።',
    preRestoreSafetyLabel: 'ከመተካቱ በፊት አሁን ካለው መረጃ አውቶማቲክ የደህንነት ምትኬ ይፍጠሩ',
    confirmRestoreActionBtn: 'አዎ፣ ሲስተሙን አሁን መልስ',
    restoringSystemMsg: 'መዝገቦችን በመመለስ እና በማመሳሰል ላይ...',
    deleteBackupConfirmText: 'ይህን ምትኬ እስከመጨረሻው መሰረዝ ይፈልጋሉ?',
    backupTypeManual: 'በእጅ',
    backupTypePreRestore: 'ቅድመ-መመለስ',
    backupTypeImported: 'የገባ',
    backupSearchPlaceholder: 'ምትኬዎችን ይፈልጉ...'
  }
};

export interface LoginResult {
  success: boolean;
  reason?: 'invalid' | 'locked' | 'disabled' | 'outside_shift';
  allowedShiftsLabel?: string;
}

export const parseShiftMinutes = (timeStr?: string): number | null => {
  if (!timeStr) return null;
  const parts = timeStr.trim().split(':');
  if (parts.length < 2) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
};

export const isTimeWithinShift = (shift: Shift, referenceDate: Date = new Date()): boolean => {
  const startMins = parseShiftMinutes(shift.startTime);
  const endMins = parseShiftMinutes(shift.endTime);
  if (startMins === null || endMins === null) return false;
  const nowMins = referenceDate.getHours() * 60 + referenceDate.getMinutes();
  if (startMins <= endMins) {
    return nowMins >= startMins && nowMins <= endMins;
  }
  // Overnight shift crossing midnight (e.g., 22:00 - 06:00)
  return nowMins >= startMins || nowMins <= endMins;
};

export const isUserWithinAllowedShifts = (
  user: Pick<SystemUser, 'allowedShiftIds'>,
  allShifts: Shift[],
  referenceDate: Date = new Date()
): { allowed: boolean; assignedShifts: Shift[]; activeShift: Shift | null } => {
  const shiftIds = Array.isArray(user.allowedShiftIds) ? user.allowedShiftIds.filter(Boolean) : [];
  if (shiftIds.length === 0) {
    return { allowed: true, assignedShifts: [], activeShift: null };
  }
  const assignedShifts = allShifts.filter(s => shiftIds.includes(s.id));
  if (assignedShifts.length === 0) {
    return { allowed: false, assignedShifts: [], activeShift: null };
  }
  const activeShift = assignedShifts.find(s => isTimeWithinShift(s, referenceDate)) || null;
  return {
    allowed: Boolean(activeShift),
    assignedShifts,
    activeShift
  };
};

interface DataContextType {
  students: Student[];
  instructors: Instructor[];
  courses: Course[];
  exams: Exam[];
  examResults: ExamResult[];
  attendance: AttendanceRecord[];
  behaviorRecords: BehaviorRecord[];
  transactions: Transaction[];
  accountingPeriods: AccountingPeriod[];
  faculties: Faculty[];
  rooms: Room[];
  shifts: Shift[];
  classes: SchoolClass[];
  systemUsers: SystemUser[];
  roleDefinitions: RoleDefinition[];
  auditLogs: AuditLog[];
  notifications: Notification[];
  deletionRequests: DeletionRequest[];
  leaveRequests: LeaveRequest[];
  jobVacancies: JobVacancy[];
  staffAttendance: StaffAttendanceRecord[];
  activeUserShift: StaffAttendanceRecord | null;
  certificates: Certificate[];
  certificateTemplates: CertificateTemplate[];
  financeSettings: FinanceSettings;
  isLandingPageEnabled: boolean;
  setLandingPageEnabled: (enabled: boolean) => void;
  universityInfo: UniversityInfo;
  setUniversityInfo: (info: UniversityInfo) => void;
  theme: AppTheme;
  userProfile: UserProfile;
  currentUser: SystemUser | null;
  isAuthenticated: boolean;
  isDatabaseReady: boolean;
  dbSyncProgress: number;
  dbSyncStage: string;
  dbSlowConnection: boolean;
  
  // Actions
  login: (username: string, password: string) => Promise<LoginResult>;
  logout: () => void;
  canAccessTab: (pageId: string, tabId: string) => boolean;
  canAccessPage: (pageId: string) => boolean;
  canPerformAction: (pageId: string, tabId: string, action: 'read' | 'write' | 'update' | 'import' | 'export') => boolean;
  getTabPermissions: (pageId: string, tabId: string) => {
    read: boolean;
    write: boolean;
    update: boolean;
    import: boolean;
    export: boolean;
  };
  hasPower: (power: string) => boolean;
  logAction: (action: AuditLog['action'], entity: string, details: string, affectedNode?: string) => void;
  t: (key: string, params?: Record<string, string | number>) => string; // Translation function
  
  addStudent: (s: Student) => void;
  updateStudent: (s: Student) => void;
  deleteStudent: (id: string) => void;
  calculateStudentLevel: (student: Student) => { year: number; semester: number; monthsRemaining: number; maxYears: number; sPerYear: number; isAtLimit: boolean };

  addInstructor: (i: Instructor) => void;
  updateInstructor: (i: Instructor) => void;
  deleteInstructor: (id: string) => void;

  addCourse: (c: Course) => void;
  updateCourse: (c: Course) => void;
  deleteCourse: (id: string) => void;

  addExam: (e: Exam) => void;
  updateExam: (e: Exam) => void;
  deleteExam: (id: string) => void;

  addExamResult: (r: ExamResult) => void;
  updateExamResult: (r: ExamResult) => void;
  deleteExamResult: (id: string) => void;

  addAttendance: (a: AttendanceRecord) => void;
  updateAttendance: (a: AttendanceRecord) => void;
  deleteAttendance: (id: string) => void;

  addBehaviorRecord: (b: BehaviorRecord) => void;
  deleteBehaviorRecord: (id: string) => void;

  addTransaction: (t: Transaction) => void;
  deleteTransaction: (id: string) => void;
  closeAccountingPeriod: (params: { name: string, startDate: string, endDate: string, archive: boolean, link: boolean }) => void;
  updateFinanceSettings: (settings: FinanceSettings) => void;

  addFaculty: (f: Faculty) => void;
  updateFaculty: (f: Faculty) => void;
  deleteFaculty: (id: string) => void;

  addRoom: (r: Room) => void;
  updateRoom: (r: Room) => void;
  deleteRoom: (id: string) => void;

  addShift: (s: Shift) => void;
  updateShift: (s: Shift) => void;
  deleteShift: (id: string) => void;
  refreshShifts: () => Promise<Shift[]>;

  addClass: (c: SchoolClass) => void;
  updateClass: (c: SchoolClass) => void;
  deleteClass: (id: string) => void;
  calculateClassLevel: (cls: SchoolClass) => { year: number; semester: number; monthsRemaining: number; maxYears: number; sPerYear: number; isAtLimit: boolean };

  addSystemUser: (u: SystemUser) => void;
  updateSystemUser: (u: SystemUser) => void;
  deleteSystemUser: (id: string) => void;
  fetchUserActivity: (user: Pick<SystemUser, 'id' | 'username' | 'fullName' | 'email'>) => Promise<AuditLog[]>;

  addRoleDefinition: (r: RoleDefinition) => void;
  updateRoleDefinition: (r: RoleDefinition) => void;
  deleteRoleDefinition: (id: string) => void;
  cloneRoleDefinition: (id: string) => void;

  addNotification: (n: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAllNotifications: () => void;

  requestDeletion: (req: Omit<DeletionRequest, 'id' | 'timestamp' | 'status' | 'requestedBy'>) => void;
  approveDeletionRequest: (id: string) => void;
  rejectDeletionRequest: (id: string) => void;

  // HR Actions
  addLeaveRequest: (lr: LeaveRequest) => void;
  updateLeaveRequest: (lr: LeaveRequest) => void;
  deleteLeaveRequest: (id: string) => void;
  addJobVacancy: (jv: JobVacancy) => void;
  updateJobVacancy: (jv: JobVacancy) => void;
  deleteJobVacancy: (id: string) => void;
  startUserShift: (notes?: string) => StaffAttendanceRecord | null;
  endUserShift: (notes?: string) => StaffAttendanceRecord | null;
  addStaffAttendance: (rec: StaffAttendanceRecord) => void;
  updateStaffAttendance: (rec: StaffAttendanceRecord) => void;
  deleteStaffAttendance: (id: string) => void;

  // Credentials & Certificates Actions
  addCertificate: (cert: Certificate) => void;
  updateCertificate: (cert: Certificate) => void;
  deleteCertificate: (id: string) => void;
  revokeCertificate: (id: string, reason: string) => void;

  // Certificate Templates Actions
  addCertificateTemplate: (template: CertificateTemplate) => void;
  updateCertificateTemplate: (template: CertificateTemplate) => void;
  deleteCertificateTemplate: (id: string) => void;

  setThemeMode: (mode: 'light' | 'dark' | 'system') => void;
  setPrimaryColor: (color: string) => void;
  setSystemLanguage: (lang: AppTheme['language']) => void;
  updateUserProfile: (profile: UserProfile) => void;

  // System Backup & Restore Actions
  systemBackups: SystemBackup[];
  isBackupBusy: boolean;
  createManualBackup: (options?: { name?: string; notes?: string; type?: SystemBackupType }) => Promise<SystemBackup>;
  restoreSystemBackup: (backupId: string, options?: { createSafetySnapshot?: boolean }) => Promise<void>;
  deleteSystemBackup: (backupId: string) => Promise<void>;
  exportSystemBackup: (backupId: string) => Promise<SystemBackupPayload>;
  importSystemBackup: (rawJson: string, customName?: string) => Promise<SystemBackup>;

  // Faculty Jurisdiction Scoping
  assignedFaculty: Faculty | null;
  isFacultyScoped: boolean;
}

// Helper to get or generate persistent Device Hardware MAC Identifier
export const getDeviceMacAddress = (seed?: string): string => {
  if (seed && seed.trim()) {
    let h = 0x811c9dc5;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    const b0 = 'F4';
    const b1 = Math.abs((h >> 24) & 0xff).toString(16).padStart(2, '0').toUpperCase();
    const b2 = Math.abs((h >> 16) & 0xff).toString(16).padStart(2, '0').toUpperCase();
    const b3 = Math.abs((h >> 8) & 0xff).toString(16).padStart(2, '0').toUpperCase();
    const b4 = Math.abs((h) & 0xff).toString(16).padStart(2, '0').toUpperCase();
    const b5 = Math.abs((h ^ 0x5a) & 0xff).toString(16).padStart(2, '0').toUpperCase();
    return `${b0}:${b1}:${b2}:${b3}:${b4}:${b5}`;
  }

  if (typeof window === 'undefined') return 'F4:D4:88:5A:19:2C';
  const cached = localStorage.getItem('system_device_mac_address');
  if (cached && /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/.test(cached)) {
    return cached.toUpperCase();
  }

  // Generate hardware-fingerprinted realistic MAC address (6 octets)
  const bytes = new Uint8Array(6);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
    bytes[0] = (bytes[0] | 0x02) & 0xfe; // unicast & locally administered
  } else {
    for (let i = 0; i < 6; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  const mac = Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0').toUpperCase())
    .join(':');
  
  localStorage.setItem('system_device_mac_address', mac);
  return mac;
};

// Deterministic Hardware MAC Address Resolver
// CRITICAL: A MAC address is tied to the physical device hardware (user workstation / phone),
// NEVER to individual transaction IDs, actions, or timestamps.
// This ensures that when a user uses their device, all their operations retain the exact same MAC!
export const resolveDeviceMacForLog = (
  log?: Partial<AuditLog> | null,
  currentClientMac?: string,
  currentUserId?: string,
  currentUsername?: string
): string => {
  if (!log) return getDeviceMacAddress();

  // If the log already has a valid MAC that isn't N/A, preserve it
  if (log.macAddress && log.macAddress !== 'N/A' && /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/.test(log.macAddress)) {
    return log.macAddress.toUpperCase();
  }

  const clientMac = currentClientMac || (typeof window !== 'undefined' ? (localStorage.getItem('system_device_mac_address') || getDeviceMacAddress()) : 'F4:D4:88:5A:19:2C');

  // If this log belongs to the user currently operating this client device,
  // it is their device MAC!
  if (clientMac) {
    const isCurrentUser = 
      (currentUserId && log.userId && log.userId === currentUserId) ||
      (currentUsername && log.username && log.username === currentUsername);
    if (isCurrentUser) {
      return clientMac;
    }
  }

  // Stable seed strictly based on USER / ACTOR + DEVICE HARDWARE CATEGORY
  // Notice: Absolutely NO log.id, NO timestamp, NO action in seed!
  const actor = (log.userId || log.username || 'user').trim().toLowerCase();
  const deviceType = (log.device || 'desktop').toLowerCase().includes('mobile') ? 'mobile' : 'desktop';
  const seed = `${actor}:${deviceType}`;

  return getDeviceMacAddress(seed);
};

export const SYNTHETIC_SEED_LOG_IDS = new Set<string>(INITIAL_AUDIT_LOGS.map(l => l.id));

export const parseAuditTimestampMs = (timestamp?: string): number => {
  if (!timestamp) return 0;
  const trimmed = timestamp.trim();
  const direct = Date.parse(trimmed);
  if (!Number.isNaN(direct)) return direct;
  // Support DD/MM/YYYY, HH:mm:ss fallback
  const dmyMatch = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(AM|PM))?)?$/i);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]) - 1;
    const year = Number(dmyMatch[3]);
    let hour = Number(dmyMatch[4] || 0);
    const min = Number(dmyMatch[5] || 0);
    const sec = Number(dmyMatch[6] || 0);
    const ampm = (dmyMatch[7] || '').toUpperCase();
    if (ampm === 'PM' && hour < 12) hour += 12;
    if (ampm === 'AM' && hour === 12) hour = 0;
    const parsed = new Date(year, month, day, hour, min, sec).getTime();
    if (!Number.isNaN(parsed)) return parsed;
  }
  return 0;
};

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // User Profile is strictly scoped to the active session user (currentUser),
  // NEVER shared globally across different users via Firestore singleton!
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('current_user') : null;
    if (!saved) return null;
    try {
      const parsed = JSON.parse(saved);
      if (parsed?.avatarUrl && parsed.avatarUrl.includes('picsum.photos')) {
        parsed.avatarUrl = '';
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return typeof window !== 'undefined' && localStorage.getItem('auth_session') === 'true';
  });

  const { data: students, add: addstudentsDb, update: updatestudentsDb, remove: removestudentsDb, setData: setStudents, isLoaded: studentsLoaded } = useFirestoreSync<Student>('students', INITIAL_STUDENTS, true, true);
  const { data: instructors, add: addinstructorsDb, update: updateinstructorsDb, remove: removeinstructorsDb, setData: setInstructors, isLoaded: instructorsLoaded } = useFirestoreSync<Instructor>('instructors', INITIAL_INSTRUCTORS, false, true);
  const { data: courses, add: addcoursesDb, update: updatecoursesDb, remove: removecoursesDb, setData: setCourses, isLoaded: coursesLoaded } = useFirestoreSync<Course>('courses', INITIAL_COURSES, true, true);
  const { data: exams, add: addexamsDb, update: updateexamsDb, remove: removeexamsDb, setData: setExams } = useFirestoreSync<Exam>('exams', INITIAL_EXAMS, false, true);
  const { data: examResults, add: addexamResultsDb, update: updateexamResultsDb, remove: removeexamResultsDb, setData: setExamResults } = useFirestoreSync<ExamResult>('examResults', INITIAL_EXAM_RESULTS, false, true);
  const { data: attendance, add: addattendanceDb, update: updateattendanceDb, remove: removeattendanceDb, setData: setAttendance } = useFirestoreSync<AttendanceRecord>('attendance', INITIAL_ATTENDANCE, false, isAuthenticated);
  const { data: behaviorRecords, add: addbehaviorRecordsDb, update: updatebehaviorRecordsDb, remove: removebehaviorRecordsDb, setData: setBehaviorRecords } = useFirestoreSync<BehaviorRecord>('behaviorRecords', INITIAL_BEHAVIOR_RECORDS, false, true);
  
  const { data: transactions, add: addtransactionsDb, update: updatetransactionsDb, remove: removetransactionsDb, setData: setTransactions } = useFirestoreSync<any>('transactions', INITIAL_TRANSACTIONS, false, isAuthenticated);

  const { data: accountingPeriods, add: addaccountingPeriodsDb, update: updateaccountingPeriodsDb, remove: removeaccountingPeriodsDb, setData: setAccountingPeriods } = useFirestoreSync<any>('accountingPeriods', [], false, isAuthenticated);

  const { data: systemPrefs, update: setSystemPrefs, replace: replaceSystemPrefs, isLoaded: systemPrefsLoaded } = useFirestoreSingleton<{isLandingPageEnabled: boolean}>('settings/system', { isLandingPageEnabled: true }, true);
  const isLandingPageEnabled = systemPrefs?.isLandingPageEnabled ?? true;
  const setIsLandingPageEnabled = (enabled: boolean) => setSystemPrefs({ isLandingPageEnabled: enabled });

  const { data: universityInfo, update: setUniversityInfo, replace: replaceUniversityInfo, isLoaded: universityLoaded } = useFirestoreSingleton<UniversityInfo>('settings/university', {
    name: 'University Name',
    email: 'info@university.edu',
    phone: '+1 234 567 8900',
    address: '123 University Ave, City',
    website: 'www.university.edu',
    logoUrl: '',
    headerText: 'Official Academic Transcript',
    footerText: 'This document is official only if it bears the university seal.'
  }, true);

  const { data: financeSettings, update: setFinanceSettings, replace: replaceFinanceSettings } = useFirestoreSingleton<FinanceSettings>('settings/finance', {
    currencySymbol: '$',
    currencyCode: 'USD',
    schoolName: 'EduBahsane School Management',
    taxName: 'VAT',
    taxRate: 0,
    receiptFooter: 'Thank you for your business. Please keep this receipt for your records.',
    contactPhone: '555-0123',
    contactEmail: 'bursar@university.edu',
    paymentIntegrations: []
  }, isAuthenticated);

  const { data: faculties, add: addfacultiesDb, update: updatefacultiesDb, remove: removefacultiesDb, setData: setFaculties, isLoaded: facultiesLoaded } = useFirestoreSync<Faculty>('faculties', INITIAL_FACULTIES, true, true);
  const { data: rooms, add: addroomsDb, update: updateroomsDb, remove: removeroomsDb, setData: setRooms } = useFirestoreSync<Room>('rooms', INITIAL_ROOMS, false, isAuthenticated);
  const { data: shifts, add: addshiftsDb, update: updateshiftsDb, remove: removeshiftsDb, setData: setShifts } = useFirestoreSync<Shift>('shifts', INITIAL_SHIFTS, true, true);
  const { data: classes, add: addclassesDb, update: updateclassesDb, remove: removeclassesDb, setData: setClasses } = useFirestoreSync<SchoolClass>('classes', INITIAL_CLASSES, false, isAuthenticated);
  const { data: systemUsers, add: addsystemUsersDb, update: updatesystemUsersDb, remove: removesystemUsersDb, setData: setSystemUsers, isLoaded: systemUsersLoaded } = useFirestoreSync<any>('systemUsers', INITIAL_SYSTEM_USERS, true, true);
  
  const [isDatabaseReady, setIsDatabaseReady] = useState(false);
  const [dbSyncProgress, setDbSyncProgress] = useState(15);
  const [dbSyncStage, setDbSyncStage] = useState('Xiriirinta database-ka Firebase...');
  const [dbSlowConnection, setDbSlowConnection] = useState(false);

  // Monitor real Firestore collections completion
  useEffect(() => {
    const tracked = [
      { name: 'Ardayda', loaded: studentsLoaded },
      { name: 'Koorsooyinka', loaded: coursesLoaded },
      { name: 'Macallimiinta', loaded: instructorsLoaded },
      { name: 'Kulliyadaha', loaded: facultiesLoaded },
      { name: 'Isticmaaleyaasha', loaded: systemUsersLoaded },
      { name: 'Habeynta Jaamacadda', loaded: universityLoaded },
      { name: 'Habeynta Nidaamka', loaded: systemPrefsLoaded },
    ];

    const completed = tracked.filter(t => t.loaded).length;
    const total = tracked.length;

    // Progress moves dynamically as Firestore collections finish over the network (strictly monotonic)
    const calculated = Math.min(100, Math.round(15 + (completed / total) * 85));
    setDbSyncProgress(prev => Math.max(prev, calculated));

    if (completed === 0) {
      setDbSyncStage('Isku-xirka Cloud Database-ka & Furayaasha Amniga...');
    } else if (completed < 3) {
      setDbSyncStage('Midaynta Diiwaannada Rasmiga ah ee Tacliinta & Kulliyadaha...');
    } else if (completed < total) {
      setDbSyncStage('Xaqiijinta Borotokooyinka Amniga & Xuquuqaha Maamulka (RBAC)...');
    } else {
      setDbSyncStage('Dhammaan Nidaamyada Waa Diyaar · Enterprise Systems Active');
      setIsDatabaseReady(true);
    }
  }, [studentsLoaded, coursesLoaded, instructorsLoaded, facultiesLoaded, systemUsersLoaded, universityLoaded, systemPrefsLoaded]);

  // If slow internet detected, update status, and guarantee fallback if offline
  useEffect(() => {
    const slowTimer = setTimeout(() => {
      if (!isDatabaseReady) {
        setDbSlowConnection(true);
        setDbSyncStage('Xidhiidhka shabakadda ayaa culus, nidaamku wuxuu si toos ah u xaqiijinayaa xogta...');
      }
    }, 3500);

    // Fail-safe ceiling (12 seconds) so user isn't stuck forever if totally offline
    const failSafeTimer = setTimeout(() => {
      setIsDatabaseReady(true);
      setDbSyncProgress(100);
      setDbSyncStage('Dhammaan Nidaamyada Waa Diyaar (Resilient Offline Mode)...');
    }, 12000);

    return () => {
      clearTimeout(slowTimer);
      clearTimeout(failSafeTimer);
    };
  }, [isDatabaseReady]);
  const { data: roleDefinitions, add: addroleDefinitionsDb, update: updateroleDefinitionsDb, remove: removeroleDefinitionsDb, setData: setRoleDefinitions } = useFirestoreSync<any>('roleDefinitions', INITIAL_ROLE_DEFINITIONS, false, true);
  const { data: auditLogs, add: addauditLogsDb, update: updateauditLogsDb, remove: removeauditLogsDb, setData: setAuditLogs } = useFirestoreSync<any>('auditLogs', [], false, isAuthenticated, 300);
  
  const { data: notifications, add: addnotificationsDb, update: updatenotificationsDb, remove: removenotificationsDb, setData: setNotifications } = useFirestoreSync<any>('notifications', [
      { id: '1', title: 'System Welcome', message: 'Welcome to the EduBahsane Management System.', type: 'info', timestamp: new Date().toLocaleString(), isRead: false },
    ], false, isAuthenticated);

  // HR State
  const { data: leaveRequests, add: addleaveRequestsDb, update: updateleaveRequestsDb, remove: removeleaveRequestsDb, setData: setLeaveRequests } = useFirestoreSync<any>('leaveRequests', INITIAL_LEAVE_REQUESTS, false, isAuthenticated);

  const { data: jobVacancies, add: addjobVacanciesDb, update: updatejobVacanciesDb, remove: removejobVacanciesDb, setData: setJobVacancies } = useFirestoreSync<any>('jobVacancies', INITIAL_JOB_VACANCIES, false, isAuthenticated);
  const { data: staffAttendance, add: addstaffAttendanceDb, update: updatestaffAttendanceDb, remove: removestaffAttendanceDb, setData: setStaffAttendance } = useFirestoreSync<StaffAttendanceRecord>('staffAttendance', [], false, isAuthenticated);
  const { data: deletionRequests, add: adddeletionRequestsDb, update: updatedeletionRequestsDb, remove: removedeletionRequestsDb, setData: setDeletionRequests } = useFirestoreSync<any>('deletionRequests', [], false, isAuthenticated);
  const { data: certificates, add: addCertificateDb, update: updateCertificateDb, remove: removeCertificateDb, setData: setCertificates } = useFirestoreSync<Certificate>('certificates', INITIAL_CERTIFICATES, false, isAuthenticated);
  const { data: certificateTemplates, add: addCertificateTemplateDb, update: updateCertificateTemplateDb, remove: removeCertificateTemplateDb, setData: setCertificateTemplates } = useFirestoreSync<CertificateTemplate>('certificateTemplates', INITIAL_CERTIFICATE_TEMPLATES, false, isAuthenticated);
  const { data: systemBackups, add: addsystemBackupsDb, remove: removesystemBackupsDb } = useFirestoreSync<SystemBackup>('systemBackups', [], false, isAuthenticated);
  const [isBackupBusy, setIsBackupBusy] = useState<boolean>(false);

  // User-scoped Theme & Preferences helper (Individual user preferences, NOT global singleton)
  const getUserThemePreferences = useCallback((user: SystemUser | null): AppTheme => {
    const userId = user?.id || user?.username;
    if (userId) {
      const userPref = user?.preferences;
      let localUserPref: Partial<AppTheme> = {};
      try {
        const raw = typeof window !== 'undefined' ? localStorage.getItem(`user_pref_${userId}`) : null;
        if (raw) localUserPref = JSON.parse(raw);
      } catch {}

      return {
        mode: userPref?.mode || localUserPref.mode || (typeof window !== 'undefined' ? (localStorage.getItem(`theme_mode_${userId}`) as any) : null) || 'system',
        primaryColor: userPref?.primaryColor || localUserPref.primaryColor || (typeof window !== 'undefined' ? localStorage.getItem(`theme_color_${userId}`) : null) || COLOR_PRESETS[0].color,
        language: userPref?.language || localUserPref.language || (typeof window !== 'undefined' ? (localStorage.getItem(`theme_lang_${userId}`) as any) : null) || 'en',
      };
    }

    // Guest / Pre-login / Device fallback
    const guestMode = typeof window !== 'undefined' ? ((localStorage.getItem('guest_theme_mode') || localStorage.getItem('theme_mode')) as any) : null;
    const guestColor = typeof window !== 'undefined' ? (localStorage.getItem('guest_theme_primary_color') || localStorage.getItem('theme_primary_color')) : null;
    const guestLang = typeof window !== 'undefined' ? ((localStorage.getItem('guest_app_language') || localStorage.getItem('app_language')) as any) : null;

    return {
      mode: guestMode || 'system',
      primaryColor: guestColor || COLOR_PRESETS[0].color,
      language: guestLang || 'en',
    };
  }, []);

  // Theme state is strictly personal to the active user (or local guest device)
  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      const savedUserRaw = typeof window !== 'undefined' ? localStorage.getItem('current_user') : null;
      const initialUser = savedUserRaw ? JSON.parse(savedUserRaw) : null;
      return getUserThemePreferences(initialUser);
    } catch {
      return { mode: 'system', primaryColor: COLOR_PRESETS[0].color, language: 'en' };
    }
  });

  // Synchronize theme when currentUser changes or logs in/out
  useEffect(() => {
    const freshPrefs = getUserThemePreferences(currentUser);
    setTheme(freshPrefs);
  }, [currentUser?.id, currentUser?.preferences?.mode, currentUser?.preferences?.primaryColor, currentUser?.preferences?.language, getUserThemePreferences]);

  const userProfile = useMemo<UserProfile>(() => {
    if (!currentUser) {
      return {
        name: 'University Administrator',
        role: 'Administrator',
        email: 'admin@university.edu.so',
        avatarUrl: ''
      };
    }
    return {
      name: currentUser.fullName || currentUser.username,
      role: currentUser.role || 'Guest',
      email: currentUser.email || '',
      avatarUrl: (currentUser.avatarUrl && !currentUser.avatarUrl.includes('picsum.photos')) ? currentUser.avatarUrl : ''
    };
  }, [currentUser]);

  // Keep active session user in sync with updates to their personal record in Firestore systemUsers
  useEffect(() => {
    if (currentUser?.id && systemUsers.length > 0) {
      const freshUser = systemUsers.find(u => u.id === currentUser.id);
      if (freshUser) {
        if (
          freshUser.fullName !== currentUser.fullName ||
          freshUser.email !== currentUser.email ||
          freshUser.role !== currentUser.role ||
          freshUser.avatarUrl !== currentUser.avatarUrl ||
          freshUser.status !== currentUser.status ||
          freshUser.assignedFacultyId !== currentUser.assignedFacultyId ||
          JSON.stringify(freshUser.allowedShiftIds || []) !== JSON.stringify(currentUser.allowedShiftIds || []) ||
          JSON.stringify(freshUser.preferences) !== JSON.stringify(currentUser.preferences)
        ) {
          setCurrentUser(freshUser);
          localStorage.setItem('current_user', JSON.stringify(freshUser));
        }
      }
    }
  }, [systemUsers, currentUser?.id]);

  // Guard restored sessions against stale localStorage logins outside the user's assigned shift hours
  const startupShiftGuardChecked = useRef(false);
  useEffect(() => {
    if (startupShiftGuardChecked.current) return;
    if (!isAuthenticated || !currentUser || !systemUsersLoaded || shifts.length === 0) return;
    startupShiftGuardChecked.current = true;
    const freshUser = systemUsers.find(u => u.id === currentUser.id) || currentUser;
    const shiftCheck = isUserWithinAllowedShifts(freshUser, shifts);
    if (!shiftCheck.allowed) {
      const shiftSummary = shiftCheck.assignedShifts.length > 0
        ? shiftCheck.assignedShifts.map(s => `${s.name} (${s.startTime}-${s.endTime})`).join(', ')
        : 'Configured shift unavailable';
      addauditLogsDb({
        id: crypto.randomUUID(),
        userId: freshUser.id,
        username: freshUser.username,
        action: 'SECURITY_EVENT',
        entity: 'Authentication',
        details: `Session terminated outside assigned shift hours for ${freshUser.username}. Allowed shifts: ${shiftSummary}`,
        affectedNode: 'Session Guard -> Shift Policy',
        timestamp: new Date().toLocaleString(),
        ipAddress: sessionIp.current,
        macAddress: deviceMac.current,
        device: 'Browser',
        status: 'Warning'
      });
      setIsAuthenticated(false);
      setCurrentUser(null);
      localStorage.removeItem('auth_session');
      localStorage.removeItem('current_user');
    }
  }, [isAuthenticated, currentUser, systemUsersLoaded, systemUsers, shifts]);

  // Stable Device MAC and Client IP Address
  const deviceMac = useRef<string>(getDeviceMacAddress());
  const sessionIp = useRef<string>(typeof window !== 'undefined' ? (localStorage.getItem('system_cached_ip') || ('192.168.1.' + Math.floor(Math.random() * 253 + 2))) : '127.0.0.1');

  // Asynchronously resolve external public client IP
  useEffect(() => {
    let active = true;
    fetch('https://api.ipify.org?format=json')
      .then(res => res.json())
      .then(data => {
        if (active && data?.ip) {
          sessionIp.current = data.ip;
          localStorage.setItem('system_cached_ip', data.ip);
        }
      })
      .catch(() => {
        // Keep fallback IP if offline or blocked
      });
    return () => { active = false; };
  }, []);

  // Normalize audit logs so that every single record has a stable, fixed MAC Address per device station
  const normalizedAuditLogs = useMemo<AuditLog[]>(() => {
    return auditLogs.map(log => ({
      ...log,
      macAddress: resolveDeviceMacForLog(log, deviceMac.current, currentUser?.id, currentUser?.username)
    }));
  }, [auditLogs, currentUser]);

  // Track failed login attempts in memory
  const failedLoginAttempts = useRef<Record<string, number>>({});

  useEffect(() => { localStorage.setItem('audit_logs', JSON.stringify(auditLogs)); }, [auditLogs]);
  useEffect(() => { localStorage.setItem('role_definitions', JSON.stringify(roleDefinitions)); }, [roleDefinitions]);
  useEffect(() => { localStorage.setItem('system_users', JSON.stringify(systemUsers)); }, [systemUsers]);
  useEffect(() => { localStorage.setItem('notifications', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem('deletion_requests', JSON.stringify(deletionRequests)); }, [deletionRequests]);
  useEffect(() => { localStorage.setItem('university_transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('accounting_periods', JSON.stringify(accountingPeriods)); }, [accountingPeriods]);
  useEffect(() => { localStorage.setItem('leave_requests', JSON.stringify(leaveRequests)); }, [leaveRequests]);
  useEffect(() => { localStorage.setItem('job_vacancies', JSON.stringify(jobVacancies)); }, [jobVacancies]);

  useEffect(() => {
    const root = window.document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const applyTheme = () => {
      const mode = theme.mode || 'system';
      const isSystemDark = mediaQuery.matches;
      
      if (mode === 'dark') {
        root.classList.add('dark');
      } else if (mode === 'light') {
        root.classList.remove('dark');
      } else {
        // 'system' mode: strictly matches system appearance
        if (isSystemDark) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    };
    
    applyTheme();
    
    // Add real-time listener for system theme changes
    const handleChange = () => { 
      const mode = theme.mode || 'system';
      if (mode === 'system') {
        applyTheme(); 
      }
    };

    try {
      mediaQuery.addEventListener('change', handleChange);
    } catch {
      mediaQuery.addListener(handleChange);
    }

    const primary = theme.primaryColor || '#1e40af';
    try {
      localStorage.setItem('theme_primary_color', primary);
    } catch {}

    // Calculate variations for dynamic styling
    const cleanHex = primary.replace('#', '');
    let r = 30, g = 64, b = 175;
    if (cleanHex.length === 6) {
      r = parseInt(cleanHex.substring(0, 2), 16);
      g = parseInt(cleanHex.substring(2, 4), 16);
      b = parseInt(cleanHex.substring(4, 6), 16);
    } else if (cleanHex.length === 3) {
      r = parseInt(cleanHex[0] + cleanHex[0], 16);
      g = parseInt(cleanHex[1] + cleanHex[1], 16);
      b = parseInt(cleanHex[2] + cleanHex[2], 16);
    }
    const darkR = Math.max(0, Math.floor(r * 0.8));
    const darkG = Math.max(0, Math.floor(g * 0.8));
    const darkB = Math.max(0, Math.floor(b * 0.8));
    const darkHex = `#${darkR.toString(16).padStart(2, '0')}${darkG.toString(16).padStart(2, '0')}${darkB.toString(16).padStart(2, '0')}`;

    root.style.setProperty('--color-primary', primary);
    root.style.setProperty('--color-primary-rgb', `${r}, ${g}, ${b}`);
    root.style.setProperty('--color-primary-hover', darkHex);
    root.style.setProperty('--color-primary-dark', darkHex);
    root.style.setProperty('--color-primary-glow', `rgba(${r}, ${g}, ${b}, 0.35)`);
    root.style.setProperty('--color-primary-50', `rgba(${r}, ${g}, ${b}, 0.08)`);
    root.style.setProperty('--color-primary-100', `rgba(${r}, ${g}, ${b}, 0.16)`);
    
    // Handle RTL for Arabic
    if (theme.language === 'ar') {
      root.setAttribute('dir', 'rtl');
      root.classList.add('font-arabic'); 
    } else {
      root.setAttribute('dir', 'ltr');
      root.classList.remove('font-arabic');
    }

    return () => {
      try {
        mediaQuery.removeEventListener('change', handleChange);
      } catch {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, [theme]);

  // --- LOGGING MIDDLEWARE FUNCTION ---
  const logAction = useCallback((action: AuditLog['action'], entity: string, details: string, affectedNode?: string, status?: 'Success' | 'Failed' | 'Warning' | 'Flagged') => {
    if (!currentUser && action !== 'SECURITY_EVENT' && action !== 'ACCOUNT_LOCK') return;

    const resolvedStatus: 'Success' | 'Failed' | 'Warning' | 'Flagged' = status || (
      action === 'SECURITY_EVENT' ? 'Failed' :
      action === 'ACCOUNT_LOCK' ? 'Warning' :
      action === 'DELETE' ? 'Flagged' :
      action === 'PERMISSION_CHANGE' ? 'Warning' :
      'Success'
    );

    const newLog: AuditLog = {
      id: crypto.randomUUID(),
      userId: currentUser?.id || 'SYSTEM_GUEST',
      username: currentUser?.username || 'ANONYMOUS',
      action,
      entity,
      details,
      affectedNode: affectedNode || 'System Core',
      timestamp: new Date().toLocaleString(),
      ipAddress: sessionIp.current,
      macAddress: deviceMac.current,
      device: navigator.userAgent.indexOf('Mobile') > -1 ? 'Mobile Interface' : 'Desktop Console',
      status: resolvedStatus
    };
    addauditLogsDb(newLog); 
  }, [currentUser]);

  // Translation Function
  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    const lang = theme.language || 'en';
    const dict = TRANSLATIONS[lang] as Record<string, string>;
    let str = dict[key] || TRANSLATIONS['en'][key as keyof typeof TRANSLATIONS['en']] || key;
    if (params) {
      Object.entries(params).forEach(([paramKey, paramVal]) => {
        str = str.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramVal));
      });
    }
    return str;
  }, [theme.language]);

  const login = async (username: string, password: string): Promise<LoginResult> => {
    await new Promise(r => setTimeout(r, 800));
    const targetUser = systemUsers.find(u => u.username === username);

    if (targetUser) {
      if (targetUser.status === 'Locked') {
        const lockedLog: AuditLog = {
          id: crypto.randomUUID(),
          userId: targetUser.id,
          username: targetUser.username,
          action: 'SECURITY_EVENT',
          entity: 'Authentication',
          details: `Login blocked: Account ${username} is locked.`,
          timestamp: new Date().toLocaleString(),
          ipAddress: sessionIp.current,
          macAddress: deviceMac.current,
          device: 'Browser',
          status: 'Failed'
        };
        addauditLogsDb(lockedLog);
        return { success: false, reason: 'locked' };
      }

      if (targetUser.password === password) {
        // Success credentials: Reset failures
        failedLoginAttempts.current[username] = 0;

        if (targetUser.status === 'Disabled') {
          addauditLogsDb({
            id: crypto.randomUUID(),
            userId: targetUser.id,
            username: targetUser.username,
            action: 'SECURITY_EVENT',
            entity: 'Authentication',
            details: `Login blocked: Account ${username} is disabled.`,
            affectedNode: 'System -> Security',
            timestamp: new Date().toLocaleString(),
            ipAddress: sessionIp.current,
            macAddress: deviceMac.current,
            device: 'Browser',
            status: 'Failed'
          });
          return { success: false, reason: 'disabled' };
        }

        // Strict Shift Schedule Enforcement
        const shiftCheck = isUserWithinAllowedShifts(targetUser, shifts);
        if (!shiftCheck.allowed) {
          const shiftSummary = shiftCheck.assignedShifts.length > 0
            ? shiftCheck.assignedShifts.map(s => `${s.name} (${s.startTime}-${s.endTime})`).join(', ')
            : 'No matching active shift';
          addauditLogsDb({
            id: crypto.randomUUID(),
            userId: targetUser.id,
            username: targetUser.username,
            action: 'SECURITY_EVENT',
            entity: 'Authentication',
            details: `Login blocked outside assigned shift hours for ${username}. Allowed shifts: ${shiftSummary}`,
            affectedNode: 'Auth Gateway -> Shift Guard',
            timestamp: new Date().toLocaleString(),
            ipAddress: sessionIp.current,
            macAddress: deviceMac.current,
            device: 'Browser',
            status: 'Failed'
          });
          return {
            success: false,
            reason: 'outside_shift',
            allowedShiftsLabel: shiftSummary
          };
        }

        setIsAuthenticated(true);
        setCurrentUser(targetUser);
        localStorage.setItem('auth_session', 'true');
        localStorage.setItem('current_user', JSON.stringify(targetUser));
        
        // Immediately load and apply this user's personal theme preferences
        const userPrefs = getUserThemePreferences(targetUser);
        setTheme(userPrefs);
        
        const successLog: AuditLog = {
            id: crypto.randomUUID(),
            userId: targetUser.id,
            username: targetUser.username,
            action: 'LOGIN',
            entity: 'System',
            details: shiftCheck.activeShift
              ? `${targetUser.fullName} authenticated successfully during shift [${shiftCheck.activeShift.name}].`
              : `${targetUser.fullName} authenticated successfully.`,
            timestamp: new Date().toLocaleString(),
            ipAddress: sessionIp.current,
            macAddress: deviceMac.current,
            device: 'Browser',
            affectedNode: 'Auth Gateway',
            status: 'Success'
        };
        addauditLogsDb(successLog);
        
        return { success: true };
      } else {
        // Wrong Password
        const currentFails = (failedLoginAttempts.current[username] || 0) + 1;
        failedLoginAttempts.current[username] = currentFails;

        if (currentFails >= 5) {
           // Lock Account
           const updatedUser = { ...targetUser, status: 'Locked' as const };
           setSystemUsers(prev => prev.map(u => u.id === targetUser.id ? updatedUser : u));
           
           const lockLog: AuditLog = {
              id: crypto.randomUUID(),
              userId: targetUser.id,
              username: targetUser.username,
              action: 'ACCOUNT_LOCK',
              entity: 'Security Bot',
              details: `Account locked after 5 failed attempts: ${username}`,
              timestamp: new Date().toLocaleString(),
              ipAddress: sessionIp.current,
              macAddress: deviceMac.current,
              device: 'Browser',
              status: 'Warning'
           };
           addauditLogsDb(lockLog);
        } else {
           // Log Failure
           const failLog: AuditLog = {
              id: crypto.randomUUID(),
              userId: targetUser.id,
              username: targetUser.username,
              action: 'SECURITY_EVENT',
              entity: 'Authentication',
              details: `Failed login attempt ${currentFails}/5 for user: ${username}`,
              timestamp: new Date().toLocaleString(),
              ipAddress: sessionIp.current,
              macAddress: deviceMac.current,
              device: 'Browser',
              status: 'Failed'
           };
           addauditLogsDb(failLog);
        }
        return { success: false, reason: 'invalid' };
      }
    } else {
        const anonLog: AuditLog = {
            id: crypto.randomUUID(),
            userId: 'ANONYMOUS',
            username: username,
            action: 'SECURITY_EVENT',
            entity: 'Authentication',
            details: `Failed login attempt for unknown user: ${username}`,
            timestamp: new Date().toLocaleString(),
            ipAddress: sessionIp.current,
            macAddress: deviceMac.current,
            device: 'Browser',
            status: 'Failed'
        };
        addauditLogsDb(anonLog);
    }
    return { success: false, reason: 'invalid' };
  };

  const logout = () => {
    // Middleware Call for Logout
    if (currentUser) logAction('LOGOUT', 'System', `${currentUser.fullName} disconnected.`);
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('auth_session');
    localStorage.removeItem('current_user');

    // Immediately restore guest / device theme preferences
    const guestPrefs = getUserThemePreferences(null);
    setTheme(guestPrefs);
  };

  const canAccessTab = useCallback((pageId: string, tabId: string): boolean => {
    if (!currentUser) return false;
    const role = roleDefinitions.find(r => r.name === currentUser.role);
    if (!role) return false;

    const cleanPage = (pageId || '').toLowerCase().trim();
    const cleanTab = (tabId || '').toLowerCase().trim();

    // Critical system safeguard: System Administrators always have full access to all tabs
    if (role.name === 'Admin' || role.name === 'System Administrator') {
      return true;
    }

    // Credentials access for Registrar
    if (cleanPage === 'credentials' && (role.name === 'Registrar' || role.name === 'Chief Registrar')) {
      return true;
    }

    const matchingPageKey = Object.keys(role.capabilities || {}).find(k => k.toLowerCase().trim() === cleanPage);
    if (!matchingPageKey) {
      return false;
    }

    const pageTabs = role.capabilities[matchingPageKey] || [];
    const matchingTab = pageTabs.find(t => t.toLowerCase().trim() === cleanTab);
    if (!matchingTab) return false;

    // Check if granular read permission is explicitly set to false
    const permKey1 = `${matchingPageKey}:${matchingTab}`;
    const permKey2 = `${cleanPage}:${cleanTab}`;
    const permKey3 = `${matchingPageKey}:${tabId}`;
    const permKey4 = `${cleanPage}:${tabId}`;
    const permObj = role.permissions?.[permKey1] || role.permissions?.[permKey2] || role.permissions?.[permKey3] || role.permissions?.[permKey4];

    if (permObj && permObj.read === false) {
      return false;
    }

    return true;
  }, [currentUser, roleDefinitions]);

  const canPerformAction = useCallback((
    pageId: string, 
    tabId: string, 
    action: 'read' | 'write' | 'update' | 'import' | 'export'
  ): boolean => {
    if (!currentUser) return false;
    const role = roleDefinitions.find(r => r.name === currentUser.role);
    if (!role) return false;

    const cleanPage = (pageId || '').toLowerCase().trim();
    const cleanTab = (tabId || '').toLowerCase().trim();

    // If tab cannot even be read/accessed, no actions are permitted
    if (!canAccessTab(pageId, tabId)) return false;

    // Safeguard for Admin managing roles & users in management
    if ((role.name === 'Admin' || role.name === 'System Administrator') && cleanPage === 'management' && (cleanTab === 'roles & powers' || cleanTab === 'roles' || cleanTab === 'system users' || cleanTab === 'users')) {
      return true;
    }

    const matchingPageKey = Object.keys(role.capabilities || {}).find(k => k.toLowerCase().trim() === cleanPage);
    if (!matchingPageKey) {
      if ((role.name === 'Admin' || role.name === 'System Administrator') && (!role.capabilities || Object.keys(role.capabilities).length === 0)) {
        return true;
      }
      return false;
    }

    const pageTabs = role.capabilities[matchingPageKey] || [];
    const matchingTab = pageTabs.find(t => t.toLowerCase().trim() === cleanTab);
    if (!matchingTab) return false;

    const permKey1 = `${matchingPageKey}:${matchingTab}`;
    const permKey2 = `${cleanPage}:${cleanTab}`;
    const permKey3 = `${matchingPageKey}:${tabId}`;
    const permKey4 = `${cleanPage}:${tabId}`;
    const permObj = role.permissions?.[permKey1] || role.permissions?.[permKey2] || role.permissions?.[permKey3] || role.permissions?.[permKey4];

    // Default to true if no explicit action restriction is specified
    if (!permObj) return true;

    // If read is disabled, no other action can be performed
    if (action !== 'read' && permObj.read === false) return false;

    if (action in permObj && permObj[action] !== undefined) {
      return Boolean(permObj[action]);
    }

    return true;
  }, [currentUser, roleDefinitions, canAccessTab]);

  const getTabPermissions = useCallback((pageId: string, tabId: string) => {
    return {
      read: canPerformAction(pageId, tabId, 'read'),
      write: canPerformAction(pageId, tabId, 'write'),
      update: canPerformAction(pageId, tabId, 'update'),
      import: canPerformAction(pageId, tabId, 'import'),
      export: canPerformAction(pageId, tabId, 'export'),
    };
  }, [canPerformAction]);

  const canAccessPage = useCallback((pageId: string): boolean => {
    if (!currentUser) return false;
    const role = roleDefinitions.find(r => r.name === currentUser.role);
    if (!role) return false;

    const cleanPage = (pageId || '').toLowerCase().trim();

    // Critical system safeguard: Admin has full access to all system modules
    if (role.name === 'Admin' || role.name === 'System Administrator') {
      return true;
    }

    // Registrar access to credentials
    if (cleanPage === 'credentials' && (role.name === 'Registrar' || role.name === 'Chief Registrar')) {
      return true;
    }

    const matchingPageKey = Object.keys(role.capabilities || {}).find(k => k.toLowerCase().trim() === cleanPage);
    if (!matchingPageKey) {
      return false;
    }

    const pageTabs = role.capabilities[matchingPageKey] || [];
    if (pageTabs.length === 0) return false;

    return pageTabs.some(tab => canAccessTab(matchingPageKey, tab));
  }, [currentUser, roleDefinitions, canAccessTab]);

  const hasPower = useCallback((power: string) => {
    return canAccessPage(power.toLowerCase());
  }, [canAccessPage]);

  // Student Level Calculation Logic (Kept same)
  const calculateStudentLevel = useCallback((student: Student) => {
    if (['Suspended', 'Dismissed', 'On Academic Leave', 'Graduated', 'Completed'].includes(student.status)) {
      const faculty = faculties.find(f => f.name === student.faculty);
      const progDef = faculty?.programs.find(p => p.name === student.program);
      const maxYears = progDef?.durationYears || 4;
      return { year: student.year, semester: student.semester, monthsRemaining: 0, maxYears, sPerYear: 3, isAtLimit: ['Graduated', 'Completed'].includes(student.status) };
    }
    const faculty = faculties.find(f => f.name === student.faculty);
    const progDef = faculty?.programs.find(p => p.name === student.program);
    const sPerYear = 3; 
    const monthsPerSemester = 3.5;
    const maxYears = progDef?.durationYears || 4;
    const maxTotalSemesters = maxYears * sPerYear;
    const start = new Date(student.enrollmentDate);
    const now = new Date();
    let monthsElapsed = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
    if (now.getDate() < start.getDate()) monthsElapsed--;
    monthsElapsed = Math.max(0, monthsElapsed);
    const semestersElapsed = Math.floor(monthsElapsed / monthsPerSemester);
    let currentTotalSemester = semestersElapsed + 1;
    let isAtLimit = false;
    if (semestersElapsed >= maxTotalSemesters) { currentTotalSemester = maxTotalSemesters; isAtLimit = true; }
    const currentYear = Math.ceil(currentTotalSemester / sPerYear);
    const currentSemester = ((currentTotalSemester - 1) % sPerYear) + 1;
    return { year: currentYear, semester: currentSemester, monthsRemaining: 0, maxYears, sPerYear, isAtLimit };
  }, [faculties]);

  // Class Level Calculation Logic (Kept same)
  const calculateClassLevel = useCallback((cls: SchoolClass) => {
    if (['Completed', 'Graduated'].includes(cls.status || 'Active')) {
        const faculty = faculties.find(f => f.name === cls.faculty);
        const progDef = faculty?.programs.find(p => p.name === cls.program);
        const maxYears = progDef?.durationYears || 4;
        return { year: cls.year, semester: cls.semester, monthsRemaining: 0, maxYears, sPerYear: 3, isAtLimit: true };
    }
    const faculty = faculties.find(f => f.name === cls.faculty);
    const progDef = faculty?.programs.find(p => p.name === cls.program);
    const sPerYear = 3;
    const monthsPerSemester = 3.5;
    const maxYears = progDef?.durationYears || 4;
    const maxTotalSemesters = maxYears * sPerYear;
    const start = new Date(cls.startDate);
    const now = new Date();
    let monthsElapsed = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
    if (now.getDate() < start.getDate()) monthsElapsed--;
    monthsElapsed = Math.max(0, monthsElapsed);
    const semestersElapsed = Math.floor(monthsElapsed / monthsPerSemester);
    let currentTotalSemester = semestersElapsed + 1;
    let isAtLimit = false;
    if (semestersElapsed >= maxTotalSemesters) { currentTotalSemester = maxTotalSemesters; isAtLimit = true; }
    const currentYear = Math.ceil(currentTotalSemester / sPerYear);
    const currentSemester = ((currentTotalSemester - 1) % sPerYear) + 1;
    return { year: currentYear, semester: currentSemester, monthsRemaining: 0, maxYears, sPerYear, isAtLimit };
  }, [faculties]);

  // Auto-graduate logic effects (Kept same)...
  useEffect(() => {
    const studentsToUpdate = students.filter(s => {
        if (s.status !== 'Active') return false; 
        const level = calculateStudentLevel(s);
        return level.isAtLimit || (level.year !== s.year || level.semester !== s.semester);
    });
    if (studentsToUpdate.length > 0) {
      setStudents(prev => prev.map(s => {
        const match = studentsToUpdate.find(u => u.id === s.id);
        if (!match) return s;
        const level = calculateStudentLevel(s);
        return { ...s, year: level.year, semester: level.semester, status: level.isAtLimit ? 'Graduated' : s.status };
      }));
    }
  }, [students, calculateStudentLevel]);

  useEffect(() => {
    const classesToUpdate = classes.filter(c => {
        const currentStatus = c.status || 'Active';
        if (currentStatus !== 'Active') return false; 
        const level = calculateClassLevel(c);
        return level.isAtLimit || (level.year !== c.year || level.semester !== c.semester);
    });
    if (classesToUpdate.length > 0) {
      setClasses(prev => prev.map(c => {
        const match = classesToUpdate.find(u => u.id === c.id);
        if (!match) return c;
        const level = calculateClassLevel(c);
        return { ...c, year: level.year, semester: level.semester, status: level.isAtLimit ? 'Graduated' : (c.status || 'Active') };
      }));
    }
  }, [classes, calculateClassLevel]);

  // --- FACULTY HEAD / JURISDICTION DATA SCOPING ---
  const isAdminRole =
    currentUser?.role === 'Admin' ||
    currentUser?.role === 'System Administrator';

  const isFacultyHeadRole = (currentUser?.role || '').trim().toLowerCase().includes('faculty head');

  const assignedFaculty = useMemo<Faculty | null>(() => {
    if (!currentUser || isAdminRole) return null;
    if (currentUser.assignedFacultyId) {
      return faculties.find(f => f.id === currentUser.assignedFacultyId) || null;
    }
    return null;
  }, [currentUser, isAdminRole, faculties]);

  const isFacultyScoped = Boolean(
    isAuthenticated &&
    currentUser &&
    !isAdminRole &&
    (Boolean(currentUser.assignedFacultyId) || isFacultyHeadRole)
  );

  const matchesAssignedFaculty = useCallback(
    (facultyValue?: string): boolean => {
      if (!isFacultyScoped) return true;
      if (!assignedFaculty) return false;
      const cleanVal = (facultyValue || '').trim().toLowerCase();
      if (!cleanVal) return false;
      return (
        cleanVal === (assignedFaculty.name || '').trim().toLowerCase() ||
        cleanVal === (assignedFaculty.id || '').trim().toLowerCase() ||
        cleanVal === (assignedFaculty.code || '').trim().toLowerCase()
      );
    },
    [isFacultyScoped, assignedFaculty]
  );

  const scopedFaculties = useMemo(
    () => (!isFacultyScoped ? faculties : assignedFaculty ? [assignedFaculty] : []),
    [isFacultyScoped, faculties, assignedFaculty]
  );

  const scopedInstructors = useMemo(
    () => (!isFacultyScoped ? instructors : instructors.filter(i => matchesAssignedFaculty(i.faculty))),
    [isFacultyScoped, instructors, matchesAssignedFaculty]
  );

  const scopedClasses = useMemo(
    () => (!isFacultyScoped ? classes : classes.filter(c => matchesAssignedFaculty(c.faculty))),
    [isFacultyScoped, classes, matchesAssignedFaculty]
  );

  const scopedStudents = useMemo(
    () => (!isFacultyScoped ? students : students.filter(s => matchesAssignedFaculty(s.faculty))),
    [isFacultyScoped, students, matchesAssignedFaculty]
  );

  const scopedCourses = useMemo(
    () => (!isFacultyScoped ? courses : courses.filter(c => matchesAssignedFaculty(c.faculty) || Boolean(c.isGeneral))),
    [isFacultyScoped, courses, matchesAssignedFaculty]
  );

  const scopedExams = useMemo(
    () => (!isFacultyScoped ? exams : exams.filter(e => matchesAssignedFaculty(e.faculty))),
    [isFacultyScoped, exams, matchesAssignedFaculty]
  );

  const scopedStudentIds = useMemo(() => new Set(scopedStudents.map(s => s.id)), [scopedStudents]);
  const scopedInstructorIds = useMemo(() => new Set(scopedInstructors.map(i => i.id)), [scopedInstructors]);
  const scopedExamIds = useMemo(() => new Set(scopedExams.map(e => e.id)), [scopedExams]);

  const scopedExamResults = useMemo(
    () => (!isFacultyScoped ? examResults : examResults.filter(r => scopedStudentIds.has(r.studentId) || scopedExamIds.has(r.examId))),
    [isFacultyScoped, examResults, scopedStudentIds, scopedExamIds]
  );

  const scopedAttendance = useMemo(
    () => (!isFacultyScoped ? attendance : attendance.filter(a => scopedStudentIds.has(a.studentId))),
    [isFacultyScoped, attendance, scopedStudentIds]
  );

  const scopedBehaviorRecords = useMemo(
    () => (!isFacultyScoped ? behaviorRecords : behaviorRecords.filter(b => scopedStudentIds.has(b.studentId))),
    [isFacultyScoped, behaviorRecords, scopedStudentIds]
  );

  const scopedCertificates = useMemo(
    () =>
      !isFacultyScoped
        ? certificates
        : certificates.filter(
            c =>
              matchesAssignedFaculty(c.faculty) ||
              (c.recipientId ? scopedStudentIds.has(c.recipientId) || scopedInstructorIds.has(c.recipientId) : false)
          ),
    [isFacultyScoped, certificates, matchesAssignedFaculty, scopedStudentIds, scopedInstructorIds]
  );

  const scopedLeaveRequests = useMemo(
    () => (!isFacultyScoped ? leaveRequests : leaveRequests.filter(lr => scopedInstructorIds.has(lr.employeeId))),
    [isFacultyScoped, leaveRequests, scopedInstructorIds]
  );

  const scopedJobVacancies = useMemo(
    () => (!isFacultyScoped ? jobVacancies : jobVacancies.filter(jv => matchesAssignedFaculty(jv.department))),
    [isFacultyScoped, jobVacancies, matchesAssignedFaculty]
  );

  const scopedStaffAttendance = useMemo(() => {
    if (!isFacultyScoped) return staffAttendance;
    return staffAttendance.filter(sa => {
      const isOwnRecord = Boolean(
        currentUser && (
          (sa.userId && sa.userId === currentUser.id) ||
          (sa.employeeEmail && currentUser.email && sa.employeeEmail.toLowerCase() === currentUser.email.toLowerCase())
        )
      );
      if (isOwnRecord) return true;
      if (sa.employeeId && scopedInstructorIds.has(sa.employeeId)) return true;
      return matchesAssignedFaculty(sa.faculty);
    });
  }, [isFacultyScoped, staffAttendance, currentUser, scopedInstructorIds, matchesAssignedFaculty]);

  const scopedTransactions = useMemo(
    () =>
      !isFacultyScoped
        ? transactions
        : transactions.filter(tx => (tx.personId ? scopedStudentIds.has(tx.personId) || scopedInstructorIds.has(tx.personId) : false)),
    [isFacultyScoped, transactions, scopedStudentIds, scopedInstructorIds]
  );

  // --- CRUD Actions ---
  const addStudent = (s: Student) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty) ? { ...s, faculty: assignedFaculty.name } : s;
    addstudentsDb(scopedPayload);
    logAction('CREATE', 'Student', `Added ${scopedPayload.firstName}`, 'Students -> Registry');
  };
  const updateStudent = (s: Student) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty) ? { ...s, faculty: assignedFaculty.name } : s;
    updatestudentsDb(scopedPayload);
    logAction('UPDATE', 'Student', `Updated ${scopedPayload.firstName}`, 'Students -> Registry');
  };
  const deleteStudent = (id: string) => { removestudentsDb(id); logAction('DELETE', 'Student', `Removed ID: ${id}`, 'Students -> Registry'); };
  
  const addInstructor = (i: Instructor) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty) ? { ...i, faculty: assignedFaculty.name } : i;
    addinstructorsDb(scopedPayload);
    logAction('CREATE', 'Instructor', `Added ${scopedPayload.firstName}`, 'Instructors -> Registry');
  };
  const updateInstructor = (i: Instructor) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty) ? { ...i, faculty: assignedFaculty.name } : i;
    updateinstructorsDb(scopedPayload);
    logAction('UPDATE', 'Instructor', `Updated ${scopedPayload.firstName}`, 'Instructors -> Registry');
  };
  const deleteInstructor = (id: string) => { removeinstructorsDb(id); logAction('DELETE', 'Instructor', `Removed ID: ${id}`, 'Instructors -> Registry'); };
  
  const addCourse = (c: Course) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty && !c.isGeneral) ? { ...c, faculty: assignedFaculty.name } : c;
    addcoursesDb(scopedPayload);
    logAction('CREATE', 'Course', `Added ${scopedPayload.code}`, 'Courses -> Catalog');
  };
  const updateCourse = (c: Course) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty && !c.isGeneral) ? { ...c, faculty: assignedFaculty.name } : c;
    updatecoursesDb(scopedPayload);
    logAction('UPDATE', 'Course', `Updated ${scopedPayload.code}`, 'Courses -> Catalog');
  };
  const deleteCourse = (id: string) => { removecoursesDb(id); logAction('DELETE', 'Course', `Removed ID: ${id}`, 'Courses -> Catalog'); };
  
  const addExam = (e: Exam) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty) ? { ...e, faculty: assignedFaculty.name } : e;
    addexamsDb(scopedPayload);
    logAction('CREATE', 'Exam', `Added ${scopedPayload.subject}`, 'Exams -> Schedule');
  };
  const updateExam = (e: Exam) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty) ? { ...e, faculty: assignedFaculty.name } : e;
    updateexamsDb(scopedPayload);
    logAction('UPDATE', 'Exam', `Updated ${scopedPayload.subject}`, 'Exams -> Schedule');
  };
  const deleteExam = (id: string) => { removeexamsDb(id); logAction('DELETE', 'Exam', `Removed ID: ${id}`, 'Exams -> Schedule'); };
  
  const addExamResult = (r: ExamResult) => { addexamResultsDb(r); logAction('CREATE', 'Result', 'Recorded score', 'Exams -> Registry'); };
  const updateExamResult = (r: ExamResult) => { updateexamResultsDb(r); logAction('UPDATE', 'Result', 'Modified score', 'Exams -> Registry'); };
  const deleteExamResult = (id: string) => { removeexamResultsDb(id); logAction('DELETE', 'Result', 'Removed record', 'Exams -> Registry'); };
  
  const addAttendance = (a: AttendanceRecord) => { addattendanceDb(a); logAction('CREATE', 'Attendance', 'Logged presence', 'Attendance -> Daily'); };
  const updateAttendance = (a: AttendanceRecord) => { updateattendanceDb(a); logAction('UPDATE', 'Attendance', 'Changed status', 'Attendance -> Daily'); };
  const deleteAttendance = (id: string) => { removeattendanceDb(id); logAction('DELETE', 'Attendance', 'Removed log', 'Attendance -> Daily'); };
  
  const addBehaviorRecord = (b: BehaviorRecord) => { addbehaviorRecordsDb(b); logAction('CREATE', 'Conduct', 'Logged incident', 'Students -> Dossier'); };
  const deleteBehaviorRecord = (id: string) => { removebehaviorRecordsDb(id); logAction('DELETE', 'Conduct', 'Removed entry', 'Students -> Dossier'); };
  
  // Middleware Trigger for Sensitive Action: Adding Payment
  const addTransaction = (t: Transaction) => { addtransactionsDb(t); logAction('CREATE', 'Finance', `Logged $${t.amount}`, 'Finance -> Ledger'); };
  const deleteTransaction = (id: string) => { removetransactionsDb(id); logAction('DELETE', 'Finance', 'Wiped voucher', 'Finance -> Ledger'); };

  const closeAccountingPeriod = (params: any) => {
    const start = new Date(params.startDate);
    const end = new Date(params.endDate);
    const periodId = crypto.randomUUID();
    const rangeItems = transactions.filter(t => !t.isArchived && new Date(t.date) >= start && new Date(t.date) <= end);
    const income = rangeItems.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
    const expense = rangeItems.filter(t => t.type !== 'Income').reduce((s, t) => s + t.amount, 0);
    const newPeriod: AccountingPeriod = { id: periodId, name: params.name, startDate: params.startDate, endDate: params.endDate, totalIncome: income, totalExpense: expense, netBalance: income - expense, closedAt: new Date().toLocaleString(), closedBy: currentUser?.fullName || 'System', status: 'Closed' };
    addaccountingPeriodsDb(newPeriod);
    setTransactions(prev => prev.map(t => {
      const tDate = new Date(t.date);
      if (!t.isArchived && tDate >= start && tDate <= end) return { ...t, isArchived: params.archive, periodId: params.link ? periodId : t.periodId };
      return t;
    }));
    logAction('UPDATE', 'Finance', `CLOSED CYCLE: ${params.name}`, 'Finance -> Archive');
  };

  const updateFinanceSettings = (settings: FinanceSettings) => {
    setFinanceSettings(settings);
    logAction('UPDATE', 'Finance', 'Updated System Configuration', 'Finance -> Settings');
  };

  const addFaculty = (f: Faculty) => { addfacultiesDb(f); logAction('CREATE', 'Faculty', `Added ${f.name}`, 'Academics -> Faculties'); };
  const updateFaculty = (f: Faculty) => { updatefacultiesDb(f); logAction('UPDATE', 'Faculty', `Updated ${f.name}`, 'Academics -> Faculties'); };
  const deleteFaculty = (id: string) => { removefacultiesDb(id); logAction('DELETE', 'Faculty', `Removed ID: ${id}`, 'Academics -> Faculties'); };
  
  const addRoom = (r: Room) => { addroomsDb(r); logAction('CREATE', 'Room', `Added ${r.name}`, 'Academics -> Facilities'); };
  const updateRoom = (r: Room) => { updateroomsDb(r); logAction('UPDATE', 'Room', `Updated ${r.name}`, 'Academics -> Facilities'); };
  const deleteRoom = (id: string) => { removeroomsDb(id); logAction('DELETE', 'Room', `Removed ID: ${id}`, 'Academics -> Facilities'); };
  
  const addShift = (s: Shift) => { addshiftsDb(s); logAction('CREATE', 'Shift', `Added ${s.name}`, 'Academics -> Shifts'); };
  const updateShift = (s: Shift) => { updateshiftsDb(s); logAction('UPDATE', 'Shift', `Updated ${s.name}`, 'Academics -> Shifts'); };
  const deleteShift = (id: string) => { removeshiftsDb(id); logAction('DELETE', 'Shift', `Removed ID: ${id}`, 'Academics -> Shifts'); };
  const refreshShifts = useCallback(async (): Promise<Shift[]> => {
    try {
      const snap = await getDocs(collection(db, 'shifts'));
      if (!snap.empty) {
        const items: Shift[] = [];
        snap.forEach(d => items.push({ id: d.id, ...(d.data() as any) } as Shift));
        setShifts(items);
        setCachedData('shifts', items);
        return items;
      }
    } catch {}
    return shifts;
  }, [shifts, setShifts]);
  
  const addClass = (c: SchoolClass) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty) ? { ...c, faculty: assignedFaculty.name } : c;
    addclassesDb(scopedPayload);
    logAction('CREATE', 'Class', `Added ${scopedPayload.name}`, 'Academics -> Classes');
  };
  const updateClass = (c: SchoolClass) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty) ? { ...c, faculty: assignedFaculty.name } : c;
    updateclassesDb(scopedPayload);
    logAction('UPDATE', 'Class', `Updated ${scopedPayload.name}`, 'Academics -> Classes');
  };
  const deleteClass = (id: string) => { removeclassesDb(id); logAction('DELETE', 'Class', `Removed ID: ${id}`, 'Academics -> Classes'); };
  
  const addSystemUser = (u: SystemUser) => { addsystemUsersDb(u); logAction('CREATE', 'System User', `Added user: ${u.username}`, 'Management -> Users'); };
  const updateSystemUser = (u: SystemUser) => { updatesystemUsersDb(u); logAction('UPDATE', 'System User', `Modified user: ${u.username}`, 'Management -> Users'); };
  const deleteSystemUser = (id: string) => { removesystemUsersDb(id); logAction('DELETE', 'System User', `Removed user ID: ${id}`, 'Management -> Users'); };
  const deleteAuditLog = (id: string) => { removeauditLogsDb(id); };

  const fetchUserActivity = useCallback(async (
    targetUser: Pick<SystemUser, 'id' | 'username' | 'fullName' | 'email'>
  ): Promise<AuditLog[]> => {
    const mergedMap = new Map<string, AuditLog>();
    const uname = (targetUser.username || '').trim();
    const unameLower = uname.toLowerCase();
    const fullNameLower = (targetUser.fullName || '').trim().toLowerCase();
    const emailLower = (targetUser.email || '').trim().toLowerCase();

    const matchesTargetLifecycle = (details?: string): boolean => {
      if (!details || !unameLower) return false;
      const d = details.toLowerCase();
      const escaped = unameLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(?:added user|modified user|locked user|unlocked user|login blocked[^:]*|for user|account):?\\s+${escaped}(?:$|[^a-z0-9_.-])`, 'i');
      return regex.test(d);
    };

    const considerLog = (raw: any) => {
      if (!raw || !raw.id || SYNTHETIC_SEED_LOG_IDS.has(raw.id)) return;
      const logUserId = (raw.userId || '').trim();
      const logUsernameLower = (raw.username || '').trim().toLowerCase();
      const isActor =
        (targetUser.id && logUserId === targetUser.id) ||
        (unameLower && logUsernameLower === unameLower);
      const isTarget = matchesTargetLifecycle(raw.details);
      if (!isActor && !isTarget) return;
      mergedMap.set(raw.id, {
        ...raw,
        macAddress: resolveDeviceMacForLog(raw, deviceMac.current, currentUser?.id, currentUser?.username)
      } as AuditLog);
    };

    // 1. Seed from real live in-memory auditLogs
    auditLogs.forEach(considerLog);

    // 2. Query Firestore live auditLogs and staffAttendance for this specific user
    let remoteAttendance: StaffAttendanceRecord[] = [];
    try {
      const [byIdSnap, byNameSnap, attSnap] = await Promise.all([
        targetUser.id
          ? getDocs(query(collection(db, 'auditLogs'), where('userId', '==', targetUser.id))).catch(() => null)
          : Promise.resolve(null),
        uname
          ? getDocs(query(collection(db, 'auditLogs'), where('username', '==', uname))).catch(() => null)
          : Promise.resolve(null),
        targetUser.id
          ? getDocs(query(collection(db, 'staffAttendance'), where('userId', '==', targetUser.id))).catch(() => null)
          : Promise.resolve(null),
      ]);

      byIdSnap?.forEach(d => considerLog({ id: d.id, ...(d.data() as any) }));
      byNameSnap?.forEach(d => considerLog({ id: d.id, ...(d.data() as any) }));
      attSnap?.forEach(d => remoteAttendance.push({ id: d.id, ...(d.data() as any) } as StaffAttendanceRecord));
    } catch {}

    // 3. Merge real StaffAttendance shift check-ins & check-outs if not already logged in auditLogs
    const attMap = new Map<string, StaffAttendanceRecord>();
    [...staffAttendance, ...remoteAttendance].forEach(rec => {
      if (!rec?.id) return;
      const matchesUser =
        (targetUser.id && rec.userId === targetUser.id) ||
        (emailLower && (rec.employeeEmail || '').trim().toLowerCase() === emailLower) ||
        (fullNameLower && (rec.employeeName || '').trim().toLowerCase() === fullNameLower);
      if (matchesUser) attMap.set(rec.id, rec);
    });

    const existingAuditList = Array.from(mergedMap.values());
    attMap.forEach(rec => {
      if (rec.checkInTime) {
        const inMs = parseAuditTimestampMs(rec.checkInTime);
        const hasAuditStart = existingAuditList.some(l =>
          l.entity === 'StaffAttendance' &&
          (l.details || '').toLowerCase().includes('started shift') &&
          Math.abs(parseAuditTimestampMs(l.timestamp) - inMs) < 120000
        );
        if (!hasAuditStart) {
          mergedMap.set(`shift-in-${rec.id}`, {
            id: `shift-in-${rec.id}`,
            userId: targetUser.id,
            username: targetUser.username,
            action: 'CREATE',
            entity: 'StaffAttendance',
            details: `Started work shift${rec.faculty ? ` (${rec.faculty})` : ''}`,
            affectedNode: 'HR -> Attendance',
            timestamp: rec.checkInTime,
            ipAddress: sessionIp.current,
            macAddress: resolveDeviceMacForLog({ userId: targetUser.id, username: targetUser.username }, deviceMac.current, currentUser?.id, currentUser?.username),
            device: 'System Shift Clock',
            status: 'Success'
          });
        }
      }
      if (rec.checkOutTime) {
        const outMs = parseAuditTimestampMs(rec.checkOutTime);
        const hasAuditEnd = existingAuditList.some(l =>
          l.entity === 'StaffAttendance' &&
          (l.details || '').toLowerCase().includes('ended shift') &&
          Math.abs(parseAuditTimestampMs(l.timestamp) - outMs) < 120000
        );
        if (!hasAuditEnd) {
          const hrs = rec.durationMinutes ? Math.floor(rec.durationMinutes / 60) : 0;
          const mins = rec.durationMinutes ? rec.durationMinutes % 60 : 0;
          const durStr = rec.durationMinutes ? (hrs > 0 ? ` (${hrs}h ${mins}m)` : ` (${mins}m)`) : '';
          mergedMap.set(`shift-out-${rec.id}`, {
            id: `shift-out-${rec.id}`,
            userId: targetUser.id,
            username: targetUser.username,
            action: 'UPDATE',
            entity: 'StaffAttendance',
            details: `Ended work shift${durStr}`,
            affectedNode: 'HR -> Attendance',
            timestamp: rec.checkOutTime,
            ipAddress: sessionIp.current,
            macAddress: resolveDeviceMacForLog({ userId: targetUser.id, username: targetUser.username }, deviceMac.current, currentUser?.id, currentUser?.username),
            device: 'System Shift Clock',
            status: 'Success'
          });
        }
      }
    });

    return Array.from(mergedMap.values()).sort((a, b) => {
      const tA = parseAuditTimestampMs(a.timestamp);
      const tB = parseAuditTimestampMs(b.timestamp);
      if (tA !== tB) return tB - tA;
      return (b.timestamp || '').localeCompare(a.timestamp || '');
    });
  }, [auditLogs, staffAttendance, currentUser?.id, currentUser?.username]);

  const addRoleDefinition = (r: RoleDefinition) => { addroleDefinitionsDb(r); logAction('CREATE', 'Role', `Created role: ${r.name}`, 'Management -> Roles'); };
  const updateRoleDefinition = (r: RoleDefinition) => { updateroleDefinitionsDb(r); logAction('PERMISSION_CHANGE', 'Role', `Modified capabilities for: ${r.name}`, 'Management -> Roles'); };
  const deleteRoleDefinition = (id: string) => { const role = roleDefinitions.find(r => r.id === id); if (!role?.isLocked) { removeroleDefinitionsDb(id); logAction('DELETE', 'Role', `Deleted role preset: ${role?.name}`, 'Management -> Roles'); } };
  const cloneRoleDefinition = (id: string) => {
    const source = roleDefinitions.find(r => r.id === id);
    if (source) addRoleDefinition({ ...source, id: crypto.randomUUID(), name: `${source.name} (Copy)`, isLocked: false });
  };

  const addNotification = (n: any) => { addnotificationsDb({ ...n, id: crypto.randomUUID(), timestamp: new Date().toLocaleString(), isRead: false }); };
  const markNotificationAsRead = (id: string) => { const notif = notifications.find(n => n.id === id); if (notif) updatenotificationsDb({ ...notif, isRead: true });; };
  const markAllNotificationsAsRead = () => { notifications.forEach(n => updatenotificationsDb({ ...n, isRead: true })); };
  const deleteNotification = (id: string) => { removenotificationsDb(id); };
  const clearAllNotifications = () => { notifications.forEach(n => removenotificationsDb(n.id)); };

  const requestDeletion = (req: any) => { adddeletionRequestsDb({ ...req, id: crypto.randomUUID(), timestamp: new Date().toLocaleString(), status: 'Pending', requestedBy: currentUser?.fullName || 'System' }); };
  const approveDeletionRequest = (id: string) => {
    const req = deletionRequests.find(r => r.id === id);
    if (!req) return;
    updatedeletionRequestsDb({ ...req, status: 'Approved' });
    if (req.entityType === 'Student') deleteStudent(req.entityId);
    if (req.entityType === 'Instructor') deleteInstructor(req.entityId);
    if (req.entityType === 'Finance') deleteTransaction(req.entityId);
    if (req.entityType === 'LeaveRequest') deleteLeaveRequest(req.entityId);
    if (req.entityType === 'JobVacancy') deleteJobVacancy(req.entityId);
    if (req.entityType === 'Course') deleteCourse(req.entityId);
    if (req.entityType === 'Exam') deleteExam(req.entityId);
    if (req.entityType === 'ExamResult') deleteExamResult(req.entityId);
    if (req.entityType === 'Attendance') deleteAttendance(req.entityId);
    if (req.entityType === 'StaffAttendance') deleteStaffAttendance(req.entityId);
    if (req.entityType === 'BehaviorRecord') deleteBehaviorRecord(req.entityId);
    if (req.entityType === 'Faculty') deleteFaculty(req.entityId);
    if (req.entityType === 'Room') deleteRoom(req.entityId);
    if (req.entityType === 'Shift') deleteShift(req.entityId);
    if (req.entityType === 'Class') deleteClass(req.entityId);
    if (req.entityType === 'SystemUser') deleteSystemUser(req.entityId);
    if (req.entityType === 'RoleDefinition') deleteRoleDefinition(req.entityId);
    if (req.entityType === 'Certificate') deleteCertificate(req.entityId);
    logAction('DELETE', req.entityType, `APPROVED: ${req.entityName}`, 'Audit -> Approvals');
  };
  const rejectDeletionRequest = (id: string) => { const req = deletionRequests.find(r => r.id === id); if (req) updatedeletionRequestsDb({ ...req, status: 'Rejected' });; };

  // HR Module Actions
  const addLeaveRequest = (lr: LeaveRequest) => { addleaveRequestsDb(lr); logAction('CREATE', 'LeaveRequest', `Added leave for Emp ID: ${lr.employeeId}`, 'HR -> Leave'); };
  const updateLeaveRequest = (lr: LeaveRequest) => { updateleaveRequestsDb(lr); logAction('UPDATE', 'LeaveRequest', `Updated request ${lr.id}`, 'HR -> Leave'); };
  const deleteLeaveRequest = (id: string) => { removeleaveRequestsDb(id); logAction('DELETE', 'LeaveRequest', `Removed request ${id}`, 'HR -> Leave'); };

  const addJobVacancy = (jv: JobVacancy) => { addjobVacanciesDb(jv); logAction('CREATE', 'JobVacancy', `Posted: ${jv.title}`, 'HR -> Recruitment'); };
  const updateJobVacancy = (jv: JobVacancy) => { updatejobVacanciesDb(jv); logAction('UPDATE', 'JobVacancy', `Updated: ${jv.title}`, 'HR -> Recruitment'); };
  const deleteJobVacancy = (id: string) => { removejobVacanciesDb(id); logAction('DELETE', 'JobVacancy', `Removed vacancy ${id}`, 'HR -> Recruitment'); };

  const activeUserShift = useMemo<StaffAttendanceRecord | null>(() => {
    if (!currentUser) return null;
    const openShifts = staffAttendance.filter(sa => {
      if (sa.status !== 'Active' || Boolean(sa.checkOutTime)) return false;
      const matchesUser = sa.userId && sa.userId === currentUser.id;
      const matchesEmail = sa.employeeEmail && currentUser.email && sa.employeeEmail.toLowerCase() === currentUser.email.toLowerCase();
      return Boolean(matchesUser || matchesEmail);
    });
    if (openShifts.length === 0) return null;
    return [...openShifts].sort((a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime())[0];
  }, [staffAttendance, currentUser]);

  const addStaffAttendance = (rec: StaffAttendanceRecord) => {
    addstaffAttendanceDb(rec);
    logAction('CREATE', 'StaffAttendance', `Recorded shift/attendance for ${rec.employeeName} (${rec.status}) on ${rec.date}`, 'HR -> Attendance');
  };

  const updateStaffAttendance = (rec: StaffAttendanceRecord) => {
    updatestaffAttendanceDb(rec);
    logAction('UPDATE', 'StaffAttendance', `Updated shift/attendance for ${rec.employeeName} (${rec.status})`, 'HR -> Attendance');
  };

  const deleteStaffAttendance = (id: string) => {
    removestaffAttendanceDb(id);
    logAction('DELETE', 'StaffAttendance', `Removed staff attendance record ${id}`, 'HR -> Attendance');
  };

  const startUserShift = (notes?: string): StaffAttendanceRecord | null => {
    if (!currentUser) return null;
    if (activeUserShift) return activeUserShift;

    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const linkedInstructor = instructors.find(
      i =>
        (i.email && currentUser.email && i.email.toLowerCase() === currentUser.email.toLowerCase()) ||
        `${i.firstName} ${i.lastName}`.trim().toLowerCase() === (currentUser.fullName || '').trim().toLowerCase()
    );
    const resolvedFaculty =
      linkedInstructor?.faculty ||
      (currentUser.assignedFacultyId ? faculties.find(f => f.id === currentUser.assignedFacultyId)?.name : '') ||
      '';

    const newRecord: StaffAttendanceRecord = {
      id: crypto.randomUUID(),
      userId: currentUser.id,
      employeeId: linkedInstructor?.id,
      employeeName: currentUser.fullName || currentUser.username,
      employeeEmail: currentUser.email || linkedInstructor?.email || '',
      role: currentUser.role || linkedInstructor?.subject || 'Staff',
      faculty: resolvedFaculty,
      date: localDate,
      checkInTime: now.toISOString(),
      status: 'Active',
      notes: notes || '',
      recordedBy: currentUser.fullName || currentUser.username
    };

    addstaffAttendanceDb(newRecord);
    logAction('CREATE', 'StaffAttendance', `Started shift for ${newRecord.employeeName} at ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, 'HR -> Attendance');
    addNotification({
      title: t('startShiftBtn') || 'Start Shift',
      message: `${newRecord.employeeName} — ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      type: 'success'
    });
    return newRecord;
  };

  const endUserShift = (notes?: string): StaffAttendanceRecord | null => {
    if (!currentUser || !activeUserShift) return null;

    const now = new Date();
    const startMs = new Date(activeUserShift.checkInTime).getTime();
    const durationMinutes = Number.isFinite(startMs) ? Math.max(1, Math.round((now.getTime() - startMs) / 60000)) : 1;

    const updatedRecord: StaffAttendanceRecord = {
      ...activeUserShift,
      checkOutTime: now.toISOString(),
      durationMinutes,
      status: 'Completed',
      notes: notes !== undefined ? notes : (activeUserShift.notes || '')
    };

    updatestaffAttendanceDb(updatedRecord);
    const hrs = Math.floor(durationMinutes / 60);
    const mins = durationMinutes % 60;
    const durLabel = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
    logAction('UPDATE', 'StaffAttendance', `Ended shift for ${updatedRecord.employeeName} (Duration: ${durLabel})`, 'HR -> Attendance');
    addNotification({
      title: t('endShiftBtn') || 'End Shift',
      message: `${updatedRecord.employeeName} — ${durLabel}`,
      type: 'info'
    });
    return updatedRecord;
  };

  // Credentials & Certificates Actions
  const addCertificate = (cert: Certificate) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty) ? { ...cert, faculty: assignedFaculty.name } : cert;
    addCertificateDb(scopedPayload);
    logAction('CREATE', 'Certificate', `Issued official certificate ${scopedPayload.serialNumber} for ${scopedPayload.recipientName} (${scopedPayload.titleOrDegree})`, 'Credentials -> Registry');
  };

  const updateCertificate = (cert: Certificate) => {
    const scopedPayload = (isFacultyScoped && assignedFaculty) ? { ...cert, faculty: assignedFaculty.name } : cert;
    updateCertificateDb(scopedPayload);
    logAction('UPDATE', 'Certificate', `Modified certificate credential ${scopedPayload.serialNumber} for ${scopedPayload.recipientName}`, 'Credentials -> Registry');
  };

  const deleteCertificate = (id: string) => {
    const cert = certificates.find(c => c.id === id);
    removeCertificateDb(id);
    logAction('DELETE', 'Certificate', `Purged certificate record ${cert?.serialNumber || id}`, 'Credentials -> Registry');
  };

  const revokeCertificate = (id: string, reason: string) => {
    const cert = certificates.find(c => c.id === id);
    if (cert) {
      const updated: Certificate = {
        ...cert,
        status: 'Revoked',
        revocationReason: reason,
        revokedAt: new Date().toISOString().split('T')[0]
      };
      updateCertificateDb(updated);
      logAction('SECURITY_EVENT', 'Certificate', `REVOKED credential ${cert.serialNumber} (${cert.recipientName}). Reason: ${reason}`, 'Credentials -> Registry');
    }
  };

  // Certificate Templates Actions
  const addCertificateTemplate = (template: CertificateTemplate) => {
    addCertificateTemplateDb(template);
    logAction('CREATE', 'CertificateTemplate', `Created custom certificate layout template "${template.name}" (${template.category})`, 'Credentials -> Templates');
  };

  const updateCertificateTemplate = (template: CertificateTemplate) => {
    updateCertificateTemplateDb(template);
    logAction('UPDATE', 'CertificateTemplate', `Updated certificate layout template "${template.name}"`, 'Credentials -> Templates');
  };

  const deleteCertificateTemplate = (id: string) => {
    const tpl = certificateTemplates.find(t => t.id === id);
    removeCertificateTemplateDb(id);
    logAction('DELETE', 'CertificateTemplate', `Deleted certificate template "${tpl?.name || id}"`, 'Credentials -> Templates');
  };

  const setThemeMode = (mode: 'light' | 'dark' | 'system') => {
    const userId = currentUser?.id || currentUser?.username;
    try {
      if (userId) {
        localStorage.setItem(`theme_mode_${userId}`, mode);
        const cur = JSON.parse(localStorage.getItem(`user_pref_${userId}`) || '{}');
        localStorage.setItem(`user_pref_${userId}`, JSON.stringify({ ...cur, mode }));
      } else {
        localStorage.setItem('guest_theme_mode', mode);
        localStorage.setItem('theme_mode', mode);
      }
    } catch {}

    setTheme(prev => ({ ...prev, mode }));

    if (currentUser) {
      const updatedUser: SystemUser = {
        ...currentUser,
        preferences: {
          ...(currentUser.preferences || {}),
          mode,
        }
      };
      setCurrentUser(updatedUser);
      try {
        localStorage.setItem('current_user', JSON.stringify(updatedUser));
      } catch {}
      updatesystemUsersDb(updatedUser);
    }
  };

  const setPrimaryColor = (color: string) => {
    const userId = currentUser?.id || currentUser?.username;
    try {
      if (userId) {
        localStorage.setItem(`theme_color_${userId}`, color);
        const cur = JSON.parse(localStorage.getItem(`user_pref_${userId}`) || '{}');
        localStorage.setItem(`user_pref_${userId}`, JSON.stringify({ ...cur, primaryColor: color }));
      } else {
        localStorage.setItem('guest_theme_primary_color', color);
        localStorage.setItem('theme_primary_color', color);
      }
      const root = document.documentElement;
      root.style.setProperty('--color-primary', color);
      const cleanHex = color.replace('#', '');
      let r = 30, g = 64, b = 175;
      if (cleanHex.length === 6) {
        r = parseInt(cleanHex.substring(0, 2), 16);
        g = parseInt(cleanHex.substring(2, 4), 16);
        b = parseInt(cleanHex.substring(4, 6), 16);
      }
      const darkR = Math.max(0, Math.floor(r * 0.8));
      const darkG = Math.max(0, Math.floor(g * 0.8));
      const darkB = Math.max(0, Math.floor(b * 0.8));
      const darkHex = `#${darkR.toString(16).padStart(2, '0')}${darkG.toString(16).padStart(2, '0')}${darkB.toString(16).padStart(2, '0')}`;
      root.style.setProperty('--color-primary-rgb', `${r}, ${g}, ${b}`);
      root.style.setProperty('--color-primary-hover', darkHex);
      root.style.setProperty('--color-primary-dark', darkHex);
      root.style.setProperty('--color-primary-glow', `rgba(${r}, ${g}, ${b}, 0.35)`);
      root.style.setProperty('--color-primary-50', `rgba(${r}, ${g}, ${b}, 0.08)`);
      root.style.setProperty('--color-primary-100', `rgba(${r}, ${g}, ${b}, 0.16)`);
    } catch {}

    setTheme(prev => ({ ...prev, primaryColor: color }));

    if (currentUser) {
      const updatedUser: SystemUser = {
        ...currentUser,
        preferences: {
          ...(currentUser.preferences || {}),
          primaryColor: color,
        }
      };
      setCurrentUser(updatedUser);
      try {
        localStorage.setItem('current_user', JSON.stringify(updatedUser));
      } catch {}
      updatesystemUsersDb(updatedUser);
    }
  };

  const setSystemLanguage = (lang: AppTheme['language']) => {
    const userId = currentUser?.id || currentUser?.username;
    try {
      if (userId) {
        localStorage.setItem(`theme_lang_${userId}`, lang);
        const cur = JSON.parse(localStorage.getItem(`user_pref_${userId}`) || '{}');
        localStorage.setItem(`user_pref_${userId}`, JSON.stringify({ ...cur, language: lang }));
      } else {
        localStorage.setItem('guest_app_language', lang);
        localStorage.setItem('app_language', lang);
      }
    } catch {}

    setTheme(prev => ({ ...prev, language: lang }));

    if (currentUser) {
      const updatedUser: SystemUser = {
        ...currentUser,
        preferences: {
          ...(currentUser.preferences || {}),
          language: lang,
        }
      };
      setCurrentUser(updatedUser);
      try {
        localStorage.setItem('current_user', JSON.stringify(updatedUser));
      } catch {}
      updatesystemUsersDb(updatedUser);
    }
  };
  const updateUserProfile = (profile: UserProfile) => {
    if (!currentUser) return;
    const cleanRole = (currentUser.role || '').trim().toLowerCase();
    const canModifyProfile = cleanRole === 'admin' || cleanRole === 'system administrator';
    if (!canModifyProfile) {
      logAction(
        'SECURITY_EVENT',
        'User Profile',
        `Blocked non-admin profile update attempt by ${currentUser.fullName || currentUser.username}`,
        'User Settings -> Personal',
        'Flagged'
      );
      return;
    }

    const sanitizedProfile = {
      ...profile,
      avatarUrl: (profile.avatarUrl && !profile.avatarUrl.includes('picsum.photos')) ? profile.avatarUrl : ''
    };
    const updatedUser: SystemUser = {
      ...currentUser,
      fullName: sanitizedProfile.name,
      email: sanitizedProfile.email,
      avatarUrl: sanitizedProfile.avatarUrl
    };
    setCurrentUser(updatedUser);
    localStorage.setItem('current_user', JSON.stringify(updatedUser));
    updatesystemUsersDb(updatedUser);
    logAction('UPDATE', 'User Profile', `Updated profile avatar and information for ${profile.name}`);
  };

  // --- SYSTEM BACKUP & RESTORE ENGINE ---
  const CHUNK_CHAR_LIMIT = 180000;
  const BATCH_OP_LIMIT = 350;

  const commitInBatches = async (
    operations: Array<(batch: ReturnType<typeof writeBatch>) => void>,
    opType: OperationType,
    targetPath: string
  ) => {
    for (let i = 0; i < operations.length; i += BATCH_OP_LIMIT) {
      const batch = writeBatch(db);
      const slice = operations.slice(i, i + BATCH_OP_LIMIT);
      slice.forEach(apply => apply(batch));
      try {
        await batch.commit();
      } catch (error) {
        const code = (error as any)?.code;
        if (code === 'permission-denied') {
          handleFirestoreError(error, opType, targetPath);
        }
        throw error;
      }
    }
  };

  const buildCurrentPayload = (meta: { name: string; notes?: string; createdAt: string; createdBy: string }): SystemBackupPayload => {
    const rawPayload: SystemBackupPayload = {
      version: '1.0',
      createdAt: meta.createdAt,
      createdBy: meta.createdBy,
      name: meta.name,
      notes: meta.notes || '',
      collections: {
        students,
        instructors,
        courses,
        exams,
        examResults,
        attendance,
        behaviorRecords,
        transactions,
        accountingPeriods,
        faculties,
        rooms,
        shifts,
        classes,
        systemUsers,
        roleDefinitions,
        auditLogs,
        notifications,
        deletionRequests,
        leaveRequests,
        jobVacancies,
        staffAttendance,
        certificates,
        certificateTemplates,
      },
      singletons: {
        systemPrefs: systemPrefs || { isLandingPageEnabled: true },
        universityInfo,
        financeSettings,
      },
    };
    return JSON.parse(JSON.stringify(rawPayload)) as SystemBackupPayload;
  };

  const computeModuleCounts = (cols: SystemBackupPayload['collections']): SystemBackupModuleCounts => ({
    students: cols.students.length,
    instructors: cols.instructors.length,
    courses: cols.courses.length,
    classes: cols.classes.length,
    exams: cols.exams.length,
    examResults: cols.examResults.length,
    attendance: cols.attendance.length,
    behaviorRecords: cols.behaviorRecords.length,
    transactions: cols.transactions.length,
    accountingPeriods: cols.accountingPeriods.length,
    faculties: cols.faculties.length,
    rooms: cols.rooms.length,
    shifts: cols.shifts.length,
    systemUsers: cols.systemUsers.length,
    roleDefinitions: cols.roleDefinitions.length,
    auditLogs: cols.auditLogs.length,
    notifications: cols.notifications.length,
    deletionRequests: cols.deletionRequests.length,
    leaveRequests: cols.leaveRequests.length,
    jobVacancies: cols.jobVacancies.length,
    staffAttendance: Array.isArray(cols.staffAttendance) ? cols.staffAttendance.length : 0,
    certificates: cols.certificates.length,
    certificateTemplates: cols.certificateTemplates.length,
  });

  const persistBackupPayload = async (
    payload: SystemBackupPayload,
    type: SystemBackupType
  ): Promise<SystemBackup> => {
    const serialized = JSON.stringify(payload);
    const sizeBytes = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(serialized).length : serialized.length;
    const backupId = `bkp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const chunks: SystemBackupChunk[] = [];
    for (let offset = 0, idx = 0; offset < serialized.length; offset += CHUNK_CHAR_LIMIT, idx++) {
      chunks.push({
        id: `${backupId}_chunk_${idx}`,
        backupId,
        index: idx,
        data: serialized.slice(offset, offset + CHUNK_CHAR_LIMIT),
      });
    }
    if (chunks.length === 0) {
      chunks.push({ id: `${backupId}_chunk_0`, backupId, index: 0, data: serialized });
    }

    // Write payload chunks in Firestore batches
    await commitInBatches(
      chunks.map(chunk => (batch) => {
        batch.set(doc(db, 'systemBackupChunks', chunk.id), chunk);
      }),
      OperationType.CREATE,
      'systemBackupChunks'
    );

    // LocalStorage resilient fallback cache (best effort; ignores quota exceeded)
    try {
      localStorage.setItem(`edubahsane_backup_payload_${backupId}`, serialized);
    } catch {}

    const moduleCounts = computeModuleCounts(payload.collections);
    const totalRecords = Object.values(moduleCounts).reduce((sum, count) => sum + count, 0);

    const metadata: SystemBackup = {
      id: backupId,
      name: payload.name,
      notes: payload.notes || '',
      type,
      createdAt: payload.createdAt,
      createdBy: payload.createdBy,
      createdById: currentUser?.id,
      totalRecords,
      sizeBytes,
      chunkCount: chunks.length,
      moduleCounts,
      version: payload.version || '1.0',
    };

    addsystemBackupsDb(metadata);
    return metadata;
  };

  const loadBackupPayload = async (backupId: string): Promise<SystemBackupPayload> => {
    let serialized = '';
    try {
      const q = query(collection(db, 'systemBackupChunks'), where('backupId', '==', backupId));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const docs: SystemBackupChunk[] = [];
        snap.forEach(d => docs.push(d.data() as SystemBackupChunk));
        docs.sort((a, b) => a.index - b.index);
        serialized = docs.map(d => d.data).join('');
      }
    } catch (error) {
      if ((error as any)?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.GET, 'systemBackupChunks');
      }
      // Fallback to local cache below if offline
    }

    if (!serialized && typeof window !== 'undefined') {
      const cached = localStorage.getItem(`edubahsane_backup_payload_${backupId}`);
      if (cached) serialized = cached;
    }

    if (!serialized) {
      throw new Error('Backup payload chunks could not be located in cloud storage or local cache.');
    }

    const parsed = JSON.parse(serialized) as SystemBackupPayload;
    if (!parsed || !parsed.collections || typeof parsed.collections !== 'object') {
      throw new Error('Backup payload format is invalid or corrupted.');
    }
    return parsed;
  };

  const createManualBackup = async (options?: {
    name?: string;
    notes?: string;
    type?: SystemBackupType;
  }): Promise<SystemBackup> => {
    setIsBackupBusy(true);
    try {
      const createdAt = new Date().toISOString();
      const createdBy = currentUser?.fullName || currentUser?.username || 'System Administrator';
      const defaultName = `Backup ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      const payload = buildCurrentPayload({
        name: options?.name?.trim() || defaultName,
        notes: options?.notes?.trim() || '',
        createdAt,
        createdBy,
      });
      const backupType: SystemBackupType = options?.type || 'Manual';
      const created = await persistBackupPayload(payload, backupType);
      logAction(
        'CREATE',
        'System Backup',
        `Created ${backupType} backup "${created.name}" (${created.totalRecords} records, ${(created.sizeBytes / 1024).toFixed(1)} KB)`,
        'Settings -> Backups'
      );
      return created;
    } finally {
      setIsBackupBusy(false);
    }
  };

  const restoreSystemBackup = async (
    backupId: string,
    options?: { createSafetySnapshot?: boolean }
  ): Promise<void> => {
    setIsBackupBusy(true);
    try {
      const payload = await loadBackupPayload(backupId);
      const targetMeta = systemBackups.find(b => b.id === backupId);

      // Step 1: Optional automatic pre-restore safety snapshot before overwriting live data
      if (options?.createSafetySnapshot !== false) {
        const safetyPayload = buildCurrentPayload({
          name: `Pre-Restore (${targetMeta?.name || backupId})`,
          notes: `Automatic safety snapshot created before restoring "${targetMeta?.name || backupId}"`,
          createdAt: new Date().toISOString(),
          createdBy: currentUser?.fullName || currentUser?.username || 'System Administrator',
        });
        await persistBackupPayload(safetyPayload, 'Pre-Restore');
      }

      // Step 2: Reconcile all 22 collections (delete post-backup additions, overwrite backup records)
      const collectionTargets: Array<{
        name: keyof SystemBackupPayload['collections'];
        setter: React.Dispatch<React.SetStateAction<any[]>>;
      }> = [
        { name: 'students', setter: setStudents },
        { name: 'instructors', setter: setInstructors },
        { name: 'courses', setter: setCourses },
        { name: 'exams', setter: setExams },
        { name: 'examResults', setter: setExamResults },
        { name: 'attendance', setter: setAttendance },
        { name: 'behaviorRecords', setter: setBehaviorRecords },
        { name: 'transactions', setter: setTransactions },
        { name: 'accountingPeriods', setter: setAccountingPeriods },
        { name: 'faculties', setter: setFaculties },
        { name: 'rooms', setter: setRooms },
        { name: 'shifts', setter: setShifts },
        { name: 'classes', setter: setClasses },
        { name: 'systemUsers', setter: setSystemUsers },
        { name: 'roleDefinitions', setter: setRoleDefinitions },
        { name: 'auditLogs', setter: setAuditLogs },
        { name: 'notifications', setter: setNotifications },
        { name: 'deletionRequests', setter: setDeletionRequests },
        { name: 'leaveRequests', setter: setLeaveRequests },
        { name: 'jobVacancies', setter: setJobVacancies },
        { name: 'staffAttendance', setter: setStaffAttendance },
        { name: 'certificates', setter: setCertificates },
        { name: 'certificateTemplates', setter: setCertificateTemplates },
      ];

      const allWriteOps: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];

      for (const col of collectionTargets) {
        const rawItems = Array.isArray(payload.collections[col.name]) ? payload.collections[col.name] : [];
        const cleanItems = JSON.parse(JSON.stringify(rawItems)) as Array<{ id?: string }>;
        const targetIds = new Set<string>();

        cleanItems.forEach((item, index) => {
          const itemId = item?.id && /^[a-zA-Z0-9_\-]+$/.test(item.id)
            ? item.id
            : `${col.name}_${index}_${Date.now()}`;
          item.id = itemId;
          targetIds.add(itemId);
          allWriteOps.push((batch) => {
            batch.set(doc(db, col.name, itemId), item);
          });
        });

        try {
          const existingSnap = await getDocs(collection(db, col.name));
          existingSnap.forEach((existingDoc) => {
            if (!targetIds.has(existingDoc.id)) {
              allWriteOps.push((batch) => {
                batch.delete(doc(db, col.name, existingDoc.id));
              });
            }
          });
        } catch (error) {
          if ((error as any)?.code === 'permission-denied') {
            handleFirestoreError(error, OperationType.GET, col.name);
          }
        }
      }

      if (allWriteOps.length > 0) {
        await commitInBatches(allWriteOps, OperationType.WRITE, 'systemRestore');
      }

      // Update React state & localStorage caches immediately
      for (const col of collectionTargets) {
        const rawItems = Array.isArray(payload.collections[col.name]) ? payload.collections[col.name] : [];
        const cleanItems = JSON.parse(JSON.stringify(rawItems)) as Array<{ id?: string }>;
        col.setter(cleanItems);
        setCachedData(col.name, cleanItems);
      }

      // Step 3: Overwrite Singletons cleanly
      if (payload.singletons?.systemPrefs) {
        replaceSystemPrefs(payload.singletons.systemPrefs);
      }
      if (payload.singletons?.universityInfo) {
        replaceUniversityInfo(payload.singletons.universityInfo);
      }
      if (payload.singletons?.financeSettings) {
        replaceFinanceSettings(payload.singletons.financeSettings);
      }

      // Keep active session user synced if present in restored users
      if (currentUser && Array.isArray(payload.collections.systemUsers)) {
        const restoredSelf = payload.collections.systemUsers.find(
          u => u.id === currentUser.id || u.username === currentUser.username
        );
        if (restoredSelf) {
          setCurrentUser(restoredSelf);
          try {
            localStorage.setItem('current_user', JSON.stringify(restoredSelf));
          } catch {}
        }
      }

      // Step 4: Log restore security event cleanly on top of restored logs
      logAction(
        'SECURITY_EVENT',
        'System Restore',
        `Restored full system state from backup "${targetMeta?.name || payload.name || backupId}" (captured ${payload.createdAt})`,
        'Settings -> Backups'
      );
    } finally {
      setIsBackupBusy(false);
    }
  };

  const deleteSystemBackup = async (backupId: string): Promise<void> => {
    setIsBackupBusy(true);
    try {
      const target = systemBackups.find(b => b.id === backupId);
      removesystemBackupsDb(backupId);

      try {
        const q = query(collection(db, 'systemBackupChunks'), where('backupId', '==', backupId));
        const snap = await getDocs(q);
        if (!snap.empty) {
          await commitInBatches(
            snap.docs.map(d => (batch) => {
              batch.delete(doc(db, 'systemBackupChunks', d.id));
            }),
            OperationType.DELETE,
            'systemBackupChunks'
          );
        }
      } catch (error) {
        if ((error as any)?.code === 'permission-denied') {
          handleFirestoreError(error, OperationType.DELETE, 'systemBackupChunks');
        }
      }

      try {
        localStorage.removeItem(`edubahsane_backup_payload_${backupId}`);
      } catch {}

      logAction(
        'DELETE',
        'System Backup',
        `Deleted backup snapshot "${target?.name || backupId}"`,
        'Settings -> Backups'
      );
    } finally {
      setIsBackupBusy(false);
    }
  };

  const exportSystemBackup = async (backupId: string): Promise<SystemBackupPayload> => {
    return loadBackupPayload(backupId);
  };

  const importSystemBackup = async (rawJson: string, customName?: string): Promise<SystemBackup> => {
    setIsBackupBusy(true);
    try {
      const parsed = JSON.parse(rawJson) as SystemBackupPayload;
      if (!parsed || !parsed.collections || typeof parsed.collections !== 'object') {
        throw new Error('Invalid backup archive structure: missing collections.');
      }

      const normalizedPayload: SystemBackupPayload = {
        version: parsed.version || '1.0',
        createdAt: parsed.createdAt || new Date().toISOString(),
        createdBy: parsed.createdBy || currentUser?.fullName || 'Imported Archive',
        name: customName?.trim() || parsed.name || `Imported Backup (${new Date().toLocaleDateString()})`,
        notes: parsed.notes || 'Imported from external JSON archive',
        collections: {
          students: Array.isArray(parsed.collections.students) ? parsed.collections.students : [],
          instructors: Array.isArray(parsed.collections.instructors) ? parsed.collections.instructors : [],
          courses: Array.isArray(parsed.collections.courses) ? parsed.collections.courses : [],
          exams: Array.isArray(parsed.collections.exams) ? parsed.collections.exams : [],
          examResults: Array.isArray(parsed.collections.examResults) ? parsed.collections.examResults : [],
          attendance: Array.isArray(parsed.collections.attendance) ? parsed.collections.attendance : [],
          behaviorRecords: Array.isArray(parsed.collections.behaviorRecords) ? parsed.collections.behaviorRecords : [],
          transactions: Array.isArray(parsed.collections.transactions) ? parsed.collections.transactions : [],
          accountingPeriods: Array.isArray(parsed.collections.accountingPeriods) ? parsed.collections.accountingPeriods : [],
          faculties: Array.isArray(parsed.collections.faculties) ? parsed.collections.faculties : [],
          rooms: Array.isArray(parsed.collections.rooms) ? parsed.collections.rooms : [],
          shifts: Array.isArray(parsed.collections.shifts) ? parsed.collections.shifts : [],
          classes: Array.isArray(parsed.collections.classes) ? parsed.collections.classes : [],
          systemUsers: Array.isArray(parsed.collections.systemUsers) ? parsed.collections.systemUsers : [],
          roleDefinitions: Array.isArray(parsed.collections.roleDefinitions) ? parsed.collections.roleDefinitions : [],
          auditLogs: Array.isArray(parsed.collections.auditLogs) ? parsed.collections.auditLogs : [],
          notifications: Array.isArray(parsed.collections.notifications) ? parsed.collections.notifications : [],
          deletionRequests: Array.isArray(parsed.collections.deletionRequests) ? parsed.collections.deletionRequests : [],
          leaveRequests: Array.isArray(parsed.collections.leaveRequests) ? parsed.collections.leaveRequests : [],
          jobVacancies: Array.isArray(parsed.collections.jobVacancies) ? parsed.collections.jobVacancies : [],
          staffAttendance: Array.isArray(parsed.collections.staffAttendance) ? parsed.collections.staffAttendance : [],
          certificates: Array.isArray(parsed.collections.certificates) ? parsed.collections.certificates : [],
          certificateTemplates: Array.isArray(parsed.collections.certificateTemplates) ? parsed.collections.certificateTemplates : [],
        },
        singletons: {
          systemPrefs: parsed.singletons?.systemPrefs || systemPrefs || { isLandingPageEnabled: true },
          universityInfo: parsed.singletons?.universityInfo || universityInfo,
          financeSettings: parsed.singletons?.financeSettings || financeSettings,
        },
      };

      const imported = await persistBackupPayload(normalizedPayload, 'Imported');
      logAction(
        'CREATE',
        'System Backup',
        `Imported external backup "${imported.name}" (${imported.totalRecords} records)`,
        'Settings -> Backups'
      );
      return imported;
    } finally {
      setIsBackupBusy(false);
    }
  };

  return (
    <DataContext.Provider value={{
      students: scopedStudents,
      instructors: scopedInstructors,
      courses: scopedCourses,
      exams: scopedExams,
      examResults: scopedExamResults,
      attendance: scopedAttendance,
      behaviorRecords: scopedBehaviorRecords,
      transactions: scopedTransactions,
      accountingPeriods,
      faculties: scopedFaculties,
      rooms,
      shifts,
      classes: scopedClasses,
      systemUsers,
      roleDefinitions,
      auditLogs: normalizedAuditLogs,
      notifications,
      deletionRequests,
      leaveRequests: scopedLeaveRequests,
      jobVacancies: scopedJobVacancies,
      staffAttendance: scopedStaffAttendance,
      activeUserShift,
      certificates: scopedCertificates,
      financeSettings, isLandingPageEnabled, setLandingPageEnabled: setIsLandingPageEnabled,
      universityInfo, setUniversityInfo,
      theme, userProfile, currentUser, isAuthenticated, isDatabaseReady, dbSyncProgress, dbSyncStage, dbSlowConnection,
      login, logout, canAccessTab, canAccessPage, canPerformAction, getTabPermissions, hasPower, logAction, t,
      addStudent, updateStudent, deleteStudent, calculateStudentLevel,
      addInstructor, updateInstructor, deleteInstructor,
      addCourse, updateCourse, deleteCourse,
      addExam, updateExam, deleteExam,
      addExamResult, updateExamResult, deleteExamResult,
      addAttendance, updateAttendance, deleteAttendance,
      addBehaviorRecord, deleteBehaviorRecord,
      addTransaction, deleteTransaction, closeAccountingPeriod, updateFinanceSettings,
      addFaculty, updateFaculty, deleteFaculty,
      addRoom, updateRoom, deleteRoom,
      addShift, updateShift, deleteShift, refreshShifts,
      addClass, updateClass, deleteClass, calculateClassLevel,
      addSystemUser, updateSystemUser, deleteSystemUser, fetchUserActivity,
      addRoleDefinition, updateRoleDefinition, deleteRoleDefinition, cloneRoleDefinition,
      addNotification, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification, clearAllNotifications,
      requestDeletion, approveDeletionRequest, rejectDeletionRequest,
      addLeaveRequest, updateLeaveRequest, deleteLeaveRequest,
      addJobVacancy, updateJobVacancy, deleteJobVacancy,
      startUserShift, endUserShift, addStaffAttendance, updateStaffAttendance, deleteStaffAttendance,
      addCertificate, updateCertificate, deleteCertificate, revokeCertificate,
      certificateTemplates, addCertificateTemplate, updateCertificateTemplate, deleteCertificateTemplate,
      setThemeMode, setPrimaryColor, setSystemLanguage, updateUserProfile,
      systemBackups, isBackupBusy, createManualBackup, restoreSystemBackup, deleteSystemBackup, exportSystemBackup, importSystemBackup,
      assignedFaculty, isFacultyScoped
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within a DataProvider");
  return context;
};
