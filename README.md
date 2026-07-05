# Employee Task Management System (ETMS)

A comprehensive full-stack employee task management application built with React, Node.js, Express, Prisma, and MySQL. Features role-based access control, JWT authentication, real-time notifications, file uploads, and exportable reports.

---

## Features

### Authentication & Authorization
- User registration with role selection (Admin / Employee)
- JWT-based authentication with **Remember Me** support
- Protected routes with role-based access guards
- Password validation (min 8 chars, uppercase, lowercase, number)
- Token expiration handling with automatic logout

### Admin Dashboard
- Total Employees, Total Tasks, Completed, Pending, Overdue stats
- Recent assigned tasks overview
- Quick action buttons (assign task, register employee)

### Employee Dashboard
- My Tasks, Completed, Pending, Overdue stats
- Personal recent tasks overview

### Employee Management (Admin Only)
- Full CRUD operations (Add, Edit, Delete)
- Search across name, email, department, designation
- Column sorting (ascending/descending)
- Pagination with page controls

### Task Management
- Complete CRUD with file attachment support
- Priority levels: Low, Medium, High
- Status tracking: Pending, In Progress, Completed
- Date validation (due date cannot precede start date)
- Completed tasks are locked from editing
- Employees can only view and update their own task status
- Admin can view, create, edit, and delete all tasks
- Filters by status, priority, and assigned employee

### Notifications
- Automatic notifications on task assignment
- Due date reminders (tasks due within 24 hours via cron)
- Task completion notifications
- Mark as read / Mark all as read
- Unread badge counter in sidebar and header
- 30-second polling for real-time updates

### File Upload
- Supported formats: PDF, JPG, PNG, JPEG
- Maximum file size: 5 MB
- Frontend and backend validation
- Secure file storage with unique filenames

### Reports (Admin Only)
- Completed Tasks Report
- Pending & In-Progress Tasks Report
- Employee-wise Task Metrics Report
- Export to **CSV** and **Excel (.xlsx)**

---

## Technologies Used

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| TypeScript | Type safety |
| Redux Toolkit | State management |
| React Router v6 | Client-side routing |
| Axios | HTTP client |
| React Hook Form | Form validation |
| Tailwind CSS 3 | Styling framework |
| Lucide React | Icon library |
| React Hot Toast | Notification toasts |
| Vite | Build tool & dev server |

### Backend
| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express | Web framework |
| TypeScript | Type safety |
| Prisma ORM | Database access |
| MySQL | Relational database |
| JSON Web Tokens | Authentication |
| bcryptjs | Password hashing |
| multer | File upload handling |
| ExcelJS | Excel report generation |
| node-cron | Scheduled task reminders |

---

## Folder Structure

```
FSDT/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Database schema
│   │   ├── seed.ts                # Database seeding script
│   │   └── migrations/            # Prisma migrations
│   ├── src/
│   │   ├── config/
│   │   │   └── db.ts              # Prisma client instance
│   │   ├── controllers/
│   │   │   ├── AuthController.ts
│   │   │   ├── DashboardController.ts
│   │   │   ├── EmployeeController.ts
│   │   │   ├── NotificationController.ts
│   │   │   ├── ReportController.ts
│   │   │   └── TaskController.ts
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.ts   # JWT verification
│   │   │   ├── errorMiddleware.ts  # Centralized error handler
│   │   │   ├── roleMiddleware.ts   # Role-based authorization
│   │   │   └── uploadMiddleware.ts # File upload (multer)
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   ├── dashboardRoutes.ts
│   │   │   ├── employeeRoutes.ts
│   │   │   ├── notificationRoutes.ts
│   │   │   ├── reportRoutes.ts
│   │   │   └── taskRoutes.ts
│   │   ├── services/
│   │   │   ├── cronService.ts      # Due date reminder scheduler
│   │   │   └── notificationService.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── app.ts                  # Express app configuration
│   │   └── server.ts              # Server entry point
│   ├── uploads/                    # Uploaded file storage
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── index.ts           # Axios instance with interceptors
│   │   ├── components/
│   │   │   └── layout/
│   │   │       ├── Header.tsx
│   │   │       ├── Layout.tsx
│   │   │       └── Sidebar.tsx
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── EmployeeForm.tsx
│   │   │   ├── EmployeesList.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── MyTasks.tsx
│   │   │   ├── Notifications.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Reports.tsx
│   │   │   ├── TaskDetails.tsx
│   │   │   ├── TaskForm.tsx
│   │   │   └── TaskList.tsx
│   │   ├── routes/
│   │   │   ├── AdminRoute.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── store/
│   │   │   ├── slices/
│   │   │   │   ├── authSlice.ts
│   │   │   │   ├── dashboardSlice.ts
│   │   │   │   ├── employeeSlice.ts
│   │   │   │   ├── notificationSlice.ts
│   │   │   │   └── taskSlice.ts
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── README.md
└── SUBMISSION.md
```

---

## Installation

### Prerequisites

- **Node.js** v18+ and **npm** v9+
- **MySQL** 8.0+ (running locally or remotely)
- **Git** (for cloning)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd FSDT
```

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

---

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
DATABASE_URL="mysql://root:YOUR_MYSQL_PASSWORD@localhost:3306/employee_task_management"
JWT_SECRET="etms_super_secure_jwt_secret_2026_assignment_build_9xA7mPq2LkR8"
JWT_EXPIRES_IN="7d"
CLIENT_URL="http://localhost:5173"
UPLOAD_DIR="uploads"
CRON_ENABLED="true"
```

### Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL="http://localhost:5000/api"
```

---

## Database Setup

### 1. Create the MySQL Database

```sql
CREATE DATABASE employee_task_management;
```

### 2. Run Prisma Migrations

```bash
cd backend
npx prisma migrate dev --name init
```

### 3. Generate Prisma Client

```bash
npx prisma generate
```

### 4. Seed the Database

```bash
npm run seed
```

This creates:
- 1 Admin account
- 3 Employee accounts (Sakshi Gadikar, Prajwal Akre, Shreyashi Gadikar)
- 5 sample tasks (various statuses)
- Sample notifications

---

## Running the Application

### Start Backend

```bash
cd backend
npm run dev
```

Backend runs on: `http://localhost:5000`

### Start Frontend

```bash
cd frontend
npm run dev
```

Frontend runs on: `http://localhost:5173`

### Running Full Project

Open two terminals and run both commands above simultaneously.

---

## Default Credentials

### Admin Account

| Field | Value |
|---|---|
| Email | `admin@example.com` |
| Password | `Admin@123` |

### Employee Accounts

| Employee | Email | Password |
|---|---|---|
| Sakshi Gadikar | `sakshi@example.com` | `Employee@123` |
| Prajwal Akre | `prajwal@example.com` | `Employee@123` |
| Shreyashi Gadikar | `shreyashi@example.com` | `Employee@123` |

---

## API Documentation

### Authentication

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user | No |
| `POST` | `/api/auth/login` | Login user | No |
| `GET` | `/api/auth/me` | Get current user profile | Yes |

#### POST `/api/auth/register`

**Request Body:**
```json
{
  "fullName": "Jane Doe",
  "email": "jane@company.com",
  "password": "Password@123",
  "confirmPassword": "Password@123",
  "role": "EMPLOYEE",
  "department": "Engineering",
  "designation": "Developer"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "fullName": "Jane Doe",
    "email": "jane@company.com",
    "role": "EMPLOYEE"
  }
}
```

#### POST `/api/auth/login`

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "Admin@123",
  "rememberMe": true
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "fullName": "System Administrator",
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

---

### Employees (Admin Only)

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `GET` | `/api/employees` | List employees (paginated) | Yes (Admin) |
| `GET` | `/api/employees/:id` | Get employee by ID | Yes (Admin) |
| `POST` | `/api/employees` | Create employee | Yes (Admin) |
| `PUT` | `/api/employees/:id` | Update employee | Yes (Admin) |
| `DELETE` | `/api/employees/:id` | Delete employee + user | Yes (Admin) |

**Query Parameters (GET /api/employees):**
- `page` (number) — Default: 1
- `limit` (number) — Default: 10
- `search` (string) — Search name, email, department, designation
- `sortBy` (string) — name, email, department, designation, createdAt
- `sortOrder` (string) — asc / desc

---

### Tasks

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `GET` | `/api/tasks` | List tasks (filtered by role) | Yes |
| `GET` | `/api/tasks/:id` | Get task details | Yes |
| `POST` | `/api/tasks` | Create task (multipart/form-data) | Yes (Admin) |
| `PUT` | `/api/tasks/:id` | Update task | Yes |
| `DELETE` | `/api/tasks/:id` | Delete task | Yes (Admin) |

**Query Parameters (GET /api/tasks):**
- `page`, `limit`, `search`, `status`, `priority`, `sortBy`, `sortOrder`, `assignedEmployeeId`

**Note:** Employees can only update task `status`. Completed tasks cannot be edited.

---

### Dashboard

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `GET` | `/api/dashboard/stats` | Get role-specific dashboard stats | Yes |

---

### Notifications

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `GET` | `/api/notifications` | Get all user notifications | Yes |
| `PATCH` | `/api/notifications/:id/read` | Mark single notification as read | Yes |
| `PATCH` | `/api/notifications/read-all` | Mark all notifications as read | Yes |

---

### Reports (Admin Only)

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `GET` | `/api/reports/completed` | Completed tasks report | Yes (Admin) |
| `GET` | `/api/reports/pending` | Pending/In-progress tasks report | Yes (Admin) |
| `GET` | `/api/reports/employee-wise` | Employee-wise task metrics | Yes (Admin) |

**Query Parameters:**
- `format` — `json` (default), `csv`, `excel`

---

## Screenshots

> Screenshots can be added here after deployment.

---

## Reports

The system generates three types of reports:

1. **Completed Tasks Report** — All tasks with COMPLETED status, including employee details
2. **Pending Tasks Report** — All PENDING and IN_PROGRESS tasks sorted by due date
3. **Employee-wise Report** — Per-employee metrics: total, pending, in-progress, completed, overdue

All reports can be exported as **CSV** or **Excel (.xlsx)** files.

---

## Notifications

The notification system covers three trigger events:

1. **Task Assigned** — Employee receives notification when a new task is assigned
2. **Task Due Reminder** — Automated cron job (runs hourly) notifies employees of tasks due within 24 hours
3. **Task Completed** — Admin receives notification when an employee marks a task as completed

---

## File Upload

- **Allowed formats:** PDF, PNG, JPG, JPEG
- **Maximum file size:** 5 MB
- **Validation:** Both frontend (before upload) and backend (multer middleware)
- **Storage:** Files are saved to the `uploads/` directory with unique filenames

---

## Future Improvements

- WebSocket-based real-time notifications (replacing polling)
- Password reset / forgot password flow
- User profile editing
- Task comments and activity log
- Advanced analytics dashboard with charts
- Email notifications for task assignments
- Bulk task operations (assign, delete)
- Dark mode toggle
- Unit and integration test suite
- Docker containerization
- CI/CD pipeline
