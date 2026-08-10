# HRMS Application — Comprehensive Knowledge Base Documentation

> **Note for AI RAG System & Developers:**  
> This document is the primary, factual, code-verified knowledge base for the HRMS (Human Resource Management System) application codebase. All information within this document is derived directly from the application's source code, database models, controllers, services, routes, middleware, and architectural specifications. Any feature or behavior not clearly verifiable from the codebase is explicitly marked as:  
> **Not clearly identifiable from the codebase**

---

# 1. Application Overview

## Non-Technical Overview
The HRMS (Human Resource Management System) application is an enterprise workforce management platform designed to automate and streamline core human resource operations for modern organizations.

### Purpose of the Application
The system serves as a central hub for employee data management, attendance tracking, shift scheduling, leave and work-from-home requests, out-patient department (OPD) health reimbursement processing, and multi-tier approval workflows. It eliminates manual HR recordkeeping, ensures policy enforcement, and provides clear visibility into employee attendance, availability, and organizational hierarchy.

### Main Business Problems Solved
* **Manual & Error-Prone Request Routing:** Replaces ad-hoc email or paper approvals with automated, multi-stage approval chains based on reporting lines (managers, HR partners, department heads).
* **Time & Attendance Tracking Gaps:** Captures raw check-in/check-out punch events and compiles them into daily attendance summaries with automated calculations for working hours, lateness, and overtime.
* **Flexible Work Schedule Management:** Replaces fixed shift assumptions with configurable work schedules that can be assigned per department or employee.
* **Leave & Quota Governance:** Centralizes leave balances, enforces quota rules (e.g., sandwich leave rules, half-day leaves), and prevents unauthorized time-off.
* **Health Reimbursement (OPD) Tracking:** Manages outpatient department financial claims against allocated annual quotas.
* **Multi-Organization Boundaries:** Provides organization-scoped data isolation so that users in one company entity cannot view or modify data belonging to another.

### Target Users & Personas
1. **Employee:** Submits leave, work-from-home (WFH), overtime, and OPD reimbursement requests; logs daily check-in and check-out times; tracks personal attendance summaries and quota balances.
2. **Direct Manager:** Reviews and approves/rejects requests submitted by direct reportees; tracks team attendance and availability.
3. **Department Approver / HR Partner:** Oversees department-level approvals, manages employee relationships, configures department defaults, and handles HR-level request evaluations.
4. **HR Administrator / Admin:** Manages organizational structure, job designations, departments, leave quotas, work schedule definitions, approval policies, role permissions, and user accounts.
5. **System / Company Owner:** Holds top-level administrative authority to manage global route configurations, permissions catalogs, and organization settings.

---

## Technical Architecture Overview

```mermaid
graph TD
    Client[Next.js React Frontend<br/>Pages & Components] -->|HTTP / JSON APIs| Middleware[Next.js Middleware<br/>Route Access & Auth Check]
    Middleware -->|JWT & Session Check| Controller[API Controllers<br/>Zod Validation & 4xx Gate]
    Controller -->|Typed Command DTO| Service[Domain Services<br/>Business Logic & Quota Rules]
    Service -->|Mongoose ORM| Database[(MongoDB Database<br/>hrms_dev)]
    Service -->|Azure Blob SDK| BlobStorage[Azure Storage Blob<br/>Files & Attachments]
    Service -->|Nodemailer| EmailService[SMTP / Email Notifications]
    Service -->|Socket.IO| RealtimeServer[Socket.IO Real-Time Server]
```

### Architecture Overview
The HRMS system is structured as a **monolithic Next.js (v12) web application** written in TypeScript, combining a React frontend with server-side API routes and domain-driven backend services:

* **Frontend Architecture:** Next.js Pages Router (`pages/`), with UI components split between reusable UI elements (`components/`) and page-specific logic (`pageComponents/`). State management is handled via **Zustand** (global state) and **TanStack React Query v4** (server state & caching).
* **Backend Architecture:** Modular, domain-driven architecture (`server/services/<domain>Services/`) following a strict separation of concerns:
  1. **HTTP Gateway / API Routes (`pages/api/`):** Route definition, HTTP method handling, and permission checks (`verifyPermissions`).
  2. **Controller Layer (`server/controllers/`):** Validates session authentication, Zod request payloads, ObjectId formats, and organization boundaries (returns 4xx HTTP responses).
  3. **Domain Service Layer (`server/services/`):** Executes pure business rules, quota deductions, state machine transitions, approval steps, and database mutations.
* **Database Layer:** **MongoDB** accessed via **Mongoose ORM v6**. Models are defined in `server/models/`. Multi-organization isolation is enforced via an `organizationId` field on core collections.
* **Authentication & Authorization:** NextAuth.js JWT-based session handling. System permissions are stored in the user's session metadata (`permissionTags` and `routePermissions`) and checked via middleware (`middleware.ts`) and API wrappers (`verifyPermissions.ts`).
* **Approval Engine Architecture:** A unified, policy-driven approval framework (`server/services/approval/`) that compiles user-configured stages (Management, Department, HR) into runtime steps resolved against the employee hierarchy graph.
* **Attendance Engine Architecture:** Event-sourced attendance logging (`attendance_logs`) compiled into immutable per-day performance records (`attendance_daily_summaries`).

---

# 2. Technology Stack

### Frontend
* **Framework:** Next.js `12.3.4` (Pages Router)
* **Language:** TypeScript `^5.6.2` / JavaScript
* **UI Library & Components:** Radix UI primitives (`@radix-ui/react-*` for dialogs, tabs, dropdowns, popovers, scroll-areas, select, tooltips), `lucide-react`, `react-icons`
* **Styling Solution:** Vanilla CSS / Tailwind CSS `^3.4.13` with `postcss` and `autoprefixer`, `clsx`, `tailwind-merge`
* **State Management:** Zustand `^5.0.1` (client state), TanStack React Query `v4.36.1` (server data caching and synchronization)
* **Form Handling:** React Hook Form `^7.53.0` integrated with `@hookform/resolvers` and Zod validation schemas
* **API Communication:** Browser `fetch` API wrapped in custom API utility helpers (`utilities/`) and React Query hooks
* **Visualization & Flow Graphs:** `@xyflow/react` (`^12.11.0`) and `@dagrejs/dagre` for organizational graph rendering; `recharts` and `apexcharts` (`react-apexcharts`) for attendance/leave analytics
* **Export Utilities:** `jspdf` (`^4.2.1`), `jspdf-autotable` (`^5.0.7`), `xlsx` (`^0.18.5`) for PDF and Excel exports

### Backend
* **Runtime:** Node.js (`>=20`)
* **Framework:** Next.js API Routes (`pages/api/`)
* **Architecture Pattern:** Controller-Service-Repository pattern with explicit Command DTOs for mutations
* **Controllers:** Located in `server/controllers/` (handles 4xx gates, Zod schema parsing, org verification)
* **Services:** Located in `server/services/` (domain services for approval, attendance, leave, OPD, work schedules, relationships, etc.)
* **Middleware:** Next.js Edge Middleware (`middleware.ts`) for session token verification, org context check, and route permission enforcement
* **Validation:** Zod `^3.23.8` (request payload validation and command typing)
* **Authentication:** NextAuth.js `^4.24.8` using Credentials provider with JWT session strategy
* **Password Hashing:** `bcrypt` `^5.1.1`
* **Real-time WebSockets:** `socket.io` / `socket.io-client` `^4.8.1`
* **API Documentation:** Swagger UI `swagger-ui-react` (`^5.32.6`) mapped at `/pages/swagger`

### Database
* **Database System:** MongoDB (dev database: `hrms_dev`)
* **ORM / Query Layer:** Mongoose `6.1.0`
* **Schema Structure:** 38 collections defined in `server/models/`
* **Multi-Tenancy / Scoping:** Tier A/B models carry `organizationId: Schema.Types.ObjectId` (indexed) for organization isolation

### Infrastructure / DevOps
* **Containerization:** Docker (`Dockerfile`, `Dockerfile.local`, `docker-compose.yml`)
* **Environment Configuration:** `.env` (contains `MONGO_URL`, `NEXTAUTH_SECRET`, `AZURE_STORAGE_CONNECTION_STRING`, SMTP mail settings)
* **Build & Execution Scripts:** Package manager Yarn `1.22.22`; runner `tsx` / `npx tsx` for standalone migration scripts and background scheduler
* **Background Jobs:** Node cron (`cron` `^4.1.0`) runner executed via `npx tsx server/scheduler` (processes nightly attendance summaries, birthday wishes, auto checkout stale sessions)
* **Storage Service:** Azure Storage Blob (`@azure/storage-blob` `^12.25.0`) for profile pictures, client project attachments, and document uploads
* **Email Service:** Nodemailer `^6.9.16` for SMTP email delivery

---

# 3. Complete Module Inventory

| Module Name | Purpose | Target Users | Key Functionality | Main Entities | Required Permissions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Identity & Authentication** | User authentication, session issuance, and org context binding | All Users | Login, logout, session restoration, password reset, org verification | `users`, `user_details`, `organizations` | None (Public Login) |
| **Organizational Hierarchy & Authority** | Graph-based reporting lines and department approver assignments | HR Admins, Managers | Graph-based manager assignment (`reports_to`), department fallback approvers, dotted-line managers | `employee_relationships`, `departments`, `designations` | `canEditEmployee`, Org Admin |
| **User & Profile Management** | Employee profile lifecycle, personal data, and shift assignments | HR Admins, All Users | Employee onboarding, profile updates, designation/department linking, salary storage | `users`, `user_details`, `departments`, `designations` | `manageEmployees`, `canViewProfile` |
| **Work Schedule Engine** | Configurable working hours, shift patterns, and grace periods | HR Admins, Managers | Schedule creation, default schedule flag, employee/department schedule assignments, day overrides | `work_schedules`, `work_schedule_assignments`, `work_schedule_day_overrides` | `manageWorkSchedules`, Org Admin |
| **Attendance & Time Tracking** | Punch event logging and daily attendance metric compilation | All Users | Check-in, check-out, break-start, break-end, auto-checkout, daily status summary | `attendance_logs`, `attendance_daily_summaries` | Standard User / Self |
| **Unified Approval Engine** | Policy-driven multi-step approval workflow engine for HR requests | All Users, Approvers, Admins | Module catalog, policy creation, stage compilation, step resolution, approval inbox | `approval_module_catalog`, `approval_policies`, `approval_rules`, `approval_requests`, `approval_policy_user_assignments` | Approver Role / `manageApprovalPolicies` |
| **Leave Management** | End-to-end leave request lifecycle, quota checks, and sandwich rules | All Users, Managers, HR | Leave application, quota deduction, sandwich rule calculation, leave approvals, attendance sync | `leaves`, `leave_type`, `designation_leave_quota`, `user_leave_quota` | `manageLeaves` / Self |
| **Work From Home (WFH)** | Requesting and evaluating remote work days | All Users, Managers | WFH submission, quota validation, policy approval chain, status tracking | `work_from_home` | `manageWFH` / Self |
| **OPD Reimbursement** | Submitting and approving medical OPD financial claims | All Users, HR Admins | OPD claim submission, annual quota tracking, receipt review, status updates | `opds`, `user_opd_quota` | `manageOPD` / Self |
| **Overtime Management** | Submitting overtime hours for approval | All Users, Managers | Overtime request submission, hours calculation, manager approval | `overtime_requests` | Standard User / Approver |
| **Holidays & Calendar** | Maintaining organization-wide holiday lists | HR Admins, All Users | Holiday creation, date ranges, annual calendar view | `holidays` | `manageHolidays` / Org Admin |
| **Announcements & Events** | Broadcast news and event notifications across the company | HR Admins, All Users | Announcement creation, news cards, birthday wish automation | `announcement-events` | `manageAnnouncements` |
| **Project & Client Attachments** | Storing client project documentation (Placeholder/Partial) | Team Leads, PMs | File upload/download to Azure Blob Storage, project attachment linking | `client_attachments` | `manageProjects` |
| **Notifications & Messaging** | In-app alerts, comments, and real-time Socket.IO notifications | All Users | Notification feed, mark as read, thread comments, real-time socket events | `notifications`, `comments`, `notes` | Standard User |
| **Reporting & Analytics** | Exportable attendance summaries, leave reports, and employee lists | HR Admins, Finance | Attendance matrix, leave balance reports, PDF/Excel data export | `attendance_daily_summaries`, `leaves`, `users` | `manageReports` / HR Admin |
| **Admin Console & Access Control** | Global system configuration, RBAC, route rules, and permissions | System Owner, Admins | Role management, permission catalog, designation permissions, route access controls | `roles`, `permissions`, `role_permissions`, `designation_permissions` | `admin` Role / Company Owner |

---

# 4. Detailed Documentation for Each Module

## 4.1 Identity & Authentication Module
* **Purpose:** Provides secure user login, maintains NextAuth JWT session state, binds session data to an `organizationId`, and enforces password handling.
* **Who Can Access:** All users (Public access for Sign In page).
* **Screens:** `/auth/signin`, `/auth/forgot-password`.
* **Actions:** Log in with email/password, request password reset link, log out.
* **Validations:** Email format validation, password string validation via bcrypt compare (`bcrypt.compare`).
* **Workflows & State Changes:**
  1. User enters credentials at `/auth/signin`.
  2. NextAuth `credentials` provider authorizes user via `server/services/handlers/auth.ts`.
  3. System looks up `users` record, verifies password hash, and resolves linked `user_details`, `designation`, `department`, and `role`.
  4. System fetches active permission tags from `designation_permissions` table and populates `session.user.meta.permissions`.
  5. Session token (`JWT`) is signed containing `userId`, `email`, `organizationId`, `role`, and `permissions`.
* **Entities Involved:** `users`, `user_details`, `organizations`.
* **APIs:** `POST /api/auth/signin`, `POST /api/auth/register`, `GET /api/auth/session`.

## 4.2 Organizational Hierarchy & Authority Module
* **Purpose:** Replaces static job title approvals with a dynamic, graph-based reporting hierarchy (`employee_relationships`).
* **Who Can Access:** HR Admins, Managers, System Admins.
* **Screens:** `/admin/organization/reporting`, `/admin/people`.
* **Actions:** Assign direct manager (`reports_to`), assign dotted-line manager (`dotted_line`), assign HR partner (`hr_partner`), assign department default approver.
* **Validations & Business Rules:**
  * **Cycle Prevention:** System validates hierarchy updates to ensure no circular reporting loops exist (e.g., A reports to B, B reports to C, C reports to A is rejected with HTTP 400).
  * **Same-Organization Check:** Both manager and reportee must belong to the same `organizationId`.
* **Database Entities:** `employee_relationships`, `departments`, `designations`.
* **APIs:** `POST /api/employee-relationships/assign-manager`, `POST /api/employee-relationships/assign-hr-partner`, `POST /api/employee-relationships/assign-department-assignee`, `GET /api/employee-relationships/graph`.

## 4.3 Work Schedule Engine
* **Purpose:** Manages organization work schedules, shift timings, grace periods, and break rules.
* **Who Can Access:** HR Admins, System Admins.
* **Screens:** `/admin/workforce/schedules`.
* **Actions:** Create work schedule, mark schedule as default, assign schedule to user/department, set date-specific day overrides.
* **Validations:** Working days mask, standard hours per day, arrival grace period (e.g., 15 mins), half-day threshold, overtime threshold.
* **Schedule Resolver Logic (`server/services/workSchedule/scheduleResolver.ts`):**
  1. Check for specific date override in `work_schedule_day_overrides`.
  2. If none, check active schedule assignment in `work_schedule_assignments` for the employee.
  3. If none, check department-level schedule assignment.
  4. If none, fall back to the organization default schedule (`isDefault: true`).
* **Entities Involved:** `work_schedules`, `work_schedule_assignments`, `work_schedule_day_overrides`.
* **APIs:** `POST /api/work-schedules/create`, `POST /api/work-schedules/[id]/set-default`, `POST /api/work-schedule-assignments/create`, `POST /api/work-schedule-overrides/create`, `GET /api/work-schedules/resolve`.

## 4.4 Attendance & Time Tracking Module
* **Purpose:** Records append-only check-in/out punch events and computes daily attendance summaries.
* **Who Can Access:** All employees (Personal Dashboard & Attendance page), HR Admins (All Employees Attendance view).
* **Screens:** `/dashboard`, `/personal-dashboard`, `/attendance`, `/employees-attendance`.
* **Actions:** Perform Punch In (`check-in`), Punch Out (`check-out`), Start Break (`break-start`), End Break (`break-end`).
* **Backend Processing (`attendanceEngine.ts`):**
  * Punches are logged in `attendance_logs`.
  * The engine aggregates punch logs into intervals and computes total worked minutes, total break minutes, lateness status (`isLate`), early exit status (`isEarlyExit`), and overtime minutes.
  * Writes daily record to `attendance_daily_summaries`.
* **Status Values:** `present`, `absent`, `half_day`, `leave`, `weekend`, `holiday`.
* **Entities Involved:** `attendance_logs`, `attendance_daily_summaries`.
* **APIs:** `POST /api/attendance/check-in`, `POST /api/attendance/check-out`, `POST /api/attendance/break-start`, `POST /api/attendance/break-end`, `GET /api/attendance/summaries`, `POST /api/attendance/recompute`.

## 4.5 Unified Approval Engine Module
* **Purpose:** Serves as the central approval orchestration engine for Leave, WFH, OPD, and future request types.
* **Who Can Access:** Approvers (Requests Inbox), HR Admins (Workflow Admin Hub).
* **Screens:** `/requests/approvals`, `/admin/workflow`, `/admin/approval-policies`.
* **Key Components:**
  * **Module Catalog (`approval_module_catalog`):** Defines supported approval modules (`leave`, `wfh`, `opd`).
  * **Approval Policies (`approval_policies`):** Configures active multi-stage chains per module and organization.
  * **Stage Compiler (`stageCompiler.ts`):** Compiles admin stages (`Management`, `Department`, `HR`) into machine-executable resolvers (`direct_manager`, `department_default`).
  * **Step Resolver (`stepResolver.ts`):** Resolves exact approver user IDs at request submission time based on the employee's relationship graph.
* **Business Constraints:**
  * **No Self-Approval:** Requesters cannot approve their own requests; system automatically skips or escalates self-approval steps.
  * **Strict Step Order:** HR approval steps cannot be executed until Manager steps are marked `approved`.
* **Entities Involved:** `approval_module_catalog`, `approval_policies`, `approval_rules`, `approval_policy_user_assignments`, `approval_requests`.
* **APIs:** `POST /api/approval-policies/create`, `POST /api/approval-policies/[id]/activate`, `POST /api/approvals/[id]/approve`, `POST /api/approvals/[id]/reject`, `GET /api/approvals`.

## 4.6 Leave Management Module
* **Purpose:** Manages time-off applications, annual leave quotas, sandwich day rules, and approval tracking.
* **Who Can Access:** All Employees (Apply Leave screen), Managers/HR (Approval screens).
* **Screens:** `/requests/leaves/apply`, `/requests/leaves/approval`, `/reports/leave-report`.
* **Leave Quota Resolution:** System evaluates available quota using `user_leave_quota` (user overrides) or `designation_leave_quota` (designation defaults).
* **Sandwich Rule Enforcement:** If a leave request spans across a weekend or holiday (e.g., Friday and Monday), system calculates whether weekend days count toward leave consumption based on leave type configuration.
* **Execution Flow:**
  1. Employee submits leave via `POST /api/leaves/index.ts`.
  2. System verifies available leave balance (`leaveQuotaService.ts`).
  3. System creates an `approval_requests` entry and links `approvalRequestId` to the `leaves` document.
  4. Assigned approvers receive notifications and review the request.
  5. Upon final approval, leave quota is deducted and `applyLeaveToSummariesFromLeave` automatically updates daily attendance summaries to `leave`.
* **Entities Involved:** `leaves`, `leave_type`, `designation_leave_quota`, `user_leave_quota`.
* **APIs:** `POST /api/leaves`, `POST /api/leaves/[id]/approve`, `POST /api/leaves/[id]/reject`, `GET /api/leaves`.

## 4.7 Work From Home (WFH) Module
* **Purpose:** Manages employee applications for remote work days.
* **Who Can Access:** All Employees, Approvers.
* **Screens:** `/requests/work-from-home/apply`, `/requests/work-from-home/approval`.
* **Functionality:** Similar to Leave Management, WFH requests route through the Unified Approval Engine. Approved WFH requests modify attendance expectations for the specified date range.
* **Entities Involved:** `work_from_home`, `approval_requests`.
* **APIs:** `POST /api/work-from-home`, `POST /api/work-from-home/[id]/approve`, `POST /api/work-from-home/[id]/reject`, `GET /api/work-from-home`.

## 4.8 OPD Reimbursement Module
* **Purpose:** Processes Out-Patient Department health reimbursement financial claims.
* **Who Can Access:** All Employees (Apply OPD screen), HR/Finance Admins.
* **Screens:** `/requests/opd-claims/apply`, `/requests/opd-claims/approval`.
* **Key Business Logic:**
  * Employees are assigned an annual OPD financial limit in `user_opd_quota`.
  * Claims include claim date, total amount, medical description, and uploaded bill receipts (Azure Storage links).
  * System validates requested amount against remaining balance. Upon approval, remaining OPD balance is updated.
* **Entities Involved:** `opds`, `user_opd_quota`, `approval_requests`.
* **APIs:** `POST /api/opds`, `POST /api/opds/[id]/approve`, `POST /api/opds/[id]/reject`, `GET /api/opds`.

## 4.9 Overtime Management Module
* **Purpose:** Allows employees to submit formal overtime requests for extra hours worked.
* **Who Can Access:** Employees, Managers.
* **Screens:** Managed within Dashboard and Attendance views.
* **Functionality:** Submits overtime hours for manager sign-off. Approved overtime records integrate into attendance daily summaries.
* **Entities Involved:** `overtime_requests`, `attendance_daily_summaries`.
* **APIs:** `POST /api/overtime-requests/submit`, `POST /api/overtime-requests/[id]/approve`, `POST /api/overtime-requests/[id]/reject`.

## 4.10 Holidays & Calendar Module
* **Purpose:** Maintains official organizational holidays and non-working days.
* **Who Can Access:** HR Admins (Management), All Users (View Calendar).
* **Screens:** Managed within HR Admin settings.
* **Functionality:** Stores holiday names, dates, and descriptions. Used by the Attendance Engine to classify non-working days as `holiday`.
* **Entities Involved:** `holidays`.
* **APIs:** `POST /api/holidays/create`, `POST /api/holidays/[id]/update`, `POST /api/holidays/[id]/delete`, `GET /api/holidays`.

## 4.11 Announcements & Events Module
* **Purpose:** Displays company-wide news cards and automates birthday wish notifications.
* **Who Can Access:** HR Admins (Create), All Users (View).
* **Screens:** Personal Dashboard news carousel.
* **Entities Involved:** `announcement-events`.
* **APIs:** `POST /api/announcement-events`, `GET /api/wish-birthday`.

## 4.12 Notifications & Real-Time Socket.IO Module
* **Purpose:** Delivers in-app notification alerts, comment threads, and Socket.IO real-time events for request status updates.
* **Who Can Access:** All Users.
* **Screens:** Global navigation header notification bell icon.
* **Entities Involved:** `notifications`, `comments`, `notes`.
* **APIs:** `GET /api/notification`, `POST /api/notification/bulk`, `POST /api/comments`, `GET /api/socket`.

## 4.13 Reports & Analytics Module
* **Purpose:** Generates executive and operational workforce reports with export options (PDF/Excel).
* **Who Can Access:** HR Admins, Managers.
* **Screens:** `/reports/attendance-report`, `/reports/leave-report`, `/reports/employee-directory`, `/reports/employee-profile-summary`.
* **APIs:** Summarizes data from `attendance_daily_summaries`, `leaves`, `users`.

## 4.14 Admin Console & Access Control Module
* **Purpose:** Centralized system configuration for Roles, Permission Tags, Designation Tree, and Route Permissions.
* **Who Can Access:** Company Owner / System Admin (`role.name === 'admin'`).
* **Screens:** `/admin/permissions`, `/admin/roles`, `/admin/users`, `/admin/index`.
* **Entities Involved:** `roles`, `permissions`, `role_permissions`, `designation_permissions`.
* **APIs:** `GET/POST /api/admin/permissions`, `GET/POST /api/admin/roles`, `POST /api/admin/role-permissions/bulk-sync`.

---

# 5. User Roles and Permissions

## Access Control Model
The application utilizes a **hybrid RBAC / Designation-Based Access Control** architecture:
1. **Roles (`roles`):** High-level identity categories (e.g., `admin`, `user`).
2. **Designation Permissions (`designation_permissions`):** Active access control mechanism populated into user sessions upon login (`session.user.meta.permissions`). Maps a user's job designation to specific permission tags.
3. **Route Permissions (`routePermissions`):** Route-level visibility maps stored in session to restrict Next.js frontend page navigation (`middleware.ts`).

## Complete Role & Designation Permission Matrix

| Module / Area | Feature / Action | Admin | Direct Manager | Department Approver / HR | Standard Employee |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Authentication** | Sign In / Sign Out | ✅ | ✅ | ✅ | ✅ |
| **Personal Dashboard** | View Own Punch / Attendance Summary | ✅ | ✅ | ✅ | ✅ |
| **Attendance** | Check-in / Check-out / Break | ✅ | ✅ | ✅ | ✅ |
| **Attendance Admin** | Recompute Summaries / View All Logs | ✅ | ❌ | ❌ | ❌ |
| **Leaves** | Apply Personal Leave | ✅ | ✅ | ✅ | ✅ |
| **Leaves** | Approve / Reject Team Leave | ✅ | ✅ | ✅ | ❌ |
| **Work From Home** | Apply WFH Request | ✅ | ✅ | ✅ | ✅ |
| **Work From Home** | Approve / Reject WFH | ✅ | ✅ | ✅ | ❌ |
| **OPD Claims** | Submit Personal OPD Claim | ✅ | ✅ | ✅ | ✅ |
| **OPD Claims** | Approve / Reject OPD Claims | ✅ | ❌ | ✅ | ❌ |
| **Reporting Lines** | View & Edit Employee Reporting Graph | ✅ | ❌ | ✅ | ❌ |
| **Work Schedules** | Create & Assign Work Schedules | ✅ | ❌ | ❌ | ❌ |
| **Approval Policies** | Manage Approval Engine & Catalogs | ✅ | ❌ | ❌ | ❌ |
| **User Onboarding** | Add Employee / Edit Designation | ✅ | ❌ | ❌ | ❌ |
| **Admin Console** | Roles & Permission Tags Catalog | ✅ | ❌ | ❌ | ❌ |

---

# 6. Authentication and User Access

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser
    participant Middleware as Next.js Middleware
    participant NextAuth as NextAuth Handler
    participant AuthHandler as auth.ts Service
    participant Database as MongoDB (hrms_dev)

    User->>Browser: Submit Email & Password (/auth/signin)
    Browser->>NextAuth: POST /api/auth/signin (Credentials)
    NextAuth->>AuthHandler: authorize(credentials)
    AuthHandler->>Database: Query users & user_details by email
    Database-->>AuthHandler: Return User Document & Password Hash
    AuthHandler->>AuthHandler: Verify bcrypt.compare(password, hash)
    AuthHandler->>Database: Fetch designation_permissions & permissions
    Database-->>AuthHandler: Return Permission Tags & Roles
    AuthHandler-->>NextAuth: Return User Session Object (incl. organizationId)
    NextAuth-->>Browser: Set Signed JWT Session Cookie
    Browser->>Middleware: GET Protected Page (e.g., /dashboard)
    Middleware->>Middleware: Verify JWT & check organizationId
    Middleware-->>Browser: Render Protected Page
```

### Flow Step-by-Step
1. **User Attempt:** User submits email and password at `/auth/signin`.
2. **NextAuth Handler (`pages/api/auth/[...nextauth].ts`):** Delegates authorization to `server/services/handlers/auth.ts`.
3. **Password Verification:** System retrieves user from `users` collection and validates hashed password using `bcrypt.compare`.
4. **Session Assembly:**
   * Fetches user's `departmentID`, `designationID`, and `roleID`.
   * Loads active permissions from `designation_permissions`.
   * Embeds `organizationId`, `userId`, `role`, and `permissionTags` into the JWT token.
5. **Route Protection (`middleware.ts`):**
   * Checks every non-public request path.
   * If request is targeting `/api/*` without a valid JWT, rewrites request to `/api/auth/unauthorized` (HTTP 401).
   * If request lacks an `organizationId`, returns HTTP 403 Forbidden.
   * Restricts frontend page access using `hasRouteAccess` helper.

---

# 7. Business Workflows

## 7.1 Leave Application & Approval Workflow

```text
User Submits Leave Request
  ↓
System Checks Leave Quota Balance & Date Overlaps
  ↓
System Creates Entry in approval_requests & Links approvalRequestId to leaves Document
  ↓
Approval Engine Resolves Approver Step 1 (Direct Manager)
  ↓
Direct Manager Reviews Request (Approve / Reject)
  ├── Reject ──> Status: Rejected ──> Request Terminated & Notification Sent
  └── Approve ──> Step 1 Cleared
        ↓
Approval Engine Resolves Approver Step 2 (HR / Department Default)
  ↓
HR Reviews Request (Approve / Reject)
  ├── Reject ──> Status: Rejected ──> Request Terminated
  └── Approve ──> Status: Approved
        ↓
System Deducts Leave Balance & Executes applyLeaveToSummariesFromLeave
  ↓
Daily Attendance Summaries Automatically Updated to 'leave'
```

### Numbered Steps:
1. Employee submits leave request via `/requests/leaves/apply`.
2. Controller validates request payload (`Zod`), date boundaries, and verifies user balance via `leaveQuotaService.ts`.
3. Application calls `approvalService.createRequest()` to instantiate a multi-step approval workflow.
4. Step 1 (Management Stage) resolves the user's direct manager using `employee_relationships` graph (`reports_to`).
5. Direct manager receives notification and evaluates request in Approvals Inbox (`/requests/approvals`).
6. Upon manager approval, workflow advances to Step 2 (HR Stage). (Note: HR step cannot execute out of order).
7. HR approves the request.
8. System updates `leaves` status to `approved`, deducts available quota, and calls `applyLeaveToSummariesFromLeave` to update `attendance_daily_summaries` records for the leave date range.

---

## 7.2 Attendance Punch & Daily Summary Workflow

```text
Employee Clicks Punch In / Check-Out
  ↓
System Append-Only Logs Event into attendance_logs (Timestamp, IP, Type)
  ↓
attendanceEngine Processes Log History for Date
  ↓
Resolves Assigned Work Schedule (Override → Employee → Department → Default)
  ↓
Computes Metrics: Total Worked Mins, Break Mins, Late Arrival, Early Exit, Overtime
  ↓
Upserts Summary Document in attendance_daily_summaries
  ↓
Real-Time Status Refreshed on Dashboard
```

---

# 8. Module-to-Module Relationships

```mermaid
graph LR
    Users[Users / Employees] -->|Belongs to| Org[Organizations]
    Users -->|Assigned| Dept[Departments]
    Users -->|Assigned| Desig[Designations]
    Users -->|Graph Edge| Rel[Employee Relationships]
    Users -->|Assigned| Sched[Work Schedules]
    
    Users -->|Logs| AttLog[Attendance Logs]
    AttLog -->|Aggregated by Engine| AttSum[Attendance Daily Summaries]
    
    Users -->|Submits| Leaves[Leave Requests]
    Leaves -->|Routed via| AppEngine[Approval Engine]
    AppEngine -->|On Final Approval| AttSum
    AppEngine -->|On Final Approval| Quota[Leave Quota Services]
    
    Users -->|Submits| OPD[OPD Claims]
    OPD -->|Deducts| OPDQuota[User OPD Quota]
```

### Key Relationships
* **User ↔ Employee Relationships:** Users link to other users via `employee_relationships` (`managerId`, `reporteeId`, `relationshipType: 'reports_to' | 'dotted_line' | 'hr_partner'`).
* **Leave ↔ Approval Engine:** Submitting a leave creates an `approval_requests` entry. The `leaves` document stores `approvalRequestId` and `nextRequesteeId`.
* **Leave ↔ Attendance Summary:** When a leave is approved, `applyLeaveToSummariesFromLeave` updates `attendance_daily_summaries` records for those dates to `status: 'leave'`.
* **Work Schedule ↔ Attendance Engine:** `attendanceEngine` fetches schedule parameters from `scheduleResolver.ts` to determine lateness (`isLate`), grace periods, and overtime thresholds.

---

# 9. Database and Data Model

The application utilizes **38 MongoDB collections** managed via Mongoose models in `server/models/`.

### Core Schemas Inventory

#### Identity & Authority
* **`organizations` (`server/models/organizations.ts`):** `name`, `code`, `isActive`, `createdAt`, `updatedAt`.
* **`users` (`server/models/users.ts`):** `name`, `email`, `password`, `organizationId` (ObjectId, required), `departmentID`, `designationID`, `roleID`, `reportingTo` (ObjectId), `isActive`.
* **`user_details` (`server/models/user_details.ts`):** `userID`, `phone`, `address`, `dob`, `joiningDate`, `cnic`, `emergencyContact`, `currentSalary`, `shiftTime`.
* **`departments` (`server/models/departments.ts`):** `name`, `organizationId`, `defaultApproverId` (ObjectId).
* **`designations` (`server/models/designations.ts`):** `title`, `tag`, `organizationId`.
* **`employee_relationships` (`server/models/employee_relationships.ts`):** `organizationId`, `userId`, `relatedUserId`, `relationshipType` (`reports_to`, `dotted_line`, `hr_partner`, `delegate`), `departmentId`.

#### Workforce & Work Schedules
* **`work_schedules` (`server/models/work_schedules.ts`):** `organizationId`, `name`, `workingDays` (Array of numbers 0-6), `startTime` ("09:00"), `endTime` ("18:00"), `gracePeriodMinutes`, `halfDayThresholdMinutes`, `overtimeThresholdMinutes`, `isDefault`, `isActive`.
* **`work_schedule_assignments` (`server/models/work_schedule_assignments.ts`):** `organizationId`, `scheduleId`, `targetType` (`employee`, `department`), `targetId`, `effectiveFrom`, `effectiveTo`.
* **`work_schedule_day_overrides` (`server/models/work_schedule_day_overrides.ts`):** `organizationId`, `userId`, `date`, `scheduleId`, `overrideType` (`work_day`, `off_day`).

#### Attendance & Leaves
* **`attendance_logs` (`server/models/attendance_logs.ts`):** `organizationId`, `employeeId`, `timestamp`, `eventType` (`check_in`, `check_out`, `break_start`, `break_end`), `source`, `ipAddress`.
* **`attendance_daily_summaries` (`server/models/attendance_daily_summaries.ts`):** `organizationId`, `employeeId`, `date`, `status` (`present`, `absent`, `half_day`, `leave`, `weekend`, `holiday`), `firstPunchIn`, `lastPunchOut`, `totalWorkedMinutes`, `totalBreakMinutes`, `overtimeMinutes`, `isLate`, `isEarlyExit`.
* **`leaves` (`server/models/leaves.ts`):** `userID`, `leaveTypeId`, `startDate`, `endDate`, `reason`, `status` (`pending`, `approved`, `rejected`, `cancelled`), `approvalRequestId`, `nextRequesteeId`, `appliedDays`, `isSandwichApplied`.
* **`leave_type` (`server/models/leave_type.ts`):** `name`, `code`, `isPaid`, `allowHalfDay`, `organizationId`.
* **`designation_leave_quota` (`server/models/designation_leave_quota.ts`):** `designationID`, `leaveTypeID`, `quota`.
* **`user_leave_quota` (`server/models/user_leave_quota.ts`):** `userID`, `leaveTypeID`, `quota`.

#### Approvals & Workflow
* **`approval_module_catalog` (`server/models/approval_module_catalog.ts`):** `organizationId`, `moduleKey` (`leave`, `wfh`, `opd`), `displayName`, `description`, `isEnabled`, `defaultStages`.
* **`approval_policies` (`server/models/approval_policies.ts`):** `organizationId`, `module`, `name`, `description`, `isActive`, `isDefault`, `ruleSetId`.
* **`approval_rules` (`server/models/approval_rules.ts`):** `organizationId`, `policyId`, `steps` (Array of compiled step objects with `resolver` and `resolverConfig`).
* **`approval_requests` (`server/models/approval_requests.ts`):** `organizationId`, `module`, `entityType`, `entityId`, `requesterId`, `status` (`pending`, `approved`, `rejected`, `cancelled`), `currentStepIndex`, `steps` (Array of step execution objects containing `approverIds`, `status`, `decisionBy`, `decisionAt`, `remarks`).

#### Financial Claims & Extras
* **`opds` (`server/models/opds.ts`):** `userID`, `claimDate`, `amount`, `description`, `prescriptionUrl`, `status`, `approvalRequestId`.
* **`user_opd_quota` (`server/models/user_opd_quota.ts`):** `userID`, `annualQuota`, `remainingAmount`.
* **`overtime_requests` (`server/models/overtime_requests.ts`):** `userID`, `date`, `hours`, `reason`, `status`.
* **`holidays` (`server/models/holidays.ts`):** `name`, `startDate`, `endDate`, `organizationId`.

---

# 10. API Documentation

### Authentication APIs
* **`POST /api/auth/signin`**
  * **Purpose:** Authenticates user credentials and issues session token.
  * **Auth Required:** No (Public).
  * **Request Body:** `{ email: string, password: string }`.
  * **Response:** User session object containing permissions and `organizationId`.

### Attendance APIs
* **`POST /api/attendance/check-in`**
  * **Purpose:** Records check-in punch log for the logged-in user.
  * **Auth Required:** Yes (`requireSession`).
  * **Response:** `{ status: "success", data: attendanceLog }`.
* **`POST /api/attendance/check-out`**
  * **Purpose:** Records check-out punch log.
* **`GET /api/attendance/summaries`**
  * **Purpose:** Fetches daily attendance summaries for a date range.

### Leave APIs
* **`POST /api/leaves`**
  * **Purpose:** Submits a new leave request.
  * **Auth Required:** Yes (`verifyPermissions`).
  * **Request Body:** `{ leaveTypeId: string, startDate: string, endDate: string, reason: string }`.
  * **Behavior:** Validates quota, creates leave document and associated `approval_requests` entry.
* **`POST /api/leaves/[id]/approve`**
  * **Purpose:** Executes approval decision on specified leave request.
* **`POST /api/leaves/[id]/reject`**
  * **Purpose:** Rejects specified leave request.

### Approval Policy APIs (Admin)
* **`POST /api/approval-policies/create`**
  * **Purpose:** Creates a new approval policy for a module.
  * **Auth Required:** Org Admin permission.
* **`POST /api/approval-policies/[id]/activate`**
  * **Purpose:** Activates policy and validates single-default constraints.

---

# 11. Frontend Pages and User Interface

### Key Application Routes
* **`/auth/signin`:** Public login interface.
* **`/dashboard`:** Main workspace dashboard featuring punch clock, news carousel, quick statistics, and recent activity.
* **`/personal-dashboard`:** Individual employee self-service hub for personal leave balances, attendance calendar, and request history.
* **`/attendance`:** Detailed personal attendance log table and monthly summary view.
* **`/employees-attendance`:** Managerial view of team attendance summaries.
* **`/requests/leaves/apply`:** Interactive leave application form with live sandwich day and quota calculator.
* **`/requests/approvals`:** Unified Approvals Inbox for managers and HR partners to review pending tasks.
* **`/admin/workflow`:** Workflow Admin Hub for managing approval module settings and stage chains.
* **`/admin/organization/reporting`:** React Flow visual graph builder for organizational reporting structures.
* **`/reports/attendance-report`:** Exportable attendance reporting page with date range filters.

---

# 12. Forms and Validation Rules

### Leave Application Form
* **Fields:** `leaveTypeId` (Required), `startDate` (Required Date), `endDate` (Required Date), `reason` (Optional Text).
* **Validations:**
  * `startDate` cannot be after `endDate`.
  * Requested days must not exceed available quota in `user_leave_quota` or `designation_leave_quota`.
  * Request dates must not overlap with existing pending or approved leave requests.

### Punch In / Punch Out Form
* **Fields:** Action Trigger Button.
* **Validations:** System verifies IP address/location constraints (if configured) and enforces minimum time interval between consecutive punches to prevent duplicate logging.

---

# 13. Statuses and State Transitions

### Leave & WFH Request State Machine

```text
[Submitted / Draft]
        ↓
    [Pending]
   /        \
(Approve)  (Reject / Cancel)
 /            \
[Approved]   [Rejected] / [Cancelled]
```

### Attendance Daily Summary Statuses
* **`present`:** Employee logged valid punches matching or exceeding required work hours.
* **`absent`:** Employee logged no punch activity on a scheduled work day and has no approved leave.
* **`half_day`:** Total worked minutes fell below the schedule's half-day threshold.
* **`leave`:** Approved leave request exists for the date.
* **`weekend`:** Date falls on a non-working day as defined by the work schedule.
* **`holiday`:** Date coincides with an entry in the `holidays` collection.

---

# 14. Notifications and Communication

* **In-App Notifications (`notifications`):** Generated automatically when an approval request is assigned to a manager or when a decision is reached. Displayed in top navigation notification drawer.
* **Email Notifications (Nodemailer):** Dispatches HTML formatted emails for leave approvals, password reset requests (`resetPasswordEmailTemplate.ts`), and automated birthday wishes (`BirthdayWishEmailTemplate.ts`).
* **Real-Time Sockets (`socket.io`):** Emits real-time event alerts (`POST /api/socket`) to update client UI badges when new approval items arrive.

---

# 15. Search, Filtering, Sorting and Reporting

* **Attendance Report (`/reports/attendance-report`):** Filterable by department, designation, employee name, and custom date ranges. Supports PDF export via `jspdf` and Excel export via `xlsx`.
* **Leave Report (`/reports/leave-report`):** Summarizes approved, pending, and rejected leave days per employee along with remaining annual quota balances.
* **Employee Directory (`/reports/employee-directory`):** Searchable table of active employees with filter parameters for department, designation, and employment type.

---

# 16. Business Rules

1. **IF** an employee submits a leave request spanning a weekend **THEN** the system evaluates `isSandwichApplied` on the leave type to determine whether weekend days are deducted from the user's quota.
2. **IF** an approver attempts to approve their own request **THEN** the approval engine blocks self-approval and automatically skips to the next step or requires HR intervention.
3. **IF** an HR step is present in an approval policy **THEN** the system prevents HR from approving until all prior Manager steps are marked `approved`.
4. **IF** a user attempts to create or view data referencing another employee **THEN** `verifySameOrganization` validates that both users share the same `organizationId`, returning HTTP 403 if they differ.
5. **IF** an employee punches in past the schedule's `gracePeriodMinutes` **THEN** the daily summary flags `isLate: true`.
6. **IF** a new manager assignment creates a circular reporting path in `employee_relationships` **THEN** the hierarchy service rejects the transaction with HTTP 400.

---

# 17. Terminology and Glossary

* **`organizationId`:** The canonical multi-tenant boundary identifier linking users, departments, schedules, and policies.
* **`attendance_daily_summaries`:** Computed daily record summarizing employee worked hours, lateness, and day status.
* **`attendance_logs`:** Raw, append-only check-in/check-out punch event logs.
* **`approval_policies`:** Organization-scoped definitions specifying approval stage chains for HR modules.
* **`stepResolver`:** Backend service function that compiles abstract policy stages into concrete approver user IDs at request runtime.
* **`employee_relationships`:** Graph database collection storing reporting lines (`reports_to`, `dotted_line`, `hr_partner`).
* **`Sandwich Leave Rule`:** Business rule counting calendar days (including weekends/holidays) between time-off dates towards leave consumption.
* **`OPD Claim`:** Out-Patient Department medical financial reimbursement claim submitted against an annual quota.

---

# 18. Common User Questions

### Leave Management
* **Q: How do I apply for leave?**  
  *A:* Navigate to **Requests → Leaves → Apply Leave**, select your leave type, pick start and end dates, provide a reason, and click Submit.
* **Q: Who approves my leave request?**  
  *A:* Requests are routed according to your organization's active Approval Policy. Typically, your Direct Manager evaluates Step 1, followed by HR for final sign-off.

### Attendance & Schedules
* **Q: Why is my attendance marked as 'Late'?**  
  *A:* Check-in time exceeded the start time plus grace period specified in your assigned Work Schedule.
* **Q: Where can I see my total worked hours for the month?**  
  *A:* Visit **Personal Dashboard → Attendance** to view your monthly attendance matrix and summary stats.

---

# 19. RAG-Oriented Knowledge Structure

```yaml
- Title: Leave Request Submission & Quota Check
  Module: Leave Management
  Topic: Leave Application Workflow
  UserRole: Employee
  Content: Employees apply for leaves via /requests/leaves/apply. The system validates available balances against designation_leave_quota or user_leave_quota, checks for date overlaps, applies sandwich rules if configured, and instantiates an approval_requests record.
  RelatedModules: [Approval Engine, Attendance]
  Keywords: [leave, apply leave, quota, sandwich rule, vacation, time off]

- Title: Punch Clock & Daily Summaries
  Module: Attendance
  Topic: Time Tracking
  UserRole: Employee
  Content: Punch events are written to append-only attendance_logs. Nightly or on-demand, attendanceEngine computes total worked minutes, lateness, overtime, and break durations, saving output to attendance_daily_summaries.
  RelatedModules: [Work Schedules]
  Keywords: [check in, check out, punch, attendance summary, late, overtime]
```

---

# 20. Source Traceability

* **Authentication & Session:**
  * Frontend: [pages/auth/signin.tsx](file:///Users/azt/Developer/HRMS/pages/auth/signin.tsx)
  * Middleware: [middleware.ts](file:///Users/azt/Developer/HRMS/middleware.ts)
  * Backend Service: [server/services/handlers/auth.ts](file:///Users/azt/Developer/HRMS/server/services/handlers/auth.ts)
* **Unified Approval Engine:**
  * Models: [server/models/approval_policies.ts](file:///Users/azt/Developer/HRMS/server/models/approval_policies.ts), [server/models/approval_requests.ts](file:///Users/azt/Developer/HRMS/server/models/approval_requests.ts)
  * Services: [server/services/approval/approvalService.ts](file:///Users/azt/Developer/HRMS/server/services/approval/approvalService.ts), [server/services/approval/stepResolver.ts](file:///Users/azt/Developer/HRMS/server/services/approval/stepResolver.ts)
* **Attendance System:**
  * Models: [server/models/attendance_logs.ts](file:///Users/azt/Developer/HRMS/server/models/attendance_logs.ts), [server/models/attendance_daily_summaries.ts](file:///Users/azt/Developer/HRMS/server/models/attendance_daily_summaries.ts)
  * Backend Engine: [server/services/attendance/attendanceEngine.ts](file:///Users/azt/Developer/HRMS/server/services/attendance/attendanceEngine.ts)
* **Work Schedules:**
  * Models: [server/models/work_schedules.ts](file:///Users/azt/Developer/HRMS/server/models/work_schedules.ts)
  * Resolver: [server/services/workSchedule/scheduleResolver.ts](file:///Users/azt/Developer/HRMS/server/services/workSchedule/scheduleResolver.ts)

---

# 21. Known Gaps and Uncertainties

### Implemented
* Foundation Multi-Organization Scoping (`organizationId` on users, departments, leave types, etc.).
* Graph-Based Manager Hierarchy (`employee_relationships`).
* Work Schedule Engine & Daily Attendance Summaries (`attendance_daily_summaries`).
* Unified Approval Engine for Leaves, WFH, and OPDs.

### Partially Implemented / Under Migration
* **RBAC Transition:** System contains `roles`, `permissions`, and `role_permissions` collections, but session authentication still primarily reads `designation_permissions`.
* **Client Projects & Attachments:** `client_attachments` model and upload endpoints exist, but full project billing tracking is a placeholder.

### Deferred / Not Implemented
> **Not clearly identifiable from the codebase**
* **Payroll Engine (Phase 6):** Deferred. `currentSalary` exists in `user_details`, but automated payroll run processing is not yet built.
* **Reimbursements & Finance Engine (Phase 7):** Deferred. OPD claims are active, but general expense reimbursements (e.g. travel claims) are deferred.
* **Audit Trail Collection (Phase 8):** Deferred. Immutable audit log collection (`auditLogs`) is planned for Phase 8.
* **Resignation / Employee Exit Workflows:** Placeholder pages exist under `/requests/employee-exit/`, but full backend approval integration is deferred.
