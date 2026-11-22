import { Faculty, Course, Program } from '../../types';
import campusHeroImg from '../../src/assets/images/university_campus_hero_1795034785966.jpg';
import researchLabImg from '../../src/assets/images/uni_research_lab_1795325685248.jpg';
import libraryHallImg from '../../src/assets/images/uni_library_hall_1795325687380.jpg';
import campusStudentsImg from '../../src/assets/images/uni_campus_students_1795325689821.jpg';
import convocationHallImg from '../../src/assets/images/uni_convocation_hall_1795325689411.jpg';
import lectureSeminarImg from '../../src/assets/images/uni_lecture_seminar_1795326938661.jpg';
import medicalTrainingImg from '../../src/assets/images/uni_medical_training_1795326940035.jpg';
import engineeringStudioImg from '../../src/assets/images/uni_engineering_studio_1795326940461.jpg';
import graduationScholarsImg from '../../src/assets/images/uni_graduation_scholars_1795326941172.jpg';

export type UniversityPageId =
  | 'home'
  | 'about'
  | 'academics'
  | 'admissions'
  | 'research'
  | 'news'
  | 'contact';

export type SupportedLang = 'en' | 'so' | 'ar' | 'am';

export const UNIVERSITY_MEDIA = {
  campusHero: campusHeroImg,
  researchLab: researchLabImg,
  libraryHall: libraryHallImg,
  campusStudents: campusStudentsImg,
  convocationHall: convocationHallImg,
  lectureSeminar: lectureSeminarImg,
  medicalTraining: medicalTrainingImg,
  engineeringStudio: engineeringStudioImg,
  graduationScholars: graduationScholarsImg,
} as const;

export function deduplicateFaculties(faculties: Faculty[]): Faculty[] {
  const byKey = new Map<string, Faculty>();
  faculties.forEach((fac) => {
    const key = (fac.code || fac.name || fac.id).trim().toLowerCase();
    const existing = byKey.get(key);
    const seenProgs = new Map<string, Program>();

    if (existing) {
      (existing.programs || []).forEach((p) => {
        const pKey = p.name.trim().toLowerCase();
        if (pKey && !seenProgs.has(pKey)) seenProgs.set(pKey, p);
      });
      (fac.programs || []).forEach((p) => {
        const pKey = p.name.trim().toLowerCase();
        if (pKey && !seenProgs.has(pKey)) seenProgs.set(pKey, p);
      });
      byKey.set(key, {
        ...existing,
        dean: existing.dean || fac.dean,
        programs: Array.from(seenProgs.values()),
      });
    } else {
      (fac.programs || []).forEach((p) => {
        const pKey = p.name.trim().toLowerCase();
        if (pKey && !seenProgs.has(pKey)) seenProgs.set(pKey, p);
      });
      byKey.set(key, {
        ...fac,
        programs: Array.from(seenProgs.values()),
      });
    }
  });
  return Array.from(byKey.values());
}

export function deduplicateCourses(courses: Course[]): Course[] {
  const seen = new Set<string>();
  return courses.filter((c) => {
    const key = `${(c.code || '').trim().toLowerCase()}::${(c.name || '').trim().toLowerCase()}::${(c.program || '').trim().toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export interface UniversityNewsItem {
  id: string;
  category: 'announcements' | 'research' | 'events' | 'calendar';
  categoryLabel: string;
  date: string;
  office: string;
  title: string;
  excerpt: string;
  body: string[];
  location?: string;
  image: string;
  imageAlt: string;
}

export interface UniversitySiteCopy {
  nav: {
    home: string;
    about: string;
    academics: string;
    admissions: string;
    research: string;
    news: string;
    contact: string;
    portalSignIn: string;
    verifyId: string;
    menu: string;
    language: string;
    appearance: string;
    light: string;
    dark: string;
    system: string;
    primaryNavLabel: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    imageCaption: string;
    prevSlideLabel: string;
    nextSlideLabel: string;
    metrics: {
      scholarsLabel: string;
      scholarsSub: string;
      facultiesLabel: string;
      facultiesSub: string;
      programsLabel: string;
      programsSub: string;
      facultyLabel: string;
      facultySub: string;
    };
    verifyBarTitle: string;
    verifyPlaceholder: string;
    verifyButton: string;
    gallerySlides: Array<{
      id: string;
      shortLabel: string;
      caption: string;
      image: string;
    }>;
  };
  homeSections: {
    facultiesKicker: string;
    facultiesTitle: string;
    facultiesDesc: string;
    exploreCatalog: string;
    programsCountSuffix: string;
    deanPrefix: string;
    defaultDean: string;
    yearShortSuffix: string;
    viewFacultyPrograms: string;
    viewAllFaculties: string;
    knowledgeKicker: string;
    knowledgeTitle: string;
    knowledgeDesc: string;
    knowledgePillars: Array<{
      code: string;
      title: string;
      desc: string;
      image: string;
      imageAlt: string;
      targetPage: UniversityPageId;
      ctaLabel: string;
    }>;
    campusKicker: string;
    campusTitle: string;
    campusDesc: string;
    exploreResearchCampus: string;
    triptych: Array<{
      index: string;
      title: string;
      summary: string;
      meta: string;
      image: string;
      imageAlt: string;
      targetPage: UniversityPageId;
    }>;
    newsKicker: string;
    newsTitle: string;
    newsDesc: string;
    allNewsBtn: string;
    readArticle: string;
    voicesKicker: string;
    voicesTitle: string;
    voicesDesc: string;
    accreditationPoints: string[];
    quotes: Array<{
      quote: string;
      name: string;
      role: string;
    }>;
    closingBannerTitle: string;
    closingBannerDesc: string;
    closingPrimaryBtn: string;
    closingSecondaryBtn: string;
  };
  about: {
    kicker: string;
    title: string;
    subtitle: string;
    rectorKicker: string;
    rectorTitle: string;
    rectorName: string;
    rectorRole: string;
    rectorMessage: string[];
    pillarsTitle: string;
    pillars: Array<{
      index: string;
      title: string;
      desc: string;
    }>;
    governanceTitle: string;
    governanceDesc: string;
    offices: Array<{
      office: string;
      holder: string;
      mandate: string;
    }>;
    accreditationTitle: string;
    accreditationBody: string;
    benchmarks: Array<{
      metric: string;
      label: string;
      context: string;
    }>;
    facultyCouncilTitle: string;
    academicsDirectoryBtn: string;
    defaultDean: string;
  };
  academics: {
    kicker: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    clearSearchLabel: string;
    allFaculties: string;
    programsAvailable: string;
    yearsLabel: string;
    semestersLabel: string;
    defaultDeanOffice: string;
    defaultDeanSenate: string;
    viewCurriculum: string;
    applyProgram: string;
    noResults: string;
    resetFilter: string;
    modal: {
      curriculumTitle: string;
      overview: string;
      duration: string;
      semesters: string;
      dean: string;
      coursesTitle: string;
      noCoursesListed: string;
      credits: string;
      yearSem: string;
      close: string;
      applyNow: string;
    };
    calendarKicker: string;
    calendarTitle: string;
    calendarDesc: string;
    calendarHeaders: [string, string, string];
    calendarRows: Array<{
      term: string;
      dates: string;
      milestone: string;
    }>;
  };
  admissions: {
    kicker: string;
    title: string;
    subtitle: string;
    tracksTitle: string;
    tracks: Array<{
      code: string;
      title: string;
      requirement: string;
      documents: string[];
    }>;
    stepsTitle: string;
    steps: Array<{
      step: string;
      title: string;
      desc: string;
    }>;
    tuitionTitle: string;
    tuitionDesc: string;
    tuitionHeaders: [string, string, string, string];
    tuitionRows: Array<[string, string, string, string]>;
    formTitle: string;
    formDesc: string;
    fields: {
      fullName: string;
      email: string;
      phone: string;
      program: string;
      intake: string;
      statement: string;
      submit: string;
      selectProgram: string;
    };
    intakeOptions: string[];
    validation: {
      nameRequired: string;
      emailInvalid: string;
      phoneInvalid: string;
      programRequired: string;
    };
    successTitle: string;
    successDesc: string;
    referenceLabel: string;
    submitAnother: string;
    verifyBoxTitle: string;
    verifyBoxDesc: string;
    verifyBoxBtn: string;
    calculator: {
      title: string;
      desc: string;
      facultyLabel: string;
      scholarshipLabel: string;
      semesterFeeLabel: string;
      waiverLabel: string;
      netSemesterLabel: string;
      netAnnualLabel: string;
      applyWithTrackBtn: string;
      options: Array<{
        id: string;
        label: string;
        baseSemesterUsd: number;
      }>;
      tiers: Array<{
        pct: number;
        label: string;
      }>;
    };
    faqTitle: string;
    faqs: Array<{
      q: string;
      a: string;
    }>;
  };
  research: {
    kicker: string;
    title: string;
    subtitle: string;
    directorLabel: string;
    tabs: {
      institutes: string;
      library: string;
      campusLife: string;
    };
    institutes: Array<{
      code: string;
      name: string;
      focus: string;
      lead: string;
      publications: string;
    }>;
    libraryTitle: string;
    libraryDesc: string;
    libraryHighlights: Array<{
      label: string;
      value: string;
      detail: string;
    }>;
    campusTitle: string;
    campusDesc: string;
    societies: Array<{
      title: string;
      category: string;
      desc: string;
    }>;
  };
  news: {
    kicker: string;
    title: string;
    subtitle: string;
    readBtn: string;
    filters: {
      all: string;
      announcements: string;
      research: string;
      events: string;
      calendar: string;
    };
    closeModal: string;
    items: UniversityNewsItem[];
  };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    officesTitle: string;
    offices: Array<{
      name: string;
      email: string;
      hours: string;
      location: string;
    }>;
    campusAddressLabel: string;
    phoneLabel: string;
    emailLabel: string;
    hoursLabel: string;
    hoursValue: string;
    formTitle: string;
    formDesc: string;
    fields: {
      name: string;
      email: string;
      department: string;
      subject: string;
      message: string;
      send: string;
    };
    departments: string[];
    validationError: string;
    sentTitle: string;
    sentDesc: string;
    sendAnother: string;
    defaultAddress: string;
  };
  lookup: {
    title: string;
    subtitle: string;
    placeholder: string;
    searchBtn: string;
    notFound: string;
    activeStatus: string;
    gpa: string;
    level: string;
    faculty: string;
    program: string;
    examsTitle: string;
    conductTitle: string;
    noExams: string;
    noConduct: string;
    close: string;
    printRecord: string;
    yearShortPrefix: string;
    semShortPrefix: string;
    examPrefix: string;
  };
  footer: {
    tagline: string;
    explore: string;
    resources: string;
    connect: string;
    verifyRecord: string;
    portalLogin: string;
    languageLabel: string;
    themeLabel: string;
    rights: string;
    charterNote: string;
  };
}

const EN_COPY: UniversitySiteCopy = {
  nav: {
    home: 'Home',
    about: 'About',
    academics: 'Academics',
    admissions: 'Admissions',
    research: 'Research',
    news: 'News',
    contact: 'Contact',
    portalSignIn: 'Portal Sign In',
    verifyId: 'Verify Student ID',
    menu: 'Menu',
    language: 'Language',
    appearance: 'Appearance',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    primaryNavLabel: 'Primary university navigation',
  },
  hero: {
    kicker: 'Chartered Higher Education Institution · Global Academic Standards',
    headline: 'Scholarship, Research, and Leadership for a Changing World.',
    subheadline:
      'An international university committed to rigorous undergraduate and postgraduate education, applied scientific discovery, and verifiable academic excellence.',
    primaryCta: 'Explore Admissions',
    secondaryCta: 'Browse Academic Catalog',
    imageCaption: 'Main Academic Quadrangle & Central Research Pavilion — Fall Semester Intake Open',
    prevSlideLabel: 'Previous campus slide',
    nextSlideLabel: 'Next campus slide',
    metrics: {
      scholarsLabel: 'Enrolled Scholars',
      scholarsSub: 'Undergraduate & Graduate',
      facultiesLabel: 'Academic Faculties',
      facultiesSub: 'Accredited Schools',
      programsLabel: 'Degree Pathways',
      programsSub: 'Bachelors & Postgraduate',
      facultyLabel: 'Teaching & Research',
      facultySub: 'Professors & Lecturers',
    },
    verifyBarTitle: 'Official Student Credential & Record Verification',
    verifyPlaceholder: 'Enter Student ID (e.g. STU-2026-0842) to verify enrollment & GPA...',
    verifyButton: 'Verify Record',
    gallerySlides: [
      {
        id: 'quad',
        shortLabel: 'Main Campus',
        caption: 'Main Academic Quadrangle & Central Research Pavilion — Fall & Spring Intake Open',
        image: campusHeroImg,
      },
      {
        id: 'seminar',
        shortLabel: 'Lectures',
        caption: 'Interactive Seminar Hall — Small-group faculty mentorship & analytical dialogue',
        image: lectureSeminarImg,
      },
      {
        id: 'medicine',
        shortLabel: 'Medicine',
        caption: 'Clinical Simulation Pavilion — Hands-on health sciences & diagnostic training',
        image: medicalTrainingImg,
      },
      {
        id: 'engineering',
        shortLabel: 'Engineering',
        caption: 'Architecture & Engineering Studio — Structural modeling & computational design',
        image: engineeringStudioImg,
      },
      {
        id: 'convocation',
        shortLabel: 'Graduates',
        caption: 'Honors Convocation — Preparing chartered graduates for global impact',
        image: graduationScholarsImg,
      },
    ],
  },
  homeSections: {
    facultiesKicker: '01. Academic Schools & Faculties',
    facultiesTitle: 'Disciplines Built for Analytical Depth and Practice',
    facultiesDesc:
      'Select an accredited school below to inspect degree pathways, office of the Dean, and curriculum structure.',
    exploreCatalog: 'Full Degree Catalog',
    programsCountSuffix: 'Degree Programs',
    deanPrefix: 'Office of the Dean:',
    defaultDean: 'Academic Senate',
    yearShortSuffix: 'y',
    viewFacultyPrograms: 'Inspect Full Curriculum',
    viewAllFaculties: 'Show All Schools',
    knowledgeKicker: '02. Scholarship & Education in Action',
    knowledgeTitle: 'Where Theory, Mentorship, and Laboratory Practice Converge',
    knowledgeDesc:
      'Every faculty pairs rigorous foundational lectures with clinical training, studio design, and capstone research.',
    knowledgePillars: [
      {
        code: 'DISCIPLINE 01',
        title: 'Seminar-Led Academic Rigor',
        desc: 'Senior professors guide interactive seminars focused on critical inquiry, debate, and primary scholarship.',
        image: lectureSeminarImg,
        imageAlt: 'Professor lecturing students inside a sunlit tiered lecture hall',
        targetPage: 'academics',
        ctaLabel: 'Browse Programs',
      },
      {
        code: 'DISCIPLINE 02',
        title: 'Clinical & Health Sciences Lab',
        desc: 'Competency-based medical simulation and community health diagnostics led by board-certified clinicians.',
        image: medicalTrainingImg,
        imageAlt: 'Medical professor mentoring clinical students with anatomical models',
        targetPage: 'academics',
        ctaLabel: 'Health Sciences',
      },
      {
        code: 'DISCIPLINE 03',
        title: 'Engineering & Design Studios',
        desc: 'Collaborative architectural drafting, CAD modeling, and sustainable civil engineering laboratories.',
        image: engineeringStudioImg,
        imageAlt: 'University engineering students collaborating around architectural models',
        targetPage: 'research',
        ctaLabel: 'Explore Labs',
      },
      {
        code: 'DISCIPLINE 04',
        title: 'Chartered Graduate Outcomes',
        desc: 'Accredited degrees recognized by graduate fellowships and employers across Africa, Europe, and the Gulf.',
        image: graduationScholarsImg,
        imageAlt: 'Graduating university scholars celebrating outside stone archways',
        targetPage: 'admissions',
        ctaLabel: 'Apply for Intake',
      },
    ],
    campusKicker: '03. Research, Libraries & Student Life',
    campusTitle: 'An Academic Environment Designed for Discovery',
    campusDesc:
      'From interdisciplinary research laboratories to our sunlit central library and active student societies, campus life integrates inquiry with community.',
    exploreResearchCampus: 'Explore Research & Campus',
    triptych: [
      {
        index: '01. Research Institutes',
        title: 'Applied Laboratories & Biomedical Inquiry',
        summary: 'Faculty-led research centers investigating public health, renewable energy, and applied data systems.',
        meta: '4 Interdisciplinary Centers · Peer-Reviewed Output',
        image: researchLabImg,
        imageAlt: 'University researchers collaborating in a modern laboratory',
        targetPage: 'research',
      },
      {
        index: '02. Central Library',
        title: 'University Library & Digital Commons',
        summary: 'Multi-level reading rooms, quiet study halls, and global digital journal databases open seven days a week.',
        meta: '180,000+ Volumes & Digital Journals · 07:00 – 22:00',
        image: libraryHallImg,
        imageAlt: 'Sunlit modern university library atrium with students studying',
        targetPage: 'research',
      },
      {
        index: '03. Campus Community',
        title: 'International Student Life & Societies',
        summary: 'Academic societies, debate unions, athletics, and dedicated advising for local and international scholars.',
        meta: '32 Student Organizations · Career & Advising Hub',
        image: campusStudentsImg,
        imageAlt: 'University students walking across sunlit stone courtyard',
        targetPage: 'research',
      },
    ],
    newsKicker: '04. University Gazette',
    newsTitle: 'News, Symposia & Academic Announcements',
    newsDesc: 'Official updates from the Senate, Office of Research, and Admissions Committee.',
    allNewsBtn: 'All News & Events',
    readArticle: 'Read Notice',
    voicesKicker: '05. Institutional Recognition',
    voicesTitle: 'Trusted by Academic Boards, Employers, and Alumni',
    voicesDesc:
      'Graduates hold recognized qualifications backed by transparent credit transcripts and international academic partnerships.',
    accreditationPoints: [
      'Nationally Chartered & Higher Education Commission Accredited',
      'Standardized Credit Hour Framework Supporting International Mobility',
      'Instant Public Registry Verification for Employers & Partner Universities',
      'Merit & Need-Based Scholarships Awarded Every Academic Year',
    ],
    quotes: [
      {
        quote:
          'Our interdisciplinary engineering curriculum pairs laboratory mastery with real-world capstone research, preparing graduates for leadership across East Africa and beyond.',
        name: 'Prof. Cabdiraxmaan Warsame',
        role: 'Dean, Faculty of Engineering & Applied Sciences',
      },
      {
        quote:
          'Having direct access to research faculty, digital journals, and transparent academic advising helped me complete my honors thesis and secure a postgraduate fellowship.',
        name: 'Aamina Maxamed Xasan',
        role: 'B.Sc. Computer Science Alum · Class of 2025',
      },
    ],
    closingBannerTitle: 'Begin Your Academic Journey with Confidence',
    closingBannerDesc:
      'Applications for the upcoming academic intake are open. Submit an admissions inquiry or sign in to the university portal.',
    closingPrimaryBtn: 'Apply for Admission',
    closingSecondaryBtn: 'Portal Sign In',
  },
  about: {
    kicker: 'Institutional Profile & Charter',
    title: 'Advancing Knowledge, Integrity, and Public Service',
    subtitle:
      'Founded to unite rigorous scholarship with regional and global development, our university cultivates independent thinkers, researchers, and ethical professionals.',
    rectorKicker: 'Office of the President & Rector',
    rectorTitle: 'A Commitment to Intellectual Rigor and Open Inquiry',
    rectorName: 'Prof. Dr. Maxamuud Cabdullaahi Geelle',
    rectorRole: 'President & Vice-Chancellor',
    rectorMessage: [
      'Every great university is defined by the quality of questions its scholars dare to ask and the integrity with which it answers them. Across our faculties, students work side-by-side with dedicated professors to solve pressing challenges in medicine, technology, law, economics, and the humanities.',
      'We hold ourselves to transparent international standards—from peer-reviewed curriculum boards and proctored assessments to verifiable academic transcripts recognized by employers and graduate schools worldwide.',
    ],
    pillarsTitle: '01. Founding Pillars & Institutional Mandate',
    pillars: [
      {
        index: '01. Academic Excellence',
        title: 'Outcome-Based Curricula',
        desc: 'Programs reviewed annually by academic senates and external examiners to align with international credit benchmarks.',
      },
      {
        index: '02. Applied Research',
        title: 'Evidence for Society',
        desc: 'Dedicated research grants supporting faculty and undergraduate scholars addressing regional health, climate, and digital infrastructure.',
      },
      {
        index: '03. Global Citizenship',
        title: 'Cross-Border Partnerships',
        desc: 'Exchange memoranda and joint symposia connecting our students with partner universities across Africa, the Middle East, Europe, and Asia.',
      },
    ],
    governanceTitle: '02. University Leadership & Executive Offices',
    governanceDesc: 'Academic and administrative stewardship overseen by the University Senate and Board of Trustees.',
    offices: [
      {
        office: 'Office of the Vice-Chancellor',
        holder: 'Prof. Dr. Maxamuud Cabdullaahi Geelle',
        mandate: 'Institutional strategy, Senate chair, and international university charter compliance.',
      },
      {
        office: 'Deputy Vice-Chancellor (Academic Affairs)',
        holder: 'Dr. Safiya Cali Nuur',
        mandate: 'Curriculum quality, faculty appointments, examination boards, and research standards.',
      },
      {
        office: 'Office of the Academic Registrar',
        holder: 'Xasan Maxamed Faarax',
        mandate: 'Admissions, student enrollment registry, graduation clearances, and official transcripts.',
      },
      {
        office: 'Directorate of International Relations',
        holder: 'Dr. Axmed Yuusuf Cismaan',
        mandate: 'Visiting scholars, bilateral degree mobility, and international scholarship fellowships.',
      },
    ],
    accreditationTitle: '03. Accreditation & Institutional Benchmarks',
    accreditationBody:
      'All degree pathways adhere to national higher education charter regulations and standardized semester credit evaluations, enabling graduates to pursue advanced study and professional licensure internationally.',
    benchmarks: [
      { metric: '28+ Years', label: 'Academic Heritage', context: 'Continuous higher education leadership since 1998' },
      { metric: '14 : 1', label: 'Student-to-Faculty Ratio', context: 'Dedicated seminar mentorship and lab supervision' },
      { metric: '94%', label: 'Graduate Placement', context: 'Employed or in postgraduate study within 9 months' },
    ],
    facultyCouncilTitle: 'Academic Faculty Council',
    academicsDirectoryBtn: 'Academics Directory',
    defaultDean: 'Faculty Senate',
  },
  academics: {
    kicker: 'Faculties, Schools & Degree Catalog',
    title: 'Academic Programs & Curriculum Directory',
    subtitle:
      'Browse all active university faculties, inspect accredited degree pathways, and review individual course syllabi registered for the current academic session.',
    searchPlaceholder: 'Search degree programs, faculties, or codes...',
    clearSearchLabel: 'Clear search',
    allFaculties: 'All Faculties',
    programsAvailable: 'Programs',
    yearsLabel: 'Years',
    semestersLabel: 'Semesters',
    defaultDeanOffice: 'Office of the Dean',
    defaultDeanSenate: 'Faculty Senate',
    viewCurriculum: 'Curriculum & Courses',
    applyProgram: 'Apply Now',
    noResults: 'No degree programs matched your current search or faculty filter.',
    resetFilter: 'Show All Faculties',
    modal: {
      curriculumTitle: 'Official Degree Pathway',
      overview: 'This accredited degree curriculum combines foundational disciplinary theory, supervised laboratory or seminar practice, and a final-year capstone research project.',
      duration: 'Standard Duration',
      semesters: 'Academic Semesters',
      dean: 'Faculty Dean',
      coursesTitle: 'Registered Curriculum Courses',
      noCoursesListed: 'Detailed semester course modules are published through the Office of the Registrar upon enrollment.',
      credits: 'Credits',
      yearSem: 'Year {y} · Sem {s}',
      close: 'Close',
      applyNow: 'Apply for This Program',
    },
    calendarKicker: 'Academic Session Schedule',
    calendarTitle: '2026 – 2027 University Academic Calendar',
    calendarDesc: 'Key dates for registration, instruction, mid-term evaluations, and final university examinations.',
    calendarHeaders: ['Academic Term', 'Dates', 'Key Milestone'],
    calendarRows: [
      { term: 'Fall Semester 2026', dates: 'Sep 05 – Dec 24, 2026', milestone: 'Orientation, Lectures & Final Examinations' },
      { term: 'Winter Intersession', dates: 'Jan 04 – Jan 28, 2027', milestone: 'Research Workshops & Remedial Seminars' },
      { term: 'Spring Semester 2027', dates: 'Feb 06 – May 29, 2027', milestone: 'Course Registration, Instruction & Finals' },
      { term: 'Annual Convocation', dates: 'Jul 15, 2027', milestone: 'Degree Conferral & Honors Ceremony' },
    ],
  },
  admissions: {
    kicker: 'Office of Admissions & Financial Aid',
    title: 'Join an International Community of Scholars',
    subtitle:
      'We welcome ambitious domestic and international applicants across undergraduate, postgraduate, and transfer pathways.',
    tracksTitle: '01. Admission Tracks & Entry Requirements',
    tracks: [
      {
        code: 'Undergraduate',
        title: 'Bachelor’s Degree Applicants',
        requirement: 'Secondary School Certificate with strong academic standing and faculty placement assessment.',
        documents: [
          'Certified Secondary School Leaving Certificate & Transcript',
          'National ID or Valid International Passport Copy',
          'Two Recent Passport-Sized Photographs',
          'Completed University Admission Application',
        ],
      },
      {
        code: 'Postgraduate',
        title: 'Master’s & Postgraduate Diplomas',
        requirement: 'Accredited Bachelor’s degree with minimum cumulative GPA 2.75 / 4.00 and research statement.',
        documents: [
          'Official Undergraduate Degree Certificate & Sealed Transcript',
          'Curriculum Vitae & Statement of Research Purpose',
          'Two Academic or Professional Letters of Recommendation',
          'English or Arabic Proficiency Documentation',
        ],
      },
      {
        code: 'Transfer',
        title: 'International & Credit Transfers',
        requirement: 'Good academic standing at an accredited higher education institution with syllabus review.',
        documents: [
          'Official Transcript & Course Descriptions for Credit Evaluation',
          'Clearance Letter from Previous Institution',
          'Copy of National Identification or Passport',
          'Transfer Credit Audit Form (Office of the Registrar)',
        ],
      },
    ],
    stepsTitle: '02. Four-Step Application Roadmap',
    steps: [
      { step: '01', title: 'Submit Pre-Application Inquiry', desc: 'Select your target faculty and degree program below to receive an admissions checklist and reference number.' },
      { step: '02', title: 'Document Verification', desc: 'Present original academic certificates to the Admissions Office or upload verified scans via the portal.' },
      { step: '03', title: 'Faculty Interview & Placement', desc: 'Complete the departmental placement review or graduate committee interview for your chosen discipline.' },
      { step: '04', title: 'Enrollment & Student ID', desc: 'Confirm tuition registration and receive your official university Student ID and portal credentials.' },
    ],
    tuitionTitle: '03. Indicative Tuition & Merit Scholarships',
    tuitionDesc: 'Transparent semester fee guidelines. Merit scholarships reduce tuition by 25% to 100% for top-performing scholars.',
    tuitionHeaders: ['Faculty Group', 'Degree Level', 'Per Semester (USD)', 'Merit Scholarship'],
    tuitionRows: [
      ['Arts, Humanities & Social Sciences', 'Bachelor’s', '$480 / semester', 'Up to 50% Merit Waiver'],
      ['Business, Economics & Law', 'Bachelor’s', '$540 / semester', 'Up to 50% Merit Waiver'],
      ['Computing, Data & Engineering', 'Bachelor’s', '$680 / semester', 'Up to 75% STEM Scholarship'],
      ['Medicine & Health Sciences', 'Bachelor’s', '$950 / semester', 'Full & Partial Fellowships'],
      ['Graduate School (All Disciplines)', 'Master’s', '$820 / semester', 'Research Assistantships'],
    ],
    formTitle: '04. Prospective Student Admission Inquiry',
    formDesc: 'Submit your interest to receive the official prospectus and schedule an advising consultation.',
    fields: {
      fullName: 'Full Legal Name',
      email: 'Email Address',
      phone: 'Phone / WhatsApp Number',
      program: 'Preferred Degree Program',
      intake: 'Target Academic Intake',
      statement: 'Academic Background / Questions (Optional)',
      submit: 'Submit Admission Inquiry',
      selectProgram: 'Select a degree program...',
    },
    intakeOptions: ['Fall Intake — September 2026', 'Spring Intake — February 2027', 'Summer Session — June 2027'],
    validation: {
      nameRequired: 'Please enter your full legal name (at least 3 characters).',
      emailInvalid: 'Please enter a valid email address.',
      phoneInvalid: 'Please enter a valid contact phone number.',
      programRequired: 'Please select your preferred degree program.',
    },
    successTitle: 'Admission Inquiry Recorded',
    successDesc: 'Thank you. Our Office of Admissions has logged your pre-application inquiry and will contact you with the document checklist.',
    referenceLabel: 'Inquiry Reference',
    submitAnother: 'Submit Another Inquiry',
    verifyBoxTitle: 'Already a Registered Student or Alumni?',
    verifyBoxDesc: 'Verify official enrollment status, cumulative GPA, or examination credentials directly from our public registry.',
    verifyBoxBtn: 'Open Student ID Lookup',
    calculator: {
      title: 'Interactive Tuition & Merit Scholarship Estimator',
      desc: 'Estimate your net semester and annual investment after academic merit waivers.',
      facultyLabel: 'Faculty Tuition Group',
      scholarshipLabel: 'Academic Merit Tier',
      semesterFeeLabel: 'Standard Semester Tuition',
      waiverLabel: 'Merit Scholarship Waiver',
      netSemesterLabel: 'Estimated Net / Semester',
      netAnnualLabel: 'Estimated Net / Year (2 Semesters)',
      applyWithTrackBtn: 'Select Faculty in Application',
      options: [
        { id: 'arts', label: 'Arts, Humanities & Social Sciences (Bachelor’s)', baseSemesterUsd: 480 },
        { id: 'business', label: 'Business, Economics & Law (Bachelor’s)', baseSemesterUsd: 540 },
        { id: 'stem', label: 'Computing, Data & Engineering (Bachelor’s)', baseSemesterUsd: 680 },
        { id: 'medicine', label: 'Medicine & Health Sciences (Bachelor’s)', baseSemesterUsd: 950 },
        { id: 'graduate', label: 'Graduate School (Master’s)', baseSemesterUsd: 820 },
      ],
      tiers: [
        { pct: 0, label: 'Standard Tuition (0%)' },
        { pct: 25, label: 'Dean’s Honors (25%)' },
        { pct: 50, label: 'Academic Excellence (50%)' },
        { pct: 75, label: 'STEM / Rector Fellowship (75%)' },
        { pct: 100, label: 'Full National Merit (100%)' },
      ],
    },
    faqTitle: '05. Frequently Asked Admissions Questions',
    faqs: [
      {
        q: 'When do Merit Scholarship evaluations take place?',
        a: 'Every applicant who submits certified secondary or undergraduate transcripts before the intake deadline is automatically reviewed for 25%–100% merit tuition waivers.',
      },
      {
        q: 'Can students transfer credits from another accredited university?',
        a: 'Yes. Submit sealed official transcripts and course syllabi to the Office of the Registrar for an individualized semester credit equivalency audit.',
      },
      {
        q: 'How quickly can employers or embassies verify student records?',
        a: 'Verification is instant via our public Student ID Lookup tool using the official Student ID printed on academic transcripts and enrollment letters.',
      },
      {
        q: 'Are courses taught in English, Somali, or Arabic?',
        a: 'Core STEM, Medicine, and Business degrees are delivered primarily in English with specialized multilingual academic support across Islamic Law and Humanities tracks.',
      },
    ],
  },
  research: {
    kicker: 'Research, Libraries & Campus Life',
    title: 'Where Inquiry Meets Vibrant Campus Community',
    subtitle:
      'Discover our multidisciplinary research institutes, central academic library, and student societies shaping campus life.',
    directorLabel: 'Director',
    tabs: {
      institutes: 'Research Centers',
      library: 'Central Library',
      campusLife: 'Campus & Student Life',
    },
    institutes: [
      {
        code: 'ICDS',
        name: 'Institute for Computing & Applied Data Science',
        focus: 'Machine learning for low-resource languages, cybersecurity, and civic digital infrastructure.',
        lead: 'Dr. Warsame Xuseen Cali',
        publications: '42 Peer-Reviewed Papers (2024–2026)',
      },
      {
        code: 'CPHR',
        name: 'Center for Public Health & Clinical Research',
        focus: 'Epidemiology, maternal health systems, and infectious disease diagnostics.',
        lead: 'Prof. Khadiija Maxamed Cumar',
        publications: '31 Indexed Clinical Studies',
      },
      {
        code: 'SERE',
        name: 'Sustainable Energy & Arid-Zone Engineering Lab',
        focus: 'Solar microgrids, clean water desalination, and resilient civil architecture.',
        lead: 'Eng. Cabdirisaaq Nuur Faarax',
        publications: '19 Applied Engineering Patents & Reports',
      },
      {
        code: 'IGPD',
        name: 'Institute for Governance, Law & Economic Policy',
        focus: 'Regional trade law, monetary policy, and sustainable urban governance.',
        lead: 'Dr. Hodan Cabdi Ismaaciil',
        publications: '27 Policy Briefs & Monographs',
      },
    ],
    libraryTitle: 'The Central University Library & Digital Commons',
    libraryDesc:
      'Spanning four sunlit floors, the library houses physical monographs, quiet thesis carrels, collaborative seminar suites, and campus-wide access to international academic databases.',
    libraryHighlights: [
      { label: 'Print & Special Collections', value: '180,000+', detail: 'Books, theses, and regional historical archives' },
      { label: 'Digital Journal Databases', value: '45,000+', detail: 'Full-text access to STEM, medical, and legal journals' },
      { label: 'Reading & Seminar Seats', value: '1,250', detail: 'Individual quiet desks and bookable group study rooms' },
      { label: 'Extended Study Hours', value: '07:00 – 22:00', detail: 'Open Saturday through Thursday (Extended during finals)' },
    ],
    campusTitle: 'Clubs, Athletics & Student Support Services',
    campusDesc:
      'Education extends far beyond lecture halls through student governance, innovation incubators, sports leagues, and career placement.',
    societies: [
      {
        title: 'Engineering & Robotics Society',
        category: 'STEM & Innovation',
        desc: 'Weekly hardware prototyping workshops, annual robotics competition, and industry mentorship.',
      },
      {
        title: 'International Debate & Model Senate',
        category: 'Leadership & Policy',
        desc: 'Multilingual parliamentary debate tournaments and diplomatic policy simulations.',
      },
      {
        title: 'Medical & Community Outreach Guild',
        category: 'Health & Service',
        desc: 'Student-led public health awareness drives and regional clinic volunteer fellowships.',
      },
      {
        title: 'University Athletics & Wellness Complex',
        category: 'Sports & Recreation',
        desc: 'Inter-faculty football, track, basketball courts, and student wellness counseling.',
      },
    ],
  },
  news: {
    kicker: 'Official University Gazette',
    title: 'News, Conferences & Campus Events',
    subtitle: 'Announcements from the Office of the President, Academic Senate, and Research Directorates.',
    readBtn: 'Read',
    filters: {
      all: 'All Updates',
      announcements: 'Announcements',
      research: 'Research',
      events: 'Events',
      calendar: 'Academic Calendar',
    },
    closeModal: 'Close Article',
    items: [
      {
        id: 'news-1',
        category: 'announcements',
        categoryLabel: 'Announcements',
        date: 'November 14, 2026',
        office: 'Office of Admissions',
        title: 'Spring 2027 Undergraduate & Postgraduate Admissions Now Open',
        excerpt: 'Prospective scholars may now submit pre-application inquiries and scholarship nominations across all university faculties.',
        body: [
          'The Office of Admissions is pleased to announce that applications for the Spring 2027 academic intake are officially open across all undergraduate and postgraduate schools.',
          'Merit scholarships covering 25% to 100% of semester tuition are available for top-ranked secondary school graduates and postgraduate research fellows.',
          'Applicants are encouraged to prepare certified transcripts and submit an online pre-application inquiry before January 15, 2027.',
        ],
        image: campusHeroImg,
        imageAlt: 'University main academic campus building at sunset',
      },
      {
        id: 'news-2',
        category: 'research',
        categoryLabel: 'Research',
        date: 'November 02, 2026',
        office: 'Directorate of Research',
        title: 'Annual International Symposium on Sustainable Health & Applied AI',
        excerpt: 'Faculty researchers and visiting scholars from 14 partner universities convened to present 36 peer-reviewed studies.',
        body: [
          'Over three days at the Main Auditorium, researchers from our biomedical, engineering, and computing centers presented peer-reviewed findings on regional telemedicine, clean solar microgrids, and multilingual educational technology.',
          'Conference proceedings will be indexed in the Central Library Digital Commons for open student and faculty access.',
        ],
        location: 'Main Convocation Auditorium',
        image: researchLabImg,
        imageAlt: 'Researchers conducting biomedical experiments in university lab',
      },
      {
        id: 'news-3',
        category: 'events',
        categoryLabel: 'Events',
        date: 'October 22, 2026',
        office: 'Office of the Senate',
        title: '28th Annual Convocation & Honors Address Welcomes New Graduates',
        excerpt: 'More than 640 graduates received Bachelor’s and Master’s degrees accompanied by faculty awards and alumni fellowships.',
        body: [
          'In a formal ceremony attended by families, international partners, and the Academic Senate, the university conferred degrees upon the Class of 2026.',
          'All graduate credentials have been registered in the university verification ledger for immediate international authentication.',
        ],
        location: 'Grand Convocation Hall',
        image: convocationHallImg,
        imageAlt: 'University dean addressing graduates in convocation hall',
      },
      {
        id: 'news-4',
        category: 'calendar',
        categoryLabel: 'Academic Calendar',
        date: 'December 12 – 24, 2026',
        office: 'Office of the Registrar',
        title: 'Fall 2026 Final Examination Schedule & Extended Library Hours',
        excerpt: 'Central Library reading rooms will remain open until midnight throughout the final assessment period.',
        body: [
          'Students sitting for Fall 2026 examinations should confirm their examination hall assignments and seat numbers inside the Student Portal at least 72 hours prior to each paper.',
          'Quiet study floors in the Central University Library will operate on extended hours from 07:00 to 23:59 daily.',
        ],
        location: 'Central University Library',
        image: libraryHallImg,
        imageAlt: 'Students studying in sunlit university library atrium',
      },
    ],
  },
  contact: {
    kicker: 'Campus Directory & Inquiries',
    title: 'Connect with Our Academic & Administrative Offices',
    subtitle:
      'Whether you are a prospective applicant, visiting researcher, or employer verifying credentials, our campus offices are ready to assist.',
    officesTitle: 'University Departmental Offices',
    offices: [
      {
        name: 'Office of Admissions & Scholarships',
        email: 'admissions@university.edu',
        hours: 'Sat – Thu · 08:00 – 16:00',
        location: 'Administration Wing, Ground Floor',
      },
      {
        name: 'Office of the Registrar & Transcripts',
        email: 'registrar@university.edu',
        hours: 'Sat – Thu · 08:00 – 15:30',
        location: 'Senate Building, Suite 204',
      },
      {
        name: 'Research & Graduate Studies',
        email: 'research@university.edu',
        hours: 'Sun – Thu · 08:30 – 16:00',
        location: 'Innovation & Science Complex, Floor 3',
      },
      {
        name: 'International Student Desk',
        email: 'international@university.edu',
        hours: 'Sat – Thu · 08:00 – 16:00',
        location: 'Student Union Pavilion, Room 108',
      },
    ],
    campusAddressLabel: 'Main Campus Address',
    phoneLabel: 'University Switchboard',
    emailLabel: 'Official Correspondence',
    hoursLabel: 'Campus Visiting Hours',
    hoursValue: 'Saturday – Thursday · 08:00 AM – 04:00 PM',
    formTitle: 'Send an Official Message',
    formDesc: 'Select the relevant university office and our staff will reply within one business day.',
    fields: {
      name: 'Your Full Name',
      email: 'Email Address',
      department: 'Target University Office',
      subject: 'Subject',
      message: 'Message Details',
      send: 'Send Message',
    },
    departments: [
      'Office of Admissions & Scholarships',
      'Office of the Registrar & Transcripts',
      'Research & Graduate Studies',
      'International Student Desk',
      'Finance & Bursar Office',
    ],
    validationError: 'Please complete your name, a valid email address, subject, and message.',
    sentTitle: 'Message Delivered to Campus Desk',
    sentDesc: 'Thank you for contacting the university. A representative from your selected office will respond shortly.',
    sendAnother: 'Send Another Message',
    defaultAddress: 'Main University Avenue, Academic District',
  },
  lookup: {
    title: 'Official Student Credential Lookup',
    subtitle: 'Enter a registered Student ID to inspect current academic standing, GPA, and examination verification.',
    placeholder: 'e.g. STU-2026-0842',
    searchBtn: 'Verify Record',
    notFound: 'No matching record was found in the public university registry for this Student ID.',
    activeStatus: 'Verified Status',
    gpa: 'Cumulative GPA',
    level: 'Academic Level',
    faculty: 'Faculty',
    program: 'Degree Program',
    examsTitle: 'Recent Examination Assessments',
    conductTitle: 'Academic Conduct Standing',
    noExams: 'No examination entries recorded yet for this scholar.',
    noConduct: 'Clear academic conduct standing with zero disciplinary remarks.',
    close: 'Close',
    printRecord: 'Print Verification Summary',
    yearShortPrefix: 'Y',
    semShortPrefix: 'S',
    examPrefix: 'Exam',
  },
  footer: {
    tagline:
      'An international institution of higher learning dedicated to rigorous education, scientific discovery, and verifiable academic credentials.',
    explore: 'University',
    resources: 'Admissions & Registry',
    connect: 'Campus Connect',
    verifyRecord: 'Verify Student ID',
    portalLogin: 'Portal Sign In',
    languageLabel: 'Language',
    themeLabel: 'Theme',
    rights: 'All rights reserved.',
    charterNote: 'Chartered Higher Education Institution · Accredited Academic Registry',
  },
};

const SO_COPY: UniversitySiteCopy = {
  nav: {
    home: 'Bogga Hore',
    about: 'Ku Saabsan',
    academics: 'Kulliyadaha',
    admissions: 'Isqorista',
    research: 'Cilmi-Baarista',
    news: 'Wararka',
    contact: 'Xiriirka',
    portalSignIn: 'Gal Portal-ka',
    verifyId: 'Xaqiiji ID-ga Ardayga',
    menu: 'Liiska',
    language: 'Luqadda',
    appearance: 'Muuqaalka',
    light: 'Maalin',
    dark: 'Habeen',
    system: 'Nidaamka',
    primaryNavLabel: 'Hagidda weyn ee jaamacadda',
  },
  hero: {
    kicker: 'Jaamacad Caalami ah oo Sharciyeysan · Heerar Waxbarasho oo Sare',
    headline: 'Aqoon, Cilmi-Baaris, iyo Hoggaan u Diyaarsan Adduunka Isbeddelaya.',
    subheadline:
      'Jaamacad caalami ah oo u heellan waxbarasho tayo leh oo heer Jaamacadeed iyo Master ah, cilmi-baaris cilmiyaysan, iyo shahaadooyin si cad loo xaqiijin karo.',
    primaryCta: 'Codso Isqorista',
    secondaryCta: 'Eeg Kulliyadaha & Barnaamijyada',
    imageCaption: 'Dhismaha Dhexe ee Jaamacadda & Xarunta Cilmi-Baarista — Qabashada Simistarka Cusub way Furan tahay',
    prevSlideLabel: 'Sawirkii hore ee xerada',
    nextSlideLabel: 'Sawirka xiga ee xerada',
    metrics: {
      scholarsLabel: 'Ardayda Diiwaangashan',
      scholarsSub: 'Heerka 1aad & Master',
      facultiesLabel: 'Kulliyadaha Rasmiga ah',
      facultiesSub: 'Kulliyado La Aqoonsan yahay',
      programsLabel: 'Barnaamijyada Waxbarasho',
      programsSub: 'Takhasusyo Kala Duwan',
      facultyLabel: 'Macallimiinta & Cilmi-Baarayaasha',
      facultySub: 'Bareyaal Sare & Khubaro',
    },
    verifyBarTitle: 'Xaqiijinta Rasmiga ah ee Diiwaanka & Shahaadada Ardayga',
    verifyPlaceholder: 'Geli ID-ga Ardayga (tusaale: STU-2026-0842) si aad u hubiso diiwaanka iyo GPA-ga...',
    verifyButton: 'Xaqiiji Diiwaanka',
    gallerySlides: [
      {
        id: 'quad',
        shortLabel: 'Xerada Dhexe',
        caption: 'Dhismaha Dhexe ee Jaamacadda & Xarunta Cilmi-Baarista — Qabashada Simistarka Cusub way Furan tahay',
        image: campusHeroImg,
      },
      {
        id: 'seminar',
        shortLabel: 'Casharrada',
        caption: 'Hoolalka Casharrada — Waxbarasho tayo leh iyo la-talinta bareyaasha sare',
        image: lectureSeminarImg,
      },
      {
        id: 'medicine',
        shortLabel: 'Caafimaadka',
        caption: 'Shaybaarka Tababarka Caafimaadka — Tababar gacan-ku-hayn ah oo ay bixiyaan dhakhaatiir khubaro ah',
        image: medicalTrainingImg,
      },
      {
        id: 'engineering',
        shortLabel: 'Injineeriyada',
        caption: 'Istuudiyaha Injineeriyada & Dhismaha — Naqshadeynta casriga ah iyo tignoolajiyada',
        image: engineeringStudioImg,
      },
      {
        id: 'convocation',
        shortLabel: 'Qalinjebinta',
        caption: 'Qalinjebiyayaasha Jaamacadda — Shahaadooyin caalami ah oo la xaqiijin karo',
        image: graduationScholarsImg,
      },
    ],
  },
  homeSections: {
    facultiesKicker: '01. Kulliyadaha & Dugsiyada Waxbarashada',
    facultiesTitle: 'Takhasusyo Ku Dhisan Falanqayn Qoto-Dheer iyo Xirfad',
    facultiesDesc:
      'Dooro kulliyadda hoose si aad u aragto xafiiska hormuudka, barnaamijyada shahaadooyinka, iyo manhajka oo dhammaystiran.',
    exploreCatalog: 'Dhammaan Barnaamijyada',
    programsCountSuffix: 'Barnaamijyo',
    deanPrefix: 'Xafiiska Hormuudka:',
    defaultDean: 'Guddiga Tacliinta',
    yearShortSuffix: 's',
    viewFacultyPrograms: 'Eeg Manhajka Kulliyadda',
    viewAllFaculties: 'Muuji Kulliyadaha Oo Dhan',
    knowledgeKicker: '02. Aqoonta & Waxbarashada Ficilka ah',
    knowledgeTitle: 'Halka Aragtidii Cilmiga, Tababarka & Shaybaarku Ku Kulmaan',
    knowledgeDesc:
      'Kulliyad kasta waxay isku dartaa casharro qoto-dheer, tababar caafimaad iyo injineeriyeed, iyo cilmi-baaris.',
    knowledgePillars: [
      {
        code: 'QAYBTA 01',
        title: 'Casharro & Doodo Aqoon-Dhis ah',
        desc: 'Bareyaal sare ayaa haga fasallada si ardaydu u bartaan fikirka falanqaynta iyo baaritaanka cilmiga.',
        image: lectureSeminarImg,
        imageAlt: 'Macallin jaamacadeed oo cashar siinaya ardayda hoolka waxbarashada',
        targetPage: 'academics',
        ctaLabel: 'Eeg Barnaamijyada',
      },
      {
        code: 'QAYBTA 02',
        title: 'Tababarka Caafimaadka & Shaybaarka',
        desc: 'Shaybaarro caafimaad oo casri ah oo ardayda lagu baro baaritaanka iyo daryeelka bukaanka.',
        image: medicalTrainingImg,
        imageAlt: 'Ardayda caafimaadka oo ku jira tababar shaybaar oo macallin hagayo',
        targetPage: 'academics',
        ctaLabel: 'Sayniska Caafimaadka',
      },
      {
        code: 'QAYBTA 03',
        title: 'Istuudiyaha Injineeriyada & Dhismaha',
        desc: 'Naqshadeynta dhismayaasha, CAD, iyo mashaariicda tamarta la cusboonaysiin karo.',
        image: engineeringStudioImg,
        imageAlt: 'Ardayda injineeriyada oo naqshadeynaya moodeel dhismeed',
        targetPage: 'research',
        ctaLabel: 'Eeg Shaybaarada',
      },
      {
        code: 'QAYBTA 04',
        title: 'Qalinjebin & Mustaqbal Caalami ah',
        desc: 'Shahaadooyin rasmi ah oo si toos ah loo xaqiijin karo, diyaarna u ah shaqo iyo Master caalami ah.',
        image: graduationScholarsImg,
        imageAlt: 'Arday qalinjebiyay oo xiran dharka qalinjebinta',
        targetPage: 'admissions',
        ctaLabel: 'Codso Isqorista',
      },
    ],
    campusKicker: '03. Cilmi-Baarista, Maktabadda & Nolosha Jaamacadda',
    campusTitle: 'Deegaan Waxbarasho oo Loogu Talagalay Hal-Abuurka',
    campusDesc:
      'Laga bilaabo shaybaarada cilmi-baarista ilaa maktabadda weyn iyo ururada ardayda, nolosha xerada waxay isku xirtaa cilmiga iyo bulshada.',
    exploreResearchCampus: 'Eeg Cilmi-Baarista & Xerada',
    triptych: [
      {
        index: '01. Xarumaha Cilmi-Baarista',
        title: 'Shaybaarada Caafimaadka & Injineeriyada',
        summary: 'Xarumo cilmi-baaris oo diiradda saara caafimaadka bulshada, tamarta la cusboonaysiin karo, iyo xogta casriga ah.',
        meta: '4 Xarumood · Daraasado La Daabacay',
        image: researchLabImg,
        imageAlt: 'Cilmi-baarayaasha jaamacadda oo ku shaqaynaya shaybaar casri ah',
        targetPage: 'research',
      },
      {
        index: '02. Maktabadda Dhexe',
        title: 'Maktabadda Weyn & Kaydka Dijitaalka ah',
        summary: 'Qolal akhris oo waasac ah, hoolal wax-akhris oo deggan, iyo joornaalo caalami ah oo furan toddobada maalmood.',
        meta: '180,000+ Buugaag & Joornaalo · 07:00 – 22:00',
        image: libraryHallImg,
        imageAlt: 'Maktabadda weyn ee jaamacadda oo ardaydu wax ku akhrisanayaan',
        targetPage: 'research',
      },
      {
        index: '03. Bulshada Ardayda',
        title: 'Nolosha Ardayda Caalamiga ah & Naadiyada',
        summary: 'Naadiyada aqoonta, doodaha, ciyaaraha, iyo xafiiska hagidda shaqada ee ardayda gudaha iyo dibadda.',
        meta: '32 Urur Arday · Xarunta La-Talinta',
        image: campusStudentsImg,
        imageAlt: 'Ardayda jaamacadda oo ku sheekaysanaya barxadda jaamacadda',
        targetPage: 'research',
      },
    ],
    newsKicker: '04. Wargeyska Rasmiga ah ee Jaamacadda',
    newsTitle: 'Wararka, Shirarka & Ogeysiisyada Tacliinta',
    newsDesc: 'Wararkii u dambeeyay ee ka soo baxay Guddiga Sare, Xafiiska Cilmi-Baarista, iyo Guddiga Isqorista.',
    allNewsBtn: 'Dhammaan Wararka',
    readArticle: 'Akhri Faahfaahinta',
    voicesKicker: '05. Aqoonsiga & Kalsoonida',
    voicesTitle: 'Hay’adaha Waxbarashada, Loo-Shaqeeyayaasha & Qalinjebiyayaasha',
    voicesDesc:
      'Qalinjebiyayaashu waxay haystaan shahaadooyin la aqoonsan yahay oo leh diiwaan sax ah iyo iskaashi jaamacado caalami ah.',
    accreditationPoints: [
      'Aqoonsi Rasmi ah oo Guddiga Tacliinta Sare ah',
      'Nidaam Saacadaha Dhibcaha (Credit Hours) oo Caalami ah',
      'Xaqiijin Toos ah oo Shahaadooyinka ah oo u furan Loo-shaqeeyayaasha',
      'Deeqo Waxbarasho oo Sannad kasta la siiyo Ardayda Ugu Sarreeya',
    ],
    quotes: [
      {
        quote:
          'Manhajkeenna injineeriyadu wuxuu isku daraa tababarka shaybaarka iyo mashaariicda cilmi-baarista, taas oo ardayda u diyaarisa hoggaan dhab ah.',
        name: 'Prof. Cabdiraxmaan Warsame',
        role: 'Hormuudka Kulliyadda Injineeriyada & Sayniska',
      },
      {
        quote:
          'Helitaanka macallimiinta cilmi-baarista, maktabadda dhijitaalka ah, iyo hagidda ardayda waxay ii suurtagelisay inaan dhammeeyo cilmi-baaristayda oo aan helo deeq Master.',
        name: 'Aamina Maxamed Xasan',
        role: 'Qalinjebisay B.Sc. Computer Science · 2025',
      },
    ],
    closingBannerTitle: 'Ka Bilow Safarkaaga Aqooneed Kalsooni Buuxda',
    closingBannerDesc:
      'Isqorista simistarka soo socda way furan tahay. Soo dir codsiga horudhaca ah ama gal nidaamka jaamacadda.',
    closingPrimaryBtn: 'Codso Isqorista',
    closingSecondaryBtn: 'Gal Portal-ka',
  },
  about: {
    kicker: 'Xogta & Axdiga Jaamacadda',
    title: 'Horumarinta Aqoonta, Daacadnimada & Adeegga Bulshada',
    subtitle:
      'Jaamacadda waxaa loo aas-aasay inay isku xirto waxbarasho tayo sare leh iyo horumarka bulshada, iyadoo soo saarta aqoonyahanno iyo cilmi-baarayaal karti leh.',
    rectorKicker: 'Xafiiska Guddoomiyaha Jaamacadda',
    rectorTitle: 'Ballanqaadka Tayada Aqoonta iyo Baaritaanka Xorta ah',
    rectorName: 'Prof. Dr. Maxamuud Cabdullaahi Geelle',
    rectorRole: 'Guddoomiyaha Guud ee Jaamacadda',
    rectorMessage: [
      'Jaamacad kasta oo weyn waxaa lagu gartaa tayada su’aalaha ay cilmi-baarayaasheedu weydiiyaan iyo hufnaanta ay uga jawaabaan. Kulliyadaheenna oo dhan, ardayda iyo barayaashu waxay si wadajir ah uga shaqeeyaan xallinta baahiyaha caafimaadka, tignoolajiyada, sharciga, iyo dhaqaalaha.',
      'Waxaan ku dhaqannaa halbeegyo caalami ah oo daahfuran—laga bilaabo guddiga manhajka ilaa imtixaannada la ilaaliyo iyo shahaadooyinka si toos ah looga xaqiijin karo adduunka oo dhan.',
    ],
    pillarsTitle: '01. Tiirarka Aas-aasiga ah ee Jaamacadda',
    pillars: [
      {
        index: '01. Tayada Tacliinta',
        title: 'Manhaj Caalami ah',
        desc: 'Barnaamijyada waxaa sannad walba dib u eegis ku sameeya guddiga tacliinta sare si ay ula jaanqaadaan halbeegga caalamiga ah.',
      },
      {
        index: '02. Cilmi-Baaris Dhab ah',
        title: 'Xalka Bulshada',
        desc: 'Deeqo cilmi-baaris oo lagu taageero macallimiinta iyo ardayda ka shaqeeya caafimaadka, cimilada, iyo kaabayaasha dhijitaalka ah.',
      },
      {
        index: '03. Iskaashi Caalami ah',
        title: 'Xiriirka Jaamacadaha Adduunka',
        desc: 'Barnaamijyo is-dhaafsi arday iyo shirar cilmiyeedyo ku xiraya ardaydeenna jaamacadaha Afrika, Bariga Dhexe, Yurub, iyo Aasiya.',
      },
    ],
    governanceTitle: '02. Hoggaanka & Xafiisyada Sare ee Jaamacadda',
    governanceDesc: 'Maamulka iyo kormeerka tayada waxbarashada ee uu hoggaamiyo Guddiga Sare.',
    offices: [
      {
        office: 'Xafiiska Guddoomiyaha Jaamacadda',
        holder: 'Prof. Dr. Maxamuud Cabdullaahi Geelle',
        mandate: 'Istiraatiijiyadda guud, shir-guddoonka Guddiga Sare, iyo ilaalinta axdiga jaamacadda.',
      },
      {
        office: 'Guddoomiye Ku-Xigeenka Arrimaha Tacliinta',
        holder: 'Dr. Safiya Cali Nuur',
        mandate: 'Tayada manhajka, magacaabista barayaasha, guddiyada imtixaannada, iyo cilmi-baarista.',
      },
      {
        office: 'Xafiiska Diiwaanhayaha Guud (Registrar)',
        holder: 'Xasan Maxamed Faarax',
        mandate: 'Isqorista, diiwaanka ardayda, hubinta qalinjebinta, iyo bixinta shahaadooyinka rasmiga ah.',
      },
      {
        office: 'Waaxda Xiriirka Caalamiga ah',
        holder: 'Dr. Axmed Yuusuf Cismaan',
        mandate: 'Macallimiinta martida ah, iskaashiga jaamacadaha caalamiga ah, iyo deeqaha dibadda.',
      },
    ],
    accreditationTitle: '03. Aqoonsiga & Halbeegyada Tayada',
    accreditationBody:
      'Dhammaan barnaamijyadu waxay waafaqsan yihiin shuruucda tacliinta sare iyo nidaamka saacadaha dhibcaha, taasoo qalinjebiyayaasha u sahleysa inay shaqooyin ama Master ka helaan meel kasta.',
    benchmarks: [
      { metric: '28+ Sano', label: 'Khibrad Waxbarasho', context: 'Hoggaan waxbarasho oo joogto ah tan iyo 1998' },
      { metric: '14 : 1', label: 'Saamiga Ardayga & Baraha', context: 'La-talin gaar ah iyo kormeer shaybaar' },
      { metric: '94%', label: 'Shaqo Helidda Qalinjebiyayaasha', context: 'Shaqo ama waxbarasho sare 9 bilood gudahood' },
    ],
    facultyCouncilTitle: 'Golaha Hormuudyada Kulliyadaha',
    academicsDirectoryBtn: 'Liiska Kulliyadaha',
    defaultDean: 'Guddiga Kulliyadda',
  },
  academics: {
    kicker: 'Kulliyadaha, Dugsiyada & Liiska Shahaadooyinka',
    title: 'Barnaamijyada Waxbarashada & Manhajka Jaamacadda',
    subtitle:
      'Baadh dhammaan kulliyadaha firfircoon, eeg takhasusyada la bixiyo, oo ogow maaddooyinka u diiwaangashan koorsooyinka jaamacadda.',
    searchPlaceholder: 'Raadi barnaamij, kulliyad, ama kood...',
    clearSearchLabel: 'Nadiifi raadinta',
    allFaculties: 'Dhammaan Kulliyadaha',
    programsAvailable: 'Barnaamijyo',
    yearsLabel: 'Sano',
    semestersLabel: 'Simistar',
    defaultDeanOffice: 'Xafiiska Hormuudka',
    defaultDeanSenate: 'Guddiga Kulliyadda',
    viewCurriculum: 'Eeg Maaddooyinka',
    applyProgram: 'Codso Hadda',
    noResults: 'Wax barnaamij ah lama helin raadintaada ama shaandhayntaada.',
    resetFilter: 'Muuji Dhammaan Kulliyadaha',
    modal: {
      curriculumTitle: 'Qaab-dhismeedka Shahaadada Rasmiga ah',
      overview: 'Barnaamijkan la aqoonsan yahay wuxuu isku daraa aragtida cilmiga, tababarka shaybaarka, iyo mashruuca cilmi-baarista qalinjebinta.',
      duration: 'Muddada Waxbarashada',
      semesters: 'Tirada Simistarrada',
      dean: 'Hormuudka Kulliyadda',
      coursesTitle: 'Maaddooyinka U Diiwaangashan',
      noCoursesListed: 'Faahfaahinta maaddooyinka simistar kasta waxaa laga helaa Xafiiska Diiwaanhayaha marka la isqoro.',
      credits: 'Dhibcood',
      yearSem: 'Sannadka {y} · Sim {s}',
      close: 'Xir',
      applyNow: 'Codso Barnaamijkan',
    },
    calendarKicker: 'Jadwalka Sannad-Dugsiyeedka',
    calendarTitle: 'Kalandarka Tacliinta 2026 – 2027',
    calendarDesc: 'Taariikhaha muhiimka ah ee diiwaangelinta, xiisadaha, iyo imtixaannada jaamacadda.',
    calendarHeaders: ['Xilliga Tacliinta', 'Taariikhaha', 'Dhacdooyinka Muhiimka ah'],
    calendarRows: [
      { term: 'Simistarka Dayrta 2026', dates: 'Sep 05 – Dec 24, 2026', milestone: 'Soo-dhawaynta Ardayda, Xiisadaha & Imtixaannada' },
      { term: 'Koorsooyinka Jiilaalka', dates: 'Jan 04 – Jan 28, 2027', milestone: 'Aqoon-isweydaarsiyada Cilmi-baarista' },
      { term: 'Simistarka Guga 2027', dates: 'Feb 06 – May 29, 2027', milestone: 'Isqorista, Casharrada & Imtixaannada Guud' },
      { term: 'Xafladda Qalinjebinta', dates: 'Jul 15, 2027', milestone: 'Bixinta Shahaadooyinka & Abaalmarinada' },
    ],
  },
  admissions: {
    kicker: 'Xafiiska Isqorista & Deeqaha Waxbarashada',
    title: 'Ku Soo Biir Bulsho Caalami ah oo Aqoonyahanno ah',
    subtitle:
      'Waxaan soo dhawaynaynaa ardayda gudaha iyo kuwa caalamiga ah ee doonaya heerka Bachelor, Master, iyo kuwa ka soo wareegaya jaamacado kale.',
    tracksTitle: '01. Qaybaha Isqorista & Shuruudaha Gelitaanka',
    tracks: [
      {
        code: 'Heerka 1aad',
        title: 'Ardayda Cusub (Bachelor’s)',
        requirement: 'Shahaadada Dugsiga Sare oo darajo wanaagsan leh iyo imtixaanka qiimaynta kulliyadda.',
        documents: [
          'Shahaadada & Natiijada Dugsiga Sare oo La Xaqiijiyay',
          'Nuqulka Aqoonsiga Qaranka ama Baasaboorka',
          'Laba Sawir oo Baasaboor ah',
          'Foomka Codsiga Isqorista Jaamacadda',
        ],
      },
      {
        code: 'Master',
        title: 'Waxbarashada Sare (Master’s)',
        requirement: 'Shahaado Bachelor oo la aqoonsan yahay (GPA 2.75+) iyo qoraalka ujeeddada cilmi-baarista.',
        documents: [
          'Shahaadada & Transcript-ka Rasmiga ah ee Bachelor-ka',
          'CV iyo Qoraalka Qorshaha Cilmi-baarista',
          'Laba Warqadood oo Talo-bixin ah (Recommendation Letters)',
          'Caddeynta Luqadda Ingiriiska ama Carabiga',
        ],
      },
      {
        code: 'Wareejin',
        title: 'Ardayda Soo Wareegaysa (Transfer)',
        requirement: 'Diiwaan nadiif ah oo laga keenay jaamacad la aqoonsan yahay si dhibcaha loo qiimeeyo.',
        documents: [
          'Transcript Rasmi ah & Faahfaahinta Maaddooyinka',
          'Warqadda Ogolaanshaha ka soo wareegista Jaamacaddii hore',
          'Nuqulka Aqoonsiga ama Baasaboorka',
          'Foomka Qiimeynta Dhibcaha (Registrar)',
        ],
      },
    ],
    stepsTitle: '02. Afarta Tallaabo ee Isqorista',
    steps: [
      { step: '01', title: 'Dir Codsiga Horudhaca ah', desc: 'Dooro kulliyadda iyo barnaamijka hoose si aad u hesho tixraaca codsigaaga.' },
      { step: '02', title: 'Hubinta Dukumeentiyada', desc: 'Keeno shahaadooyinka rasmiga ah Xafiiska Isqorista ama ku soo dir nidaamka.' },
      { step: '03', title: 'Qiimaynta & Waraysiga', desc: 'Ka qaybgal qiimaynta aqoonta ama waraysiga kulliyadda aad dooratay.' },
      { step: '04', title: 'Diiwaangelinta & ID-ga Ardayga', desc: 'Dhammaystir diiwaangelinta si aad u hesho ID-gaaga rasmiga ah iyo gelitaanka Portal-ka.' },
    ],
    tuitionTitle: '03. Khidmadda Waxbarashada & Deeqaha',
    tuitionDesc: 'Shaxda khidmadaha simistarka. Ardayda ugu sarraysa waxay helaan deeqo waxbarasho oo u dhexeeya 25% ilaa 100%.',
    tuitionHeaders: ['Qaybta Kulliyadda', 'Heerka', 'Simistarkiiba (USD)', 'Deeqaha Waxbarasho'],
    tuitionRows: [
      ['Farshaxanka & Cilmiga Bulshada', 'Bachelor’s', '$480 / simistar', 'Ilaa 50% Dhimis'],
      ['Ganacsiga, Dhaqaalaha & Sharciga', 'Bachelor’s', '$540 / simistar', 'Ilaa 50% Dhimis'],
      ['Kombuyuutarka & Injineeriyada', 'Bachelor’s', '$680 / simistar', 'Ilaa 75% Deeqda STEM'],
      ['Caafimaadka & Sayniska Nolosha', 'Bachelor’s', '$950 / simistar', 'Deeq Buuxda & Qayb'],
      ['Dugsiga Sare (Master’s)', 'Master’s', '$820 / simistar', 'Kaaliye Cilmi-Baaris'],
    ],
    formTitle: '04. Foomka Codsiga Horudhaca ah ee Isqorista',
    formDesc: 'Buuxi xogtaada si xafiiska isqoristu kuugu soo diro hagaha shuruudaha iyo ballanta diiwaangelinta.',
    fields: {
      fullName: 'Magaca Oo Saddexan',
      email: 'Cinwaanka Email-ka',
      phone: 'Lambarka Telefoonka / WhatsApp',
      program: 'Barnaamijka Aad Doonayso',
      intake: 'Xilliga Bilowga',
      statement: 'Faahfaahin Kooban / Su’aalo (Ikhtiyaari)',
      submit: 'Dir Codsiga Isqorista',
      selectProgram: 'Dooro barnaamij waxbarasho...',
    },
    intakeOptions: ['Simistarka Dayrta — September 2026', 'Simistarka Guga — February 2027', 'Xilliga Xagaaga — June 2027'],
    validation: {
      nameRequired: 'Fadlan geli magacaaga oo buuxa (ugu yaraan 3 xaraf).',
      emailInvalid: 'Fadlan geli cinwaan email oo sax ah.',
      phoneInvalid: 'Fadlan geli lambar telefoon oo sax ah.',
      programRequired: 'Fadlan dooro barnaamijka aad rabto.',
    },
    successTitle: 'Codsigaaga Horudhaca ah Waa La Keydiyay',
    successDesc: 'Waad ku mahadsan tahay. Xafiiska Isqorista ayaa helay codsigaaga wuxuuna kula soo xiriiri doonaa dhawaan.',
    referenceLabel: 'Lambarka Tixraaca',
    submitAnother: 'Dir Codsi Kale',
    verifyBoxTitle: 'Ma Tahay Arday Diiwaangashan ama Qalinjebiye?',
    verifyBoxDesc: 'Toos uga hubi diiwaanka rasmiga ah heerkaaga waxbarasho, GPA-ga, iyo natiijooyinka imtixaanka.',
    verifyBoxBtn: 'Fur Baadhista ID-ga Ardayga',
    calculator: {
      title: 'Xisaabiyaha Khidmadda & Deeqaha Waxbarashada',
      desc: 'Xisaabi khidmadda simistarka iyo sannadka ka dib marka lagaa jaro deeqda waxbarasho.',
      facultyLabel: 'Qaybta Kulliyadda',
      scholarshipLabel: 'Heerka Deeqda (Merit Scholarship)',
      semesterFeeLabel: 'Khidmadda Caadiga ah (Simistar)',
      waiverLabel: 'Dhimista Deeqda',
      netSemesterLabel: 'Lacagta Haraysa (Simistar)',
      netAnnualLabel: 'Lacagta Sannadkii (2 Simistar)',
      applyWithTrackBtn: 'Ku Dooro Foomka Codsiga',
      options: [
        { id: 'arts', label: 'Farshaxanka & Cilmiga Bulshada (Bachelor’s)', baseSemesterUsd: 480 },
        { id: 'business', label: 'Ganacsiga, Dhaqaalaha & Sharciga (Bachelor’s)', baseSemesterUsd: 540 },
        { id: 'stem', label: 'Kombuyuutarka & Injineeriyada (Bachelor’s)', baseSemesterUsd: 680 },
        { id: 'medicine', label: 'Caafimaadka & Sayniska Nolosha (Bachelor’s)', baseSemesterUsd: 950 },
        { id: 'graduate', label: 'Dugsiga Sare (Master’s)', baseSemesterUsd: 820 },
      ],
      tiers: [
        { pct: 0, label: 'Khidmad Caadi ah (0%)' },
        { pct: 25, label: 'Sharfka Hormuudka (25%)' },
        { pct: 50, label: 'Tayada Sare (50%)' },
        { pct: 75, label: 'Deeqda STEM / Rector (75%)' },
        { pct: 100, label: 'Deeq Buuxda (100%)' },
      ],
    },
    faqTitle: '05. Su’aalaha Badanaa La Isweydiiyo (FAQ)',
    faqs: [
      {
        q: 'Goorma ayaa la qiimeeyaa deeqaha waxbarashada (Merit Scholarships)?',
        a: 'Arday kasta oo soo gudbiya shahaadadiisa oo la xaqiijiyay ka hor xilliga xiritaanka waxaa si toos ah loogu qiimeeyaa deeqaha u dhexeeya 25% ilaa 100%.',
      },
      {
        q: 'Ardaydu ma ka soo wareegi karaan jaamacad kale oo la aqoonsan yahay?',
        a: 'Haa. Keen transcript-ka rasmiga ah iyo faahfaahinta maaddooyinka Xafiiska Diiwaanhayaha si dhibcahaaga loo qiimeeyo.',
      },
      {
        q: 'Sidee loo xaqiijin karaa shahaadada ama diiwaanka ardayga?',
        a: 'Loo-shaqeeyayaasha iyo hay’aduhu waxay isla markaaba ka hubin karaan bogga kore iyagoo gelinaya ID-ga rasmiga ah ee ardayga.',
      },
      {
        q: 'Luqadee lagu bixiyaa casharrada jaamacadda?',
        a: 'Kulliyadaha Sayniska, Caafimaadka, iyo Ganacsiga waxaa badanaa lagu bixiyaa Ingiriisi, iyadoo ay jiraan taageero Af-Soomaali iyo Carabi ah waaxaha ku habboon.',
      },
    ],
  },
  research: {
    kicker: 'Cilmi-Baarista, Maktabadda & Nolosha Xerada',
    title: 'Halka Baaritaanka Aqoontu Kula Kulmo Bulshada Jaamacadda',
    subtitle:
      'Baro xarumaha cilmi-baarista, maktabadda weyn ee jaamacadda, iyo ururada ardayda ee dhisaya nolosha jaamacadda.',
    directorLabel: 'Agaasimaha',
    tabs: {
      institutes: 'Xarumaha Cilmi-Baarista',
      library: 'Maktabadda Dhexe',
      campusLife: 'Nolosha Ardayda',
    },
    institutes: [
      {
        code: 'ICDS',
        name: 'Machadka Kombuyuutarka & Sayniska Xogta',
        focus: 'Sirdoonka macmalka ah ee luqadaha maxalliga ah, amniga internetka, iyo kaabayaasha dhijitaalka ah.',
        lead: 'Dr. Warsame Xuseen Cali',
        publications: '42 Daraasadood oo La Daabacay (2024–2026)',
      },
      {
        code: 'CPHR',
        name: 'Xarunta Cilmi-Baarista Caafimaadka Bulshada',
        focus: 'Caafimaadka hooyada iyo dhallaanka, cudurrada faafa, iyo baaritaanka caafimaadka.',
        lead: 'Prof. Khadiija Maxamed Cumar',
        publications: '31 Daraasadood oo Caafimaad',
      },
      {
        code: 'SERE',
        name: 'Shaybaarka Tamarta La Cusboonaysiin Karo',
        focus: 'Tamarta cadceedda, sifaynta biyaha, iyo dhismaha u adkaysta cimilada kulul.',
        lead: 'Eng. Cabdirisaaq Nuur Faarax',
        publications: '19 Mashruuc & Warbixinno Injineeriyadeed',
      },
      {
        code: 'IGPD',
        name: 'Machadka Maamulka, Sharciga & Siyaasadda Dhaqaalaha',
        focus: 'Sharciga ganacsiga gobolka, siyaasadda maaliyadda, iyo maamulka magaalooyinka.',
        lead: 'Dr. Hodan Cabdi Ismaaciil',
        publications: '27 Warbixinood oo Siyaasadeed',
      },
    ],
    libraryTitle: 'Maktabadda Weyn ee Jaamacadda & Kaydka Dijitaalka ah',
    libraryDesc:
      'Maktabaddu waxay ka kooban tahay afar dabaq oo leh qolal akhris oo deggan, qolal dood-cilmiyeed, iyo gelitaan toos ah oo joornaalo caalami ah.',
    libraryHighlights: [
      { label: 'Buugaag & Kayd Gaar ah', value: '180,000+', detail: 'Buugaag, qoraallo qalinjebin, iyo kayd taariikhi ah' },
      { label: 'Joornaalo Dhijitaal ah', value: '45,000+', detail: 'Gelitaan buuxa oo STEM, caafimaad, iyo sharci ah' },
      { label: 'Kuraasta Akhriska', value: '1,250', detail: 'Miisaska akhriska shakhsi ahaaneed iyo qolalka kooxaha' },
      { label: 'Saacadaha Furan', value: '07:00 – 22:00', detail: 'Sabti ilaa Khamiis (La kordhiyo xilliga imtixaanka)' },
    ],
    campusTitle: 'Naadiyada Ardayda, Ciyaaraha & Taageerada',
    campusDesc:
      'Waxbarashadu waxay ka gudubtaa fasalka iyadoo loo marayo ururada ardayda, tartamada hal-abuurka, iyo hagidda xirfadda.',
    societies: [
      {
        title: 'Ururka Injineeriyada & Robotics-ka',
        category: 'Tignoolajiyo & Hal-Abuur',
        desc: 'Tababarro toddobaadle ah oo qalab dhisid ah iyo tartamo hal-abuur.',
      },
      {
        title: 'Naadiga Doodaha Caalamiga ah',
        category: 'Hoggaan & Siyaasad',
        desc: 'Tartamo doodo afaf badan leh iyo matalaadda shirarka caalamiga ah.',
      },
      {
        title: 'Ururka Caafimaadka & Adeegga Bulshada',
        category: 'Caafimaad & Samafal',
        desc: 'Ololeyaal wacyigelin caafimaad iyo tabaruc bulsho.',
      },
      {
        title: 'Xarunta Ciyaaraha & Fayaqabka',
        category: 'Ciyaaraha',
        desc: 'Tartamada kubbadda cagta kulliyadaha, kubbadda kolayga, iyo latalinta ardayda.',
      },
    ],
  },
  news: {
    kicker: 'Wargeyska Rasmiga ah ee Jaamacadda',
    title: 'Wararka, Shirarka & Dhacdooyinka Jaamacadda',
    subtitle: 'Ogeysiisyada rasmiga ah ee ka soo baxa Guddoonka Sare, Guddiga Tacliinta, iyo Xarumaha Cilmi-Baarista.',
    readBtn: 'Akhri',
    filters: {
      all: 'Dhammaan',
      announcements: 'Ogeysiisyada',
      research: 'Cilmi-Baarista',
      events: 'Dhacdooyinka',
      calendar: 'Kalandarka',
    },
    closeModal: 'Xir Warbixinta',
    items: [
      {
        id: 'news-1',
        category: 'announcements',
        categoryLabel: 'Ogeysiisyo',
        date: 'Nofeembar 14, 2026',
        office: 'Xafiiska Isqorista',
        title: 'Isqorista Simistarka Guga 2027 (Bachelor & Master) Way Furan Tahay',
        excerpt: 'Ardayda cusub hadda waxay soo gudbin karaan codsiyada horudhaca ah iyo codsiyada deeqaha waxbarasho.',
        body: [
          'Xafiiska Isqorista wuxuu ku wargelinayaa dhammaan ardayda inay furan tahay diiwaangelinta simistarka Guga 2027 ee dhammaan kulliyadaha jaamacadda.',
          'Deeqaha waxbarasho ee u dhexeeya 25% ilaa 100% waxay u furan yihiin ardayda dhibcaha sare ka keenay dugsiyada sare iyo kuwa Master-ka.',
        ],
        image: campusHeroImg,
        imageAlt: 'Dhismaha jaamacadda waqtiga qorrax-dhaca',
      },
      {
        id: 'news-2',
        category: 'research',
        categoryLabel: 'Cilmi-Baaris',
        date: 'Nofeembar 02, 2026',
        office: 'Waaxda Cilmi-Baarista',
        title: 'Shirweynaha Caalamiga ah ee Caafimaadka & Sirdoonka Macmalka ah',
        excerpt: 'Cilmi-baarayaal ka socda 14 jaamacadood oo iskaashi leh ayaa soo bandhigay 36 daraasadood oo cusub.',
        body: [
          'Muddo saddex maalmood ah, khubarada caafimaadka, injineeriyada, iyo kombuyuutarradu waxay hoolka weyn ku soo bandhigeen daraasado la xiriira daaweynta fog iyo tamarta cadceedda.',
          'Dhammaan qoraallada shirka waxaa lagu keydiyay Maktabadda Dijitaalka ah ee Jaamacadda.',
        ],
        location: 'Hoolka Shirarka ee Jaamacadda',
        image: researchLabImg,
        imageAlt: 'Cilmi-baarayaasha jaamacadda oo shaybaar ku jira',
      },
      {
        id: 'news-3',
        category: 'events',
        categoryLabel: 'Dhacdooyin',
        date: 'Oktoobar 22, 2026',
        office: 'Guddiga Sare',
        title: 'Xafladda Qalinjebinta Sannadlaha ah ee 28-aad oo Shahaadooyin Lagu Guddoonsiiyay 640+ Arday',
        excerpt: 'Ardayda dhammaysatay Bachelor iyo Master ayaa si rasmi ah loogu xiray shahaadooyinkooda.',
        body: [
          'Xaflad si heer sare ah loo soo agaasimay oo ay ka soo qaybgaleen waalidiin, barayaal, iyo marti caalami ah ayaa shahaadooyin lagu guddoonsiiyay dufcadda 2026.',
          'Shahaado kasta waxaa lagu diiwaangeliyay nidaamka xaqiijinta si loo hubin karo meel kasta oo adduunka ah.',
        ],
        location: 'Hoolka Weyn ee Qalinjebinta',
        image: convocationHallImg,
        imageAlt: 'Xafladda qalinjebinta jaamacadda',
      },
      {
        id: 'news-4',
        category: 'calendar',
        categoryLabel: 'Kalandarka',
        date: 'Diseembar 12 – 24, 2026',
        office: 'Xafiiska Diiwaanhayaha',
        title: 'Jadwalka Imtixaannada Dayrta 2026 & Kordhinta Saacadaha Maktabadda',
        excerpt: 'Maktabadda weyn waxay furnaan doontaa ilaa saqdhexe inta lagu jiro xilliga imtixaannada.',
        body: [
          'Ardayda u fariisanaysa imtixaannada Dayrta 2026 waxaa laga codsanayaa inay ka hubiyaan hoolka iyo kursiga imtixaanka gudaha Portal-ka Ardayga.',
          'Qolalka akhriska ee Maktabadda Dhexe waxay furnaan doonaan 07:00 subaxnimo ilaa 11:59 habeenimo maalin kasta.',
        ],
        location: 'Maktabadda Dhexe',
        image: libraryHallImg,
        imageAlt: 'Maktabadda jaamacadda',
      },
    ],
  },
  contact: {
    kicker: 'Xafiisyada & Xiriirka Jaamacadda',
    title: 'La Xiriir Xafiisyada Tacliinta & Maamulka',
    subtitle:
      'Haddii aad tahay arday cusub, cilmi-baare soo booqanaya, ama hay’ad hubinaysa shahaado, xafiisyadeennu way ku caawinayaan.',
    officesTitle: 'Xafiisyada Waaxaha Jaamacadda',
    offices: [
      {
        name: 'Xafiiska Isqorista & Deeqaha',
        email: 'admissions@university.edu',
        hours: 'Sabti – Khamiis · 08:00 – 16:00',
        location: 'Dhismaha Maamulka, Dabaqa Hoose',
      },
      {
        name: 'Xafiiska Diiwaanhayaha & Shahaadooyinka',
        email: 'registrar@university.edu',
        hours: 'Sabti – Khamiis · 08:00 – 15:30',
        location: 'Dhismaha Guddiga Sare, Qolka 204',
      },
      {
        name: 'Cilmi-Baarista & Dugsiga Sare',
        email: 'research@university.edu',
        hours: 'Axad – Khamiis · 08:30 – 16:00',
        location: 'Dhismaha Sayniska & Hal-Abuurka, Dabaqa 3aad',
      },
      {
        name: 'Xafiiska Ardayda Caalamiga ah',
        email: 'international@university.edu',
        hours: 'Sabti – Khamiis · 08:00 – 16:00',
        location: 'Xarunta Ardayda, Qolka 108',
      },
    ],
    campusAddressLabel: 'Cinwaanka Xerada Dhexe',
    phoneLabel: 'Telefoonka Guud',
    emailLabel: 'Email-ka Rasmiga ah',
    hoursLabel: 'Saacadaha Booqashada',
    hoursValue: 'Sabti – Khamiis · 08:00 Subaxnimo – 04:00 Galabnimo',
    formTitle: 'Dir Farriin Rasmi ah',
    formDesc: 'Dooro xafiiska ay khusayso farriintaadu si shaqaaluhu kuugu soo jawaabaan 24 saac gudahood.',
    fields: {
      name: 'Magacaaga Buuxa',
      email: 'Cinwaanka Email-ka',
      department: 'Xafiiska Aad La Xiriirayso',
      subject: 'Mawduuca',
      message: 'Faahfaahinta Farriinta',
      send: 'Dir Farriinta',
    },
    departments: [
      'Xafiiska Isqorista & Deeqaha',
      'Xafiiska Diiwaanhayaha & Shahaadooyinka',
      'Cilmi-Baarista & Dugsiga Sare',
      'Xafiiska Ardayda Caalamiga ah',
      'Xafiiska Maaliyadda & Lacag-Bixinta',
    ],
    validationError: 'Fadlan buuxi magacaaga, email sax ah, mawduuca, iyo farriinta.',
    sentTitle: 'Farriintaada Waa La Gudbiyay',
    sentDesc: 'Waad ku mahadsan tahay la soo xiriiridda jaamacadda. Xafiiska aad dooratay ayaa kula soo xiriiri doona.',
    sendAnother: 'Dir Farriin Kale',
    defaultAddress: 'Waddada Jaamacadda, Degmada Aqoonta',
  },
  lookup: {
    title: 'Xaqiijinta Rasmiga ah ee Diiwaanka Ardayga',
    subtitle: 'Geli ID-ga ardayga si aad u hubiso diiwaankiisa tacliinta, GPA-ga, iyo natiijooyinka imtixaanka.',
    placeholder: 'tusaale: STU-2026-0842',
    searchBtn: 'Xaqiiji Diiwaanka',
    notFound: 'Wax diiwaan ah looma helin ID-ga ardayga ee aad gelisay.',
    activeStatus: 'Diiwaan La Xaqiijiyay',
    gpa: 'GPA Guud',
    level: 'Heerka Tacliinta',
    faculty: 'Kulliyadda',
    program: 'Barnaamijka',
    examsTitle: 'Natiijooyinka Imtixaannada',
    conductTitle: 'Diiwaanka Anshaxa',
    noExams: 'Weli natiijo imtixaan looma diiwaangelin ardaygan.',
    noConduct: 'Diiwaan anshax oo nadiif ah.',
    close: 'Xir',
    printRecord: 'Daabac Caddeynta',
    yearShortPrefix: 'San ',
    semShortPrefix: 'Sim ',
    examPrefix: 'Imtixaan',
  },
  footer: {
    tagline:
      'Jaamacad caalami ah oo u heellan waxbarasho tayo sare leh, cilmi-baaris cilmiyaysan, iyo shahaadooyin si cad loo xaqiijin karo.',
    explore: 'Jaamacadda',
    resources: 'Isqorista & Diiwaanka',
    connect: 'Xiriirka',
    verifyRecord: 'Xaqiiji ID-ga Ardayga',
    portalLogin: 'Gal Portal-ka',
    languageLabel: 'Luqadda',
    themeLabel: 'Muuqaalka',
    rights: 'Dhammaan xuquuqdu way xafidan yihiin.',
    charterNote: 'Machad Tacliin Sare oo Sharciyeysan · Diiwaan Rasmi ah',
  },
};

const AR_COPY: UniversitySiteCopy = {
  nav: {
    home: 'الرئيسية',
    about: 'عن الجامعة',
    academics: 'الكليات',
    admissions: 'القبول',
    research: 'البحث العلمي',
    news: 'الأخبار',
    contact: 'اتصل بنا',
    portalSignIn: 'بوابة الدخول',
    verifyId: 'التحقق من الرقم الجامعي',
    menu: 'القائمة',
    language: 'اللغة',
    appearance: 'المظهر',
    light: 'نهاري',
    dark: 'ليلي',
    system: 'تلقائي',
    primaryNavLabel: 'التنقل الرئيسي للجامعة',
  },
  hero: {
    kicker: 'مؤسسة تعليم عالٍ معتمدة · معايير أكاديمية دولية',
    headline: 'العلم والبحث والقيادة لعالم دائم التغير.',
    subheadline:
      'جامعة دولية ملتزمة بتقديم تعليم جامعي وبرامج دراسات عليا رفيعة المستوى، واكتشاف علمي تطبيقي، وسجلات أكاديمية موثقة.',
    primaryCta: 'التقديم والقبول',
    secondaryCta: 'تصفح دليل الكليات',
    imageCaption: 'الساحة الأكاديمية الرئيسية ومجمع الأبحاث — باب القبول مفتوح للفصل القادم',
    prevSlideLabel: 'الشريحة السابقة للحرم الجامعي',
    nextSlideLabel: 'الشريحة التالية للحرم الجامعي',
    metrics: {
      scholarsLabel: 'الطلبة المقيدون',
      scholarsSub: 'البكالوريوس والدراسات العليا',
      facultiesLabel: 'الكليات الأكاديمية',
      facultiesSub: 'كليات معتمدة رسمياً',
      programsLabel: 'المسارات العلمية',
      programsSub: 'برامج الدرجات العلمية',
      facultyLabel: 'هيئة التدريس والبحث',
      facultySub: 'أساتذة وباحثون',
    },
    verifyBarTitle: 'التحقق الرسمي من السجل الجامعي والشهادة',
    verifyPlaceholder: 'أدخل الرقم الجامعي للطالب (مثال: STU-2026-0842) للتحقق الفوري...',
    verifyButton: 'فحص السجل',
    gallerySlides: [
      {
        id: 'quad',
        shortLabel: 'الحرم الرئيسي',
        caption: 'الساحة الأكاديمية الرئيسية ومجمع الأبحاث — باب القبول مفتوح للفصل القادم',
        image: campusHeroImg,
      },
      {
        id: 'seminar',
        shortLabel: 'المحاضرات',
        caption: 'قاعات المحاضرات التفاعلية — إشراف مباشر من أعضاء هيئة التدريس',
        image: lectureSeminarImg,
      },
      {
        id: 'medicine',
        shortLabel: 'الطب',
        caption: 'معامل التدريب السريري — تأهيل طبي عملي وفق المعايير الدولية',
        image: medicalTrainingImg,
      },
      {
        id: 'engineering',
        shortLabel: 'الهندسة',
        caption: 'استوديو الهندسة والعمارة — نمذجة إنشائية وتصميم هندسي متقدم',
        image: engineeringStudioImg,
      },
      {
        id: 'convocation',
        shortLabel: 'التخرج',
        caption: 'حفل التخرج والتفوق — درجات علمية موثقة ومعترف بها عالمياً',
        image: graduationScholarsImg,
      },
    ],
  },
  homeSections: {
    facultiesKicker: '01. الكليات والمدارس الأكاديمية',
    facultiesTitle: 'تخصصات مصممة للعمق التحليلي والتطبيق العملي',
    facultiesDesc: 'اختر كلية لاستعراض مكتب العميد والمسارات المعتمدة والخطط الدراسية.',
    exploreCatalog: 'دليل البرامج الكامل',
    programsCountSuffix: 'برامج دراسية',
    deanPrefix: 'مكتب العميد:',
    defaultDean: 'المجلس الأكاديمي',
    yearShortSuffix: 'س',
    viewFacultyPrograms: 'استعراض الخطة الدراسية',
    viewAllFaculties: 'عرض جميع الكليات',
    knowledgeKicker: '02. العلم والتطبيق الأكاديمي',
    knowledgeTitle: 'حيث يلتقي البحث النظري بالتدريب السريري والمختبري',
    knowledgeDesc: 'تدمج كل كلية المحاضرات التحليلية بالتدريب العملي ومشاريع التخرج البحثية.',
    knowledgePillars: [
      {
        code: 'المسار 01',
        title: 'حلقات نقاش ومحاضرات تفاعلية',
        desc: 'يقود الأساتذة نقاشات علمية تنمي التفكير النقدي والبحث المنهجي.',
        image: lectureSeminarImg,
        imageAlt: 'أستاذ جامعي يلقي محاضرة على الطلاب',
        targetPage: 'academics',
        ctaLabel: 'تصفح البرامج',
      },
      {
        code: 'المسار 02',
        title: 'التدريب السريري والعلوم الصحية',
        desc: 'مختبرات محاكاة طبية وتشخيص مخبري تحت إشراف أطباء استشاريين.',
        image: medicalTrainingImg,
        imageAlt: 'طلاب الطب في مختبر التدريب السريري',
        targetPage: 'academics',
        ctaLabel: 'العلوم الصحية',
      },
      {
        code: 'المسار 03',
        title: 'استوديوهات الهندسة والعمارة',
        desc: 'النمذجة الهندسية والتصميم المعماري ومختبرات الطاقة المستدامة.',
        image: engineeringStudioImg,
        imageAlt: 'طلاب الهندسة يعملون على نماذج معمارية',
        targetPage: 'research',
        ctaLabel: 'استكشف المختبرات',
      },
      {
        code: 'المسار 04',
        title: 'مخرجات التخرج والاعتماد الدولي',
        desc: 'شهادات موثقة تؤهل الخريجين للعمل والدراسات العليا إقليمياً ودولياً.',
        image: graduationScholarsImg,
        imageAlt: 'خريجو الجامعة بزي التخرج الأكاديمي',
        targetPage: 'admissions',
        ctaLabel: 'التقديم والقبول',
      },
    ],
    campusKicker: '03. الأبحاث والمكتبات والحياة الجامعية',
    campusTitle: 'بيئة أكاديمية متكاملة للاكتشاف والمعرفة',
    campusDesc: 'من مختبرات البحث متعددة التخصصات إلى المكتبة المركزية والجمعيات الطلابية النشطة.',
    exploreResearchCampus: 'استكشف الأبحاث والحرم',
    triptych: [
      {
        index: '01. معاهد الأبحاث',
        title: 'المختبرات التطبيقية والأبحاث الطبية والهندسية',
        summary: 'مراكز بحثية متخصصة في الصحة العامة والطاقة المتجددة وعلوم البيانات التطبيقية.',
        meta: '4 مراكز بحثية · أبحاث محكمة',
        image: researchLabImg,
        imageAlt: 'باحثون داخل مختبر علمي بالجامعة',
        targetPage: 'research',
      },
      {
        index: '02. المكتبة المركزية',
        title: 'مكتبة الجامعة والمنصة الرقمية',
        summary: 'قاعات مطالعة رحبة، ومجموعات بحثية، وقواعد بيانات علمية عالمية مفتوحة طوال الأسبوع.',
        meta: '180,000+ مرجع ودورية علمية · 07:00 – 22:00',
        image: libraryHallImg,
        imageAlt: 'المكتبة الجامعية الحديثة والطلاب يدرسون',
        targetPage: 'research',
      },
      {
        index: '03. المجتمع الجامعي',
        title: 'الحياة الطلابية والجمعيات الدولية',
        summary: 'جمعيات علمية ومناظرات وأنشطة رياضية ومكاتب إرشاد للطلبة المحليين والدوليين.',
        meta: '32 جمعية طلابية · مركز الإرشاد المهني',
        image: campusStudentsImg,
        imageAlt: 'طلاب الجامعة في الساحة الخارجية',
        targetPage: 'research',
      },
    ],
    newsKicker: '04. الجريدة الجامعية',
    newsTitle: 'الأخبار والندوات والإعلانات الأكاديمية',
    newsDesc: 'بيانات رسمية صادرة عن مجلس الجامعة وإدارة الأبحاث ولجنة القبول.',
    allNewsBtn: 'جميع الأخبار',
    readArticle: 'اقرأ التفاصيل',
    voicesKicker: '05. الاعتراف الأكاديمي',
    voicesTitle: 'ثقة المجالس الأكاديمية وجهات التوظيف والخريجين',
    voicesDesc: 'يحمل خريجونا مؤهلات معترفاً بها مدعومة بكشوف درجات شفافة وشراكات دولية.',
    accreditationPoints: [
      'جامعة مرخصة ومعتمدة من هيئة التعليم العالي',
      'نظام ساعات معتمدة معياري يدعم التنقل الأكاديمي الدولي',
      'تحقق فوري من الوثائق والسجلات لجهات العمل والجامعات',
      'منح تفوق ومنح بحثية تُمنح سنوياً للمتميزين',
    ],
    quotes: [
      {
        quote: 'يجمع منهجنا الهندسي بين الإتقان المخبري ومشاريع التخرج البحثية لإعداد قادة حقيقيين في المنطقة.',
        name: 'أ.د. عبد الرحمن ورسمي',
        role: 'عميد كلية الهندسة والعلوم التطبيقية',
      },
      {
        quote: 'أتاح لي الوصول المباشر إلى المشرفين والمكتبة الرقمية إكمال بحث التخرج والحصول على زمالة للدراسات العليا.',
        name: 'آمنة محمد حسن',
        role: 'خريجة بكالوريوس علوم الحاسوب · دفعة 2025',
      },
    ],
    closingBannerTitle: 'ابدأ مسيرتك الأكاديمية بثقة وطموح',
    closingBannerDesc: 'التقديم مفتوح للفصل الدراسي القادم. أرسل طلب استفسار القبول أو سجل الدخول إلى بوابة الجامعة.',
    closingPrimaryBtn: 'تقدم بطلب القبول',
    closingSecondaryBtn: 'دخول البوابة',
  },
  about: {
    kicker: 'الملف المؤسسي والميثاق',
    title: 'تعزيز المعرفة والنزاهة وخدمة المجتمع',
    subtitle: 'تأسست الجامعة للجمع بين الرصانة الأكاديمية والتنمية الإقليمية والدولية وإعداد باحثين ومهنيين أكفاء.',
    rectorKicker: 'مكتب رئيس الجامعة',
    rectorTitle: 'التزام راسخ بالتميز العلمي وحرية البحث',
    rectorName: 'أ.د. محمود عبد الله جيلي',
    rectorRole: 'رئيس الجامعة',
    rectorMessage: [
      'تقاس مكانة الجامعات بجرأة الأسئلة التي يطرحها باحثوها ونزاهة المناهج التي تجيب عنها. يعمل طلابنا وأساتذتنا معاً لمعالجة تحديات الطب والتقنية والقانون والاقتصاد.',
      'نلتزم بمعايير دولية شفافة بدءاً من لجان المناهج المحكمة وحتى كشوف الدرجات الموثقة القابلة للتحقق عالمياً.',
    ],
    pillarsTitle: '01. الركائز التأسيسية للجامعة',
    pillars: [
      { index: '01. التميز الأكاديمي', title: 'مناهج قائمة على المخرجات', desc: 'تُراجع البرامج سنوياً من قبل المجالس الأكاديمية لتوافق المعايير الدولية.' },
      { index: '02. البحث التطبيقي', title: 'معرفة في خدمة المجتمع', desc: 'منح بحثية تدعم أعضاء هيئة التدريس والطلبة في مجالات الصحة والطاقة والتحول الرقمي.' },
      { index: '03. الشراكة العالمية', title: 'تعاون أكاديمي عابر للحدود', desc: 'اتفاقيات تبادل طلابي وندوات مشتركة مع جامعات في إفريقيا والشرق الأوسط وأوروبا.' },
    ],
    governanceTitle: '02. القيادة والمكاتب التنفيذية',
    governanceDesc: 'حوكمة أكاديمية وإدارية بإشراف مجلس الجامعة ومجلس الأمناء.',
    offices: [
      { office: 'مكتب رئيس الجامعة', holder: 'أ.د. محمود عبد الله جيلي', mandate: 'الاستراتيجية المؤسسية ورئاسة مجلس الجامعة.' },
      { office: 'نائب الرئيس للشؤون الأكاديمية', holder: 'د. صفية علي نور', mandate: 'جودة المناهج وتعيينات الأساتذة ولجان الامتحانات.' },
      { office: 'مكتب المسجل العام', holder: 'حسن محمد فارح', mandate: 'القبول وسجلات الطلبة وإصدار الشهادات الرسمية.' },
      { office: 'إدارة العلاقات الدولية', holder: 'د. أحمد يوسف عثمان', mandate: 'الأساتذة الزائرون وبرامج التبادل والمنح الدولية.' },
    ],
    accreditationTitle: '03. الاعتماد ومؤشرات الأداء',
    accreditationBody: 'تتبع كافة الدرجات العلمية لوائح الاعتماد الوطني ومعايير الساعات المعتمدة الدولية.',
    benchmarks: [
      { metric: '28+ عاماً', label: 'الإرث الأكاديمي', context: 'ريادة تعليمية متواصلة منذ 1998' },
      { metric: '14 : 1', label: 'نسبة الطلبة للأساتذة', context: 'إشراف علمي ومختبري مباشر' },
      { metric: '94%', label: 'توظيف الخريجين', context: 'في سوق العمل أو الدراسات العليا خلال 9 أشهر' },
    ],
    facultyCouncilTitle: 'مجلس الكليات الأكاديمية',
    academicsDirectoryBtn: 'دليل الكليات',
    defaultDean: 'مجلس الكلية',
  },
  academics: {
    kicker: 'الكليات والمدارس ودليل الدرجات',
    title: 'البرامج الأكاديمية ودليل المناهج',
    subtitle: 'استعرض الكليات المعتمدة وتفاصيل الدرجات العلمية والمقررات المسجلة.',
    searchPlaceholder: 'ابحث عن برنامج أو كلية أو رمز...',
    clearSearchLabel: 'مسح البحث',
    allFaculties: 'جميع الكليات',
    programsAvailable: 'برامج',
    yearsLabel: 'سنوات',
    semestersLabel: 'فصول',
    defaultDeanOffice: 'مكتب العميد',
    defaultDeanSenate: 'مجلس الكلية',
    viewCurriculum: 'الخطة والمقررات',
    applyProgram: 'تقدم الآن',
    noResults: 'لم يتم العثور على برامج تطابق بحثك.',
    resetFilter: 'عرض جميع الكليات',
    modal: {
      curriculumTitle: 'مسار الدرجة العلمية المعتمد',
      overview: 'يجمع هذا البرنامج بين الأساس النظري الرصين والتطبيق المختبري ومشروع التخرج البحثي.',
      duration: 'المدة القياسية',
      semesters: 'عدد الفصول',
      dean: 'عميد الكلية',
      coursesTitle: 'المقررات المسجلة بالمنهج',
      noCoursesListed: 'تتوفر تفاصيل المقررات الفصلية عبر مكتب المسجل العام عند الالتحاق.',
      credits: 'ساعة',
      yearSem: 'السنة {y} · الفصل {s}',
      close: 'إغلاق',
      applyNow: 'التقديم على هذا البرنامج',
    },
    calendarKicker: 'التقويم الجامعي',
    calendarTitle: 'التقويم الأكاديمي 2026 – 2027',
    calendarDesc: 'المواعيد الرسمية للتسجيل والدراسة والاختبارات النهائية.',
    calendarHeaders: ['الفصل الدراسي', 'التواريخ', 'الموعد الرئيسي'],
    calendarRows: [
      { term: 'فصل الخريف 2026', dates: '5 سبتمبر – 24 ديسمبر 2026', milestone: 'التوجيه والدراسة والاختبارات النهائية' },
      { term: 'الدورة الشتوية', dates: '4 يناير – 28 يناير 2027', milestone: 'ورش البحث والندوات المكثفة' },
      { term: 'فصل الربيع 2027', dates: '6 فبراير – 29 مايو 2027', milestone: 'التسجيل والدراسة والاختبارات' },
      { term: 'حفل التخرج السنوي', dates: '15 يوليو 2027', milestone: 'منح الدرجات العلمية وتكريم المتفوقين' },
    ],
  },
  admissions: {
    kicker: 'مكتب القبول والمساعدات المالية',
    title: 'انضم إلى مجتمع أكاديمي دولي',
    subtitle: 'نرحب بالمتقدمين المحليين والدوليين لبرامج البكالوريوس والدراسات العليا والتحويل الأكاديمي.',
    tracksTitle: '01. مسارات القبول وشروط الالتحاق',
    tracks: [
      {
        code: 'البكالوريوس',
        title: 'المتقدمون للدرجة الجامعية الأولى',
        requirement: 'شهادة الثانوية العامة المعتمدة واجتياز التقييم الأكاديمي للكلية.',
        documents: ['شهادة الثانوية العامة وكشف الدرجات المصدق', 'صورة الهوية أو جواز السفر', 'صورتان شخصيتان', 'نموذج طلب الالتحاق'],
      },
      {
        code: 'الماجستير',
        title: 'الدراسات العليا والدبلوم العالي',
        requirement: 'درجة بكالوريوس معتمدة بمعدل لا يقل عن 2.75 وبيان مقترح بحثي.',
        documents: ['شهادة البكالوريوس والسجل الأكاديمي المختوم', 'السيرة الذاتية ومقترح البحث', 'خطابا تزكية', 'إثبات الكفاءة اللغوية'],
      },
      {
        code: 'التحويل',
        title: 'التحويل الدولي ومعادلة الساعات',
        requirement: 'حسن السيرة الأكاديمية في جامعة معترف بها مع مراجعة توصيف المقررات.',
        documents: ['كشف درجات رسمي وتوصيف المقررات', 'إخلاء طرف من الجامعة السابقة', 'الهوية أو جواز السفر', 'نموذج معادلة الساعات'],
      },
    ],
    stepsTitle: '02. خطوات التقديم الأربع',
    steps: [
      { step: '01', title: 'إرسال طلب التقديم المبدئي', desc: 'اختر الكلية والبرنامج أدناه للحصول على الرقم المرجعي.' },
      { step: '02', title: 'مراجعة الوثائق', desc: 'تقديم الشهادات المعتمدة لمكتب القبول للتحقق منها.' },
      { step: '03', title: 'المقابلة وتحديد المستوى', desc: 'إتمام المقابلة العلمية أو اختبار تحديد المستوى.' },
      { step: '04', title: 'التثبيت واستلام الرقم الجامعي', desc: 'إتمام التسجيل واستلام الرقم الجامعي وبيانات البوابة.' },
    ],
    tuitionTitle: '03. الرسوم الدراسية والمنح',
    tuitionDesc: 'تقديرات الرسوم الفصلية مع منح تفوق تصل إلى 100% للمتميزين.',
    tuitionHeaders: ['مجموعة الكليات', 'الدرجة', 'الرسوم الفصلية (USD)', 'المنح المتاحة'],
    tuitionRows: [
      ['الآداب والعلوم الإنسانية والاجتماعية', 'البكالوريوس', '$480 / فصل', 'إعفاء حتى 50%'],
      ['إدارة الأعمال والاقتصاد والقانون', 'البكالوريوس', '$540 / فصل', 'إعفاء حتى 50%'],
      ['الحوسبة والبيانات والهندسة', 'البكالوريوس', '$680 / فصل', 'منح STEM حتى 75%'],
      ['الطب والعلوم الصحية', 'البكالوريوس', '$950 / فصل', 'زمالات كاملة وجزئية'],
      ['الدراسات العليا (كافة التخصصات)', 'الماجستير', '$820 / فصل', 'مساعدات بحثية'],
    ],
    formTitle: '04. نموذج استفسار وطلب القبول المبدئي',
    formDesc: 'سجل رغبتك الدراسية وسيتواصل معك فريق القبول لاستكمال الإجراءات.',
    fields: {
      fullName: 'الاسم القانوني الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف / واتساب',
      program: 'البرنامج الدراسي المطلوب',
      intake: 'الفصل المستهدف',
      statement: 'نبذة أكاديمية أو استفسار (اختياري)',
      submit: 'إرسال طلب القبول',
      selectProgram: 'اختر البرنامج الدراسي...',
    },
    intakeOptions: ['فصل الخريف — سبتمبر 2026', 'فصل الربيع — فبراير 2027', 'الفصل الصيفي — يونيو 2027'],
    validation: {
      nameRequired: 'يرجى إدخال الاسم الكامل.',
      emailInvalid: 'يرجى إدخال بريد إلكتروني صحيح.',
      phoneInvalid: 'يرجى إدخال رقم هاتف صحيح.',
      programRequired: 'يرجى اختيار البرنامج المطلوب.',
    },
    successTitle: 'تم تسجيل طلب القبول المبدئي',
    successDesc: 'شكراً لك. قام مكتب القبول بتسجيل بياناتك وسيتواصل معك قريباً.',
    referenceLabel: 'الرقم المرجعي',
    submitAnother: 'إرسال طلب آخر',
    verifyBoxTitle: 'هل أنت طالب مقيد أو خريج؟',
    verifyBoxDesc: 'تحقق من الحالة الأكاديمية والمعدل التراكمي وسجل الاختبارات من السجل العام.',
    verifyBoxBtn: 'فتح أداة التحقق',
    calculator: {
      title: 'حاسبة الرسوم الدراسية والمنح',
      desc: 'احسب الرسوم الفصلية والسنوية الصافية بعد خصم منح التفوق الأكاديمي.',
      facultyLabel: 'مجموعة الكلية',
      scholarshipLabel: 'مستوى منحة التفوق',
      semesterFeeLabel: 'الرسوم الفصلية الأساسية',
      waiverLabel: 'قيمة المنحة',
      netSemesterLabel: 'الصافي لكل فصل',
      netAnnualLabel: 'الصافي سنوياً (فصلان)',
      applyWithTrackBtn: 'تحديد التخصص في الطلب',
      options: [
        { id: 'arts', label: 'الآداب والعلوم الإنسانية (البكالوريوس)', baseSemesterUsd: 480 },
        { id: 'business', label: 'الأعمال والاقتصاد والقانون (البكالوريوس)', baseSemesterUsd: 540 },
        { id: 'stem', label: 'الحوسبة والهندسة (البكالوريوس)', baseSemesterUsd: 680 },
        { id: 'medicine', label: 'الطب والعلوم الصحية (البكالوريوس)', baseSemesterUsd: 950 },
        { id: 'graduate', label: 'الدراسات العليا (الماجستير)', baseSemesterUsd: 820 },
      ],
      tiers: [
        { pct: 0, label: 'الرسوم القياسية (0%)' },
        { pct: 25, label: 'تقدير العميد (25%)' },
        { pct: 50, label: 'التميز الأكاديمي (50%)' },
        { pct: 75, label: 'زمالة STEM والبحث (75%)' },
        { pct: 100, label: 'منحة تفوق كاملة (100%)' },
      ],
    },
    faqTitle: '05. الأسئلة الشائعة حول القبول',
    faqs: [
      {
        q: 'متى يتم تقييم منح التفوق الأكاديمي؟',
        a: 'يتم تقييم جميع المتقدمين الذين يقدمون وثائقهم المعتمدة قبل الموعد النهائي تلقائياً للحصول على منح تتراوح بين 25% و100%.',
      },
      {
        q: 'هل يمكن تحويل الساعات الدراسية من جامعة أخرى؟',
        a: 'نعم، من خلال تقديم كشف الدرجات الرسمي وتوصيف المقررات لمكتب المسجل العام لمعادلة الساعات.',
      },
      {
        q: 'ما سرعة التحقق من سجلات الطلبة والخريجين؟',
        a: 'التحقق فوري عبر أداة البحث بالرقم الجامعي في السجل العام للجامعة.',
      },
      {
        q: 'ما هي لغة الدراسة في الكليات؟',
        a: 'تُدرس التخصصات العلمية والطبية والهندسية باللغة الإنجليزية مع مسارات داعمة باللغة العربية.',
      },
    ],
  },
  research: {
    kicker: 'البحث العلمي والمكتبة والحياة الجامعية',
    title: 'حيث يلتقي البحث العلمي بمجتمع جامعي حيوي',
    subtitle: 'تعرف على معاهد الأبحاث والمكتبة المركزية والجمعيات الطلابية.',
    directorLabel: 'المدير',
    tabs: { institutes: 'مراكز الأبحاث', library: 'المكتبة المركزية', campusLife: 'الحياة الطلابية' },
    institutes: [
      { code: 'ICDS', name: 'معهد الحوسبة وعلوم البيانات التطبيقية', focus: 'الذكاء الاصطناعي للغات المحلية والأمن السيبراني.', lead: 'د. ورسمي حسين علي', publications: '42 ورقة علمية محكمة' },
      { code: 'CPHR', name: 'مركز أبحاث الصحة العامة والطب', focus: 'الأوبئة وصحة الأم والطفل والتشخيص المخبري.', lead: 'أ.د. خديجة محمد عمر', publications: '31 دراسة سريرية مفهرسة' },
      { code: 'SERE', name: 'مختبر الطاقة المستدامة والهندسة', focus: 'الشبكات الشمسية وتحلية المياه والعمارة المستدامة.', lead: 'م. عبد الرزاق نور فارح', publications: '19 تقريراً وبراءة تطبيقية' },
      { code: 'IGPD', name: 'معهد الحوكمة والقانون والسياسات الاقتصادية', focus: 'قانون التجارة الإقليمي والسياسات النقدية.', lead: 'د. هودن عبدي إسماعيل', publications: '27 ورقة سياسات' },
    ],
    libraryTitle: 'المكتبة المركزية والمنصة الرقمية',
    libraryDesc: 'تمتد على أربعة طوابق وتضم قاعات قراءة هادئة وغرف ندوات ووصولاً لقواعد البيانات الدولية.',
    libraryHighlights: [
      { label: 'المقتنيات المطبوعة', value: '180,000+', detail: 'كتب ورسائل علمية وأرشيف تاريخي' },
      { label: 'الدوريات الرقمية', value: '45,000+', detail: 'دوريات علمية وطبية وقانونية محكمة' },
      { label: 'مقاعد المطالعة', value: '1,250', detail: 'مكاتب فردية وغرف دراسة جماعية' },
      { label: 'ساعات العمل', value: '07:00 – 22:00', detail: 'من السبت إلى الخميس' },
    ],
    campusTitle: 'الأندية الطلابية والرياضة والدعم',
    campusDesc: 'يمتد التعلم خارج القاعات عبر الاتحادات والابتكار والأنشطة الرياضية.',
    societies: [
      { title: 'جمعية الهندسة والروبوتات', category: 'التقنية والابتكار', desc: 'ورش أسبوعية لبناء النماذج الأولية والمسابقات.' },
      { title: 'نادي المناظرات الدولي', category: 'القيادة والسياسات', desc: 'مناظرات متعددة اللغات ومحاكاة الدبلوماسية.' },
      { title: 'رابطة التوعية الصحية', category: 'الصحة والمجتمع', desc: 'حملات توعية وتطوع في المراكز الصحية.' },
      { title: 'المجمع الرياضي الجامعي', category: 'الرياضة', desc: 'بطولات الكليات والإرشاد الطلابي.' },
    ],
  },
  news: {
    kicker: 'الجريدة الرسمية للجامعة',
    title: 'الأخبار والمؤتمرات والفعاليات',
    subtitle: 'البيانات الرسمية الصادرة عن رئاسة الجامعة والمجلس الأكاديمي.',
    readBtn: 'اقرأ',
    filters: { all: 'الكل', announcements: 'إعلانات', research: 'أبحاث', events: 'فعاليات', calendar: 'التقويم' },
    closeModal: 'إغلاق المقال',
    items: [
      {
        id: 'news-1', category: 'announcements', categoryLabel: 'إعلانات', date: '14 نوفمبر 2026', office: 'مكتب القبول',
        title: 'فتح باب القبول لفصل الربيع 2027 للبكالوريوس والدراسات العليا',
        excerpt: 'يمكن للمتقدمين الآن تقديم طلبات الالتحاق المبدئية والترشح لمنح التفوق.',
        body: ['يسر مكتب القبول الإعلان عن فتح باب التقديم لفصل الربيع 2027 في جميع كليات الجامعة.', 'تتوفر منح تفوق تغطي من 25% إلى 100% من الرسوم الفصلية.'],
        image: campusHeroImg, imageAlt: 'الحرم الجامعي الرئيسي',
      },
      {
        id: 'news-2', category: 'research', categoryLabel: 'أبحاث', date: '2 نوفمبر 2026', office: 'إدارة الأبحاث',
        title: 'الندوة الدولية السنوية للصحة المستدامة والذكاء الاصطناعي التطبيقي',
        excerpt: 'شارك باحثون من 14 جامعة شريكة في عرض 36 ورقة علمية محكمة.',
        body: ['على مدار ثلاثة أيام في القاعة الكبرى، قدم الباحثون نتائج أبحاثهم في التطبيب عن بعد والطاقة الشمسية.', 'تمت فهرسة أعمال المؤتمر في المكتبة الرقمية.'],
        location: 'القاعة الكبرى للمؤتمرات', image: researchLabImg, imageAlt: 'مختبر الأبحاث الجامعي',
      },
      {
        id: 'news-3', category: 'events', categoryLabel: 'فعاليات', date: '22 أكتوبر 2026', office: 'مجلس الجامعة',
        title: 'حفل التخرج السنوي الثامن والعشرون يكرّم أكثر من 640 خريجاً',
        excerpt: 'تخريج دفعة البكالوريوس والماجستير بحضور العمداء والأهالي والشركاء الدوليين.',
        body: ['في احتفال أكاديمي مهيب، منحت الجامعة الدرجات العلمية لخريجي عام 2026.', 'جميع الوثائق مسجلة للتحقق الفوري عبر السجل العام.'],
        location: 'قاعة الاحتفالات الكبرى', image: convocationHallImg, imageAlt: 'حفل التخرج في قاعة الجامعة',
      },
      {
        id: 'news-4', category: 'calendar', categoryLabel: 'التقويم', date: '12 – 24 ديسمبر 2026', office: 'مكتب المسجل',
        title: 'جدول الاختبارات النهائية وتمديد ساعات المكتبة المركزية',
        excerpt: 'تفتح المكتبة أبوابها حتى منتصف الليل طوال فترة الاختبارات.',
        body: ['يرجى من الطلبة مراجعة قاعات الاختبار وأرقام الجلوس عبر البوابة قبل 72 ساعة.', 'تعمل قاعات المطالعة يومياً من السابعة صباحاً حتى منتصف الليل.'],
        location: 'المكتبة المركزية', image: libraryHallImg, imageAlt: 'المكتبة المركزية',
      },
    ],
  },
  contact: {
    kicker: 'دليل الحرم الجامعي والتواصل',
    title: 'تواصل مع المكاتب الأكاديمية والإدارية',
    subtitle: 'سواء كنت متقدماً جديداً أو باحثاً أو جهة توظيف، مكاتبنا جاهزة لخدمتك.',
    officesTitle: 'مكاتب الأقسام الجامعية',
    offices: [
      { name: 'مكتب القبول والمنح', email: 'admissions@university.edu', hours: 'السبت – الخميس · 08:00 – 16:00', location: 'جناح الإدارة، الدور الأرضي' },
      { name: 'مكتب المسجل والشهادات', email: 'registrar@university.edu', hours: 'السبت – الخميس · 08:00 – 15:30', location: 'مبنى مجلس الجامعة، مكتب 204' },
      { name: 'الدراسات العليا والأبحاث', email: 'research@university.edu', hours: 'الأحد – الخميس · 08:30 – 16:00', location: 'مجمع العلوم والابتكار، الدور 3' },
      { name: 'مكتب الطلبة الدوليين', email: 'international@university.edu', hours: 'السبت – الخميس · 08:00 – 16:00', location: 'مبنى اتحاد الطلبة، غرفة 108' },
    ],
    campusAddressLabel: 'عنوان الحرم الرئيسي',
    phoneLabel: 'الهاتف المباشر',
    emailLabel: 'البريد الرسمي',
    hoursLabel: 'ساعات الدوام',
    hoursValue: 'السبت – الخميس · 8:00 صباحاً – 4:00 عصراً',
    formTitle: 'أرسل رسالة رسمية',
    formDesc: 'اختر المكتب المختص وسنرد عليك خلال يوم عمل واحد.',
    fields: { name: 'الاسم الكامل', email: 'البريد الإلكتروني', department: 'المكتب المستهدف', subject: 'الموضوع', message: 'تفاصيل الرسالة', send: 'إرسال الرسالة' },
    departments: ['مكتب القبول والمنح', 'مكتب المسجل والشهادات', 'الدراسات العليا والأبحاث', 'مكتب الطلبة الدوليين', 'الشؤون المالية'],
    validationError: 'يرجى تعبئة الاسم والبريد الإلكتروني الصحيح والموضوع ونص الرسالة.',
    sentTitle: 'تم إرسال رسالتك بنجاح',
    sentDesc: 'شكراً لتواصلك مع الجامعة. سيرد عليك المختص في المكتب المحدد قريباً.',
    sendAnother: 'إرسال رسالة أخرى',
    defaultAddress: 'شارع الجامعة الرئيسي، الحي الأكاديمي',
  },
  lookup: {
    title: 'التحقق الرسمي من سجل الطالب',
    subtitle: 'أدخل الرقم الجامعي للتحقق من القيد والمعدل التراكمي وسجل الاختبارات.',
    placeholder: 'مثال: STU-2026-0842',
    searchBtn: 'فحص السجل',
    notFound: 'لم يتم العثور على سجل مطابق لهذا الرقم الجامعي.',
    activeStatus: 'حالة موثقة',
    gpa: 'المعدل التراكمي',
    level: 'المستوى الأكاديمي',
    faculty: 'الكلية',
    program: 'البرنامج',
    examsTitle: 'سجل الاختبارات الحديثة',
    conductTitle: 'سجل الانضباط الأكاديمي',
    noExams: 'لا توجد نتائج اختبارات مسجلة بعد.',
    noConduct: 'سجل سلوكي منضبط دون ملاحظات.',
    close: 'إغلاق',
    printRecord: 'طباعة ملخص التحقق',
    yearShortPrefix: 'س',
    semShortPrefix: 'ف',
    examPrefix: 'اختبار',
  },
  footer: {
    tagline: 'مؤسسة تعليم عالٍ دولية مكرسة للتميز التعليمي والبحث العلمي والشهادات الموثقة.',
    explore: 'الجامعة',
    resources: 'القبول والسجل',
    connect: 'التواصل',
    verifyRecord: 'التحقق من الرقم الجامعي',
    portalLogin: 'بوابة الدخول',
    languageLabel: 'اللغة',
    themeLabel: 'المظهر',
    rights: 'جميع الحقوق محفوظة.',
    charterNote: 'مؤسسة تعليم عالٍ معتمدة · سجل أكاديمي موثق',
  },
};

const AM_COPY: UniversitySiteCopy = {
  nav: {
    home: 'መነሻ',
    about: 'ስለ እኛ',
    academics: 'ፋኩልቲዎች',
    admissions: 'ምዝገባ',
    research: 'ምርምር',
    news: 'ዜናዎች',
    contact: 'ያግኙን',
    portalSignIn: 'ወደ ፖርታል ግባ',
    verifyId: 'የተማሪ መታወቂያ አረጋግጥ',
    menu: 'ዝርዝር',
    language: 'ቋንቋ',
    appearance: 'ገጽታ',
    light: 'ብርሃን',
    dark: 'ጨለማ',
    system: 'ሲስተም',
    primaryNavLabel: 'ዋና የዩኒቨርሲቲ ማውጫ',
  },
  hero: {
    kicker: 'እውቅና ያለው የከፍተኛ ትምህርት ተቋም · ዓለም አቀፍ የአካዳሚክ ደረጃዎች',
    headline: 'እውቀት፣ ምርምር እና አመራር ለሚለዋወጠው ዓለም።',
    subheadline:
      'ጥራት ላለው የቅድመ ምረቃ እና የድህረ ምረቃ ትምህርት፣ ለተግባራዊ ሳይንሳዊ ምርምር እና ለተረጋገጡ የአካዳሚክ መረጃዎች የቆመ ዓለም አቀፍ ዩኒቨርሲቲ።',
    primaryCta: 'ምዝገባን ይመልከቱ',
    secondaryCta: 'የትምህርት ፕሮግራሞችን ይመልከቱ',
    imageCaption: 'ዋናው የዩኒቨርሲቲ ግቢ እና የምርምር ማዕከል — የአዲሱ ሴሚስተር ምዝገባ ክፍት ነው',
    prevSlideLabel: 'ቀዳሚው የግቢ ምስል',
    nextSlideLabel: 'ቀጣዩ የግቢ ምስል',
    metrics: {
      scholarsLabel: 'የተመዘገቡ ተማሪዎች',
      scholarsSub: 'ቅድመ ምረቃ እና ድህረ ምረቃ',
      facultiesLabel: 'የትምህርት ፋኩልቲዎች',
      facultiesSub: 'እውቅና ያላቸው ትምህርት ቤቶች',
      programsLabel: 'የዲግሪ ፕሮግራሞች',
      programsSub: 'የባችለር እና የማስተርስ ዘርፎች',
      facultyLabel: 'መምህራን እና ተመራማሪዎች',
      facultySub: 'ፕሮፌሰሮች እና ሌክቸረሮች',
    },
    verifyBarTitle: 'ኦፊሴላዊ የተማሪ መረጃ እና ውጤት ማረጋገጫ',
    verifyPlaceholder: 'የተማሪ መታወቂያ ቁጥር ያስገቡ (ለምሳሌ STU-2026-0842)...',
    verifyButton: 'መረጃውን አረጋግጥ',
    gallerySlides: [
      {
        id: 'quad',
        shortLabel: 'ዋናው ግቢ',
        caption: 'ዋናው የዩኒቨርሲቲ ግቢ እና የምርምር ማዕከል — የአዲሱ ሴሚስተር ምዝገባ ክፍት ነው',
        image: campusHeroImg,
      },
      {
        id: 'seminar',
        shortLabel: 'ትምህርቶች',
        caption: 'ዘመናዊ የመማሪያ አዳራሾች — በከፍተኛ ፕሮፌሰሮች የሚመሩ ሴሚናሮች',
        image: lectureSeminarImg,
      },
      {
        id: 'medicine',
        shortLabel: 'ሕክምና',
        caption: 'የክሊኒካል ማስመሰያ ላቦራቶሪ — የተግባር የጤና ሳይንስ ስልጠና',
        image: medicalTrainingImg,
      },
      {
        id: 'engineering',
        shortLabel: 'ምህንድስና',
        caption: 'የምህንድስና እና ሥነ-ሕንጻ ስቱዲዮ — ዘመናዊ ዲዛይን እና ቴክኖሎጂ',
        image: engineeringStudioImg,
      },
      {
        id: 'convocation',
        shortLabel: 'ምረቃ',
        caption: 'የክብር ምረቃ — በዓለም አቀፍ ደረጃ የሚረጋገጡ ዲግሪዎች',
        image: graduationScholarsImg,
      },
    ],
  },
  homeSections: {
    facultiesKicker: '01. የትምህርት ፋኩልቲዎች እና ትምህርት ቤቶች',
    facultiesTitle: 'ለጥልቅ ትንተና እና ለተግባር የተዘጋጁ የትምህርት ዘርፎች',
    facultiesDesc: 'የዲኑን ቢሮ፣ የዲግሪ ፕሮግራሞችን እና ሥርዓተ ትምህርቱን ለመመልከት ከታች ፋኩልቲ ይምረጡ።',
    exploreCatalog: 'ሙሉ የፕሮግራም ዝርዝር',
    programsCountSuffix: 'የዲግሪ ፕሮግራሞች',
    deanPrefix: 'የዲን ቢሮ፦',
    defaultDean: 'የአካዳሚክ ሴኔት',
    yearShortSuffix: 'ዓ',
    viewFacultyPrograms: 'ሙሉ ሥርዓተ ትምህርቱን ይመልከቱ',
    viewAllFaculties: 'ሁሉንም ፋኩልቲዎች አሳይ',
    knowledgeKicker: '02. እውቀት እና ተግባራዊ ትምህርት',
    knowledgeTitle: 'ንድፈ ሐሳብ፣ ምክር እና የላቦራቶሪ ልምምድ የሚገናኙበት',
    knowledgeDesc: 'እያንዳንዱ ፋኩልቲ መሠረታዊ ትምህርቶችን ከክሊኒካል ስልጠና፣ ስቱዲዮ ዲዛይን እና ምርምር ጋር ያዋህዳል።',
    knowledgePillars: [
      {
        code: 'ዘርፍ 01',
        title: 'በሴሚናር የተደገፈ ጥልቅ ትምህርት',
        desc: 'አንጋፋ ፕሮፌሰሮች በሂሳዊ አስተሳሰብ እና በምርምር ላይ ያተኮሩ ክፍሎችን ይመራሉ።',
        image: lectureSeminarImg,
        imageAlt: 'ፕሮፌሰር በአዳራሽ ውስጥ ለተማሪዎች ሲያስተምሩ',
        targetPage: 'academics',
        ctaLabel: 'ፕሮግራሞችን ይመልከቱ',
      },
      {
        code: 'ዘርፍ 02',
        title: 'የክሊኒካል እና ጤና ሳይንስ ላቦራቶሪ',
        desc: 'በባለሙያ ሐኪሞች የሚመራ የተግባር የሕክምና እና የማህበረሰብ ጤና ስልጠና።',
        image: medicalTrainingImg,
        imageAlt: 'የሕክምና ተማሪዎች በክሊኒካል ላቦራቶሪ ሲሰለጥኑ',
        targetPage: 'academics',
        ctaLabel: 'ጤና ሳይንስ',
      },
      {
        code: 'ዘርፍ 03',
        title: 'የምህንድስና እና ዲዛይን ስቱዲዮዎች',
        desc: 'የትብብር ሥነ-ሕንጻ ዲዛይን፣ የCAD ሞዴሊንግ እና የታዳሽ ኃይል ላቦራቶሪዎች።',
        image: engineeringStudioImg,
        imageAlt: 'የምህንድስና ተማሪዎች በህንጻ ሞዴሎች ላይ ሲሰሩ',
        targetPage: 'research',
        ctaLabel: 'ላቦራቶሪዎችን ይጎብኙ',
      },
      {
        code: 'ዘርፍ 04',
        title: 'ዓለም አቀፍ እውቅና ያለው ምረቃ',
        desc: 'በአፍሪካ፣ በአውሮፓ እና በመካከለኛው ምሥራቅ ተቀባይነት ያላቸው የተረጋገጡ ዲግሪዎች።',
        image: graduationScholarsImg,
        imageAlt: 'ተመራቂ ተማሪዎች በደስታ ላይ',
        targetPage: 'admissions',
        ctaLabel: 'ለምዝገባ ያመልክቱ',
      },
    ],
    campusKicker: '03. ምርምር፣ ቤተ-መጻሕፍት እና የተማሪ ሕይወት',
    campusTitle: 'ለፈጠራ እና ለግኝት የተዘጋጀ የአካዳሚክ አካባቢ',
    campusDesc: 'ከምርምር ላቦራቶሪዎች እስከ ዋናው ቤተ-መጻሕፍት እና የተማሪ ማኅበራት ድረስ የተሟላ የግቢ ሕይወት።',
    exploreResearchCampus: 'ምርምርና ግቢን ይመልከቱ',
    triptych: [
      {
        index: '01. የምርምር ተቋማት',
        title: 'የተግባር ላቦራቶሪዎች እና የጤና ምርምር',
        summary: 'በሕዝብ ጤና፣ በታዳሽ ኃይል እና በመረጃ ሳይንስ ላይ የሚሰሩ የምርምር ማዕከላት።',
        meta: '4 የምርምር ማዕከላት · የተገመገሙ ጥናቶች',
        image: researchLabImg,
        imageAlt: 'ተመራማሪዎች በዩኒቨርሲቲ ላቦራቶሪ ውስጥ',
        targetPage: 'research',
      },
      {
        index: '02. ዋናው ቤተ-መጻሕፍት',
        title: 'የዩኒቨርሲቲ ቤተ-መጻሕፍት እና ዲጂታል ማዕከል',
        summary: 'ሰፊ የንባብ አዳራሾች፣ ጸጥተኛ የጥናት ክፍሎች እና ዓለም አቀፍ ዲጂታል መጽሔቶች።',
        meta: '180,000+ መጻሕፍት እና መጽሔቶች · 07:00 – 22:00',
        image: libraryHallImg,
        imageAlt: 'በዘመናዊ ቤተ-መጻሕፍት ውስጥ የሚያጠኑ ተማሪዎች',
        targetPage: 'research',
      },
      {
        index: '03. የግቢ ማኅበረሰብ',
        title: 'ዓለም አቀፍ የተማሪዎች ሕይወት እና ክበባት',
        summary: 'የአካዳሚክ ክበባት፣ የክርክር ማኅበራት፣ ስፖርት እና የሥራ መመሪያ አገልግሎት።',
        meta: '32 የተማሪ ማኅበራት · የምክር ማዕከል',
        image: campusStudentsImg,
        imageAlt: 'ተማሪዎች በዩኒቨርሲቲው ግቢ ውስጥ ሲነጋገሩ',
        targetPage: 'research',
      },
    ],
    newsKicker: '04. የዩኒቨርሲቲው ጋዜጣ',
    newsTitle: 'ዜናዎች፣ ሲምፖዚየሞች እና የትምህርት ማስታወቂያዎች',
    newsDesc: 'ከሴኔቱ፣ ከምርምር ቢሮ እና ከምዝገባ ኮሚቴ የተሰጡ ኦፊሴላዊ መረጃዎች።',
    allNewsBtn: 'ሁሉም ዜናዎች',
    readArticle: 'ሙሉውን ያንብቡ',
    voicesKicker: '05. ተቋማዊ እውቅና',
    voicesTitle: 'በአካዳሚክ ቦርዶች፣ በቀጣሪዎች እና በተመራቂዎች የታመነ',
    voicesDesc: 'ተመራቂዎቻችን በግልጽ የትምህርት መረጃ እና በዓለም አቀፍ ትብብር የተደገፉ እውቅና ያላቸው ማስረጃዎች አሏቸው።',
    accreditationPoints: [
      'በከፍተኛ ትምህርት ኮሚሽን እውቅና የተሰጠው ተቋም',
      'ዓለም አቀፍ እንቅስቃሴን የሚደግፍ የክሬዲት ሰዓት ሥርዓት',
      'ለቀጣሪዎች እና ለዩኒቨርሲቲዎች ፈጣን የመረጃ ማረጋገጫ',
      'በየዓመቱ ለላቁ ተማሪዎች የሚሰጡ የትምህርት ዕድሎች',
    ],
    quotes: [
      {
        quote: 'የምህንድስና ሥርዓተ ትምህርታችን የላቦራቶሪ ልምድን ከምርምር ፕሮጀክቶች ጋር በማዋሃድ ተማሪዎችን ለመሪነት ያዘጋጃል።',
        name: 'ፕሮፌሰር ዓብዲራሕማን ወርሰሜ',
        role: 'የምህንድስና እና የተግባር ሳይንስ ፋኩልቲ ዲን',
      },
      {
        quote: 'ከተመራማሪ መምህራን እና ከዲጂታል ቤተ-መጻሕፍት ያገኘሁት ድጋፍ ጥናቴን በስኬት አጠናቅቄ የማስተርስ ነፃ ዕድል እንዳገኝ ረድቶኛል።',
        name: 'አሚና መሐመድ ሐሰን',
        role: 'የኮምፒውተር ሳይንስ ተመራቂ · 2025',
      },
    ],
    closingBannerTitle: 'የአካዳሚክ ጉዞዎን በሙሉ ልበ ሙሉነት ይጀምሩ',
    closingBannerDesc: 'ለቀጣዩ ሴሚስተር ምዝገባ ክፍት ነው። የመግቢያ ማመልከቻዎን ይላኩ ወይም ወደ ዩኒቨርሲቲው ፖርታል ይግቡ።',
    closingPrimaryBtn: 'ለምዝገባ ያመልክቱ',
    closingSecondaryBtn: 'ወደ ፖርታል ግባ',
  },
  about: {
    kicker: 'የተቋሙ መገለጫ እና ቻርተር',
    title: 'እውቀትን፣ ታማኝነትን እና የሕዝብ አገልግሎትን ማሳደግ',
    subtitle: 'ጠንካራ የትምህርት ጥራትን ከክልላዊና ዓለም አቀፋዊ ልማት ጋር ለማስተሳሰር የተመሠረተ ዩኒቨርሲቲ።',
    rectorKicker: 'የዩኒቨርሲቲው ፕሬዝዳንት ቢሮ',
    rectorTitle: 'ለሳይንሳዊ ጥራት እና ነፃ ምርምር ያለን ቁርጠኝነት',
    rectorName: 'ፕሮፌሰር ዶ/ር መሐሙድ ዓብዱላሂ ጌሌ',
    rectorRole: 'የዩኒቨርሲቲው ፕሬዝዳንት',
    rectorMessage: [
      'ታላላቅ ዩኒቨርሲቲዎች የሚለኩት ተመራማሪዎቻቸው በሚጠይቋቸው ጥያቄዎች ጥራትና መልስ በሚሰጡበት ታማኝነት ነው። በሁሉም ፋኩልቲዎቻችን ተማሪዎች እና መምህራን የሕክምና፣ የቴክኖሎጂ፣ የሕግ እና የኢኮኖሚ ችግሮችን ለመፍታት በጋራ ይሠራሉ።',
      'ግልጽ ዓለም አቀፍ ደረጃዎችን እንከተላለን — ከተገመገሙ ሥርዓተ ትምህርቶች እስከ በዓለም ዙሪያ በቀላሉ የሚረጋገጡ ኦፊሴላዊ የትምህርት ማስረጃዎች።',
    ],
    pillarsTitle: '01. የዩኒቨርሲቲው መሥራች ምሰሶዎች',
    pillars: [
      { index: '01. የትምህርት ልህቀት', title: 'ውጤት-ተኮር ሥርዓተ ትምህርት', desc: 'ፕሮግራሞች ከዓለም አቀፍ ደረጃዎች ጋር እንዲጣጣሙ በየዓመቱ ይገመገማሉ።' },
      { index: '02. ተግባራዊ ምርምር', title: 'ለማኅበረሰብ የሚጠቅም እውቀት', desc: 'በጤና፣ በአየር ንብረት እና በዲጂታል መሠረተ ልማት ላይ የሚሠሩ መምህራንንና ተማሪዎችን የሚደግፉ የምርምር ድጋፎች።' },
      { index: '03. ዓለም አቀፍ ትብብር', title: 'ድንበር ተሻጋሪ አጋርነት', desc: 'ተማሪዎቻችንን ከአፍሪካ፣ ከመካከለኛው ምሥራቅ፣ ከአውሮፓ እና ከእስያ ዩኒቨርሲቲዎች ጋር የሚያገናኙ የትብብር ፕሮግራሞች።' },
    ],
    governanceTitle: '02. የዩኒቨርሲቲው አመራር እና ዋና ቢሮዎች',
    governanceDesc: 'በዩኒቨርሲቲው ሴኔት እና በአስተዳደር ቦርድ የሚመራ የትምህርትና አስተዳደር ሥርዓት።',
    offices: [
      { office: 'የፕሬዝዳንቱ ቢሮ', holder: 'ፕሮፌሰር ዶ/ር መሐሙድ ዓብዱላሂ ጌሌ', mandate: 'ተቋማዊ ስትራቴጂ፣ የሴኔት መሪነት እና የዩኒቨርሲቲ ቻርተር አፈጻጸም።' },
      { office: 'የአካዳሚክ ጉዳዮች ምክትል ፕሬዝዳንት', holder: 'ዶ/ር ሳፊያ ዓሊ ኑር', mandate: 'የሥርዓተ ትምህርት ጥራት፣ የመምህራን ምደባ እና የፈተና ቦርዶች።' },
      { office: 'የሬጅስትራር ቢሮ', holder: 'ሐሰን መሐመድ ፋራሕ', mandate: 'ምዝገባ፣ የተማሪ መዛግብት፣ የምረቃ ማረጋገጫ እና ኦፊሴላዊ ሰነዶች።' },
      { office: 'የዓለም አቀፍ ግንኙነት ዳይሬክቶሬት', holder: 'ዶ/ር አሕመድ ዩሱፍ ዑስማን', mandate: 'ተጋባዥ ምሁራን፣ የተማሪ ልውውጥ እና ዓለም አቀፍ ስኮላርሺፖች።' },
    ],
    accreditationTitle: '03. እውቅና እና የጥራት መለኪያዎች',
    accreditationBody: 'ሁሉም የዲግሪ ፕሮግራሞች የከፍተኛ ትምህርት ደንቦችን እና ዓለም አቀፍ የክሬዲት ሰዓት መስፈርቶችን ያሟላሉ።',
    benchmarks: [
      { metric: '28+ ዓመታት', label: 'የአካዳሚክ ልምድ', context: 'ከ1998 ጀምሮ ቀጣይነት ያለው የትምህርት መሪነት' },
      { metric: '14 : 1', label: 'የተማሪና መምህር ጥምርታ', context: 'ቀጥተኛ ምክር እና የላቦራቶሪ ክትትል' },
      { metric: '94%', label: 'የተመራቂዎች የሥራ ምጣኔ', context: 'በ9 ወራት ውስጥ በሥራ ወይም በድህረ ምረቃ ትምህርት' },
    ],
    facultyCouncilTitle: 'የአካዳሚክ ፋኩልቲዎች ምክር ቤት',
    academicsDirectoryBtn: 'የፋኩልቲዎች ማውጫ',
    defaultDean: 'የፋኩልቲ ሴኔት',
  },
  academics: {
    kicker: 'ፋኩልቲዎች እና የዲግሪ ዝርዝር',
    title: 'የትምህርት ፕሮግራሞች እና ሥርዓተ ትምህርት',
    subtitle: 'ንቁ የዩኒቨርሲቲ ፋኩልቲዎችን፣ የዲግሪ መስመሮችን እና የተመዘገቡ ኮርሶችን ይመልከቱ።',
    searchPlaceholder: 'ፕሮግራም፣ ፋኩልቲ ወይም ኮድ ይፈልጉ...',
    clearSearchLabel: 'ፍለጋን አጽዳ',
    allFaculties: 'ሁሉም ፋኩልቲዎች',
    programsAvailable: 'ፕሮግራሞች',
    yearsLabel: 'ዓመታት',
    semestersLabel: 'ሴሚስተሮች',
    defaultDeanOffice: 'የዲን ቢሮ',
    defaultDeanSenate: 'የፋኩልቲ ሴኔት',
    viewCurriculum: 'ሥርዓተ ትምህርትና ኮርሶች',
    applyProgram: 'አሁኑኑ ያመልክቱ',
    noResults: 'ከፍለጋዎ ጋር የሚዛመድ ፕሮግራም አልተገኘም።',
    resetFilter: 'ሁሉንም ፋኩልቲዎች አሳይ',
    modal: {
      curriculumTitle: 'ኦፊሴላዊ የዲግሪ ዝርዝር',
      overview: 'ይህ እውቅና ያለው ሥርዓተ ትምህርት ንድፈ ሐሳብን፣ የላቦራቶሪ ልምምድን እና የመጨረሻ ዓመት የምርምር ፕሮጀክትን ያካትታል።',
      duration: 'መደበኛ ቆይታ',
      semesters: 'የሴሚስተሮች ብዛት',
      dean: 'የፋኩልቲ ዲን',
      coursesTitle: 'የተመዘገቡ የሥርዓተ ትምህርት ኮርሶች',
      noCoursesListed: 'ዝርዝር የሴሚስተር ኮርሶች ሲመዘገቡ በሬጅስትራር ቢሮ በኩል ይሰጣሉ።',
      credits: 'ክሬዲት',
      yearSem: 'ዓመት {y} · ሴሚ {s}',
      close: 'ዝጋ',
      applyNow: 'ለዚህ ፕሮግራም ያመልክቱ',
    },
    calendarKicker: 'የትምህርት ዘመን መርሐግብር',
    calendarTitle: 'የ2026 – 2027 የዩኒቨርሲቲ አካዳሚክ ካላንደር',
    calendarDesc: 'ለምዝገባ፣ ለትምህርት እና ለመጨረሻ ፈተናዎች ወሳኝ ቀናት።',
    calendarHeaders: ['የትምህርት ወቅት', 'ቀናት', 'ዋና ዋና ክንውኖች'],
    calendarRows: [
      { term: 'የመኸር ሴሚስተር 2026', dates: 'Sep 05 – Dec 24, 2026', milestone: 'ትውውቅ፣ ትምህርት እና የመጨረሻ ፈተናዎች' },
      { term: 'የክረምት ሴሽን', dates: 'Jan 04 – Jan 28, 2027', milestone: 'የምርምር ወርክሾፖች እና ልዩ ሴሚናሮች' },
      { term: 'የጸደይ ሴሚስተር 2027', dates: 'Feb 06 – May 29, 2027', milestone: 'የኮርስ ምዝገባ፣ ትምህርት እና ፈተናዎች' },
      { term: 'ዓመታዊ የምረቃ ሥነ-ሥርዓት', dates: 'Jul 15, 2027', milestone: 'የዲግሪ አሰጣጥ እና የክብር ሽልማት' },
    ],
  },
  admissions: {
    kicker: 'የምዝገባ እና የትምህርት ዕድል ቢሮ',
    title: 'ዓለም አቀፍ የምሁራን ማኅበረሰብን ይቀላቀሉ',
    subtitle: 'የሀገር ውስጥ እና የውጭ አመልካቾችን ለባችለር፣ ለማስተርስ እና ለዝውውር መርሐግብሮች እንቀበላለን።',
    tracksTitle: '01. የምዝገባ መስመሮች እና መስፈርቶች',
    tracks: [
      {
        code: 'ቅድመ ምረቃ',
        title: 'የባችለር ዲግሪ አመልካቾች',
        requirement: 'የሁለተኛ ደረጃ ትምህርት ማጠናቀቂያ የምስክር ወረቀት እና የፋኩልቲ ምደባ ግምገማ።',
        documents: [
          'የተረጋገጠ የሁለተኛ ደረጃ የምስክር ወረቀት እና ትራንስክሪፕት',
          'የብሔራዊ መታወቂያ ወይም ፓስፖርት ቅጂ',
          'ሁለት የቅርብ ጊዜ ጉርድ ፎቶግራፎች',
          'የተሞላ የዩኒቨርሲቲ መግቢያ ማመልከቻ',
        ],
      },
      {
        code: 'ድህረ ምረቃ',
        title: 'የማስተርስ እና የድህረ ምረቃ ዲፕሎማ',
        requirement: 'ቢያንስ 2.75 / 4.00 GPA ያለው እውቅና ያለው የባችለር ዲግሪ እና የምርምር መግለጫ።',
        documents: [
          'ኦፊሴላዊ የባችለር ዲግሪ እና የታሸገ ትራንስክሪፕት',
          'ሲቪ (CV) እና የምርምር ዓላማ መግለጫ',
          'ሁለት የድጋፍ ደብዳቤዎች',
          'የእንግሊዝኛ ወይም የዓረብኛ ቋንቋ ብቃት ማስረጃ',
        ],
      },
      {
        code: 'ዝውውር',
        title: 'የክሬዲት ዝውውር ተማሪዎች',
        requirement: 'እውቅና ካለው ዩኒቨርሲቲ ጥሩ የትምህርት አቋም እና የኮርስ ዝርዝር ግምገማ።',
        documents: [
          'ኦፊሴላዊ ትራንስክሪፕት እና የኮርስ መግለጫ',
          'ከቀድሞው ዩኒቨርሲቲ የመልቀቂያ ደብዳቤ',
          'የመታወቂያ ወይም የፓስፖርት ቅጂ',
          'የክሬዲት ማጣሪያ ቅጽ (ሬጅስትራር)',
        ],
      },
    ],
    stepsTitle: '02. አራቱ የማመልከቻ ደረጃዎች',
    steps: [
      { step: '01', title: 'የቅድመ ማመልከቻ መጠይቅ ይላኩ', desc: 'የማመልከቻ መለያ ቁጥር ለማግኘት ፋኩልቲውን እና ፕሮግራሙን ከታች ይምረጡ።' },
      { step: '02', title: 'የሰነድ ማረጋገጫ', desc: 'ዋና የትምህርት ማስረጃዎችን ለምዝገባ ቢሮ ያቅርቡ ወይም በፖርታል ይላኩ።' },
      { step: '03', title: 'ቃለ መጠይቅ እና ምደባ', desc: 'ለመረጡት የትምህርት ዘርፍ የምደባ ግምገማ ወይም ቃለ መጠይቅ ያድርጉ።' },
      { step: '04', title: 'ምዝገባ እና የተማሪ መታወቂያ', desc: 'ምዝገባውን አጠናቅቀው ኦፊሴላዊ የተማሪ መታወቂያ እና የፖርታል መግቢያ ያግኙ።' },
    ],
    tuitionTitle: '03. የትምህርት ክፍያ እና የውጤት ዕድሎች',
    tuitionDesc: 'ግልጽ የሴሚስተር ክፍያ መመሪያ። የላቀ ውጤት ላላቸው ተማሪዎች ከ25% እስከ 100% ነፃ የትምህርት ዕድል ይሰጣል።',
    tuitionHeaders: ['የፋኩልቲ ቡድን', 'የዲግሪ ደረጃ', 'በሴሚስተር (USD)', 'ነፃ የትምህርት ዕድል'],
    tuitionRows: [
      ['ሥነ ጥበብ፣ ሰብአዊ እና ማኅበራዊ ሳይንስ', 'ባችለር', '$480 / ሴሚስተር', 'እስከ 50% ቅናሽ'],
      ['ቢዝነስ፣ ኢኮኖሚክስ እና ሕግ', 'ባችለር', '$540 / ሴሚስተር', 'እስከ 50% ቅናሽ'],
      ['ኮምፒውቲንግ፣ ዳታ እና ምህንድስና', 'ባችለር', '$680 / ሴሚስተር', 'እስከ 75% STEM ዕድል'],
      ['ሕክምና እና ጤና ሳይንስ', 'ባችለር', '$950 / ሴሚስተር', 'ሙሉ እና ከፊል ዕድል'],
      ['ድህረ ምረቃ (ሁሉም ዘርፎች)', 'ማስተርስ', '$820 / ሴሚስተር', 'የምርምር ረዳትነት'],
    ],
    formTitle: '04. የቅድመ ምዝገባ ማመልከቻ ቅጽ',
    formDesc: 'የምዝገባ መመሪያውን እና የምክር ቀጠሮ ለማግኘት ፍላጎትዎን ይላኩ።',
    fields: {
      fullName: 'ሙሉ ሕጋዊ ስም',
      email: 'የኢሜይል አድራሻ',
      phone: 'ስልክ / ዋትስአፕ ቁጥር',
      program: 'የሚፈልጉት የዲግሪ ፕሮግራም',
      intake: 'የትምህርት መጀመሪያ ወቅት',
      statement: 'አጭር የትምህርት ታሪክ / ጥያቄ (አማራጭ)',
      submit: 'የምዝገባ ጥያቄውን ላክ',
      selectProgram: 'የዲግሪ ፕሮግራም ይምረጡ...',
    },
    intakeOptions: ['የመኸር ምዝገባ — መስከረም 2026', 'የጸደይ ምዝገባ — የካቲት 2027', 'የበጋ ወቅት — ሰኔ 2027'],
    validation: {
      nameRequired: 'እባክዎ ሙሉ ስምዎን ያስገቡ (ቢያንስ 3 ፊደላት)።',
      emailInvalid: 'እባክዎ ትክክለኛ የኢሜይል አድራሻ ያስገቡ።',
      phoneInvalid: 'እባክዎ ትክክለኛ የስልክ ቁጥር ያስገቡ።',
      programRequired: 'እባክዎ የሚፈልጉትን ፕሮግራም ይምረጡ።',
    },
    successTitle: 'የምዝገባ ጥያቄዎ ተመዝግቧል',
    successDesc: 'እናመሰግናለን። የምዝገባ ቢሯችን ጥያቄዎን ተቀብሏል፤ በቅርቡ ያነጋግርዎታል።',
    referenceLabel: 'የማመልከቻ መለያ ቁጥር',
    submitAnother: 'ሌላ ማመልከቻ ላክ',
    verifyBoxTitle: 'ቀደም ሲል የተመዘገቡ ተማሪ ወይም ተመራቂ ነዎት?',
    verifyBoxDesc: 'የምዝገባ ሁኔታዎን፣ አጠቃላይ GPA እና የፈተና ውጤቶችዎን ከሕዝብ መዝገብ በቀጥታ ያረጋግጡ።',
    verifyBoxBtn: 'የተማሪ መታወቂያ መፈለጊያ ክፈት',
    calculator: {
      title: 'የክፍያ እና የስኮላርሺፕ ማስያ',
      desc: 'ከውጤት-ተኮር ቅናሽ በኋላ የሚከፍሉትን የሴሚስተር እና የዓመት ክፍያ ያስሉ።',
      facultyLabel: 'የፋኩልቲ ክፍያ ቡድን',
      scholarshipLabel: 'የውጤት ቅናሽ ደረጃ',
      semesterFeeLabel: 'መደበኛ የሴሚስተር ክፍያ',
      waiverLabel: 'የስኮላርሺፕ ቅናሽ',
      netSemesterLabel: 'የተጣራ / በሴሚስተር',
      netAnnualLabel: 'የተጣራ / በዓመት (2 ሴሚስተር)',
      applyWithTrackBtn: 'በማመልከቻው ውስጥ ፋኩልቲ ይምረጡ',
      options: [
        { id: 'arts', label: 'ሥነ ጥበብ እና ማኅበራዊ ሳይንስ (ባችለር)', baseSemesterUsd: 480 },
        { id: 'business', label: 'ቢዝነስ፣ ኢኮኖሚክስ እና ሕግ (ባችለር)', baseSemesterUsd: 540 },
        { id: 'stem', label: 'ኮምፒውቲንግ እና ምህንድስና (ባችለር)', baseSemesterUsd: 680 },
        { id: 'medicine', label: 'ሕክምና እና ጤና ሳይንስ (ባችለር)', baseSemesterUsd: 950 },
        { id: 'graduate', label: 'ድህረ ምረቃ ትምህርት ቤት (ማስተርስ)', baseSemesterUsd: 820 },
      ],
      tiers: [
        { pct: 0, label: 'መደበኛ ክፍያ (0%)' },
        { pct: 25, label: 'የዲን ክብር (25%)' },
        { pct: 50, label: 'የአካዳሚክ ልህቀት (50%)' },
        { pct: 75, label: 'STEM / ሬክተር ድጋፍ (75%)' },
        { pct: 100, label: 'ሙሉ ብሔራዊ ልህቀት (100%)' },
      ],
    },
    faqTitle: '05. በተደጋጋሚ የሚጠየቁ ጥያቄዎች',
    faqs: [
      {
        q: 'የውጤት-ተኮር ስኮላርሺፕ ግምገማ መቼ ይከናወናል?',
        a: 'ከምዝገባ ቀነ-ገደብ በፊት የተረጋገጡ የትምህርት ማስረጃዎችን ያቀረቡ አመልካቾች በራስ-ሰር ከ25% እስከ 100% ድጋፍ ይገመገማሉ።',
      },
      {
        q: 'ተማሪዎች ከሌላ እውቅና ካለው ዩኒቨርሲቲ ክሬዲት ማዛወር ይችላሉ?',
        a: 'አዎ። ለግለሰብ የክሬዲት ማመሳከሪያ ኦፊሴላዊ ትራንስክሪፕት እና የኮርስ ዝርዝር ለሬጅስትራር ቢሮ ያቅርቡ።',
      },
      {
        q: 'ቀጣሪዎች ወይም ኤምባሲዎች የተማሪ መረጃን እንዴት ማረጋገጥ ይችላሉ?',
        a: 'በትምህርት ሰነዶች ላይ ያለውን የተማሪ መታወቂያ በመጠቀም በሕዝብ መፈለጊያ መሳሪያችን ወዲያውኑ ማረጋገጥ ይቻላል።',
      },
      {
        q: 'ትምህርቱ በየትኞቹ ቋንቋዎች ይሰጣል?',
        a: 'የሳይንስ፣ የሕክምና እና የቢዝነስ ትምህርቶች በዋናነት በእንግሊዝኛ ሲሰጡ፣ ለሌሎች ዘርፎች በሶማሊኛ እና በዓረብኛ ድጋፍ አለ።',
      },
    ],
  },
  research: {
    kicker: 'ምርምር፣ ቤተ-መጻሕፍት እና የግቢ ሕይወት',
    title: 'ምርምር ከነቃ የዩኒቨርሲቲ ማኅበረሰብ ጋር የሚገናኝበት',
    subtitle: 'የምርምር ተቋሞቻችንን፣ ዋናውን ቤተ-መጻሕፍት እና የተማሪ ማኅበራትን ይተዋወቁ።',
    directorLabel: 'ዳይሬክተር',
    tabs: {
      institutes: 'የምርምር ማዕከላት',
      library: 'ዋናው ቤተ-መጻሕፍት',
      campusLife: 'የተማሪዎች ሕይወት',
    },
    institutes: [
      {
        code: 'ICDS',
        name: 'የኮምፒውቲንግ እና የተግባር ዳታ ሳይንስ ተቋም',
        focus: 'ለአካባቢ ቋንቋዎች ማሽን ለርኒንግ፣ ሳይበር ደህንነት እና ዲጂታል መሠረተ ልማት።',
        lead: 'ዶ/ር ወርሰሜ ሁሴን ዓሊ',
        publications: '42 የተገመገሙ የጥናት ወረቀቶች (2024–2026)',
      },
      {
        code: 'CPHR',
        name: 'የሕዝብ ጤና እና ክሊኒካል ምርምር ማዕከል',
        focus: 'ኤፒዲሚዮሎጂ፣ የእናቶች ጤና ሥርዓት እና የተላላፊ በሽታዎች ምርመራ።',
        lead: 'ፕሮፌሰር ኸዲጃ መሐመድ ዑመር',
        publications: '31 የተመዘገቡ ክሊኒካል ጥናቶች',
      },
      {
        code: 'SERE',
        name: 'የታዳሽ ኃይል እና ምህንድስና ላቦራቶሪ',
        focus: 'የፀሐይ ኃይል መረቦች፣ የውሃ ማጣሪያ እና ዘላቂ ሥነ-ሕንጻ።',
        lead: 'ኢንጂ. ዓብዲሪዛቅ ኑር ፋራሕ',
        publications: '19 የተግባር ምህንድስና ሪፖርቶች',
      },
      {
        code: 'IGPD',
        name: 'የአስተዳደር፣ ሕግ እና ኢኮኖሚ ፖሊሲ ተቋም',
        focus: 'ክልላዊ የንግድ ሕግ፣ የገንዘብ ፖሊሲ እና የከተማ አስተዳደር።',
        lead: 'ዶ/ር ሆዳን ዓብዲ ኢስማዒል',
        publications: '27 የፖሊሲ ጥናቶች',
      },
    ],
    libraryTitle: 'ዋናው የዩኒቨርሲቲ ቤተ-መጻሕፍት እና ዲጂታል ማዕከል',
    libraryDesc: 'በአራት ፎቆች የተገነባው ቤተ-መጻሕፍት ጸጥተኛ የጥናት ክፍሎችን፣ የሴሚናር አዳራሾችን እና ዓለም አቀፍ የመረጃ ቋቶችን ይዟል።',
    libraryHighlights: [
      { label: 'የታተሙ እና ልዩ ስብስቦች', value: '180,000+', detail: 'መጻሕፍት፣ ጥናቶች እና ታሪካዊ መዛግብት' },
      { label: 'ዲጂታል መጽሔቶች', value: '45,000+', detail: 'ሙሉ የSTEM፣ ሕክምና እና ሕግ መጽሔቶች' },
      { label: 'የንባብ ወንበሮች', value: '1,250', detail: 'የግል እና የቡድን የጥናት ክፍሎች' },
      { label: 'የሥራ ሰዓታት', value: '07:00 – 22:00', detail: 'ከቅዳሜ እስከ ሐሙስ (በፈተና ወቅት ይራዘማል)' },
    ],
    campusTitle: 'ክበባት፣ ስፖርት እና የተማሪ ድጋፍ',
    campusDesc: 'ትምህርት ከመማሪያ ክፍል ባለፈ በተማሪ ኅብረቶች፣ በፈጠራ ማዕከላት እና በስፖርት ይቀጥላል።',
    societies: [
      { title: 'የምህንድስና እና ሮቦቲክስ ማኅበር', category: 'STEM እና ፈጠራ', desc: 'ሳምንታዊ የሃርድዌር ስልጠና እና ዓመታዊ የሮቦቲክስ ውድድር።' },
      { title: 'ዓለም አቀፍ የክርክር ክበብ', category: 'አመራር እና ፖሊሲ', desc: 'ባለብዙ ቋንቋ የክርክር ውድድሮች እና የዲፕሎማሲ ልምምድ።' },
      { title: 'የጤና እና ማኅበረሰብ አገልግሎት ቡድን', category: 'ጤና እና አገልግሎት', desc: 'የሕዝብ ጤና ግንዛቤ እና የበጎ ፈቃድ አገልግሎት።' },
      { title: 'የዩኒቨርሲቲ ስፖርት እና ደህንነት ማዕከል', category: 'ስፖርት እና መዝናኛ', desc: 'የፋኩልቲዎች እግር ኳስ፣ ቅርጫት ኳስ እና የተማሪ ምክር።' },
    ],
  },
  news: {
    kicker: 'ኦፊሴላዊ የዩኒቨርሲቲ ጋዜጣ',
    title: 'ዜናዎች፣ ኮንፈረንሶች እና የግቢ ዝግጅቶች',
    subtitle: 'ከፕሬዝዳንቱ ቢሮ፣ ከአካዳሚክ ሴኔት እና ከምርምር ዳይሬክቶሬቶች የተሰጡ መግለጫዎች።',
    readBtn: 'ያንብቡ',
    filters: { all: 'ሁሉም', announcements: 'ማስታወቂያዎች', research: 'ምርምር', events: 'ዝግጅቶች', calendar: 'ካላንደር' },
    closeModal: 'ዝጋ',
    items: [
      {
        id: 'news-1', category: 'announcements', categoryLabel: 'ማስታወቂያዎች', date: 'ኅዳር 14, 2026', office: 'የምዝገባ ቢሮ',
        title: 'የ2027 የጸደይ ሴሚስተር ቅድመ ምረቃ እና ድህረ ምረቃ ምዝገባ ተከፍቷል',
        excerpt: 'አዲስ አመልካቾች የቅድመ ምዝገባ ጥያቄዎችን እና የስኮላርሺፕ ማመልከቻዎችን ማስገባት ይችላሉ።',
        body: ['የምዝገባ ቢሮ የ2027 የጸደይ ሴሚስተር ምዝገባ በሁሉም ፋኩልቲዎች መከፈቱን በደስታ ያበስራል።', 'ከፍተኛ ውጤት ላላቸው ተማሪዎች ከ25% እስከ 100% የትምህርት ድጋፍ ተዘጋጅቷል።'],
        image: campusHeroImg, imageAlt: 'የዩኒቨርሲቲው ዋና ግቢ በምሽት መግቢያ',
      },
      {
        id: 'news-2', category: 'research', categoryLabel: 'ምርምር', date: 'ኅዳር 02, 2026', office: 'የምርምር ዳይሬክቶሬት',
        title: 'ዓመታዊ ዓለም አቀፍ የዘላቂ ጤና እና የተግባር AI ሲምፖዚየም',
        excerpt: 'ከ14 አጋር ዩኒቨርሲቲዎች የተውጣጡ ተመራማሪዎች 36 የጥናት ወረቀቶችን አቅርበዋል።',
        body: ['በዋናው አዳራሽ ለሦስት ቀናት በተካሄደው ጉባኤ በቴሌሜዲሲን እና በፀሐይ ኃይል ላይ ያተኮሩ ጥናቶች ቀርበዋል።', 'የጉባኤው ውጤቶች በዲጂታል ቤተ-መጻሕፍት ተመዝግበዋል።'],
        location: 'ዋና የስብሰባ አዳራሽ', image: researchLabImg, imageAlt: 'በላቦራቶሪ ውስጥ ያሉ ተመራማሪዎች',
      },
      {
        id: 'news-3', category: 'events', categoryLabel: 'ዝግጅቶች', date: 'ጥቅምት 22, 2026', office: 'የሴኔት ቢሮ',
        title: '28ኛው ዓመታዊ የምረቃ በዓል ከ640 በላይ ተመራቂዎችን ተቀበለ',
        excerpt: 'የባችለር እና የማስተርስ ተመራቂዎች በክብር ዲግሪያቸውን ተቀብለዋል።',
        body: ['ወላጆች እና ዓለም አቀፍ አጋሮች በተገኙበት ደማቅ ሥነ-ሥርዓት የ2026 ተመራቂዎች ዲግሪያቸውን ተቀብለዋል።', 'ሁሉም የምረቃ መረጃዎች ለፈጣን ማረጋገጫ በዩኒቨርሲቲው መዝገብ ውስጥ ገብተዋል።'],
        location: 'ታላቁ የምረቃ አዳራሽ', image: convocationHallImg, imageAlt: 'የዩኒቨርሲቲ የምረቃ አዳራሽ',
      },
      {
        id: 'news-4', category: 'calendar', categoryLabel: 'ካላንደር', date: 'ታኅሣሥ 12 – 24, 2026', office: 'የሬጅስትራር ቢሮ',
        title: 'የ2026 መኸር የመጨረሻ ፈተና መርሐግብር እና የተራዘመ የቤተ-መጻሕፍት ሰዓት',
        excerpt: 'በፈተና ወቅት ዋናው ቤተ-መጻሕፍት እስከ እኩለ ሌሊት ክፍት ይሆናል።',
        body: ['ተማሪዎች ከፈተናው 72 ሰዓታት በፊት የመፈተኛ አዳራሻቸውን በፖርታል ውስጥ ማረጋገጥ አለባቸው።', 'የንባብ ክፍሎች በየቀኑ ከ07:00 እስከ 23:59 ክፍት ይሆናሉ።'],
        location: 'ዋናው ቤተ-መጻሕፍት', image: libraryHallImg, imageAlt: 'የዩኒቨርሲቲ ቤተ-መጻሕፍት',
      },
    ],
  },
  contact: {
    kicker: 'የግቢ ማውጫ እና መጠይቆች',
    title: 'ከአካዳሚክ እና አስተዳደር ቢሮዎቻችን ጋር ይገናኙ',
    subtitle: 'አዲስ አመልካች፣ ተመራማሪ ወይም መረጃ የሚያረጋግጥ ቀጣሪ ቢሆኑ ቢሮዎቻችን ለማገዝ ዝግጁ ናቸው።',
    officesTitle: 'የዩኒቨርሲቲው የሥራ ክፍሎች',
    offices: [
      { name: 'የምዝገባ እና ስኮላርሺፕ ቢሮ', email: 'admissions@university.edu', hours: 'ቅዳሜ – ሐሙስ · 08:00 – 16:00', location: 'የአስተዳደር ህንጻ፣ ምድር ቤት' },
      { name: 'የሬጅስትራር እና ትራንስክሪፕት ቢሮ', email: 'registrar@university.edu', hours: 'ቅዳሜ – ሐሙስ · 08:00 – 15:30', location: 'የሴኔት ህንጻ፣ ክፍል 204' },
      { name: 'ምርምር እና ድህረ ምረቃ ጥናት', email: 'research@university.edu', hours: 'እሁድ – ሐሙስ · 08:30 – 16:00', location: 'የሳይንስና ፈጠራ ማዕከል፣ 3ኛ ፎቅ' },
      { name: 'የዓለም አቀፍ ተማሪዎች ዴስክ', email: 'international@university.edu', hours: 'ቅዳሜ – ሐሙስ · 08:00 – 16:00', location: 'የተማሪዎች ኅብረት፣ ክፍል 108' },
    ],
    campusAddressLabel: 'የዋናው ግቢ አድራሻ',
    phoneLabel: 'የዩኒቨርሲቲው ስልክ',
    emailLabel: 'ኦፊሴላዊ ኢሜይል',
    hoursLabel: 'የጉብኝት ሰዓታት',
    hoursValue: 'ቅዳሜ – ሐሙስ · ከጠዋቱ 08:00 – ከሰዓት 04:00',
    formTitle: 'ኦፊሴላዊ መልእክት ይላኩ',
    formDesc: 'የሚመለከተውን የዩኒቨርሲቲ ቢሮ ይምረጡ፤ በአንድ የሥራ ቀን ውስጥ ምላሽ እንሰጣለን።',
    fields: { name: 'ሙሉ ስምዎ', email: 'የኢሜይል አድራሻ', department: 'የሚፈልጉት ቢሮ', subject: 'ርዕስ', message: 'የመልእክቱ ዝርዝር', send: 'መልእክት ላክ' },
    departments: ['የምዝገባ እና ስኮላርሺፕ ቢሮ', 'የሬጅስትራር እና ትራንስክሪፕት ቢሮ', 'ምርምር እና ድህረ ምረቃ ጥናት', 'የዓለም አቀፍ ተማሪዎች ዴስክ', 'የፋይናንስ ቢሮ'],
    validationError: 'እባክዎ ስምዎን፣ ትክክለኛ ኢሜይል፣ ርዕስ እና መልእክትዎን ያስገቡ።',
    sentTitle: 'መልእክትዎ ለቢሮው ደርሷል',
    sentDesc: 'ዩኒቨርሲቲውን ስላነጋገሩ እናመሰግናለን። የመረጡት ቢሮ ተወካይ በቅርቡ መልስ ይሰጥዎታል።',
    sendAnother: 'ሌላ መልእክት ላክ',
    defaultAddress: 'ዋና የዩኒቨርሲቲ ጎዳና፣ የአካዳሚክ ወረዳ',
  },
  lookup: {
    title: 'ኦፊሴላዊ የተማሪ መረጃ ማረጋገጫ',
    subtitle: 'የተማሪውን የአካዳሚክ አቋም፣ GPA እና የፈተና ማረጋገጫ ለማየት መታወቂያ ቁጥር ያስገቡ።',
    placeholder: 'ለምሳሌ STU-2026-0842',
    searchBtn: 'መረጃውን አረጋግጥ',
    notFound: 'ለዚህ የተማሪ መታወቂያ ቁጥር በመዝገብ ውስጥ ተዛማጅ መረጃ አልተገኘም።',
    activeStatus: 'የተረጋገጠ ሁኔታ',
    gpa: 'አጠቃላይ GPA',
    level: 'የትምህርት ደረጃ',
    faculty: 'ፋኩልቲ',
    program: 'የዲግሪ ፕሮግራም',
    examsTitle: 'የቅርብ ጊዜ የፈተና ውጤቶች',
    conductTitle: 'የአካዳሚክ ሥነ-ምግባር ሁኔታ',
    noExams: 'ለዚህ ተማሪ የተመዘገበ የፈተና ውጤት የለም።',
    noConduct: 'ምንም የሥነ-ምግባር ማሳሰቢያ የሌለበት ንጹሕ መዝገብ።',
    close: 'ዝጋ',
    printRecord: 'ማረጋገጫውን አትም',
    yearShortPrefix: 'ዓ',
    semShortPrefix: 'ሴ',
    examPrefix: 'ፈተና',
  },
  footer: {
    tagline: 'ለጥራት ያለው ትምህርት፣ ለሳይንሳዊ ምርምር እና ለተረጋገጡ የአካዳሚክ ማስረጃዎች የተቋቋመ ዓለም አቀፍ ተቋም።',
    explore: 'ዩኒቨርሲቲው',
    resources: 'ምዝገባ እና መዝገብ',
    connect: 'ግንኙነት',
    verifyRecord: 'የተማሪ መታወቂያ አረጋግጥ',
    portalLogin: 'ወደ ፖርታል ግባ',
    languageLabel: 'ቋንቋ',
    themeLabel: 'ገጽታ',
    rights: 'መብቱ በህግ የተጠበቀ ነው።',
    charterNote: 'እውቅና ያለው የከፍተኛ ትምህርት ተቋም · የተረጋገጠ የአካዳሚክ መዝገብ',
  },
};

export const UNIVERSITY_COPY: Record<SupportedLang, UniversitySiteCopy> = {
  en: EN_COPY,
  so: SO_COPY,
  ar: AR_COPY,
  am: AM_COPY,
};

export function getUniversityCopy(language?: string): UniversitySiteCopy {
  if (language === 'so' || language === 'ar' || language === 'am') {
    return UNIVERSITY_COPY[language];
  }
  return UNIVERSITY_COPY.en;
}
