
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
    enterprise: 'Enterprise'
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
    enterprise: 'Shirkadda'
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
    enterprise: 'مؤسسة'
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
    enterprise: 'ኢንተርፕራይዝ'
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
