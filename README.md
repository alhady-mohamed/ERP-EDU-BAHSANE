<div align="center">

# 🎓 EduBahsane — Higher Education & University Management System

**An enterprise-grade Higher Education Management System (HEMS) & multilingual institutional university website built for modern campuses.**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Cloud_Firestore-12.19-FFCA28?style=flat-square&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Vite PWA](https://img.shields.io/badge/Vite_PWA-Offline_Ready-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite-pwa-org.netlify.app/)

**Built by [Eng Mohamed Alhady](https://mohamedalhady.com)** · [mohamedalhady.com](https://mohamedalhady.com)

</div>

---

## ✨ Overview

**EduBahsane** unifies a public-facing university website with a full-scale institutional administration suite under a single real-time cloud architecture. Designed for higher education institutions, it brings together admissions, academic governance, student & staff records, examinations, financial accounting, certified credential issuance, and live public verification.

---

## 🚀 Key Capabilities

### 🌐 Public University Website & Portal
- **7 Responsive Institutional Pages:** Home, About, Academics & Syllabus Explorer, Admissions Application, Research & Campus Life, News & Events, and Contact.
- **4-Language Localization with Full RTL:** Instant language switching across **English**, **Somali**, **Arabic (full RTL layout)**, and **Amharic** on both the public site and internal portal.
- **Live Student & Credential Verification:** Instant public Student ID lookup displaying academic standing, GPA, exam performance, and conduct records.
- **Customizable Branding & Themes:** Light, Dark, and System theme modes with dynamic primary accent color presets.

### 🏛️ Academic & Institutional Administration
- **Executive Summary Dashboard:** Real-time KPIs across active students, academic faculties, staff, courses, classes, cycle revenue, and enrollment distribution (`Recharts`).
- **Faculties, Programs & Curriculum:** Manage faculties, degree programs, syllabus courses, physical rooms, academic shifts, and class schedules.
- **Student Lifecycle & Attendance:** Complete student directory, enrollment tracking, class attendance logs, and behavioral records.
- **Examinations & Certified Credentials:** Automated GPA calculation, exam result management, custom HTML/CSS certificate template designer, and verifiable PDF transcripts & certificates (`jsPDF` + `qrcode`).

### 💼 Finance, HR & Governance
- **Tuition & Accounting:** Fee invoicing, transaction ledgers, financial receipts, accounting periods, and bursar reporting.
- **Human Resources & Shifts:** Instructor and staff profiles, shift check-in/check-out attendance, leave request approvals, and job vacancy management.
- **Role-Based Access Control (RBAC):** Fine-grained role & faculty-scoped permissions, inactivity auto-logout, security audit logs, and full system backup/restore snapshots.
- **Offline-Resilient PWA:** Installable Progressive Web App with local caching and background synchronization awareness.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | React 18, TypeScript, Vite |
| **Styling & Motion** | Tailwind CSS, Framer Motion, Lucide React |
| **Charts & Analytics** | Recharts |
| **Cloud Database & Sync** | Firebase Cloud Firestore (with `localStorage` fallback cache) |
| **Documents & QR** | jsPDF, jspdf-autotable, html2canvas, qrcode |
| **Offline & Installability** | Vite Plugin PWA (Workbox) |

---

## 📁 Project Structure

```text
├── App.tsx                       # Root application shell, portal routing & RBAC navigation
├── index.tsx                     # React entry point
├── index.html                    # HTML shell, fonts & pre-paint theme bootstrap
├── constants.ts                  # Seed datasets, translations & theme presets
├── types.ts                      # Core TypeScript domain models & interfaces
├── vite.config.ts                # Vite & PWA Workbox configuration
├── firebase-blueprint.json       # Firestore schema blueprint
├── firestore.rules               # Cloud Firestore security rules
├── components/                   # Reusable UI primitives, theme/language pickers & certificate designer
├── hooks/                        # Inactivity timeout, online status & PWA install hooks
├── pages/
│   ├── Dashboard.tsx             # Executive analytics & institutional KPIs
│   ├── Students.tsx              # Student directory & enrollment management
│   ├── Instructors.tsx           # Faculty & teaching staff directory
│   ├── Academics.tsx             # Faculties, classes, rooms & shifts
│   ├── Courses.tsx               # Course & syllabus catalog
│   ├── Exams.tsx                 # Exam scheduling & grading
│   ├── Attendance.tsx            # Student attendance & behavior tracking
│   ├── Finance.tsx               # Tuition billing, ledgers & accounting periods
│   ├── HR.tsx                    # Staff shifts, leave requests & vacancies
│   ├── Credentials.tsx           # Certificate issuance & template design
│   ├── Management.tsx            # Users, RBAC roles & security audit logs
│   ├── Settings.tsx              # Institutional branding, backups & preferences
│   ├── Landing.tsx               # Public university website shell
│   ├── Login.tsx                 # Staff & faculty gateway authentication
│   └── website/                  # Public pages (Home, About, Academics, Admissions, Research, News, Contact)
├── services/
│   ├── firebase.ts               # Firebase app & Firestore initialization
│   ├── dataService.tsx           # Real-time Firestore synchronization & domain state context
│   ├── certificatePdfService.ts  # Client-side PDF credential & transcript generator
│   └── publicPageTranslations.ts # Public portal translation bundles
├── src/assets/images/            # Curated campus & academic visual assets
├── public/                       # Static PWA icons & manifest assets
└── scripts/                      # Utility scripts (PWA icon generation)
```

---

## ⚙️ Getting Started

### Prerequisites
- **Node.js** `18+` and **npm**
- A **Firebase** project with **Cloud Firestore** enabled

### 1. Clone the Repository
```bash
git clone https://github.com/alhady-mohamed/edubahsane-management-system.git
cd edubahsane-management-system
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment & Firebase
Copy the example environment file if needed:
```bash
cp .env.example .env
```

Update `firebase-applet-config.json` with your own Firebase project credentials and Firestore database ID:
```json
{
  "projectId": "your-firebase-project-id",
  "appId": "your-firebase-app-id",
  "apiKey": "your-firebase-web-api-key",
  "authDomain": "your-project.firebaseapp.com",
  "firestoreDatabaseId": "(default)",
  "storageBucket": "your-project.firebasestorage.app",
  "messagingSenderId": "your-sender-id"
}
```
> **Security Note:** Review and customize `firestore.rules` before deploying to production so read/write permissions match your institution's Firebase Authentication setup.

### 4. Run Locally
```bash
npm run dev
```
The application will start on **`http://localhost:3000`**.

### 5. Build & Type-Check
```bash
npm run lint    # Run TypeScript type checking (tsc --noEmit)
npm run build   # Build optimized production bundle to dist/
```

---

## 👨‍💻 Author & Credits

This project was designed, engineered, and built by **Eng Mohamed Alhady**.

- **Author:** Eng Mohamed Alhady
- **Website:** [https://mohamedalhady.com](https://mohamedalhady.com)

---

<div align="center">
  Built with precision by <a href="https://mohamedalhady.com"><strong>Eng Mohamed Alhady</strong></a>
</div>
