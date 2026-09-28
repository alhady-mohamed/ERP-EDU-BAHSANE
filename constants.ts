
import { Student, Instructor, Exam, AttendanceRecord, Transaction, Course, ExamResult, BehaviorRecord, Faculty, Room, Shift, SchoolClass, SystemUser, RoleDefinition, LeaveRequest, JobVacancy, AuditLog } from './types';

export const getInitialsAvatar = (name?: string) => {
  const cleanName = (name || '').trim();
  const initials = cleanName
    ? cleanName.split(/\s+/).map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
    : 'U';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <linearGradient id="avatarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#4f46e5" />
        <stop offset="100%" stop-color="#7c3aed" />
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#avatarGrad)" />
    <text x="50%" y="54%" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="44" font-weight="900" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const SYSTEM_PAGES = [
  { id: 'dashboard', label: 'Dashboard', tabs: ['Summary'] },
  { id: 'students', label: 'Students', tabs: ['Registry', 'New Admission', 'Bulk Admission'] },
  { id: 'instructors', label: 'Instructors', tabs: ['Registry', 'New Appointment', 'Bulk Sync'] },
  { id: 'hr', label: 'Human Resources', tabs: ['Dashboard', 'Employees', 'Leave Management', 'Recruitment', 'Payroll'] },
  { id: 'courses', label: 'Courses', tabs: ['Catalog', 'New Module', 'Bulk Sync'] },
  { id: 'academics', label: 'Academics', tabs: ['Faculties', 'Staffs', 'Classes', 'Facilities', 'Shifts'] },
  { id: 'exams', label: 'Exams', tabs: ['Registry', 'Schedule', 'Transcript History', 'Bulk Sync'] },
  { id: 'attendance', label: 'Attendance', tabs: ['Registry', 'Daily Presence', 'Batch Audit', 'Bulk Sync'] },
  { id: 'finance', label: 'Finance', tabs: ['Money Summary', 'Current Payments', 'Closing the Month', 'Find Trans History', 'Settings'] },
  { id: 'management', label: 'Management', tabs: ['System Users', 'Roles & Powers', 'History Actions', 'Security Audit'] },
];

export const INITIAL_ROLE_DEFINITIONS: RoleDefinition[] = [
  { 
    id: 'role-admin', 
    name: 'Admin', 
    isLocked: true,
    capabilities: SYSTEM_PAGES.reduce((acc, page) => ({ ...acc, [page.id]: [...page.tabs] }), {})
  },
  { 
    id: 'role-registrar', 
    name: 'Registrar', 
    capabilities: {
      'dashboard': ['Summary'],
      'students': ['Registry', 'New Admission', 'Bulk Admission'],
      'academics': ['Classes'],
      'attendance': ['Registry', 'Daily Presence', 'Batch Audit'],
      'exams': ['Registry', 'Transcript History']
    }
  },
  { 
    id: 'role-bursar', 
    name: 'Bursar', 
    capabilities: {
      'dashboard': ['Summary'],
      'finance': ['Money Summary', 'Current Payments', 'Closing the Month', 'Find Trans History', 'Settings'],
      'students': ['Registry']
    }
  },
  { 
    id: 'role-faculty-head', 
    name: 'Faculty Head', 
    capabilities: {
      'dashboard': ['Summary'],
      'academics': ['Faculties', 'Staffs', 'Classes'],
      'courses': ['Catalog', 'New Module'],
      'instructors': ['Registry']
    }
  },
  {
    id: 'role-hr-manager', 
    name: 'HR Manager', 
    capabilities: {
      'dashboard': ['Summary'],
      'hr': ['Dashboard', 'Employees', 'Leave Management', 'Recruitment', 'Payroll'],
      'instructors': ['Registry', 'New Appointment']
    }
  }
];

export const INITIAL_SYSTEM_USERS: SystemUser[] = [
  {
    id: 'admin-1',
    username: 'admin',
    fullName: 'System Administrator',
    email: 'admin@university.edu',
    password: 'admin',
    role: 'Admin',
    status: 'Active',
    avatarUrl: ''
  },
  {
    id: 'registrar-1',
    username: 'registrar',
    fullName: 'Chief Registrar',
    email: 'registrar@university.edu',
    password: 'password',
    role: 'Registrar',
    status: 'Active',
    avatarUrl: ''
  }
];

export const INITIAL_STUDENTS: Student[] = [
  { id: '1', studentId: 'UNI-2023-0001', firstName: 'Alice', lastName: 'Johnson', email: 'alice@university.edu', grade: 'Undergraduate', faculty: 'Engineering', program: 'Computer Science', year: 2, semester: 3, enrollmentYear: '2023', enrollmentDate: '2023-09-01', status: 'Active', tuitionFee: 2500 },
  { id: '2', studentId: 'UNI-2022-0045', firstName: 'Bob', lastName: 'Smith', email: 'bob@university.edu', grade: 'Undergraduate', faculty: 'Science', program: 'Physics', year: 3, semester: 5, enrollmentYear: '2022', enrollmentDate: '2022-09-01', status: 'Active', tuitionFee: 2200 },
];

export const INITIAL_INSTRUCTORS: Instructor[] = [
  { id: '1', firstName: 'Maria', lastName: 'Garcia', email: 'sarah@university.edu', subject: 'Quantum Mechanics', faculty: 'Science', program: 'Physics', phone: '555-0101', status: 'Active', salary: 4500, joinDate: '2020-01-15', avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80' },
  { id: '2', firstName: 'James', lastName: 'Smith', email: 'alan@university.edu', subject: 'Artificial Intelligence', faculty: 'Engineering', program: 'Computer Science', phone: '555-0102', status: 'Active', salary: 4800, joinDate: '2019-08-20', avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&auto=format&fit=crop&q=80' },
];

export const INITIAL_COURSES: Course[] = [
  { id: '1', name: 'Introduction to Physics', code: 'PHY101', faculty: 'Science', program: 'Physics', credits: 4, description: 'Fundamental principles of mechanics.', year: 1, semester: 1, instructorIds: ['1'], roomIds: ['1'] },
  { id: '2', name: 'Advanced Algorithms', code: 'CS302', faculty: 'Engineering', program: 'Computer Science', credits: 3, description: 'Analysis of complex data structures.', year: 2, semester: 3, instructorIds: ['2'], roomIds: ['2'] },
];

export const INITIAL_EXAMS: Exam[] = [
  { id: '1', courseId: '2', subject: 'Midterm Evaluation', date: '2024-06-15', durationMinutes: 90, totalMarks: 100, instructorId: '2', faculty: 'Engineering', program: 'Computer Science', year: 2, semester: 3 },
];

export const INITIAL_EXAM_RESULTS: ExamResult[] = [
  { id: '1', examId: '1', studentId: '1', score: 85, date: '2024-06-16' },
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  { id: '1', date: '2024-05-20', studentId: '1', status: 'Present' },
];

export const INITIAL_BEHAVIOR_RECORDS: BehaviorRecord[] = [
  { id: '1', studentId: '1', date: '2024-04-10', type: 'Positive', description: 'Presented research at the national symposium.', reporter: 'Prof. Sarah Connor' },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', date: '2024-05-01', description: 'Semester Tuition', amount: 50000, totalAmount: 50000, balance: 0, type: 'Income', category: 'Tuition', relatedName: 'Alice Johnson', personId: '1', accountingClassification: 'Accounts Receivable', period: 'Fall 2024' },
];

export const INITIAL_FACULTIES: Faculty[] = [
  { id: '1', name: 'Engineering', code: 'ENG', dean: 'Prof. James Smith', budget: 500000, programs: [
      { name: 'Computer Science', durationYears: 4, semestersPerYear: 3 },
      { name: 'Electrical Engineering', durationYears: 4, semestersPerYear: 3 }
  ]},
  { id: '2', name: 'Science', code: 'SCI', dean: 'Prof. Maria Garcia', budget: 400000, programs: [
      { name: 'Physics', durationYears: 3, semestersPerYear: 2 }
  ]},
];

export const INITIAL_ROOMS: Room[] = [
  { id: '1', name: 'Lecture Hall 1', capacity: 150, type: 'Lecture Hall', building: 'Engineering A' },
  { id: '2', name: 'Cyber Lab', capacity: 40, type: 'Lab', building: 'Innovation Hub' },
];

export const INITIAL_SHIFTS: Shift[] = [
  { id: '1', name: 'Day Session', startTime: '08:00', endTime: '16:00' },
  { id: '2', name: 'Evening Session', startTime: '17:00', endTime: '22:00' },
];

export const INITIAL_CLASSES: SchoolClass[] = [
  {
    id: '1',
    name: 'CS-202-A',
    faculty: 'Engineering',
    program: 'Computer Science',
    year: 2,
    semester: 3,
    startDate: '2023-09-01',
    instructorId: '2',
    courseIds: ['2'],
    shiftId: '1',
    roomId: '2',
    studentIds: ['1'],
    examIds: ['1']
  }
];

export const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: '1',
    employeeId: '1',
    type: 'Annual',
    startDate: '2024-07-01',
    endDate: '2024-07-10',
    days: 10,
    reason: 'Summer Family Vacation',
    status: 'Approved',
    appliedOn: '2024-06-01',
    approvedBy: 'Admin'
  },
  {
    id: '2',
    employeeId: '2',
    type: 'Sick',
    startDate: '2024-05-10',
    endDate: '2024-05-12',
    days: 3,
    reason: 'Flu symptoms',
    status: 'Pending',
    appliedOn: '2024-05-09'
  }
];

export const INITIAL_JOB_VACANCIES: JobVacancy[] = [
  {
    id: '1',
    title: 'Senior Lecturer - Mathematics',
    department: 'Science',
    type: 'Full-time',
    location: 'Main Campus',
    status: 'Open',
    postedDate: '2024-05-01',
    closingDate: '2024-06-30',
    applicantsCount: 12,
    description: 'Seeking experienced mathematics lecturer for undergraduate courses.'
  },
  {
    id: '2',
    title: 'Lab Technician',
    department: 'Engineering',
    type: 'Full-time',
    location: 'Innovation Hub',
    status: 'Open',
    postedDate: '2024-05-15',
    closingDate: '2024-06-15',
    applicantsCount: 5,
    description: 'Maintain computer lab equipment and assist students.'
  }
];

export const COLOR_PRESETS = [
  { name: 'University Blue', color: '#1e40af', dark: '#1e3a8a' },
  { name: 'Academic Red', color: '#991b1b', dark: '#7f1d1d' },
  { name: 'Campus Green', color: '#065f46', dark: '#064e3b' },
  { name: 'Scholastic Gold', color: '#854d0e', dark: '#713f12' },
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-101',
    userId: 'usr-admin-1',
    username: 'admin',
    action: 'LOGIN',
    entity: 'Authentication',
    details: 'User admin authenticated via administrative security gateway with multi-factor token verification.',
    affectedNode: 'System -> Auth Gateway',
    ipAddress: '197.234.12.44',
    macAddress: 'F4:D4:88:5A:19:2C',
    device: 'Desktop Console (Chrome / macOS)',
    timestamp: '2026-09-23 08:30:15',
    status: 'Success'
  },
  {
    id: 'log-102',
    userId: 'usr-admin-1',
    username: 'admin',
    action: 'UPDATE',
    entity: 'Finance',
    details: 'Updated tuition semester schedule and fee structures for Academic Year 2026/2027.',
    affectedNode: 'Finance -> Settings',
    ipAddress: '197.234.12.44',
    macAddress: 'F4:D4:88:5A:19:2C',
    device: 'Desktop Console (Chrome / macOS)',
    timestamp: '2026-09-23 09:14:22',
    status: 'Success'
  },
  {
    id: 'log-103',
    userId: 'usr-reg-1',
    username: 'registrar',
    action: 'CREATE',
    entity: 'Student',
    details: 'Enrolled new candidate Farah Mohamed Hassan into Faculty of Computer Science & IT.',
    affectedNode: 'Students -> New Admission',
    ipAddress: '197.234.12.82',
    macAddress: '00:1E:67:8B:D3:45',
    device: 'Desktop Console (Firefox / Windows)',
    timestamp: '2026-09-23 09:45:10',
    status: 'Success'
  },
  {
    id: 'log-104',
    userId: 'usr-bursar-1',
    username: 'bursar',
    action: 'CREATE',
    entity: 'Finance',
    details: 'Issued official clearance receipt and validated ledger entry for tuition transaction #TX-9921.',
    affectedNode: 'Finance -> Current Payments',
    ipAddress: '197.234.12.19',
    macAddress: 'E8:6A:64:1C:78:9A',
    device: 'Desktop Console (Edge / Windows)',
    timestamp: '2026-09-23 10:02:44',
    status: 'Success'
  },
  {
    id: 'log-105',
    userId: 'usr-sec-bot',
    username: 'SYSTEM_BOT',
    action: 'SECURITY_EVENT',
    entity: 'Authentication',
    details: 'Multiple invalid password attempts detected for user account [guest_operator] exceeding security threshold.',
    affectedNode: 'Security -> Threat Guard',
    ipAddress: '41.223.109.15',
    macAddress: '70:85:C2:59:E4:10',
    device: 'Automated Agent',
    timestamp: '2026-09-23 10:15:30',
    status: 'Failed'
  },
  {
    id: 'log-106',
    userId: 'usr-admin-1',
    username: 'admin',
    action: 'ACCOUNT_LOCK',
    entity: 'User',
    details: 'Enforced administrative containment lock on account [guest_operator] pending security audit.',
    affectedNode: 'Management -> System Users',
    ipAddress: '197.234.12.44',
    macAddress: 'F4:D4:88:5A:19:2C',
    device: 'Desktop Console (Chrome / macOS)',
    timestamp: '2026-09-23 10:18:05',
    status: 'Warning'
  },
  {
    id: 'log-107',
    userId: 'usr-admin-1',
    username: 'admin',
    action: 'PERMISSION_CHANGE',
    entity: 'Security',
    details: 'Updated granular capability policies for role [Faculty Head] adding Exam schedule authorization.',
    affectedNode: 'Management -> Roles & Powers',
    ipAddress: '197.234.12.44',
    macAddress: 'F4:D4:88:5A:19:2C',
    device: 'Desktop Console (Chrome / macOS)',
    timestamp: '2026-09-23 10:45:18',
    status: 'Warning'
  },
  {
    id: 'log-108',
    userId: 'usr-reg-1',
    username: 'registrar',
    action: 'UPDATE',
    entity: 'Exams',
    details: 'Committed verified assessment grades for course CS401 (Advanced Algorithms) mid-term evaluation.',
    affectedNode: 'Exams -> Transcript History',
    ipAddress: '197.234.12.82',
    macAddress: '00:1E:67:8B:D3:45',
    device: 'Desktop Console (Firefox / Windows)',
    timestamp: '2026-09-23 11:20:00',
    status: 'Success'
  },
  {
    id: 'log-109',
    userId: 'usr-bursar-1',
    username: 'bursar',
    action: 'DELETE',
    entity: 'Finance',
    details: 'Requested administrative expungement and reversal of duplicate ledger transaction record #TX-4882.',
    affectedNode: 'Finance -> Closing the Month',
    ipAddress: '197.234.12.19',
    macAddress: 'E8:6A:64:1C:78:9A',
    device: 'Desktop Console (Edge / Windows)',
    timestamp: '2026-09-23 11:42:19',
    status: 'Flagged'
  },
  {
    id: 'log-110',
    userId: 'usr-admin-1',
    username: 'admin',
    action: 'UPDATE',
    entity: 'Profile Photo',
    details: 'Uploaded new high-resolution profile photo for user: University Administrator',
    affectedNode: 'User Settings -> Profile Media',
    ipAddress: '197.234.12.44',
    macAddress: 'F4:D4:88:5A:19:2C',
    device: 'Desktop Console (Chrome / macOS)',
    timestamp: '2026-09-23 12:10:05',
    status: 'Success'
  },
  {
    id: 'log-111',
    userId: 'usr-hr-1',
    username: 'hr_manager',
    action: 'UPDATE',
    entity: 'HR',
    details: 'Approved statutory maternity and emergency leave request #LR-104 for Faculty of Medicine staff.',
    affectedNode: 'HR -> Leave Management',
    ipAddress: '197.234.12.33',
    macAddress: 'BC:D0:74:2E:55:1A',
    device: 'Mobile Interface (Safari / iOS)',
    timestamp: '2026-09-23 12:05:40',
    status: 'Success'
  },
  {
    id: 'log-112',
    userId: 'usr-reg-1',
    username: 'registrar',
    action: 'CREATE',
    entity: 'Academics',
    details: 'Assigned Lecture Hall Engineering-B to Morning Shift Class CS-2024-A.',
    affectedNode: 'Academics -> Facilities',
    ipAddress: '197.234.12.82',
    macAddress: '00:1E:67:8B:D3:45',
    device: 'Desktop Console (Firefox / Windows)',
    timestamp: '2026-09-23 12:18:55',
    status: 'Success'
  },
  {
    id: 'log-113',
    userId: 'usr-admin-1',
    username: 'admin',
    action: 'SECURITY_EVENT',
    entity: 'System Core',
    details: 'Exported encrypted cryptographic system audit trail archive for institutional compliance review.',
    affectedNode: 'System Core -> Audit Ledger',
    ipAddress: '197.234.12.44',
    macAddress: 'F4:D4:88:5A:19:2C',
    device: 'Desktop Console (Chrome / macOS)',
    timestamp: '2026-09-23 12:35:12',
    status: 'Success'
  }
];

