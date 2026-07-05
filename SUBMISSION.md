# SUBMISSION DOCUMENT

## Employee Task Management System (ETMS)

---

## Candidate Information

| Field | Details |
|---|---|
| **Project Name** | Employee Task Management System (ETMS) |
| **Candidate Name** | Prajwal Akre |
| **Submission Date** | July 2026 |

---

## Project Description

A full-stack employee task management application designed for organizations to manage employees, delegate tasks, track progress, and generate reports. The system implements role-based access control with two roles — **Administrator** and **Employee** — each with distinct dashboards, permissions, and feature access.

The application is built with modern technologies including React 18, TypeScript, Redux Toolkit, Node.js, Express, Prisma ORM, and MySQL, following clean architecture principles with separation of concerns across controllers, services, middlewares, and routes.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Redux Toolkit, React Router v6, Tailwind CSS 3, Vite |
| **Backend** | Node.js, Express, TypeScript, Prisma ORM |
| **Database** | MySQL 8.0 |
| **Authentication** | JWT (JSON Web Tokens), bcryptjs |
| **File Handling** | multer (upload), ExcelJS (reports) |
| **Scheduling** | node-cron (due date reminders) |

---

## Implemented Features

### Core Requirements

| # | Requirement | Status |
|---|---|---|
| 1 | User Registration (Full Name, Email, Password, Confirm Password, Role) | ✅ Implemented |
| 2 | User Login with JWT Authentication | ✅ Implemented |
| 3 | Remember Me functionality (localStorage/sessionStorage) | ✅ Implemented |
| 4 | Logout with proper storage cleanup | ✅ Implemented |
| 5 | Password validation (8+ chars, uppercase, lowercase, number) | ✅ Implemented |
| 6 | Email uniqueness validation | ✅ Implemented |
| 7 | Admin Dashboard (Employees, Tasks, Completed, Pending, Overdue) | ✅ Implemented |
| 8 | Employee Dashboard (My Tasks, Completed, Pending, Overdue) | ✅ Implemented |
| 9 | Employee CRUD (Add, Edit, Delete) | ✅ Implemented |
| 10 | Employee Search | ✅ Implemented |
| 11 | Employee Sort (by name, email, department, designation) | ✅ Implemented |
| 12 | Employee Pagination | ✅ Implemented |
| 13 | Task CRUD (Title, Description, Priority, Status, Dates, Employee) | ✅ Implemented |
| 14 | Due Date cannot be before Start Date | ✅ Implemented |
| 15 | Completed tasks cannot be edited | ✅ Implemented |
| 16 | Employees only see their own tasks | ✅ Implemented |
| 17 | Admin sees all tasks | ✅ Implemented |
| 18 | Notification on Task Assigned | ✅ Implemented |
| 19 | Notification on Task Due within 1 day (Cron) | ✅ Implemented |
| 20 | Notification on Task Completed | ✅ Implemented |
| 21 | In-app notification display with read/unread | ✅ Implemented |
| 22 | File Upload (PDF, JPG, PNG) with 5 MB limit | ✅ Implemented |
| 23 | Frontend + Backend file validation | ✅ Implemented |
| 24 | Completed Tasks Report | ✅ Implemented |
| 25 | Pending Tasks Report | ✅ Implemented |
| 26 | Employee-wise Task Report | ✅ Implemented |
| 27 | Export CSV | ✅ Implemented |
| 28 | Export Excel (.xlsx) | ✅ Implemented |
| 29 | REST API with proper HTTP status codes | ✅ Implemented |
| 30 | Consistent error handling | ✅ Implemented |

### Frontend Requirements

| Requirement | Status |
|---|---|
| React with TypeScript | ✅ |
| Redux Toolkit (5 slices) | ✅ |
| React Router v6 (nested, protected, admin routes) | ✅ |
| Responsive Design (mobile sidebar, responsive grids) | ✅ |
| Form Validation (react-hook-form) | ✅ |
| Loading States | ✅ |
| Error Handling | ✅ |
| Empty States | ✅ |
| Success Messages (react-hot-toast) | ✅ |
| Professional UI (Tailwind CSS, Inter font, icons) | ✅ |

### Backend Requirements

| Requirement | Status |
|---|---|
| Node.js + Express | ✅ |
| JWT Authentication Middleware | ✅ |
| Role-based Authorization Middleware | ✅ |
| Input Validation | ✅ |
| Clean Controller/Route/Service Structure | ✅ |
| Centralized Error Middleware | ✅ |

### Security

| Requirement | Status |
|---|---|
| Password Hashing (bcrypt) | ✅ |
| JWT Verification | ✅ |
| Protected Routes (frontend + backend) | ✅ |
| Role-based Authorization | ✅ |
| Input Validation | ✅ |
| SQL Injection Protection (Prisma ORM) | ✅ |
| XSS Protection (React auto-escaping) | ✅ |
| Proper Error Handling | ✅ |

---

## Bonus Features Implemented

1. **Cron-based due date reminders** — Automatic hourly check for tasks due within 24 hours
2. **Duplicate notification prevention** — 12-hour cooldown to prevent reminder spam
3. **Notification polling** — 30-second interval for near real-time updates
4. **File attachment management** — Old files deleted on update, cleanup on task deletion
5. **Transaction safety** — Employee creation uses Prisma transactions
6. **SEO optimization** — Proper meta tags, title, semantic HTML
7. **Professional typography** — Google Fonts (Inter) integration
8. **Overdue detection** — Visual indicators on dashboard, task lists, and task details

---

## Project Structure

```
FSDT/
├── backend/                    # Express API Server
│   ├── prisma/                 # Schema, migrations, seed
│   ├── src/
│   │   ├── config/             # Database client
│   │   ├── controllers/        # Route handlers (6 controllers)
│   │   ├── middlewares/        # Auth, role, error, upload
│   │   ├── routes/             # API route definitions
│   │   ├── services/           # Business logic (cron, notifications)
│   │   ├── types/              # TypeScript interfaces
│   │   ├── app.ts              # Express configuration
│   │   └── server.ts           # Entry point
│   └── uploads/                # File storage
│
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── api/                # Axios client with interceptors
│   │   ├── components/layout/  # Header, Sidebar, Layout
│   │   ├── pages/              # 11 page components
│   │   ├── routes/             # Protected + Admin route guards
│   │   └── store/slices/       # 5 Redux slices
│   └── index.html
│
├── README.md
└── SUBMISSION.md
```

---

## How to Run

### Prerequisites
- Node.js v18+
- MySQL 8.0+

### Steps

```bash
# 1. Clone and install
cd FSDT
cd backend && npm install
cd ../frontend && npm install

# 2. Configure backend/.env with your MySQL credentials

# 3. Setup database
cd backend
npx prisma migrate dev --name init
npx prisma generate
npm run seed

# 4. Start backend (Terminal 1)
cd backend
npm run dev

# 5. Start frontend (Terminal 2)
cd frontend
npm run dev

# 6. Open http://localhost:5173
```

---

## Default Credentials

### Admin
| Field | Value |
|---|---|
| Email | `admin@example.com` |
| Password | `Admin@123` |

### Employees
| Name | Email | Password |
|---|---|---|
| Sakshi Gadikar | `sakshi@example.com` | `Employee@123` |
| Prajwal Akre | `prajwal@example.com` | `Employee@123` |
| Shreyashi Gadikar | `shreyashi@example.com` | `Employee@123` |

---

## Known Limitations

1. **No automated test suite** — Manual testing was performed for all features
2. **Polling-based notifications** — Uses 30-second interval polling instead of WebSockets
3. **No password reset** — Forgot password flow is not implemented
4. **Single-server file storage** — Uploaded files are stored locally (not cloud storage)

---

## Important Notes

- The **Remember Me** feature uses `localStorage` (persistent) when checked and `sessionStorage` (session-only) when unchecked
- The **cron job** for due date reminders runs hourly and includes duplicate prevention (12-hour cooldown)
- The database seed uses **upsert** operations to prevent duplicate records on re-runs
- All API endpoints return consistent `{ success, message, data }` response format
- File uploads are validated on both frontend (before upload) and backend (multer middleware)
- The backend uses **Prisma transactions** for operations that modify multiple tables (e.g., employee creation creates both User and Employee records)
