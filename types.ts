
export type Role = 'student' | 'instructor' | 'admin';

export type SystemRole = string;

export type TabAction = 'read' | 'write' | 'update' | 'import' | 'export';

export interface TabActionPermissions {
  read?: boolean;
  write?: boolean;
  update?: boolean;
  import?: boolean;
  export?: boolean;
}

export interface RoleDefinition {
  id: string;
  name: string;
  capabilities: Record<string, string[]>; // pageId -> [enabledTabIds]
  permissions?: Record<string, TabActionPermissions>; // key: `${pageId}:${tabId}` -> granular action flags
  isLocked?: boolean;
}

export interface PaymentIntegration {
  id: string;
  providerName: string;
  type: 'Mobile Money' | 'Bank' | 'Card' | 'Other';
  accountName: string;
  accountNumber: string;
  apiKey?: string;
  apiSecret?: string;
  merchantId?: string;
  customCode?: string;
  status: 'Active' | 'Inactive';
}

export interface FinanceSettings {
  currencySymbol: string;
  currencyCode: string;
  schoolName: string;
  taxName: string;
  taxRate: number;
  receiptFooter: string;
  contactPhone: string;
  contactEmail: string;
  paymentIntegrations: PaymentIntegration[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  isRead: boolean;
}

export interface DeletionRequest {
  id: string;
  entityType: 'Student' | 'Instructor' | 'Finance' | 'Course' | 'Class' | 'Room' | 'Shift' | 'Exam' | 'Attendance' | 'StaffAttendance' | 'ExamResult' | 'Faculty' | 'LeaveRequest' | 'JobVacancy' | 'Certificate';
  entityName: string;
  entityId: string;
  requestedBy: string;
  reason: string;
  timestamp: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface AuditLog {
  id: string;
  userId: string;
  username: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'PERMISSION_CHANGE' | 'SECURITY_EVENT' | 'ACCOUNT_LOCK';
  entity: string;
  details: string;
  affectedNode?: string; // e.g. "Finance -> Ledger"
  ipAddress?: string;
  macAddress?: string;
  device?: string;
  timestamp: string;
  status?: 'Success' | 'Failed' | 'Warning' | 'Flagged';
}

export interface SystemUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  password: string;
  role: SystemRole;
  status: 'Active' | 'Locked' | 'Disabled';
  avatarUrl?: string;
  assignedFacultyId?: string;
  allowedShiftIds?: string[];
  preferences?: {
    mode?: 'light' | 'dark' | 'system';
    primaryColor?: string;
    language?: 'en' | 'so' | 'ar' | 'am';
  };
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatarUrl: string;
}

export interface UniversityInfo {
  name: string;
  nameAr?: string;
  nameSo?: string;
  nameAm?: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  logoUrl: string;
  headerText: string;
  footerText: string;
  headerImageUrl?: string;
  footerImageUrl?: string;
}

export const getUniversityDisplayName = (universityInfo?: Partial<UniversityInfo> | null, language?: string): string => {
  const defaultName = (universityInfo?.name && universityInfo.name !== 'University Name' && universityInfo.name.trim() !== '')
    ? universityInfo.name.trim()
    : 'EduBahsane';

  if (language === 'ar') {
    if (universityInfo?.nameAr && universityInfo.nameAr.trim() !== '') {
      return universityInfo.nameAr.trim();
    }
    const lower = defaultName.toLowerCase();
    if (lower.includes('rift') && lower.includes('valley')) {
      return 'جامعة ريفت فالي';
    }
    if (lower.includes('edubahsane') || lower.includes('edubahsan')) {
      return 'جامعة إيدوباحساني';
    }
    if (/[\u0600-\u06FF]/.test(defaultName)) {
      return defaultName;
    }
    return defaultName;
  }

  if (language === 'so') {
    if (universityInfo?.nameSo && universityInfo.nameSo.trim() !== '') {
      return universityInfo.nameSo.trim();
    }
    return defaultName;
  }

  if (language === 'am') {
    if (universityInfo?.nameAm && universityInfo.nameAm.trim() !== '') {
      return universityInfo.nameAm.trim();
    }
    const lower = defaultName.toLowerCase();
    if (lower.includes('rift') && lower.includes('valley')) {
      return 'ሪፍት ቫሊ ዩኒቨርሲቲ';
    }
    return defaultName;
  }

  return defaultName;
};

export interface Student {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  grade: string; 
  faculty: string;
  program: string; 
  year: number;
  semester: number;
  enrollmentYear: string;
  enrollmentDate: string;
  status: 'Active' | 'Suspended' | 'Dismissed' | 'On Academic Leave' | 'Completed' | 'Graduated';
  tuitionFee?: number;
}

export interface Instructor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  faculty: string;
  program: string;
  phone: string;
  status: 'Active' | 'On Leave' | 'Terminated';
  salary?: number;
  joinDate?: string;
  avatarUrl?: string;
}

export interface Program {
  name: string;
  durationYears: number;
  semestersPerYear: number;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  faculty: string;
  program: string;
  isGeneral?: boolean;
  credits: number;
  description: string;
  year: number;
  semester: number;
  instructorIds: string[];
  roomIds: string[];
}

export interface Exam {
  id: string;
  courseId: string;
  classId?: string;
  subject: string;
  date: string;
  durationMinutes: number;
  totalMarks: number;
  instructorId: string;
  faculty: string;
  program: string;
  year: number;
  semester: number;
  shiftId?: string;
}

export interface ExamResult {
  id: string;
  examId: string;
  studentId: string;
  score: number;
  date: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  studentId: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
}

export interface StaffAttendanceRecord {
  id: string;
  userId?: string;
  employeeId?: string;
  employeeName: string;
  employeeEmail?: string;
  role?: string;
  faculty?: string;
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  durationMinutes?: number;
  status: 'Active' | 'Completed' | 'Late' | 'Excused' | 'Absent';
  notes?: string;
  recordedBy?: string;
}

export interface BehaviorRecord {
  id: string;
  studentId: string;
  date: string;
  time?: string;
  type: 'Positive' | 'Negative';
  description: string;
  reporter: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  totalAmount?: number;
  balance?: number;
  type: 'Income' | 'Expense' | 'Payroll';
  category: string;
  relatedName?: string;
  personId?: string;
  accountingClassification?: 'Accounts Receivable' | 'Accounts Payable' | 'Payroll Payable';
  period?: string;
  periodId?: string; 
  isArchived?: boolean; 
  paymentMethod?: 'Cash' | 'Bank Transfer' | 'Credit Card' | 'Cheque';
  reference?: string;
  status?: 'Settled' | 'Pending' | 'Flagged';
}

export interface AccountingPeriod {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  closedAt: string;
  closedBy: string;
  status: 'Closed';
}

export interface AppTheme {
  mode: 'light' | 'dark' | 'system';
  primaryColor: string;
  language: 'en' | 'so' | 'ar' | 'am';
}

export interface Faculty {
  id: string;
  name: string;
  code: string;
  dean: string;
  budget?: number;
  programs: Program[]; 
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  type: 'Classroom' | 'Lab' | 'Lecture Hall' | 'Office' | 'Common Area';
  building: string;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  faculty: string;
  program: string;
  year: number;
  semester: number;
  startDate: string;
  instructorId: string;
  courseIds: string[]; 
  shiftId: string;
  roomId: string;
  studentIds: string[]; 
  examIds: string[]; 
  status?: 'Active' | 'Completed' | 'Graduated';
}

export interface DashboardStats {
  totalStudents: number;
  totalInstructors: number;
  totalRevenue: number;
  upcomingExams: number;
}

// HR Types
export interface LeaveRequest {
  id: string;
  employeeId: string; // Links to Instructor.id
  type: 'Sick' | 'Annual' | 'Casual' | 'Maternity' | 'Paternity' | 'Study' | 'Unpaid';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedOn: string;
  approvedBy?: string;
}

export interface JobVacancy {
  id: string;
  title: string;
  department: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Temporary';
  location: string;
  status: 'Open' | 'Closed' | 'Draft';
  postedDate: string;
  closingDate: string;
  applicantsCount: number;
  description: string;
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  period: string; // e.g. "Q1 2024"
  score: number; // 1-5 or 1-100
  comments: string;
  reviewer: string;
  date: string;
}

// Credentials, Degrees & Certificates Management Types
export type CertificateType = 
  | 'doctorate' 
  | 'master' 
  | 'bachelor' 
  | 'diploma' 
  | 'course' 
  | 'honorary';

export type RecipientType = 'student' | 'instructor' | 'other';

export type CertificateStatus = 'Valid' | 'Pending' | 'Revoked';

export interface CertificateSignatory {
  name: string;
  title: string;
  signatureImage?: string;
}

export interface Certificate {
  id: string;
  serialNumber: string; // e.g. "EDU-DOC-2026-0042", "EDU-BAC-2026-1019", "EDU-HON-2026-0012"
  certificateType: CertificateType; // 'doctorate' | 'master' | 'bachelor' | 'diploma' | 'course' | 'honorary'
  recipientType: RecipientType; // 'student' | 'instructor' | 'other'
  recipientId?: string; // studentId or instructorId if linked
  recipientName: string;
  recipientEmail?: string;
  recipientNationalId?: string;
  
  // Academic & Recognition details
  titleOrDegree: string; // e.g. "Doctor of Philosophy (Ph.D.) in Computer Science", "Bachelor of Science in Software Engineering", "Honorary Certificate of Excellence"
  majorOrField?: string; // e.g. "Software Architecture & AI"
  faculty?: string;
  program?: string;
  honorsOrGrade?: string; // e.g. "First Class Honours (Summa Cum Laude)", "Distinction", "Grade A+", "Distinguished Researcher Award"
  dissertationOrThesis?: string; // For PhD / Masters
  courseCode?: string; // For Course Certificates
  
  // Official Citation / Conferring Text
  citation: string;
  
  // Dates
  issueDate: string; // YYYY-MM-DD
  graduationDate?: string;
  expiryDate?: string;
  
  // Institutional Seal & Authority
  institutionName: string;
  signatories: CertificateSignatory[];
  sealStyle?: 'gold' | 'royal-blue' | 'emerald' | 'crimson';
  templateTheme?: 'classic-gold' | 'modern-executive' | 'academic-emerald' | 'distinguished-crimson';
  
  // Security & Verification
  verificationCode: string; // Anti-tamper verification code
  status: CertificateStatus; // 'Valid' | 'Pending' | 'Revoked'
  revocationReason?: string;
  revokedAt?: string;
  templateId?: string;
  
  // Timestamps
  createdAt: string;
  createdBy: string;
  updatedAt?: string;
}

export interface CertificateTemplate {
  id: string;
  name: string; // e.g. "Classical Ivy-League Gold", "Modern Executive Diploma"
  description: string;
  category: CertificateType | 'general';
  htmlContent: string; // HTML structure with {{variable}} placeholders
  cssStyles: string; // Accompanying CSS styles
  isDefault?: boolean;
  paperOrientation: 'landscape' | 'portrait';
  createdAt: string;
  updatedAt?: string;
}

// System Backup & Restore Types
export type SystemBackupType = 'Manual' | 'Pre-Restore' | 'Imported';

export interface SystemBackupModuleCounts {
  students: number;
  instructors: number;
  courses: number;
  classes: number;
  exams: number;
  examResults: number;
  attendance: number;
  behaviorRecords: number;
  transactions: number;
  accountingPeriods: number;
  faculties: number;
  rooms: number;
  shifts: number;
  systemUsers: number;
  roleDefinitions: number;
  auditLogs: number;
  notifications: number;
  deletionRequests: number;
  leaveRequests: number;
  jobVacancies: number;
  staffAttendance?: number;
  certificates: number;
  certificateTemplates: number;
}

export interface SystemBackup {
  id: string;
  name: string;
  notes?: string;
  type: SystemBackupType;
  createdAt: string;
  createdBy: string;
  createdById?: string;
  totalRecords: number;
  sizeBytes: number;
  chunkCount: number;
  moduleCounts: SystemBackupModuleCounts;
  version: string;
}

export interface SystemBackupChunk {
  id: string;
  backupId: string;
  index: number;
  data: string;
}

export interface SystemBackupPayload {
  version: string;
  createdAt: string;
  createdBy: string;
  name: string;
  notes?: string;
  collections: {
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
    staffAttendance?: StaffAttendanceRecord[];
    certificates: Certificate[];
    certificateTemplates: CertificateTemplate[];
  };
  singletons: {
    systemPrefs: { isLandingPageEnabled: boolean };
    universityInfo: UniversityInfo;
    financeSettings: FinanceSettings;
  };
}
