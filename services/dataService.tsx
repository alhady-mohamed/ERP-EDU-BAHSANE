
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef, useMemo } from 'react';

import { collection, doc, setDoc, deleteDoc, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from './firebase';

function useFirestoreSync<T extends { id?: string }>(collectionName: string, initialData: T[] = []) {
  const [data, setData] = useState<T[]>(initialData);
  
  useEffect(() => {
    const colRef = collection(db, collectionName);
    
    getDocs(colRef).then((snapshot) => {
      if (snapshot.empty && initialData && initialData.length > 0) {
        initialData.forEach((item: any) => {
          if (item.id) {
            setDoc(doc(db, collectionName, item.id), item).catch(e => console.error(e));
          }
        });
      }
    });

    const unsubscribe = onSnapshot(colRef, (snapshot) => {
      const items: T[] = [];
      snapshot.forEach(doc => items.push(doc.data() as T));
      if (items.length > 0 || snapshot.docs.length === 0) {
        setData(items);
      }
    }, (error) => {
      console.error('Error syncing ' + collectionName + ':', error);
    });

    return () => unsubscribe();
  }, [collectionName]);

  const add = (item: T) => {
    if ((item as any).id) {
      setDoc(doc(db, collectionName, (item as any).id), item).catch(console.error);
    }
  };
  const update = (item: T) => {
    if ((item as any).id) {
      setDoc(doc(db, collectionName, (item as any).id), item, { merge: true }).catch(console.error);
    }
  };
  const remove = (id: string) => {
    deleteDoc(doc(db, collectionName, id)).catch(console.error);
  };

  return { data, add, update, remove, setData };
}

function useFirestoreSingleton<T>(docPath: string, initialData: T) {
  const [data, setData] = useState<T>(initialData);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const docRef = doc(db, docPath);
    const unsubscribe = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        setData(snapshot.data() as T);
      } else {
        // Initialize with default data if it doesn't exist yet
        setDoc(docRef, initialData).catch(console.error);
        setData(initialData);
      }
      setIsLoaded(true);
    }, (error) => {
      console.error('Error syncing singleton ' + docPath + ':', error);
      setIsLoaded(true);
    });
    return () => unsubscribe();
  }, [docPath]);

  const update = (newData: Partial<T>) => {
    const updated = { ...data, ...newData };
    setData(updated as T);
    setDoc(doc(db, docPath), updated, { merge: true }).catch(console.error);
  };

  return { data, update, isLoaded };
}

import { Student, Instructor, Exam, AttendanceRecord, Transaction, AppTheme, UserProfile, Course, ExamResult, BehaviorRecord, Faculty, Room, Shift, Program, SchoolClass, SystemUser, AuditLog, RoleDefinition, Notification, DeletionRequest, AccountingPeriod, LeaveRequest, JobVacancy, FinanceSettings, UniversityInfo } from '../types';
import { INITIAL_STUDENTS, INITIAL_INSTRUCTORS, INITIAL_EXAMS, INITIAL_ATTENDANCE, INITIAL_TRANSACTIONS, INITIAL_COURSES, INITIAL_EXAM_RESULTS, INITIAL_BEHAVIOR_RECORDS, INITIAL_FACULTIES, INITIAL_ROOMS, INITIAL_SHIFTS, INITIAL_CLASSES, COLOR_PRESETS, INITIAL_SYSTEM_USERS, INITIAL_ROLE_DEFINITIONS, INITIAL_LEAVE_REQUESTS, INITIAL_JOB_VACANCIES } from '../constants';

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
    verdict: 'Verdict',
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
    verified: 'Verified',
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
    selectShiftPrompt: 'Select Shift...',
    commitRegistry: 'Commit Registry',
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
    allDisciplinesNotice: 'Audit verified records before committing to registry.'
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
    verdict: 'Go\'aanka',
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
    verified: 'La Xaqiijiyey',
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
    selectShiftPrompt: 'Dooro Wareegga...',
    commitRegistry: 'Kaydi Imtixaanka',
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
    allDisciplinesNotice: 'Hubi xogta la xaqiijiyey ka hor inta aan diiwaanka lagu darin.'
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
    startDateLabel: 'تاريخ بدء الدراسة',
    selectShiftPrompt: 'اختر الوردية / الدوام...',
    selectRoomPrompt: 'اختر القاعة المخصصة...',
    selectInstructorPrompt: 'اختر الأستاذ المشرف...',
    dismissRegistryAudit: 'إغلاق سجل التدقيق',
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
    verdict: 'النتيجة',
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
    verified: 'تم التحقق بنجاح',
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
    selectShiftPrompt: 'اختر الفترة...',
    commitRegistry: 'اعتماد وتسجيل التقييم',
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
    allDisciplinesNotice: 'يرجى مراجعة كافة السجلات والتحقق من صحتها قبل الحفظ النهائي.'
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
    selectShiftPrompt: 'ፈረቃ ይምረጡ...',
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
    allDisciplinesNotice: 'ወደ መዝገብ ከማስገባትዎ በፊት የተረጋገጡ መዝገቦችን ይፈትሹ።'
  }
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
  financeSettings: FinanceSettings;
  isLandingPageEnabled: boolean;
  setLandingPageEnabled: (enabled: boolean) => void;
  universityInfo: UniversityInfo;
  setUniversityInfo: (info: UniversityInfo) => void;
  theme: AppTheme;
  userProfile: UserProfile;
  currentUser: SystemUser | null;
  isAuthenticated: boolean;
  
  // Actions
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  canAccessTab: (pageId: string, tabId: string) => boolean;
  canAccessPage: (pageId: string) => boolean;
  hasPower: (power: string) => boolean;
  logAction: (action: AuditLog['action'], entity: string, details: string, affectedNode?: string) => void;
  t: (key: string) => string; // Translation function
  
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

  addClass: (c: SchoolClass) => void;
  updateClass: (c: SchoolClass) => void;
  deleteClass: (id: string) => void;
  calculateClassLevel: (cls: SchoolClass) => { year: number; semester: number; monthsRemaining: number; maxYears: number; sPerYear: number; isAtLimit: boolean };

  addSystemUser: (u: SystemUser) => void;
  updateSystemUser: (u: SystemUser) => void;
  deleteSystemUser: (id: string) => void;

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

  setThemeMode: (mode: 'light' | 'dark' | 'system') => void;
  setPrimaryColor: (color: string) => void;
  setSystemLanguage: (lang: AppTheme['language']) => void;
  updateUserProfile: (profile: UserProfile) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { data: students, add: addstudentsDb, update: updatestudentsDb, remove: removestudentsDb, setData: setStudents } = useFirestoreSync<Student>('students', INITIAL_STUDENTS);
  const { data: instructors, add: addinstructorsDb, update: updateinstructorsDb, remove: removeinstructorsDb, setData: setInstructors } = useFirestoreSync<Instructor>('instructors', INITIAL_INSTRUCTORS);
  const { data: courses, add: addcoursesDb, update: updatecoursesDb, remove: removecoursesDb, setData: setCourses } = useFirestoreSync<Course>('courses', INITIAL_COURSES);
  const { data: exams, add: addexamsDb, update: updateexamsDb, remove: removeexamsDb, setData: setExams } = useFirestoreSync<Exam>('exams', INITIAL_EXAMS);
  const { data: examResults, add: addexamResultsDb, update: updateexamResultsDb, remove: removeexamResultsDb, setData: setExamResults } = useFirestoreSync<ExamResult>('examResults', INITIAL_EXAM_RESULTS);
  const { data: attendance, add: addattendanceDb, update: updateattendanceDb, remove: removeattendanceDb, setData: setAttendance } = useFirestoreSync<AttendanceRecord>('attendance', INITIAL_ATTENDANCE);
  const { data: behaviorRecords, add: addbehaviorRecordsDb, update: updatebehaviorRecordsDb, remove: removebehaviorRecordsDb, setData: setBehaviorRecords } = useFirestoreSync<BehaviorRecord>('behaviorRecords', INITIAL_BEHAVIOR_RECORDS);
  
  const { data: transactions, add: addtransactionsDb, update: updatetransactionsDb, remove: removetransactionsDb, setData: setTransactions } = useFirestoreSync<any>('transactions', INITIAL_TRANSACTIONS);

  const { data: accountingPeriods, add: addaccountingPeriodsDb, update: updateaccountingPeriodsDb, remove: removeaccountingPeriodsDb, setData: setAccountingPeriods } = useFirestoreSync<any>('accountingPeriods', []);

  const { data: systemPrefs, update: setSystemPrefs } = useFirestoreSingleton<{isLandingPageEnabled: boolean}>('settings/system', { isLandingPageEnabled: true });
  const isLandingPageEnabled = systemPrefs?.isLandingPageEnabled ?? true;
  const setIsLandingPageEnabled = (enabled: boolean) => setSystemPrefs({ isLandingPageEnabled: enabled });

  const { data: universityInfo, update: setUniversityInfo } = useFirestoreSingleton<UniversityInfo>('settings/university', {
    name: 'University Name',
    email: 'info@university.edu',
    phone: '+1 234 567 8900',
    address: '123 University Ave, City',
    website: 'www.university.edu',
    logoUrl: '',
    headerText: 'Official Academic Transcript',
    footerText: 'This document is official only if it bears the university seal.'
  });

  const { data: financeSettings, update: setFinanceSettings } = useFirestoreSingleton<FinanceSettings>('settings/finance', {
    currencySymbol: '$',
    currencyCode: 'USD',
    schoolName: 'EduBahsane School Management',
    taxName: 'VAT',
    taxRate: 0,
    receiptFooter: 'Thank you for your business. Please keep this receipt for your records.',
    contactPhone: '555-0123',
    contactEmail: 'bursar@university.edu',
    paymentIntegrations: []
  });

  const { data: faculties, add: addfacultiesDb, update: updatefacultiesDb, remove: removefacultiesDb, setData: setFaculties } = useFirestoreSync<Faculty>('faculties', INITIAL_FACULTIES);
  const { data: rooms, add: addroomsDb, update: updateroomsDb, remove: removeroomsDb, setData: setRooms } = useFirestoreSync<Room>('rooms', INITIAL_ROOMS);
  const { data: shifts, add: addshiftsDb, update: updateshiftsDb, remove: removeshiftsDb, setData: setShifts } = useFirestoreSync<Shift>('shifts', INITIAL_SHIFTS);
  const { data: classes, add: addclassesDb, update: updateclassesDb, remove: removeclassesDb, setData: setClasses } = useFirestoreSync<SchoolClass>('classes', INITIAL_CLASSES);
  const { data: systemUsers, add: addsystemUsersDb, update: updatesystemUsersDb, remove: removesystemUsersDb, setData: setSystemUsers } = useFirestoreSync<any>('systemUsers', INITIAL_SYSTEM_USERS);
  const { data: roleDefinitions, add: addroleDefinitionsDb, update: updateroleDefinitionsDb, remove: removeroleDefinitionsDb, setData: setRoleDefinitions } = useFirestoreSync<any>('roleDefinitions', INITIAL_ROLE_DEFINITIONS);
  const { data: auditLogs, add: addauditLogsDb, update: updateauditLogsDb, remove: removeauditLogsDb, setData: setAuditLogs } = useFirestoreSync<any>('auditLogs', []);
  
  const { data: notifications, add: addnotificationsDb, update: updatenotificationsDb, remove: removenotificationsDb, setData: setNotifications } = useFirestoreSync<any>('notifications', [
      { id: '1', title: 'System Welcome', message: 'Welcome to the EduBahsane Management System.', type: 'info', timestamp: new Date().toLocaleString(), isRead: false },
    ]);

  // HR State
  const { data: leaveRequests, add: addleaveRequestsDb, update: updateleaveRequestsDb, remove: removeleaveRequestsDb, setData: setLeaveRequests } = useFirestoreSync<any>('leaveRequests', INITIAL_LEAVE_REQUESTS);

  const { data: jobVacancies, add: addjobVacanciesDb, update: updatejobVacanciesDb, remove: removejobVacanciesDb, setData: setJobVacancies } = useFirestoreSync<any>('jobVacancies', INITIAL_JOB_VACANCIES);
  const { data: deletionRequests, add: adddeletionRequestsDb, update: updatedeletionRequestsDb, remove: removedeletionRequestsDb, setData: setDeletionRequests } = useFirestoreSync<any>('deletionRequests', []);

  const { data: theme, update: setTheme } = useFirestoreSingleton<AppTheme>('settings/theme', { mode: 'light', primaryColor: COLOR_PRESETS[0].color, language: 'en' });
  
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(() => {
    const saved = localStorage.getItem('current_user');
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
    return localStorage.getItem('auth_session') === 'true';
  });
  
  const { data: rawUserProfile, update: setUserProfile } = useFirestoreSingleton<UserProfile>('settings/userProfile', {
    name: currentUser?.fullName || 'University User',
    role: currentUser?.role || 'Guest',
    email: currentUser?.email || '',
    avatarUrl: (currentUser?.avatarUrl && !currentUser.avatarUrl.includes('picsum.photos')) ? currentUser.avatarUrl : ''
  });

  const userProfile = useMemo<UserProfile>(() => {
    return {
      ...rawUserProfile,
      avatarUrl: (rawUserProfile?.avatarUrl && !rawUserProfile.avatarUrl.includes('picsum.photos')) ? rawUserProfile.avatarUrl : ''
    };
  }, [rawUserProfile]);

  // Initialize a stable session IP that persists until refresh/logout
  const sessionIp = useRef('10.0.0.' + Math.floor(Math.random() * 255));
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
    const applyTheme = () => {
      if (theme.mode === 'dark') {
        root.classList.add('dark');
      } else if (theme.mode === 'light') {
        root.classList.remove('dark');
      } else {
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    };
    applyTheme();
    
    // Add listener for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => { if (theme.mode === 'system') applyTheme(); };
    mediaQuery.addEventListener('change', handleChange);
    root.style.setProperty('--color-primary', theme.primaryColor);
    
    // Handle RTL for Arabic
    if (theme.language === 'ar') {
      root.setAttribute('dir', 'rtl');
      root.classList.add('font-arabic'); 
    } else {
      root.setAttribute('dir', 'ltr');
      root.classList.remove('font-arabic');
    }
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  // --- LOGGING MIDDLEWARE FUNCTION ---
  const logAction = useCallback((action: AuditLog['action'], entity: string, details: string, affectedNode?: string) => {
    if (!currentUser && action !== 'SECURITY_EVENT' && action !== 'ACCOUNT_LOCK') return;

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
      device: navigator.userAgent.indexOf('Mobile') > -1 ? 'Mobile Interface' : 'Desktop Console'
    };
    addauditLogsDb(newLog); 
  }, [currentUser]);

  // Translation Function
  const t = useCallback((key: string): string => {
    const lang = theme.language || 'en';
    const dict = TRANSLATIONS[lang] as Record<string, string>;
    return dict[key] || TRANSLATIONS['en'][key as keyof typeof TRANSLATIONS['en']] || key;
  }, [theme.language]);

  const login = async (username: string, password: string) => {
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
          device: 'Browser'
        };
        addauditLogsDb(lockedLog);
        return false;
      }

      if (targetUser.password === password) {
        // Success: Reset failures
        failedLoginAttempts.current[username] = 0;

        if (targetUser.status === 'Disabled') {
           logAction('SECURITY_EVENT', 'Authentication', `Login blocked: Account ${username} is disabled.`);
           return false;
        }

        setIsAuthenticated(true);
        setCurrentUser(targetUser);
        localStorage.setItem('auth_session', 'true');
        localStorage.setItem('current_user', JSON.stringify(targetUser));
        setUserProfile({
          name: targetUser.fullName,
          role: targetUser.role,
          email: targetUser.email,
          avatarUrl: (targetUser.avatarUrl && !targetUser.avatarUrl.includes('picsum.photos')) ? targetUser.avatarUrl : ''
        });
        
        // Use timeout to ensure logAction sees updated state or pass params directly
        // We will call logAction explicitly here without relying on currentUser state being updated immediately in closure
        const successLog: AuditLog = {
            id: crypto.randomUUID(),
            userId: targetUser.id,
            username: targetUser.username,
            action: 'LOGIN',
            entity: 'System',
            details: `${targetUser.fullName} authenticated successfully.`,
            timestamp: new Date().toLocaleString(),
            ipAddress: sessionIp.current,
            device: 'Browser',
            affectedNode: 'Auth Gateway'
        };
        addauditLogsDb(successLog);
        
        return true;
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
              device: 'Browser'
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
              device: 'Browser'
           };
           addauditLogsDb(failLog);
        }
        return false;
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
            device: 'Browser'
        };
        addauditLogsDb(anonLog);
    }
    return false;
  };

  const logout = () => {
    // Middleware Call for Logout
    if (currentUser) logAction('LOGOUT', 'System', `${currentUser.fullName} disconnected.`);
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('auth_session');
    localStorage.removeItem('current_user');
  };

  const canAccessTab = (pageId: string, tabId: string) => {
    if (!currentUser) return false;
    const role = roleDefinitions.find(r => r.name === currentUser.role);
    if (!role) return false;
    if (role.name === 'Admin' || role.name === 'System Administrator') return true;
    return role.capabilities[pageId]?.includes(tabId) || false;
  };

  const canAccessPage = (pageId: string) => {
    if (!currentUser) return false;
    const role = roleDefinitions.find(r => r.name === currentUser.role);
    if (!role) return false;
    if (role.name === 'Admin' || role.name === 'System Administrator') return true;
    return (role.capabilities[pageId]?.length || 0) > 0;
  };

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

  // --- CRUD Actions ---
  const addStudent = (s: Student) => { addstudentsDb(s); logAction('CREATE', 'Student', `Added ${s.firstName}`, 'Students -> Registry'); };
  const updateStudent = (s: Student) => { updatestudentsDb(s); logAction('UPDATE', 'Student', `Updated ${s.firstName}`, 'Students -> Registry'); };
  const deleteStudent = (id: string) => { removestudentsDb(id); logAction('DELETE', 'Student', `Removed ID: ${id}`, 'Students -> Registry'); };
  
  const addInstructor = (i: Instructor) => { addinstructorsDb(i); logAction('CREATE', 'Instructor', `Added ${i.firstName}`, 'Instructors -> Registry'); };
  const updateInstructor = (i: Instructor) => { updateinstructorsDb(i); logAction('UPDATE', 'Instructor', `Updated ${i.firstName}`, 'Instructors -> Registry'); };
  const deleteInstructor = (id: string) => { removeinstructorsDb(id); logAction('DELETE', 'Instructor', `Removed ID: ${id}`, 'Instructors -> Registry'); };
  
  const addCourse = (c: Course) => { addcoursesDb(c); logAction('CREATE', 'Course', `Added ${c.code}`, 'Courses -> Catalog'); };
  const updateCourse = (c: Course) => { updatecoursesDb(c); logAction('UPDATE', 'Course', `Updated ${c.code}`, 'Courses -> Catalog'); };
  const deleteCourse = (id: string) => { removecoursesDb(id); logAction('DELETE', 'Course', `Removed ID: ${id}`, 'Courses -> Catalog'); };
  
  const addExam = (e: Exam) => { addexamsDb(e); logAction('CREATE', 'Exam', `Added ${e.subject}`, 'Exams -> Schedule'); };
  const updateExam = (e: Exam) => { updateexamsDb(e); logAction('UPDATE', 'Exam', `Updated ${e.subject}`, 'Exams -> Schedule'); };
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
  
  const addClass = (c: SchoolClass) => { addclassesDb(c); logAction('CREATE', 'Class', `Added ${c.name}`, 'Academics -> Classes'); };
  const updateClass = (c: SchoolClass) => { updateclassesDb(c); logAction('UPDATE', 'Class', `Updated ${c.name}`, 'Academics -> Classes'); };
  const deleteClass = (id: string) => { removeclassesDb(id); logAction('DELETE', 'Class', `Removed ID: ${id}`, 'Academics -> Classes'); };
  
  const addSystemUser = (u: SystemUser) => { addsystemUsersDb(u); logAction('CREATE', 'System User', `Added user: ${u.username}`, 'Management -> Users'); };
  const updateSystemUser = (u: SystemUser) => { updatesystemUsersDb(u); logAction('UPDATE', 'System User', `Modified user: ${u.username}`, 'Management -> Users'); };
  const deleteSystemUser = (id: string) => { removesystemUsersDb(id); logAction('DELETE', 'System User', `Removed user ID: ${id}`, 'Management -> Users'); };
  const deleteAuditLog = (id: string) => { removeauditLogsDb(id); };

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
    if (req.entityType === 'BehaviorRecord') deleteBehaviorRecord(req.entityId);
    if (req.entityType === 'Faculty') deleteFaculty(req.entityId);
    if (req.entityType === 'Room') deleteRoom(req.entityId);
    if (req.entityType === 'Shift') deleteShift(req.entityId);
    if (req.entityType === 'Class') deleteClass(req.entityId);
    if (req.entityType === 'SystemUser') deleteSystemUser(req.entityId);
    if (req.entityType === 'RoleDefinition') deleteRoleDefinition(req.entityId);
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

  const setThemeMode = (mode: 'light' | 'dark' | 'system') => setTheme({ mode });
  const setPrimaryColor = (color: string) => setTheme({ primaryColor: color });
  const setSystemLanguage = (lang: AppTheme['language']) => setTheme({ language: lang });
  const updateUserProfile = (profile: UserProfile) => {
    const sanitizedProfile = {
      ...profile,
      avatarUrl: (profile.avatarUrl && !profile.avatarUrl.includes('picsum.photos')) ? profile.avatarUrl : ''
    };
    setUserProfile(sanitizedProfile);
    if (currentUser) {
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
    }
  };

  return (
    <DataContext.Provider value={{
      students, instructors, courses, exams, examResults, attendance, behaviorRecords, transactions, accountingPeriods, faculties, rooms, shifts, classes, systemUsers, roleDefinitions, auditLogs, notifications, deletionRequests, 
      leaveRequests, jobVacancies, financeSettings, isLandingPageEnabled, setLandingPageEnabled: setIsLandingPageEnabled,
      universityInfo, setUniversityInfo,
      theme, userProfile, currentUser, isAuthenticated,
      login, logout, canAccessTab, canAccessPage, hasPower, logAction, t,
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
      addShift, updateShift, deleteShift,
      addClass, updateClass, deleteClass, calculateClassLevel,
      addSystemUser, updateSystemUser, deleteSystemUser,
      addRoleDefinition, updateRoleDefinition, deleteRoleDefinition, cloneRoleDefinition,
      addNotification, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification, clearAllNotifications,
      requestDeletion, approveDeletionRequest, rejectDeletionRequest,
      addLeaveRequest, updateLeaveRequest, deleteLeaveRequest,
      addJobVacancy, updateJobVacancy, deleteJobVacancy,
      setThemeMode, setPrimaryColor, setSystemLanguage, updateUserProfile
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
