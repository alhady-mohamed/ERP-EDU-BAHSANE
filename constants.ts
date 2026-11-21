
import { Student, Instructor, Exam, AttendanceRecord, Transaction, Course, ExamResult, BehaviorRecord, Faculty, Room, Shift, SchoolClass, SystemUser, RoleDefinition, LeaveRequest, JobVacancy, AuditLog, Certificate, CertificateTemplate } from './types';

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
  { id: 'hr', label: 'Human Resources', tabs: ['Dashboard', 'Employees', 'Attendance', 'Leave Management', 'Recruitment', 'Payroll'] },
  { id: 'courses', label: 'Courses', tabs: ['Catalog', 'New Module', 'Bulk Sync'] },
  { id: 'academics', label: 'Academics', tabs: ['Faculties', 'Classes', 'Facilities', 'Shifts'] },
  { id: 'exams', label: 'Exams', tabs: ['Registry', 'Schedule', 'Transcript History', 'Bulk Sync'] },
  { id: 'attendance', label: 'Attendance', tabs: ['Registry', 'Daily Presence', 'Batch Audit', 'Bulk Sync'] },
  { id: 'finance', label: 'Finance', tabs: ['Money Summary', 'Current Payments', 'Closing the Month', 'Find Trans History', 'Settings'] },
  { id: 'credentials', label: 'Credentials & Certificates', tabs: ['Issued Registry', 'Issue Certificate', 'Design Studio', 'Verification Portal'] },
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
      'exams': ['Registry', 'Transcript History'],
      'credentials': ['Issued Registry', 'Issue Certificate', 'Design Studio', 'Verification Portal']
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
      'academics': ['Faculties', 'Classes'],
      'courses': ['Catalog', 'New Module'],
      'instructors': ['Registry'],
      'credentials': ['Issued Registry', 'Verification Portal']
    }
  },
  {
    id: 'role-hr-manager', 
    name: 'HR Manager', 
    capabilities: {
      'dashboard': ['Summary'],
      'hr': ['Dashboard', 'Employees', 'Attendance', 'Leave Management', 'Recruitment', 'Payroll'],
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

export const INITIAL_CERTIFICATES: Certificate[] = [
  {
    id: 'cert-doc-001',
    serialNumber: 'EDU-DOC-2026-0042',
    certificateType: 'doctorate',
    recipientType: 'student',
    recipientId: '1',
    recipientName: 'Dr. Marian Hassan Sheikh',
    recipientEmail: 'marian.sheikh@university.edu',
    recipientNationalId: 'SO-NID-982144',
    titleOrDegree: 'Doctor of Philosophy (Ph.D.) in Computer Science',
    majorOrField: 'Artificial Intelligence & Distributed Computational Architecture',
    faculty: 'Engineering & Computing Sciences',
    program: 'Computer Science',
    honorsOrGrade: 'Summa Cum Laude (High Honors)',
    dissertationOrThesis: 'Scalable Cryptographic Consensus Protocols for Resilient Distributed Public Infrastructure',
    citation: 'By authority of the Senate and Faculty Council, having satisfied all institutional requirements, rigorous comprehensive examinations, and successfully defended the doctoral dissertation, this highest degree of Doctor of Philosophy is hereby conferred with all honors, rights, and privileges pertaining thereto.',
    issueDate: '2026-08-15',
    graduationDate: '2026-08-15',
    institutionName: 'EduBahsane University & Academic Registry',
    signatories: [
      { name: 'Prof. Dr. Dahir Shire', title: 'President & Vice-Chancellor' },
      { name: 'Prof. Marian Duale', title: 'Dean of Graduate Studies' },
      { name: 'Dr. Ahmed Koshin', title: 'University Chief Registrar' }
    ],
    sealStyle: 'gold',
    templateTheme: 'classic-gold',
    verificationCode: 'VER-8821-DOC-92',
    status: 'Valid',
    createdAt: '2026-08-15 10:00:00',
    createdBy: 'Chief Registrar'
  },
  {
    id: 'cert-mas-002',
    serialNumber: 'EDU-MAS-2026-0118',
    certificateType: 'master',
    recipientType: 'student',
    recipientId: '2',
    recipientName: 'Ahmed Jama Farah',
    recipientEmail: 'ahmed.jama@university.edu',
    recipientNationalId: 'SO-NID-671239',
    titleOrDegree: 'Master of Science (M.Sc.) in Public Health',
    majorOrField: 'Epidemiology, Health Informatics & Biostatistics',
    faculty: 'Health Sciences & Medicine',
    program: 'Public Health',
    honorsOrGrade: 'First Class with Distinction',
    dissertationOrThesis: 'Digital Surveillance Models in Mitigating Vector-Borne Outbreaks in Arid Climates',
    citation: 'Having fulfilled all postgraduate curriculum curricula, practical clinical research methodologies, and defended the postgraduate thesis with exemplary merit, the University Senate hereby confers the degree of Master of Science with all rights and honors attached.',
    issueDate: '2026-07-20',
    graduationDate: '2026-07-20',
    institutionName: 'EduBahsane University & Academic Registry',
    signatories: [
      { name: 'Prof. Dr. Dahir Shire', title: 'President & Vice-Chancellor' },
      { name: 'Dr. Asha Mire Warsame', title: 'Dean of Health Sciences' },
      { name: 'Dr. Ahmed Koshin', title: 'University Chief Registrar' }
    ],
    sealStyle: 'emerald',
    templateTheme: 'academic-emerald',
    verificationCode: 'VER-4409-MAS-33',
    status: 'Valid',
    createdAt: '2026-07-20 11:30:00',
    createdBy: 'Chief Registrar'
  },
  {
    id: 'cert-bac-003',
    serialNumber: 'EDU-BAC-2026-1049',
    certificateType: 'bachelor',
    recipientType: 'student',
    recipientId: '1',
    recipientName: 'Fatima Abdi Mohamed',
    recipientEmail: 'fatima.abdi@university.edu',
    recipientNationalId: 'SO-NID-451992',
    titleOrDegree: 'Bachelor of Science (B.Sc.) in Software Engineering',
    majorOrField: 'Cloud Engineering & Enterprise Systems',
    faculty: 'Engineering & Computing Sciences',
    program: 'Software Engineering',
    honorsOrGrade: 'First Class Honours (GPA: 3.94 / 4.00)',
    citation: 'Having diligently completed the prescribed four-year institutional program of studies, acquired requisite credit units, and complied with the academic regulations of this university, the Degree of Bachelor of Science is hereby awarded with First Class Honours.',
    issueDate: '2026-06-30',
    graduationDate: '2026-06-30',
    institutionName: 'EduBahsane University & Academic Registry',
    signatories: [
      { name: 'Prof. Dr. Dahir Shire', title: 'President & Vice-Chancellor' },
      { name: 'Eng. Hassan Nur', title: 'Dean of Engineering' },
      { name: 'Dr. Ahmed Koshin', title: 'University Chief Registrar' }
    ],
    sealStyle: 'royal-blue',
    templateTheme: 'modern-executive',
    verificationCode: 'VER-9182-BAC-11',
    status: 'Valid',
    createdAt: '2026-06-30 09:15:00',
    createdBy: 'Chief Registrar'
  },
  {
    id: 'cert-dip-004',
    serialNumber: 'EDU-DIP-2026-0305',
    certificateType: 'diploma',
    recipientType: 'student',
    recipientId: '2',
    recipientName: 'Sahra Omar Nur',
    recipientEmail: 'sahra.omar@university.edu',
    recipientNationalId: 'SO-NID-339841',
    titleOrDegree: 'Higher National Diploma in Network Security',
    majorOrField: 'Cyber Defense & Enterprise Infrastructure',
    faculty: 'Engineering & Computing Sciences',
    program: 'Information Technology',
    honorsOrGrade: 'Distinction',
    citation: 'This Diploma certifies that the candidate has completed all required laboratory practical assessments, technical certifications, and theoretical coursework in Network Infrastructure & Cyber Security to the rigorous standards of this institution.',
    issueDate: '2026-05-18',
    graduationDate: '2026-05-18',
    institutionName: 'EduBahsane University & Academic Registry',
    signatories: [
      { name: 'Prof. Dr. Dahir Shire', title: 'President & Vice-Chancellor' },
      { name: 'Eng. Hassan Nur', title: 'Dean of Engineering' },
      { name: 'Dr. Ahmed Koshin', title: 'University Chief Registrar' }
    ],
    sealStyle: 'royal-blue',
    templateTheme: 'modern-executive',
    verificationCode: 'VER-7261-DIP-84',
    status: 'Valid',
    createdAt: '2026-05-18 14:00:00',
    createdBy: 'Chief Registrar'
  },
  {
    id: 'cert-crs-005',
    serialNumber: 'EDU-CRS-2026-0812',
    certificateType: 'course',
    recipientType: 'student',
    recipientName: 'Mohamed Ali Warsame',
    recipientEmail: 'mohamed.ali@university.edu',
    recipientNationalId: 'SO-NID-119283',
    titleOrDegree: 'Certificate of Modular Course Completion',
    majorOrField: 'Advanced Full-Stack Engineering & Microservices Architecture',
    faculty: 'Engineering & Computing Sciences',
    program: 'Computer Science',
    courseCode: 'CS-401',
    honorsOrGrade: 'Grade: A+ (Outstanding Performance)',
    citation: 'This modular academic credential certifies successful completion of intensive professional training, capstone project execution, and examination requirements in Advanced Full-Stack Systems & Distributed Computing.',
    issueDate: '2026-04-12',
    institutionName: 'EduBahsane University & Academic Registry',
    signatories: [
      { name: 'Eng. Hassan Nur', title: 'Dean of Engineering' },
      { name: 'Prof. Marian Duale', title: 'Lead Course Proctor' }
    ],
    sealStyle: 'gold',
    templateTheme: 'classic-gold',
    verificationCode: 'VER-1123-CRS-55',
    status: 'Valid',
    createdAt: '2026-04-12 16:45:00',
    createdBy: 'Chief Registrar'
  },
  {
    id: 'cert-hon-006',
    serialNumber: 'EDU-HON-2026-0019',
    certificateType: 'honorary',
    recipientType: 'instructor',
    recipientId: 'inst-1',
    recipientName: 'Prof. Eng. Mohamed Ali Koshin',
    recipientEmail: 'koshin@university.edu',
    recipientNationalId: 'SO-EMP-7801',
    titleOrDegree: 'Honorary Award of Institutional Excellence (Shahaado Sharaf)',
    majorOrField: 'Decade of Exemplary Pedagogical Service & Technological Innovation',
    faculty: 'Faculty of Engineering & Telecommunications',
    honorsOrGrade: 'Presidential Gold Citation for Academic Distinction',
    citation: 'In recognition of outstanding dedication, ground-breaking research mentorship, visionary pedagogical leadership, and unwavering commitment to elevating academic excellence across the institution, this Certificate of Honor (Shahaado Sharaf) is solemnly presented.',
    issueDate: '2026-09-01',
    institutionName: 'EduBahsane University & Academic Registry',
    signatories: [
      { name: 'Prof. Dr. Dahir Shire', title: 'President & Vice-Chancellor' },
      { name: 'Dr. Ahmed Koshin', title: 'University Chief Registrar' }
    ],
    sealStyle: 'crimson',
    templateTheme: 'distinguished-crimson',
    verificationCode: 'VER-9901-HON-07',
    status: 'Valid',
    createdAt: '2026-09-01 10:00:00',
    createdBy: 'System Administrator'
  }
];

export const INITIAL_CERTIFICATE_TEMPLATES: CertificateTemplate[] = [
  {
    id: 'tpl-diploma-gold',
    name: 'Classical Ivy-League Diploma',
    description: 'Traditional academic diploma with double 24K gold guilloche borders, formal serif script, and embossed seal.',
    category: 'diploma',
    paperOrientation: 'landscape',
    isDefault: true,
    createdAt: '2026-09-01 09:00:00',
    cssStyles: `
.cert-container {
  background: #FCFBF7;
  padding: 40px;
  border: 12px double #B48228;
  font-family: 'Times New Roman', Georgia, serif;
  color: #1e293b;
  text-align: center;
  position: relative;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
}
.cert-header {
  font-size: 26px;
  font-weight: 900;
  letter-spacing: 4px;
  color: #1e3a8a;
  text-transform: uppercase;
  margin-bottom: 4px;
}
.cert-sub {
  font-size: 11px;
  letter-spacing: 2px;
  color: #64748b;
  text-transform: uppercase;
  margin-bottom: 20px;
}
.cert-title {
  font-size: 18px;
  font-weight: bold;
  color: #b45309;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin: 15px 0;
}
.cert-recipient {
  font-size: 34px;
  font-weight: 900;
  color: #0f172a;
  border-bottom: 2px solid #d97706;
  display: inline-block;
  padding: 0 30px 6px;
  margin: 15px 0;
  text-transform: uppercase;
}
.cert-degree {
  font-size: 20px;
  font-weight: bold;
  color: #1e3a8a;
  margin: 8px 0;
}
.cert-details {
  font-size: 13px;
  color: #475569;
  margin-bottom: 12px;
}
.cert-citation {
  font-size: 12px;
  font-style: italic;
  color: #64748b;
  max-width: 650px;
  margin: 0 auto 30px;
  line-height: 1.6;
}
.cert-footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-top: 25px;
  padding-top: 15px;
  border-top: 1px solid #cbd5e1;
}
.cert-sig-line {
  border-bottom: 1px solid #94a3b8;
  width: 160px;
  margin: 0 auto 5px;
  font-style: italic;
  font-size: 11px;
}
.cert-sig-name {
  font-size: 11px;
  font-weight: bold;
  color: #1e293b;
}
.cert-sig-title {
  font-size: 9px;
  color: #64748b;
  text-transform: uppercase;
}
.cert-seal {
  width: 70px;
  height: 70px;
  background: radial-gradient(circle, #fde68a, #d97706);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-weight: 900;
  color: #78350f;
  border: 2px dashed #92400e;
  box-shadow: 0 4px 10px rgba(217, 119, 6, 0.3);
}
.cert-meta {
  font-family: monospace;
  font-size: 9px;
  color: #94a3b8;
  margin-top: 15px;
  display: flex;
  justify-content: space-between;
}
`,
    htmlContent: `
<div class="cert-container">
  <div class="cert-header">{{institution_name}}</div>
  <div class="cert-sub">Institutional Senate & Academic Registry</div>

  <div class="cert-title">Higher Academic Diploma</div>

  <p style="font-size: 12px; font-style: italic; color: #64748b; margin: 5px 0;">
    By authority of the University Academic Council, be it known that
  </p>

  <div class="cert-recipient">{{recipient_name}}</div>

  <p style="font-size: 12px; color: #475569; margin: 4px 0;">
    has successfully completed all required curricula, assessments, and standards for the award of
  </p>

  <div class="cert-degree">{{degree_title}}</div>
  <div class="cert-details">{{major_field}} • {{faculty_name}}</div>
  <div style="font-size: 12px; font-weight: bold; color: #b45309; margin: 6px 0;">{{honors_grade}}</div>

  <div class="cert-citation">{{citation}}</div>

  <div class="cert-footer">
    <div style="text-align: center;">
      <div class="cert-sig-line">{{signatory_1_name}}</div>
      <div class="cert-sig-name">{{signatory_1_name}}</div>
      <div class="cert-sig-title">{{signatory_1_title}}</div>
    </div>

    <div style="display: flex; align-items: center; gap: 15px;">
      <div class="cert-seal">OFFICIAL<br/>SEAL</div>
      <div style="width: 60px; height: 60px;">{{qr_code}}</div>
    </div>

    <div style="text-align: center;">
      <div class="cert-sig-line">{{signatory_2_name}}</div>
      <div class="cert-sig-name">{{signatory_2_name}}</div>
      <div class="cert-sig-title">{{signatory_2_title}}</div>
    </div>
  </div>

  <div class="cert-meta">
    <span>SERIAL: {{serial_number}}</span>
    <span>VERIFICATION CODE: {{verification_code}}</span>
    <span>DATE: {{issue_date}}</span>
  </div>
</div>
`
  },
  {
    id: 'tpl-course-executive',
    name: 'Executive Course Completion',
    description: 'Modern, crisp certificate layout designed for modular masteries, intensive training bootcamps, and professional short courses.',
    category: 'course',
    paperOrientation: 'landscape',
    isDefault: false,
    createdAt: '2026-09-05 11:30:00',
    cssStyles: `
.course-card {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  padding: 40px;
  border: 4px solid #1e40af;
  border-radius: 16px;
  font-family: system-ui, -apple-system, sans-serif;
  color: #0f172a;
  text-align: center;
  position: relative;
  box-shadow: 0 10px 25px rgba(30, 64, 175, 0.08);
}
.course-brand {
  font-size: 20px;
  font-weight: 900;
  color: #1e40af;
  letter-spacing: 3px;
  text-transform: uppercase;
}
.course-badge {
  display: inline-block;
  padding: 4px 16px;
  background: #eff6ff;
  color: #2563eb;
  border: 1px solid #bfdbfe;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  margin: 15px 0 10px;
}
.course-user {
  font-size: 32px;
  font-weight: 900;
  color: #0f172a;
  margin: 10px 0;
}
.course-name {
  font-size: 22px;
  font-weight: 800;
  color: #1d4ed8;
  margin: 8px 0;
}
.course-desc {
  font-size: 12px;
  color: #475569;
  max-width: 600px;
  margin: 10px auto 25px;
  line-height: 1.6;
}
.course-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
}
`,
    htmlContent: `
<div class="course-card">
  <div class="course-brand">{{institution_name}}</div>
  <div style="font-size: 10px; color: #64748b; letter-spacing: 1px; text-transform: uppercase;">Professional Academy & Modular Certification</div>

  <div class="course-badge">Certificate of Modular Course Completion</div>

  <p style="font-size: 12px; color: #64748b; margin: 6px 0;">This official credential verifies that</p>
  <div class="course-user">{{recipient_name}}</div>
  <p style="font-size: 12px; color: #64748b; margin: 4px 0;">has successfully met all instructional milestones, practical labs, and examination criteria for</p>

  <div class="course-name">{{degree_title}}</div>
  <div style="font-size: 12px; font-weight: bold; color: #059669;">{{honors_grade}}</div>

  <div class="course-desc">{{citation}}</div>

  <div class="course-footer">
    <div style="text-align: left;">
      <div style="font-size: 11px; font-weight: 800; color: #0f172a;">{{signatory_1_name}}</div>
      <div style="font-size: 9px; color: #64748b; text-transform: uppercase;">{{signatory_1_title}}</div>
      <div style="font-size: 9px; font-family: monospace; color: #94a3b8; margin-top: 4px;">DATE: {{issue_date}}</div>
    </div>

    <div style="display: flex; align-items: center; gap: 12px;">
      <div style="width: 55px; height: 55px;">{{qr_code}}</div>
      <div style="text-align: left; font-family: monospace; font-size: 9px; color: #64748b;">
        <div><strong>SERIAL:</strong> {{serial_number}}</div>
        <div><strong>HASH:</strong> {{verification_code}}</div>
      </div>
    </div>
  </div>
</div>
`
  },
  {
    id: 'tpl-doctoral-laurel',
    name: 'Doctoral Senate Parchment (Ph.D.)',
    description: 'Regal classical parchment for Doctor of Philosophy degrees, featuring Latin academic headings, dissertation block, and high honors citation.',
    category: 'doctorate',
    paperOrientation: 'landscape',
    isDefault: false,
    createdAt: '2026-09-10 14:00:00',
    cssStyles: `
.doc-parchment {
  background: #FEFDF9;
  padding: 45px;
  border: 14px solid #78350f;
  outline: 2px solid #b45309;
  font-family: 'Georgia', serif;
  color: #1e1b4b;
  text-align: center;
  position: relative;
}
.doc-uni {
  font-size: 28px;
  font-weight: 900;
  letter-spacing: 5px;
  color: #78350f;
  text-transform: uppercase;
}
.doc-degree-banner {
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 3px;
  color: #92400e;
  text-transform: uppercase;
  margin: 18px 0;
}
.doc-candidate {
  font-size: 36px;
  font-weight: 900;
  color: #0f172a;
  border-bottom: 3px solid #b45309;
  display: inline-block;
  padding: 0 40px 8px;
  margin: 15px 0;
  text-transform: uppercase;
}
.doc-dissertation {
  font-size: 13px;
  font-style: italic;
  color: #4b5563;
  margin: 8px auto;
  max-width: 600px;
}
`,
    htmlContent: `
<div class="doc-parchment">
  <div class="doc-uni">{{institution_name}}</div>
  <div style="font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #92400e; margin-top: 4px;">CONSEIL ACADÉMIQUE ET SÉNAT UNIVERSITAIRE</div>

  <div class="doc-degree-banner">DEGREE OF DOCTOR OF PHILOSOPHY (PH.D.)</div>

  <p style="font-size: 13px; font-style: italic; color: #4b5563; margin: 10px 0;">
    The Senate of the University, upon the recommendation of the Faculty of Graduate Studies, hereby confers upon
  </p>

  <div class="doc-candidate">{{recipient_name}}</div>

  <div style="font-size: 22px; font-weight: bold; color: #1e3a8a; margin: 10px 0;">{{degree_title}}</div>
  <div style="font-size: 13px; font-weight: 600; color: #475569;">{{major_field}} • {{faculty_name}}</div>
  <div style="font-size: 13px; font-weight: bold; color: #b45309; margin: 8px 0;">✧ {{honors_grade}} ✧</div>

  <div class="doc-dissertation">Dissertation Defense: "{{dissertation_thesis}}"</div>
  <div style="font-size: 12px; color: #64748b; max-width: 650px; margin: 10px auto; line-height: 1.5;">{{citation}}</div>

  <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 30px; padding-top: 15px; border-top: 1px solid #cbd5e1;">
    <div style="text-align: center;">
      <div style="border-bottom: 1px solid #94a3b8; width: 170px; margin: 0 auto 5px; font-style: italic; font-size: 11px;">{{signatory_1_name}}</div>
      <div style="font-size: 11px; font-weight: bold;">{{signatory_1_name}}</div>
      <div style="font-size: 9px; color: #64748b; text-transform: uppercase;">{{signatory_1_title}}</div>
    </div>

    <div style="display: flex; align-items: center; gap: 15px;">
      <div style="width: 70px; height: 70px; border-radius: 50%; background: #d97706; color: white; display: flex; align-items: center; justify-content: center; font-size: 8px; font-weight: 900; text-align: center; border: 2px solid #b45309;">
        PRESIDENTIAL<br/>GOLD SEAL
      </div>
      <div style="width: 60px; height: 60px;">{{qr_code}}</div>
    </div>

    <div style="text-align: center;">
      <div style="border-bottom: 1px solid #94a3b8; width: 170px; margin: 0 auto 5px; font-style: italic; font-size: 11px;">{{signatory_2_name}}</div>
      <div style="font-size: 11px; font-weight: bold;">{{signatory_2_name}}</div>
      <div style="font-size: 9px; color: #64748b; text-transform: uppercase;">{{signatory_2_title}}</div>
    </div>
  </div>

  <div style="font-family: monospace; font-size: 9px; color: #94a3b8; margin-top: 15px; display: flex; justify-content: space-between;">
    <span>SERIAL: {{serial_number}}</span>
    <span>CRYPTOGRAPHIC HASH: {{verification_code}}</span>
    <span>CONFERRED: {{issue_date}}</span>
  </div>
</div>
`
  },
  {
    id: 'tpl-honorary-crimson',
    name: 'Presidential Honorary Award (Shahaado Sharaf)',
    description: 'Regal crimson and gilded insignia for faculty honors, lifetime service awards, and institutional certificates of appreciation.',
    category: 'honorary',
    paperOrientation: 'landscape',
    isDefault: false,
    createdAt: '2026-09-15 16:00:00',
    cssStyles: `
.hon-frame {
  background: #FFFDFD;
  padding: 40px;
  border: 10px solid #991b1b;
  outline: 2px solid #dc2626;
  font-family: 'Georgia', serif;
  color: #1f2937;
  text-align: center;
  position: relative;
}
.hon-gold {
  color: #b45309;
  font-weight: bold;
}
`,
    htmlContent: `
<div class="hon-frame">
  <div style="font-size: 24px; font-weight: 900; letter-spacing: 4px; color: #991b1b; text-transform: uppercase;">{{institution_name}}</div>
  <div style="font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: #b45309; margin-top: 4px;">Office of the President & Board of Trustees</div>

  <div style="font-size: 18px; font-weight: 900; letter-spacing: 2px; color: #991b1b; text-transform: uppercase; margin: 18px 0;">
    CERTIFICATE OF HONORARY EXCELLENCE (SHAHAADO SHARAF)
  </div>

  <p style="font-size: 13px; font-style: italic; color: #4b5563; margin: 8px 0;">
    Presented with the highest gratitude and esteem to
  </p>

  <div style="font-size: 34px; font-weight: 900; color: #0f172a; border-bottom: 2px solid #991b1b; display: inline-block; padding: 0 30px 6px; margin: 12px 0;">
    {{recipient_name}}
  </div>

  <div style="font-size: 18px; font-weight: bold; color: #991b1b; margin: 8px 0;">{{degree_title}}</div>
  <div class="hon-gold" style="font-size: 12px; margin-bottom: 15px;">✧ {{honors_grade}} ✧</div>

  <div style="font-size: 12px; color: #4b5563; max-width: 650px; margin: 0 auto 25px; line-height: 1.6;">
    {{citation}}
  </div>

  <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 25px; padding-top: 15px; border-top: 1px solid #fee2e2;">
    <div style="text-align: center;">
      <div style="border-bottom: 1px solid #991b1b; width: 160px; margin: 0 auto 4px; font-style: italic; font-size: 11px;">{{signatory_1_name}}</div>
      <div style="font-size: 11px; font-weight: bold;">{{signatory_1_name}}</div>
      <div style="font-size: 9px; color: #64748b;">{{signatory_1_title}}</div>
    </div>

    <div style="display: flex; align-items: center; gap: 15px;">
      <div style="width: 65px; height: 65px; border-radius: 50%; background: #991b1b; color: #fef08a; display: flex; align-items: center; justify-content: center; font-size: 8px; font-weight: 900; text-align: center;">
        HONORARY<br/>MEDAL
      </div>
      <div style="width: 55px; height: 55px;">{{qr_code}}</div>
    </div>

    <div style="text-align: center;">
      <div style="border-bottom: 1px solid #991b1b; width: 160px; margin: 0 auto 4px; font-style: italic; font-size: 11px;">{{signatory_2_name}}</div>
      <div style="font-size: 11px; font-weight: bold;">{{signatory_2_name}}</div>
      <div style="font-size: 9px; color: #64748b;">{{signatory_2_title}}</div>
    </div>
  </div>

  <div style="font-family: monospace; font-size: 9px; color: #94a3b8; margin-top: 15px; display: flex; justify-content: space-between;">
    <span>SERIAL: {{serial_number}}</span>
    <span>CODE: {{verification_code}}</span>
    <span>DATE: {{issue_date}}</span>
  </div>
</div>
`
  }
];



