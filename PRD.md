# AttendEase — Product Requirements Document (PRD)

| Field | Details |
| :--- | :--- |
| **Product Name** | AttendEase |
| **Document Version** | 1.0 |
| **Status** | MVP Planning — **Do Not Start Implementation Until Approved** |
| **Product Type** | Responsive Web Application |
| **Last Updated** | 23 December 2026 |
| **Primary Requirements Source** | User-supplied AttendEase PRD *(partially received — cut off in MVP Scope at `- Weighted overall`; paste remaining sections to finish reconciliation — see `PD-01`)* |
| **Visual Design Source of Truth** | Google Stitch UI Design *(design exports/screenshots not yet in workspace — see `PD-02`)* |
| **Target Repository Root** | `d:\attendence tracker\PRD.md` |

> **Important Note on Source References:**
> Sections 1–6 and the opening items of MVP Scope now incorporate your supplied AttendEase PRD verbatim. Your pasted text ended mid-line in Section 5.1 (`- Weighted overall`). Google Stitch design exports are also still pending. Any remaining gaps are tagged as **Pending Decision (`PD-XX`)** in Appendix A.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Product Vision](#3-product-vision)
4. [Goals and Objectives](#4-goals-and-objectives)
5. [Target Audience](#5-target-audience)
6. [User Personas](#6-user-personas)
7. [Functional Requirements](#7-functional-requirements)
8. [Non-Functional Requirements](#8-non-functional-requirements)
9. [MVP Scope](#9-mvp-scope)
10. [Features and Functionality](#10-features-and-functionality)
11. [User Flows](#11-user-flows)
12. [UI/UX Design Guidelines](#12-uiux-design-guidelines)
13. [Design System and Colour Palette](#13-design-system-and-colour-palette)
14. [Page-wise UI Specifications](#14-page-wise-ui-specifications)
15. [Technology Stack](#15-technology-stack)
16. [System Architecture](#16-system-architecture)
17. [Database Schema](#17-database-schema)
18. [API Specifications](#18-api-specifications)
19. [Authentication and Authorization](#19-authentication-and-authorization)
20. [Security Requirements](#20-security-requirements)
21. [Attendance Calculation Logic](#21-attendance-calculation-logic)
22. [Attendance Target Calculator Logic](#22-attendance-target-calculator-logic)
23. [Error Handling and Edge Cases](#23-error-handling-and-edge-cases)
24. [Testing Requirements](#24-testing-requirements)
25. [Deployment Strategy](#25-deployment-strategy)
26. [Future Enhancements](#26-future-enhancements)
27. [Development Milestones](#27-development-milestones)
28. [Acceptance Criteria](#28-acceptance-criteria)
- [Appendix A: Pending Decisions Register](#appendix-a-pending-decisions-register)

---

## 1. Project Overview

- **Product Name:** AttendEase
- **Product Type:** Responsive Web Application

**AttendEase** is a web-based attendance tracking application designed for college students. It helps students monitor their attendance across different subjects, calculate attendance percentages, understand their attendance status, and plan how many classes they need to attend or can afford to miss.

The application provides a centralised dashboard with subject-wise attendance records, overall attendance analytics, visual progress indicators, and an attendance target calculator.

### Key Pillars

- **Accuracy:** Strictly weighted overall attendance and validated non-negative integer counts.
- **Clarity:** Clean, minimal, and premium light-mode interface grounded in the approved Google Stitch design system.
- **Actionability:** Immediate visibility into current standing (`N/A` when no classes exist) and concrete "classes needed / safe to miss" target projections.
- **Accessibility & Ease of Entry:** Frictionless sign-in via Google OAuth and responsive web access across desktop, tablet, and mobile devices.

---

## 2. Problem Statement

College students often track attendance manually using notebooks, spreadsheets, or basic calculations.

This creates several problems:

- Difficulty maintaining accurate attendance records.
- Time-consuming percentage calculations.
- Lack of awareness about overall attendance (especially when simple averages distort weighted results across subjects with unequal class counts).
- Difficulty identifying subjects with low attendance.
- Uncertainty about how many classes must be attended to reach the required percentage.

In addition, informal trackers frequently allow invalid data entry (negative numbers, decimals, or attended classes exceeding total classes) and display misleading `0%`, `NaN`, or `Infinity` values instead of `N/A` when total classes are zero.

AttendEase aims to solve these problems through a simple and user-friendly platform.

---

## 3. Product Vision

To provide students with a simple, reliable, and visually intuitive platform that makes attendance management effortless.

---

## 4. Goals and Objectives

The primary objectives are:

1. Allow students to track attendance for multiple subjects.
2. Provide accurate subject-wise attendance percentages.
3. Calculate weighted overall attendance.
4. Help students identify subjects below their attendance target.
5. Provide a calculator for required and allowable classes.
6. Present attendance data using visual charts and progress indicators.
7. Provide a clean, responsive, and accessible user interface.
8. Ensure that each student can access only their own data.

### Measurable Verification Targets

| Goal ID | Objective | Measurable Verification Criteria |
| :--- | :--- | :--- |
| **G-01** | Accurate tracking & weighted calculations | 100% of unit/integration tests pass for weighted overall calculation, `N/A` handling, and non-negative integer constraints. |
| **G-02** | Target planning | Target calculator accurately returns required classes to attend or safe classes to miss across all boundary conditions (`0%`, `100%`, `total = 0`, exact match). |
| **G-03** | Visual quality & responsiveness | UI matches the approved Google Stitch design and approved colour palette across desktop, tablet, and mobile viewports *(pending Stitch exports — `PD-02`)*. |
| **G-04** | Secure data isolation | Google OAuth authentication with strict per-user ownership checks on every query. |
| **G-05** | Quantitative SLAs / KPIs | *Pending Decision (`PD-04`):* Confirm concrete targets (e.g., API latency p95, initial page load, adoption KPIs). |

### Non-Goals (For Initial Release)

- Replacing official institutional ERP/LMS attendance registers.
- Automated scraping of university portals unless explicitly approved in a future phase.
- Social/competitive leaderboards or public sharing of personal attendance records.

---

## 5. Target Audience

**Primary users:** College and university students.

**User needs:**

- Quick attendance updates.
- Easy subject management.
- Accurate attendance calculations.
- Clear attendance status.
- Attendance planning.
- Access from desktop, tablet, and mobile devices.

---

## 6. User Personas

### Persona 1: Regular Student
A student who wants to maintain attendance records for all subjects and check their overall attendance.

### Persona 2: Attendance-Conscious Student
A student who frequently checks whether they meet the required attendance percentage and wants to calculate how many classes they must attend.

### Persona 3: Organised Student
A student who wants visual analytics, subject comparisons, and a structured attendance dashboard.

---

## 7. Functional Requirements

> Requirements marked **Confirmed** come directly from the user prompt. Requirements marked **Pending Confirmation** are necessary for a coherent implementation of the stated stack/domain but must be validated against the original AttendEase PRD (`PD-01`).

| Req ID | Module | Requirement Description | Priority | Status |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01** | Auth | Users can sign in and sign out using **Google OAuth**. | Must Have | Confirmed |
| **FR-02** | Auth | Each authenticated user can access, create, edit, and delete only their own attendance data. | Must Have | Confirmed |
| **FR-03** | Subjects | Users can create a subject with a name and initial `attendedClasses` and `totalClasses` counts (defaulting to `0` and `0` if omitted). | Must Have | Confirmed |
| **FR-04** | Subjects | Users can view a list of all their subjects along with each subject's `attendedClasses`, `totalClasses`, and calculated attendance percentage (or `N/A` when `totalClasses === 0`). | Must Have | Confirmed |
| **FR-05** | Subjects | Users can edit a subject's name and attendance counts (and optional metadata — see `PD-06`). | Must Have | Confirmed |
| **FR-06** | Subjects | Users can delete a subject (with confirmation prompt to prevent accidental data loss). | Must Have | Pending Confirmation (`PD-01`) |
| **FR-07** | Attendance Tracking | Users can increment `attendedClasses` and `totalClasses` together (mark Present) or increment only `totalClasses` (mark Absent). | Must Have | Pending Confirmation (`PD-07`) |
| **FR-08** | Validation | Both `attendedClasses` and `totalClasses` must be strictly non-negative integers (`0, 1, 2, ...`). Decimal, negative, or non-numeric inputs must be rejected on both client and server. | Must Have | Confirmed |
| **FR-09** | Validation | `attendedClasses` must never exceed `totalClasses` (`attendedClasses <= totalClasses`). Violations must be rejected with clear validation feedback on both client and server. | Must Have | Confirmed |
| **FR-10** | Calculations | Subject attendance percentage must equal `(attendedClasses / totalClasses) * 100`. | Must Have | Confirmed |
| **FR-11** | Calculations | Overall attendance percentage must be **weighted** across all subjects: `(sum of attendedClasses) / (sum of totalClasses) * 100`. Simple averaging of subject percentages is strictly prohibited. | Must Have | Confirmed |
| **FR-12** | Calculations | Whenever `totalClasses === 0` (for a subject or overall), display `N/A` rather than `0%`, `NaN`, or `Infinity`. | Must Have | Confirmed |
| **FR-13** | Target Calculator | Users can specify/adjust a target attendance percentage and calculate either classes required to reach the target or classes that can be missed while maintaining the target (per subject and/or overall — see `PD-08`). | Must Have | Confirmed |
| **FR-14** | Visualization | Display attendance charts/visualizations built with **Recharts** reflecting accurate subject-wise and overall weighted attendance. | Must Have | Confirmed (exact chart types: `PD-09`) |
| **FR-15** | Settings | Users can configure their default target attendance percentage *(e.g., 75% — exact default value and persistence scope in `PD-05`)*. | Should Have | Pending Confirmation (`PD-05`) |
| **FR-16** | History / Logs | Date-wise class attendance logs/undo history. | TBD | Pending Decision (`PD-07`) |

---

## 8. Non-Functional Requirements

| Req ID | Category | Requirement Description | Target / Status |
| :--- | :--- | :--- | :--- |
| **NFR-01** | Performance | API endpoints and dashboard calculations must respond briskly for typical student workloads (e.g., 1–30 subjects per user). | Exact SLA targets: **Pending Decision (`PD-04`)** |
| **NFR-02** | Reliability & Data Integrity | Database writes must maintain `attendedClasses <= totalClasses` and integer non-negativity via both application validation and Mongoose schema validators. | Confirmed |
| **NFR-03** | Security | Strict OAuth authentication, HTTPS in production, server-side authorization checks on every resource query, input validation, CORS allowlist, and secret management via environment variables. | Confirmed (session mechanism: `PD-10`) |
| **NFR-04** | Usability | Clear, minimal, premium UI with concise validation messages and unambiguous `N/A` states when data is absent. | Confirmed |
| **NFR-05** | Responsiveness | Layout must work cleanly across desktop, tablet, and mobile viewports matching Google Stitch breakpoints. | Exact breakpoints: **Pending Decision (`PD-02`)** |
| **NFR-06** | Accessibility | Sufficient colour contrast (note accessibility check in Section 13), keyboard-navigable controls, accessible form labels, and ARIA attributes for charts/modals. | Should adhere to WCAG 2.1 AA where compatible with approved palette (`PD-11`) |
| **NFR-07** | Maintainability | Clean modular separation between frontend (`React + Vite`), backend (`Node + Express`), validation logic, calculation utilities, and Mongoose models. | Confirmed |
| **NFR-08** | Compatibility | Support current evergreen desktop and mobile browsers (Chrome, Edge, Firefox, Safari). | Exact browser matrix: **Pending Decision (`PD-04`)** |
| **NFR-09** | Precision & Determinism | Attendance calculation and target calculator logic must be pure, deterministic functions shared/mirrored accurately and thoroughly unit-tested to avoid floating-point drift bugs. | Confirmed |

---

## 9. MVP Scope

> **Pending Decision (`PD-01`):** Your pasted PRD cut off in Section 5.1 (`Features Included in MVP`) at `- Weighted overall`. Share the rest of that document to finalize this section.

### Features Included in MVP

**From supplied AttendEase PRD:**
- Google authentication.
- User profile.
- Dashboard.
- Subject management.
- Attendance updates.
- Subject-wise attendance percentage.
- Weighted overall attendance *(remainder of pasted list pending — `PD-01`)*.

**Confirmed technical & business-logic scope:**
- Strict validation: non-negative integers only; `attendedClasses <= totalClasses`.
- `N/A` display for zero total classes (subject-level and overall).
- Attendance Target Calculator (classes required to reach target / classes safe to miss).
- Recharts visualizations and visual progress indicators using the approved AttendEase colour palette.
- Minimal, premium light-mode UI aligned with the Google Stitch design reference.
- MongoDB Atlas persistence via Mongoose and REST API via Express.js.

### Out of Scope (MVP) *(Pending Confirmation — `PD-01`, `PD-07`)*

- Push/email/SMS notifications and reminders.
- Timetable/calendar auto-scheduling and holiday calendars.
- Multi-semester archival and transcript exports (PDF/CSV).
- Role-based faculty/admin dashboards or institutional ERP integrations.
- Offline-first PWA sync.
- Dark mode toggle *(approved appearance is Light only)*.

---

## 10. Features and Functionality

### 10.1 Google OAuth Authentication
- Single-click sign-in via Google OAuth.
- Automatic user profile provisioning on first sign-in (Google ID, name, email, avatar URL).
- Protected frontend routes redirect unauthenticated visitors to the Sign-In view.
- Authenticated session persistence and explicit Sign Out control.

### 10.2 Subject Management
- Add new subject with name and initial counts (validated as non-negative integers, `attended <= total`).
- Edit subject details and adjust counts directly.
- Delete subject with confirmation state to prevent accidental removal.
- Optional fields (e.g., subject code, instructor, category/lab flag, target override per subject, color swatch) — **Pending Decision (`PD-06`)**.

### 10.3 Quick Attendance Actions *(Pending Confirmation — `PD-07`)*
- Quick buttons on subject cards/rows to record **Present** (`attended + 1`, `total + 1`) or **Absent** (`total + 1`), alongside direct count editing.
- Instant recalculation of subject percentage, weighted overall percentage, charts, and target projections.
- Note: Whether individual dated attendance logs are persisted in MVP is a **Pending Decision (`PD-07`)**.

### 10.4 Weighted Overall Dashboard
- Prominent weighted overall attendance readout (`attendedSum / totalSum × 100`, or `N/A` when `totalSum === 0`).
- Aggregate summary counters (Total Attended, Total Classes, Total Subjects — exact KPI cards pending Stitch review `PD-02`).
- Recharts visual breakdown of attendance across subjects using the approved burgundy/rose/beige palette.

### 10.5 Attendance Target Calculator
- Input a desired target attendance percentage `T` (e.g., default `75%` — **Pending Decision (`PD-05`)**).
- Select calculation scope: a specific subject or overall weighted attendance (**Pending Decision (`PD-08`)**).
- Displays one of three clear outcomes:
  1. **Below target:** Exact minimum consecutive classes to attend (`ceil`) to reach/exceed `T`.
  2. **At or above target:** Exact maximum consecutive classes that can be missed (`floor`) while remaining `>= T`.
  3. **No classes / Edge cases:** Clear non-error state (`N/A`, unreachable `100%` recovery message, or `0%` note — see Section 22).

---

## 11. User Flows

### 11.1 First-Time Sign-In & Onboarding Flow

```mermaid
flowchart TD
    A["Visitor opens AttendEase"] --> B{"Authenticated?"}
    B -- Yes --> C["Load Dashboard"]
    B -- No --> D["Display Sign-In Page"]
    D --> E["Click 'Continue with Google'"]
    E --> F["Google OAuth Consent Flow"]
    F --> G{"OAuth Valid?"}
    G -- No --> H["Show Error & Retry Option"]
    G -- Yes --> I["Find or Create User in MongoDB"]
    I --> J{"Has Subjects?"}
    J -- No --> K["Show Empty State (Overall: N/A) + Add First Subject CTA"]
    J -- Yes --> C
```

### 11.2 Add / Edit Subject & Validation Flow

```mermaid
flowchart TD
    A["Click Add / Edit Subject"] --> B["Enter Name, Attended, Total"]
    B --> C["Client-side Validation"]
    C -- "Invalid (negative, decimal, attended > total)" --> D["Show Inline Error Message"]
    D --> B
    C -- Valid --> E["Send POST/PUT/PATCH Request via Axios"]
    E --> F["Server-side + Mongoose Validation"]
    F -- Fails --> G["Return 400 Bad Request + Field Errors"]
    G --> D
    F -- Succeeds --> H["Save to MongoDB & Return Updated Subject"]
    H --> I["Refresh Subject List, Weighted Overall & Charts"]
```

### 11.3 Target Calculator Flow

```mermaid
flowchart TD
    A["Open Target Calculator"] --> B["Select Subject or Overall (PD-08)"]
    B --> C["Enter / Adjust Target Percentage (T)"]
    C --> D{"Total Classes == 0?"}
    D -- Yes --> E["Display 'N/A — Add classes to calculate'"]
    D -- No --> F{"Current % < T?"}
    F -- Yes --> G["Check T == 100% Edge Case -> Show Recovery Classes Needed"]
    F -- No --> H["Show Safe Classes That Can Be Missed"]
```

---

## 12. UI/UX Design Guidelines

1. **Visual Source of Truth:** The existing **Google Stitch UI design** governs final layouts, spacing rhythm, card anatomy, iconography, navigation placement, and visual hierarchy. *(Pending upload/reconciliation — `PD-02`.)*
2. **Appearance & Aesthetic:**
   - **Appearance:** Light mode only (no dark mode in MVP).
   - **Aesthetic:** Minimal and premium — generous whitespace, calm typography, subtle borders, restrained elevation, and high signal-to-noise ratio.
3. **Colour Discipline:**
   - Main canvas uses **Main Background (`#FFFCF9`)**, surface panels use **White Cards (`#FFFFFF`)**, and subtle dividers/surfaces use **Warm Beige (`#F5EDE6`)** and **Borders (`#EAE0DC`)**.
   - **Deep Burgundy (`#512B36`)** is reserved for primary actions, key figures, and high-emphasis elements; **Muted Burgundy (`#914F60`)** and **Dusty Rose (`#C99A8E`)** handle secondary accents, active states, and chart series.
4. **Data Presentation:**
   - Display attendance percentages with consistent rounding *(e.g., 1 or 2 decimal places — **Pending Decision (`PD-12`)**)*.
   - Always render `N/A` cleanly in secondary muted styling when `totalClasses === 0`.
   - Avoid harsh neon reds/greens that clash with the minimal burgundy-and-beige aesthetic; confirm semantic status colours against Google Stitch (`PD-11`).
5. **Interaction Feedback:**
   - Provide subtle loading skeletons/states during Axios requests.
   - Surface clear inline form errors immediately when validation rules are violated.
   - Confirm destructive actions (e.g., deleting a subject) via a clean modal/dialog.

---

## 13. Design System and Colour Palette

### 13.1 Approved Colour Palette

| Token Name | Hex Code | Role / Intended Usage |
| :--- | :--- | :--- |
| **Deep Burgundy** | `#512B36` | Primary brand colour, primary buttons, active nav indicators, key headings/emphasis, primary chart series. |
| **Muted Burgundy** | `#914F60` | Secondary accent, hover/active states, secondary chart series, badges/highlights. |
| **Dusty Rose** | `#C99A8E` | Soft accent, progress indicators, subtle highlights, tertiary chart series, decorative accents. |
| **Warm Beige** | `#F5EDE6` | Tinted surfaces, table/header bands, chip/pill backgrounds, subtle hover fills, sidebar/panel washes. |
| **Main Background** | `#FFFCF9` | Application page canvas background. |
| **White Cards** | `#FFFFFF` | Elevated/bordered cards, modals, input surfaces, dropdowns. |
| **Primary Text** | `#292329` | Body copy, headings, labels, primary numerical values. |
| **Secondary Text** | `#81767A` | Helper text, subtitles, timestamps, `N/A` labels, muted icons. |
| **Borders** | `#EAE0DC` | Card outlines, input borders, horizontal dividers, table borders. |

### 13.2 Tailwind CSS Token Mapping (Proposed Reference)

```js
// tailwind.config.js (conceptual theme extension — confirm Tailwind v3 vs v4 in PD-13)
export default {
  theme: {
    extend: {
      colors: {
        brand: {
          deep: '#512B36',    // Deep Burgundy
          muted: '#914F60',   // Muted Burgundy
          rose: '#C99A8E',    // Dusty Rose
        },
        surface: {
          beige: '#F5EDE6',   // Warm Beige
          bg: '#FFFCF9',      // Main Background
          card: '#FFFFFF',    // White Cards
        },
        text: {
          primary: '#292329', // Primary Text
          secondary: '#81767A', // Secondary Text
        },
        border: {
          subtle: '#EAE0DC',  // Borders
        },
      },
    },
  },
};
```

### 13.3 Contrast & Accessibility Note

- `#292329` on `#FFFCF9` / `#FFFFFF` / `#F5EDE6` provides high contrast suitable for body text.
- `#FFFFFF` on `#512B36` (Deep Burgundy) provides strong contrast for primary buttons.
- `#81767A` (Secondary Text) and `#C99A8E` (Dusty Rose) should be verified against WCAG 2.1 AA (4.5:1 for normal text) before using them for small body text or interactive labels *(see `PD-11`)*.

### 13.4 Typography, Spacing, Radius & Elevation

- **Font families, scale, weights:** **Pending Decision (`PD-02`)** — extract verbatim from the Google Stitch design.
- **Border radius, card padding, shadow tokens:** **Pending Decision (`PD-02`)** — extract verbatim from the Google Stitch design.
- **Icon library:** **Pending Decision (`PD-02`)** — match Google Stitch visual style (e.g., Lucide Icons).

---

## 14. Page-wise UI Specifications

> **Pending Decision (`PD-02`):** Exact page count, route paths, navigation layout (sidebar vs. top bar), and component placement must be verified against the Google Stitch UI design before implementation. The pages below reflect the core MVP flows.

| Page | Proposed Route | Access | Purpose & Key UI Elements |
| :--- | :--- | :--- | :--- |
| **Landing / Sign-In** | `/login` (or `/`) | Public | Minimal branded entry screen featuring AttendEase identity, concise value proposition, and "Continue with Google" OAuth button. Styled with `#FFFCF9` canvas, `#FFFFFF` card, `#512B36` primary accent. |
| **Dashboard (Overview)** | `/` or `/dashboard` | Protected | Weighted overall attendance KPI card (`N/A` if total = 0), summary stats, Recharts attendance chart(s), quick overview of subjects, and CTA to add a subject. Exact layout & chart types: `PD-02`, `PD-09`. |
| **Subjects Management** | `/subjects` | Protected | Full list/grid of subjects displaying name, attended/total counts, percentage (`N/A` when 0/0), quick actions (Present/Absent — `PD-07`), Edit, and Delete controls, plus Add Subject modal/drawer. |
| **Subject Detail** *(if separate)* | `/subjects/:id` | Protected | Detailed view for a single subject: counts, percentage, subject-level target calculator, edit/delete actions, and optional history log (`PD-07`). Confirm if separate page or drawer in `PD-02`. |
| **Target Calculator** | `/calculator` | Protected | Interactive planner allowing selection of subject or overall weighted attendance (`PD-08`), target percentage input, and clear output card showing classes needed to attend or classes safe to miss. |
| **Settings / Profile** | `/settings` | Protected | Authenticated user profile (from Google OAuth: name, email, avatar), default target attendance threshold (`PD-05`), and Sign Out action. |

### Required UI States on Every Data-Driven Page

- **Loading State:** Clean subtle placeholder/skeleton matching `#F5EDE6` / `#EAE0DC`.
- **Empty State:** Welcoming message with clear CTA (e.g., *"No subjects added yet. Add your first subject to start tracking attendance."*) and `N/A` overall readout.
- **Error State:** Non-destructive error banner/toast with retry option and preserved form input on validation failures.

---

## 15. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React.js + Vite | Component-based SPA and fast dev/build toolchain |
| **Styling** | Tailwind CSS | Utility-first styling mapped to approved AttendEase design tokens |
| **Routing** | React Router | Client-side routing and protected route guards |
| **HTTP Client** | Axios | API communication, base URL config, interceptors for auth/error handling |
| **Charts** | Recharts | Responsive data visualizations for attendance metrics |
| **Backend Runtime / Framework** | Node.js + Express.js | REST API server, middleware, validation, and business logic |
| **Database & ODM** | MongoDB Atlas + Mongoose | Cloud-hosted NoSQL database with strict schema validation |
| **Authentication** | Google OAuth | User authentication and identity provisioning |
| **Version Control** | Git + GitHub | Source control, branching, pull requests, and collaboration |
| **AI Development Environment** | Google Antigravity | AI-assisted development workflow |
| **UI Design** | Google Stitch | Visual design reference and source of truth |

> **Pending Decision (`PD-13`):** Pin exact major versions (e.g., Node.js LTS, React 18 vs 19, Tailwind CSS v3 vs v4, React Router v6 vs v7, Express v4 vs v5) and package manager (`npm` vs `pnpm`) prior to scaffolding.

---

## 16. System Architecture

### 16.1 High-Level Architecture Diagram

```mermaid
flowchart LR
    U["User Browser"] --> FE["Frontend: React.js + Vite\n(Tailwind, React Router, Recharts, Axios)"]
    FE -- "HTTPS REST API (JSON)\nAuth Credentials" --> BE["Backend: Node.js + Express.js\n(Auth, Validation, Attendance Logic)"]
    FE <-- "OAuth Redirect / Token" --> GO["Google OAuth 2.0"]
    BE <-- "Verify ID Token / Exchange Code" --> GO
    BE -- "Mongoose ODM (TLS)" --> DB["MongoDB Atlas"]
```

### 16.2 Architectural Principles

1. **Separation of Concerns:** Keep React UI components decoupled from Axios API service modules and pure calculation utilities.
2. **Backend as Source of Truth:** Client-side validation and calculations exist for instant UX feedback, but the backend **must** re-validate all inputs and persist canonical data.
3. **Pure Calculation Modules:** Implement attendance percentage, weighted overall percentage, and target calculator formulas as pure, side-effect-free helper functions for straightforward unit testing.
4. **Repository Structure (Proposed — `PD-14`):** Monorepo with `client/` (React + Vite) and `server/` (Node + Express) or separate repositories. Confirm preference before scaffolding.

---

## 17. Database Schema

> Designed for **MongoDB Atlas + Mongoose**. Optional fields marked pending must be confirmed against the original PRD (`PD-06`, `PD-07`).

### 17.1 `User` Collection (`users`)

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Primary key |
| `googleId` | `String` | Yes | `unique: true`, `index: true` — stable Google `sub` identifier |
| `email` | `String` | Yes | `unique: true`, lowercase, trimmed |
| `name` | `String` | Yes | Display name from Google profile |
| `avatarUrl` | `String` | No | Profile photo URL from Google |
| `defaultTargetPercentage` | `Number` | No | Default pending (`PD-05`, e.g., `75`), range `0–100` |
| `createdAt` | `Date` | Auto | Mongoose `timestamps: true` |
| `updatedAt` | `Date` | Auto | Mongoose `timestamps: true` |

### 17.2 `Subject` Collection (`subjects`)

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Primary key |
| `userId` | `ObjectId` | Yes | Reference to `User`, `index: true` (enforces data isolation) |
| `name` | `String` | Yes | Trimmed, non-empty (max length e.g., 100 — confirm in `PD-06`) |
| `attendedClasses` | `Number` | Yes | Default `0`; must be integer `>= 0` |
| `totalClasses` | `Number` | Yes | Default `0`; must be integer `>= 0` |
| `targetPercentage` | `Number` | No | Optional per-subject override (`PD-05`, `PD-06`), range `0–100` |
| `createdAt` | `Date` | Auto | Mongoose `timestamps: true` |
| `updatedAt` | `Date` | Auto | Mongoose `timestamps: true` |

#### Key Schema Constraints & Indexes

- **Compound Index:** `{ userId: 1, name: 1 }` *(decide whether duplicate subject names per user are disallowed — **Pending Decision (`PD-06`)**)*.
- **Integer Validator:** `Number.isInteger(value) && value >= 0` for both `attendedClasses` and `totalClasses`.
- **Relational Validator:** `attendedClasses <= totalClasses` enforced at schema validation level **and** explicitly before atomic updates (including `findOneAndUpdate` / `$inc` operations!).
- **No Stored Derived Percentages Required:** Compute `percentage` dynamically from `attendedClasses` and `totalClasses` to guarantee zero stale/desynchronized percentage values.

### 17.3 Optional `AttendanceLog` Collection (`PD-07`)

*Not locked for MVP.* If date-wise tracking or undo history is required by the existing PRD, add an `attendance_logs` collection referencing `userId`, `subjectId`, `date`, `status` (`present` | `absent`), and `note`.

---

## 18. API Specifications

> Base URL prefix proposed as `/api/v1` (or `/api`). All protected endpoints require a valid authenticated session/token and return JSON. Exact naming and response envelope must be finalized prior to coding (`PD-10`, `PD-15`).

### 18.1 Authentication Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` / `GET` | `/api/v1/auth/google` | Public | Initiates Google OAuth flow or verifies Google ID token *(exact flow — `PD-10`)*. |
| `GET` | `/api/v1/auth/google/callback` | Public | Handles OAuth redirect callback (if server-driven redirect flow is chosen). |
| `GET` | `/api/v1/auth/me` | Protected | Returns currently authenticated user profile and preferences. |
| `POST` | `/api/v1/auth/logout` | Protected | Clears session cookie / invalidates session on logout. |

### 18.2 Subject & Attendance Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/subjects` | Protected | Lists all subjects for the authenticated user, plus computed weighted overall summary. |
| `POST` | `/api/v1/subjects` | Protected | Creates a new subject (`name`, `attendedClasses`, `totalClasses`, optional fields). |
| `GET` | `/api/v1/subjects/:id` | Protected | Returns a single subject belonging to the authenticated user. |
| `PUT` / `PATCH` | `/api/v1/subjects/:id` | Protected | Updates subject name and/or attendance counts (validating non-negative integers and `attended <= total`). |
| `DELETE` | `/api/v1/subjects/:id` | Protected | Deletes a subject owned by the authenticated user. |
| `PATCH` | `/api/v1/subjects/:id/attendance` *(Pending — `PD-07`)* | Protected | Quick action endpoint to mark `present` (`+1 attended`, `+1 total`) or `absent` (`+1 total`). |

### 18.3 Dashboard / Summary & User Preference Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/attendance/summary` | Protected | Returns `totalAttended`, `totalClasses`, weighted `overallPercentage` (or `null` rendered as `N/A`), and subject count. |
| `PATCH` | `/api/v1/users/me/preferences` *(Pending — `PD-05`)* | Protected | Updates user preferences such as `defaultTargetPercentage`. |

### 18.4 Example Request & Response Contracts

**`POST /api/v1/subjects` — Request**
```json
{
  "name": "Data Structures",
  "attendedClasses": 18,
  "totalClasses": 22
}
```

**`POST /api/v1/subjects` — `201 Created` Response**
```json
{
  "data": {
    "id": "67693a1f9c2d4e0012345678",
    "name": "Data Structures",
    "attendedClasses": 18,
    "totalClasses": 22,
    "percentage": 81.82
  }
}
```

**Validation Error — `400 Bad Request` Response**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Attended classes cannot exceed total classes.",
    "details": [
      {
        "field": "attendedClasses",
        "message": "attendedClasses (25) must be less than or equal to totalClasses (22)."
      }
    ]
  }
}
```

### 18.5 Standard HTTP Status Codes

| Status | Meaning |
| :--- | :--- |
| `200 OK` | Successful fetch or update |
| `201 Created` | Resource created successfully |
| `204 No Content` | Resource deleted (or `200` with confirmation JSON) |
| `400 Bad Request` | Invalid ObjectId, non-integer/negative count, or `attendedClasses > totalClasses` |
| `401 Unauthorized` | Missing, expired, or invalid authentication credential |
| `403 Forbidden` | Authenticated user attempting unauthorized action |
| `404 Not Found` | Subject not found (or not owned by the authenticated user) |
| `409 Conflict` | Duplicate subject conflict *(if unique constraint enabled in `PD-06`)* |
| `429 Too Many Requests` | Rate limit exceeded |
| `500 Internal Server Error` | Unexpected server error (sanitized message; no stack trace in production) |

---

## 19. Authentication and Authorization

### 19.1 Authentication Flow

- **Provider:** Google OAuth 2.0 (sole authentication method for MVP).
- **Identity Key:** Always key accounts by Google's immutable `sub` claim (`googleId`), never by mutable display name or email alone.
- **Session / Token Strategy — Pending Decision (`PD-10`):**
  - *Option A (Recommended for SPA + API):* Server verifies Google OAuth token/code and sets an **`HttpOnly`, `Secure`, `SameSite` session/JWT cookie** (prevents XSS token theft).
  - *Option B:* Server issues signed short-lived JWT access token + refresh strategy.
  - Final choice must align with hosting topology (same-origin vs. cross-origin domains — `PD-16`).

### 19.2 Authorization Rules

- **Strict Ownership Isolation:** Every query/mutation against `Subject` (and optional logs) **must** scope by `{ _id: id, userId: req.user.id }`.
- Never trust `userId` sent in request body, params, or query string.
- Return `404 Not Found` when a requested subject ID does not exist under the authenticated user (prevents resource ID enumeration).

---

## 20. Security Requirements

| Area | Requirement |
| :--- | :--- |
| **Transport Security** | Enforce HTTPS in all deployed environments (frontend, backend, MongoDB Atlas TLS). |
| **Secrets Management** | Store Google Client ID/Secret, MongoDB Atlas URI, session/JWT secrets exclusively in environment variables (`.env`, gitignored). Never commit secrets to GitHub. |
| **Input Validation & Sanitization** | Validate all request bodies, query params, and `:id` ObjectIds on the server using a schema validator (e.g., Zod, Joi, or express-validator — confirm library in `PD-13`). Reject unexpected fields. |
| **NoSQL Injection Protection** | Use Mongoose typed schemas and sanitize request payloads to strip MongoDB operator keys (`$gt`, `$ne`, etc.). |
| **CORS Policy** | Restrict CORS `origin` to explicit allowed frontend origin(s) via environment variable; never use wildcard `*` with credentials. |
| **Security Headers & Rate Limiting** | Apply standard HTTP security headers (e.g., `helmet`) and API rate limiting (`express-rate-limit`), especially on auth endpoints. |
| **XSS & CSRF Protection** | Escape rendered text (React default; never inject untrusted HTML with `dangerouslySetInnerHTML`). If using cookies, enforce appropriate `SameSite` attributes and CSRF protections as needed. |
| **Error Hygiene** | Do not leak stack traces, database URIs, or internal details in API error responses. |
| **Dependency Hygiene** | Keep dependencies updated and review `npm audit` findings before deployment. |

---

## 21. Attendance Calculation Logic

All attendance calculations **must** obey the following deterministic business rules.

### 21.1 Input Validation Rules

For every subject $i$ with attended classes $a_i$ and total classes $t_i$:

1. $a_i \in \mathbb{Z}_{\ge 0}$ (non-negative integer: `0, 1, 2, ...`).
2. $t_i \in \mathbb{Z}_{\ge 0}$ (non-negative integer: `0, 1, 2, ...`).
3. $a_i \le t_i$ (attended classes can **never** exceed total classes).

### 21.2 Subject Attendance Formula

$$
\text{Subject Attendance}_i = \begin{cases} \text{N/A} & \text{if } t_i = 0 \\ \dfrac{a_i}{t_i} \times 100 & \text{if } t_i > 0 \end{cases}
$$

- When $t_i = 0$: return `null` from pure calculation/API layers and **display `N/A`** in the UI (never `0%`, `NaN`, or `Infinity`).

### 21.3 Weighted Overall Attendance Formula

Let $A = \sum_{i=1}^{n} a_i$ be total attended classes across all subjects, and $T = \sum_{i=1}^{n} t_i$ be total conducted classes across all subjects.

$$
\text{Overall Attendance} = \begin{cases} \text{N/A} & \text{if } T = 0 \\ \dfrac{\sum_{i=1}^{n} a_i}{\sum_{i=1}^{n} t_i} \times 100 = \dfrac{A}{T} \times 100 & \text{if } T > 0 \end{cases}
$$

> **Critical Rule:** **NEVER** compute overall attendance as a simple (unweighted) average of subject percentages:
> $$
> \text{Overall} \neq \frac{1}{n} \sum_{i=1}^{n} \left(\frac{a_i}{t_i} \times 100\right)
> $$

### 21.4 Worked Example — Why Weighted Average Matters

| Subject | Attended ($a_i$) | Total ($t_i$) | Subject % |
| :--- | :---: | :---: | :---: |
| Subject A (Lecture) | 10 | 20 | 50.00% |
| Subject B (Seminar) | 2 | 2 | 100.00% |
| **Total** | **12** | **22** | — |

- **Correct (Weighted):** $\dfrac{12}{22} \times 100 = \mathbf{54.55\%}$
- **Incorrect (Simple Average):** $\dfrac{50 + 100}{2} = 75.00\%$ *(Strictly Forbidden)*

Subjects with $t_i = 0$ naturally contribute `0` to both $A$ and $T$, so they do not skew the weighted overall calculation.

### 21.5 Rounding Policy

- Perform all intermediate arithmetic using full floating-point precision (or cross-multiplication for integer comparisons in target calculations).
- Round **only at presentation time** *(exact decimal precision, e.g., 1 vs. 2 decimal places — **Pending Decision (`PD-12`)**)*.

---

## 22. Attendance Target Calculator Logic

Let:
- $a$ = current attended classes (integer, $a \ge 0$)
- $t$ = current total classes (integer, $t \ge 0$, $a \le t$)
- $p = \dfrac{a}{t} \times 100$ (current attendance percentage, defined when $t > 0$)
- $T$ = target attendance percentage ($0 \le T \le 100$)
- $r = \dfrac{T}{100}$ (target ratio, $0 \le r \le 1$)

### 22.1 Edge Case: No Classes Conducted ($t = 0$)

- Current attendance is **`N/A`**.
- Do not compute a division-by-zero projection. Display a clear message (e.g., *"Attendance is N/A until at least one class is recorded."*).

### 22.2 Case 1: Below Target ($p < T$) — Classes Required to Reach Target

If the user attends the next $x$ consecutive classes ($x \in \mathbb{Z}_{\ge 0}$), both attended and total increase by $x$:

$$
\frac{a + x}{t + x} \ge r
$$

Solving for $x$ (for $r < 1$, i.e., $T < 100\%$):

$$
a + x \ge r(t + x) \implies x(1 - r) \ge r t - a \implies x \ge \frac{r t - a}{1 - r}
$$

Equivalently, using percentage $T$:

$$
x = \left\lceil \frac{T \cdot t - 100 \cdot a}{100 - T} \right\rceil
$$

**Special Sub-case: $T = 100\%$ ($r = 1$)**
- If $a < t$ (at least one class already missed), it is **mathematically impossible** to reach exactly $100\%$. Display a clear message (e.g., *"100% is unreachable after missing a class."*).

### 22.3 Case 2: At or Above Target ($p \ge T$) — Classes Safe to Miss

If the user misses the next $y$ consecutive classes ($y \in \mathbb{Z}_{\ge 0}$), attended stays $a$ and total increases by $y$:

$$
\frac{a}{t + y} \ge r
$$

Solving for $y$ (for $r > 0$, i.e., $T > 0\%$):

$$
a \ge r(t + y) \implies y \le \frac{a - r t}{r}
$$

Equivalently, using percentage $T$:

$$
y = \left\lfloor \frac{100 \cdot a - T \cdot t}{T} \right\rfloor
$$

**Special Sub-cases:**
- **$T = 0\%$ ($r = 0$):** Any number of classes can be missed mathematically while staying $\ge 0\%$; display a clear informational note rather than `Infinity`.
- **$T = 100\%$ ($a = t$):** $y = \lfloor 0 / 100 \rfloor = 0$ — zero classes can be missed.
- **Result $y = 0$:** User is at or just above the target and cannot miss the next class without dropping below $T$.

### 22.4 Floating-Point Safety Note

Because JavaScript IEEE-754 arithmetic can produce values like `3.0000000000000004` when evaluating `r * t` (causing `Math.ceil` to return `4` instead of `3`, or `Math.floor` to return `2` instead of `3`), implementations should prefer exact integer cross-multiplication (or scaled decimal arithmetic) when checking `a * 100` vs `T * t`.

### 22.5 Reference Implementation (Pure Logic Specification)

```js
/**
 * Calculates classes required to reach target T (0..100) or classes safe to miss.
 * Inputs must already be validated: non-negative integers a <= t, and 0 <= T <= 100.
 */
export function calculateAttendanceTarget(attended, total, targetPercent) {
  if (total === 0) {
    return { status: 'NO_CLASSES', currentPercentage: null, classesRequired: null, classesCanMiss: null };
  }

  const currentPercentage = (attended / total) * 100;
  // Exact comparison using scaled integers (supports up to 2 decimal places in targetPercent)
  const targetScaled = Math.round(targetPercent * 100); // 0..10000
  const attendedScaled = attended * 10000;
  const targetNeededScaled = total * targetScaled;

  if (attendedScaled < targetNeededScaled) {
    if (targetScaled === 10000) {
      return { status: 'UNREACHABLE', currentPercentage, classesRequired: null, classesCanMiss: 0 };
    }
    const numerator = targetNeededScaled - attendedScaled;
    const denominator = 10000 - targetScaled;
    const classesRequired = Math.ceil(numerator / denominator);
    return { status: 'BELOW_TARGET', currentPercentage, classesRequired, classesCanMiss: 0 };
  }

  if (targetScaled === 0) {
    return { status: 'ANY_MISSABLE', currentPercentage, classesRequired: 0, classesCanMiss: null };
  }

  const numerator = attendedScaled - targetNeededScaled;
  const classesCanMiss = Math.floor(numerator / targetScaled);
  return { status: 'ON_OR_ABOVE_TARGET', currentPercentage, classesRequired: 0, classesCanMiss };
}
```

### 22.6 Worked Verification Table

| Scenario | $a$ | $t$ | Current % | Target $T$ | Expected Output | Verification |
| :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| Recovery needed | 12 | 20 | 60.00% | 75% | Attend **12** classes | $(12+12)/(20+12) = 24/32 = 75.00\%$ |
| Exact target boundary | 15 | 20 | 75.00% | 75% | Can miss **0** classes | $15/21 = 71.43\% < 75\%$ |
| Buffer available | 18 | 20 | 90.00% | 75% | Can miss **4** classes | $18/24 = 75.00\%$; $18/25 = 72.00\%$ |
| Fractional ceiling | 10 | 15 | 66.67% | 70% | Attend **2** classes | `ceil(50/30) = 2`; $(10+2)/(15+2) = 12/17 = 70.59\%$; $11/16 = 68.75\%$ |
| Zero classes | 0 | 0 | `N/A` | 75% | `NO_CLASSES` (`N/A`) | Avoids division by zero |
| Unreachable 100% | 9 | 10 | 90.00% | 100% | `UNREACHABLE` | Cannot reach 100% once a class is missed |
| Perfect 100% | 10 | 10 | 100.00% | 100% | Can miss **0** classes | $10/11 = 90.91\% < 100\%$ |

---

## 23. Error Handling and Edge Cases

| Edge Case / Error | Expected Handling |
| :--- | :--- |
| `totalClasses === 0` (single subject) | Display `N/A`; exclude from division; contributes `0` to overall `attended` and `total`. |
| User has **0 subjects** or all subjects have `0` total classes | Weighted overall displays `N/A`; dashboard renders clean empty/onboarding state. |
| `attendedClasses > totalClasses` | Block submission on client & reject with `400 VALIDATION_ERROR` on server. |
| Negative numbers (`-1`), floats (`2.5`), strings (`"abc"`), `NaN`, `Infinity` | Reject on client & server; preserve user's input for easy correction. |
| Empty or whitespace-only subject name | Reject with inline validation error. |
| Target percentage `< 0`, `> 100`, or non-numeric | Clamp/validate and display inline error message. |
| Target `100%` when `attended < total` | Show clear `UNREACHABLE` guidance (never `Infinity`). |
| Target `0%` | Show clear `ANY_MISSABLE` informational state (never `Infinity`). |
| Duplicate subject names *(if disallowed)* | Return `409 Conflict` with helpful message — confirm rule in `PD-06`. |
| Malformed `:id` ObjectId in URL/API | Return `400 Bad Request` (not `500 CastError`). |
| Deleting or editing another user's subject ID | Return `404 Not Found` due to `userId` scoping. |
| Google OAuth cancelled or fails | Return user to Sign-In screen with calm, clear error banner and retry button. |
| Expired session / `401` response in Axios | Intercept globally, clear client auth state, redirect to Sign-In page. |
| Network timeout / backend offline | Show user-friendly retry message without crashing the React tree. |
| Database unreachable at startup | Log error clearly and fail fast with proper non-zero exit code / health endpoint error. |

---

## 24. Testing Requirements

### 24.1 Unit Testing
- Pure **Attendance Calculation** suite:
  - Normal percentages, `0/0 → N/A`, `0/n → 0%`, `n/n → 100%`.
  - Weighted overall verification proving uneven class counts differ from simple averages.
  - Subjects with `0/0` mixed alongside active subjects.
- Pure **Target Calculator** suite:
  - All scenarios in Section 22.6 (below target, exact match, safe buffer, `ceil`/`floor` boundaries, floating-point edge cases, `total === 0`, `T = 0%`, `T = 100%`).
- **Validation** helpers: rejecting negative, decimal, non-numeric, and `attended > total`.

### 24.2 Integration / API Testing
- Subject CRUD lifecycle (`POST`, `GET`, `PUT/PATCH`, `DELETE`).
- Schema validation enforcement (`400` on invalid counts or `attended > total`).
- Authentication & authorization isolation (unauthenticated `401`; User A cannot read/update/delete User B's subjects → `404`).
- Invalid ObjectId handling (`400`).

### 24.3 UI / End-to-End Testing
- Google OAuth sign-in / sign-out flows (mocked in automated CI, verified manually against real Google OAuth credentials in staging/production).
- Empty state (`N/A`) → add subject → verify percentage & Recharts update → edit → target calculator → delete.
- Responsive visual review against the approved Google Stitch design across desktop, tablet, and mobile viewports.

### 24.4 Tooling Decision
- Specific test frameworks (e.g., Vitest, Jest, Supertest, Playwright/Cypress) — **Pending Decision (`PD-13`)**.

---

## 25. Deployment Strategy

> **Pending Decision (`PD-16`):** Specific hosting providers and domain topology have not yet been specified.

### Recommended Baseline Topology

| Component | Recommended Options *(Select One in `PD-16`)* | Key Configuration |
| :--- | :--- | :--- |
| **Frontend (React + Vite)** | Vercel, Netlify, or Cloudflare Pages | `VITE_API_BASE_URL`, `VITE_GOOGLE_CLIENT_ID`, SPA rewrite rule (`/* → /index.html`) |
| **Backend (Node + Express)** | Render, Railway, or Fly.io | `PORT`, `MONGODB_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `CLIENT_ORIGIN`, session/JWT secret |
| **Database** | **MongoDB Atlas** *(Confirmed)* | Dedicated project/clusters for dev/prod, TLS enforced, least-privilege DB user, IP/network access rules |
| **Source Control & CI** | **Git + GitHub** *(Confirmed)* | Branch protection on `main`, PR checks (lint + build + unit tests), auto-deploy on merge |

### Deployment Checklist

1. Configure Google Cloud Console OAuth Consent Screen, Authorized JavaScript Origins, and Authorized Redirect URIs for both local and production domains.
2. Verify CORS `CLIENT_ORIGIN` and cookie flags (`Secure`, `SameSite`) match production domains.
3. Run production build (`vite build`) and verify zero build errors or exposed secrets.
4. Smoke-test login, subject CRUD, weighted overall math, target calculator, and logout in production.
5. Add a lightweight health endpoint (`GET /health` or `GET /api/v1/health`) for uptime monitoring.

---

## 26. Future Enhancements

*(Post-MVP roadmap candidates — prioritize after MVP approval and reconciliation with the existing PRD)*

- Date-wise attendance log entries with undo/edit history and calendar heatmaps.
- Timetable integration for daily "Today's Classes" one-tap marking.
- Custom attendance thresholds per subject (e.g., 75% lectures vs. 85% labs).
- Multi-semester / academic term archiving and comparison.
- Smart alerts/notifications when a subject approaches or drops below target threshold.
- Export attendance summaries to CSV or PDF reports.
- Progressive Web App (PWA) installability and offline support.
- What-if multi-week simulator (simulate skipping/attending future weeks across multiple subjects).

---

## 27. Development Milestones

> Implementation must **not** begin until this PRD is approved and blocking Pending Decisions (`PD-01`, `PD-02`, `PD-10`, `PD-13`, `PD-14`) are resolved.

| Milestone | Phase Name | Key Deliverables | Exit Criteria |
| :---: | :--- | :--- | :--- |
| **M0** | **PRD & Design Approval** | Reconcile existing PRD & Google Stitch UI design; resolve blocking `PD-XX` items; user signs off on `PRD.md`. | Approved `PRD.md` committed to GitHub. |
| **M1** | **Project Scaffolding & Setup** | Git repo setup, frontend (`React + Vite + Tailwind + Router + Axios + Recharts`), backend (`Node + Express + Mongoose`), `.env.example`, MongoDB Atlas connection, Tailwind colour tokens. | Both apps boot cleanly locally; `/health` responds `200`. |
| **M2** | **Core Logic & Backend API** | Pure attendance & target calculation modules with unit tests; `User` & `Subject` Mongoose schemas; Google OAuth & session middleware; Subject CRUD & summary APIs; validation & error middleware. | API integration & unit tests pass; ownership isolation verified. |
| **M3** | **Frontend Foundation & Auth UI** | Design system tokens, layout shell matching Google Stitch, protected routing, Sign-In page, Axios interceptors, auth context/store. | End-to-end Google OAuth sign-in/out works locally. |
| **M4** | **Core Features & Visualizations** | Dashboard with weighted overall & Recharts charts, Subjects CRUD UI, inline validation, `N/A` states, Target Calculator page, Settings/Profile page. | All MVP functional requirements working end-to-end. |
| **M5** | **QA, Polish & Visual Review** | Visual fidelity check against Google Stitch, responsive testing, accessibility contrast pass, edge-case testing, security checklist review. | All Acceptance Criteria (Section 28) pass. |
| **M6** | **Deployment & Launch** | Deploy frontend, backend, and production MongoDB Atlas config; configure production Google OAuth URIs; run smoke tests. | Production app live and verified. |

---

## 28. Acceptance Criteria

The MVP is considered complete and ready for release only when **all** criteria below pass:

### Authentication & Authorization
- [ ] **AC-01:** Users can sign in with Google OAuth and sign out cleanly; unauthenticated users cannot access protected routes or API endpoints (`401`).
- [ ] **AC-02:** User A cannot view, modify, or delete User B's subjects via API manipulation.

### Data Integrity & Validation
- [ ] **AC-03:** Both client and server reject negative numbers, decimal values, and non-numeric inputs for `attendedClasses` and `totalClasses`.
- [ ] **AC-04:** Both client and server reject any create/update where `attendedClasses > totalClasses` with a clear `400` validation error.
- [ ] **AC-05:** Subject CRUD changes persist reliably in MongoDB Atlas across page reloads and new sessions.

### Attendance Calculations
- [ ] **AC-06:** Each subject displays `(attendedClasses / totalClasses) * 100` accurately.
- [ ] **AC-07:** Overall attendance equals `(Σ attendedClasses) / (Σ totalClasses) * 100` (weighted). Given Subject A = 10/20 (50%) and Subject B = 2/2 (100%), overall displays **54.55%** (not 75%).
- [ ] **AC-08:** Any subject with `totalClasses === 0` — and overall attendance when total classes across all subjects equals `0` — displays **`N/A`** (never `0%`, `NaN`, or `Infinity`).

### Target Calculator
- [ ] **AC-09:** Given `12/20` and target `75%`, calculator reports **12** consecutive classes required to attend.
- [ ] **AC-10:** Given `18/20` and target `75%`, calculator reports **4** consecutive classes safe to miss.
- [ ] **AC-11:** Given `15/20` and target `75%`, calculator reports **0** classes safe to miss.
- [ ] **AC-12:** Given `0/0`, target `100%` with `attended < total`, or target `0%`, calculator handles each gracefully without `NaN` or `Infinity`.

### UI / Design & Quality
- [ ] **AC-13:** Application strictly uses the approved Light appearance, Minimal and Premium aesthetic, and exact colour palette (`#512B36`, `#914F60`, `#C99A8E`, `#F5EDE6`, `#FFFCF9`, `#FFFFFF`, `#292329`, `#81767A`, `#EAE0DC`).
- [ ] **AC-14:** Layouts match the approved Google Stitch UI design across desktop and mobile viewports *(once `PD-02` is reconciled)*.
- [ ] **AC-15:** Recharts visualizations render accurately, respond cleanly to viewport resizing, and show helpful empty states when no data exists.
- [ ] **AC-16:** All automated unit tests for attendance calculations and target calculator formulas pass with zero failures.

---

## Appendix A: Pending Decisions Register

The following items were either absent from the prompt or depend on the missing original AttendEase PRD and Google Stitch design files. Resolve these before approving development.

| ID | Topic | Question / Decision Needed | Impact |
| :--- | :--- | :--- | :--- |
| **PD-01** | Remaining Source PRD Reconciliation | The pasted PRD ended mid-line in Section 5.1 (`- Weighted overall`). Share the rest of the original AttendEase PRD to finish reconciling MVP scope and any remaining requirements. | High (Blocking) |
| **PD-02** | Google Stitch UI Assets | Share Google Stitch exports/screenshots to lock exact page list, route map, navigation pattern, typography, spacing, border radius, and icon set. | High (Blocking) |
| **PD-03** | Target Audience & Personas | **Resolved** — Confirmed from supplied PRD (College and university students; Regular, Attendance-Conscious, and Organised Student personas). | Resolved |
| **PD-04** | Quantitative KPIs & SLAs | Confirm measurable non-functional targets (e.g., p95 API latency, page load time, supported browser versions, active user goals). | Medium |
| **PD-05** | Default Target Percentage | Confirm default target attendance threshold (e.g., `75%`) and whether users can set global and/or per-subject overrides. | Medium |
| **PD-06** | Subject Fields & Uniqueness | Confirm optional subject fields (code, instructor, credits, category/lab, notes) and whether duplicate subject names per user are allowed. | Medium |
| **PD-07** | Aggregate Counts vs. Dated Logs | Confirm whether MVP tracks only aggregate counts (`attended`, `total` + optional quick Present/Absent buttons) or also stores individual dated class logs/undo history. | High |
| **PD-08** | Target Calculator Scope | Confirm whether Target Calculator supports per-subject calculation, overall weighted calculation, or both. | Medium |
| **PD-09** | Recharts Visualization Types | Confirm exact chart types from Google Stitch (e.g., bar chart comparing subjects, radial/donut gauge for overall, trend line). | Medium |
| **PD-10** | Auth Session Strategy | Select `HttpOnly` cookie session/JWT vs. Bearer access/refresh token flow, and confirm server-redirect vs. frontend ID-token Google OAuth flow. | High (Blocking) |
| **PD-11** | Palette Contrast & Status Colours | Verify WCAG contrast handling for `#81767A` and `#C99A8E` on light surfaces, and confirm warning/error/success semantic colours matching Google Stitch. | Medium |
| **PD-12** | Decimal Rounding Precision | Confirm whether attendance percentages display `0`, `1`, or `2` decimal places (e.g., `75%` vs. `75.0%` vs. `75.00%` / `54.55%`). | Low |
| **PD-13** | Dependency Versions & Libraries | Confirm Node.js LTS, package manager (`npm`/`pnpm`), Tailwind v3 vs v4, React Router v6 vs v7, Express v4 vs v5, validation library (`zod`/`joi`), and test runner (`vitest`/`jest`). | High (Blocking) |
| **PD-14** | Repository Layout | Confirm monorepo (`client/` + `server/`) vs. separate frontend/backend GitHub repositories. | Medium (Blocking) |
| **PD-15** | API Response Contract | Confirm API prefix (`/api/v1` vs `/api`) and JSON envelope shape (`{ data }` / `{ error }` vs. flat responses). | Medium |
| **PD-16** | Hosting Providers & Domains | Select hosting providers for frontend (e.g., Vercel/Netlify) and backend (e.g., Render/Railway/Fly.io), plus domain topology for cookies/CORS. | Medium |
