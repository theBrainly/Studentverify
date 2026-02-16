# 📋 StudentVerify — Smart Verification Management System

A full-stack attendance management platform combining a **Node.js REST API** with a native **Android app** built in Kotlin + Jetpack Compose. Features dynamic QR code attendance, geolocation-based verification, camera selfie check-ins, and role-based dashboards for students, teachers, and admins.

---

## 🎯 Overview

StudentVerify digitizes classroom attendance using multiple verification layers:

```
┌──────────────┐       REST API       ┌──────────────────┐
│   Android    │ ◄──────────────────► │   Express.js     │
│  (Kotlin +   │   JWT Auth + JSON    │   Backend API    │
│   Compose)   │                      │                  │
└──────┬───────┘                      └────────┬─────────┘
       │                                       │
  Camera · QR · GPS                      MongoDB Atlas
```

| Verification Method | How It Works |
|---|---|
| **QR + Geolocation** | Teacher generates rotating QR codes → Student scans + GPS validates proximity |
| **Image Check-in** | Student uploads selfie at check-in/check-out for visual verification |
| **Manual Marking** | Teacher or admin manually marks attendance |

---

## 🏗️ Project Structure

```
studentManagment/
├── attendance-system/          # 🖥️  Backend — Node.js + Express + MongoDB
│   ├── server.js               # Entry point
│   ├── src/
│   │   ├── config/             # DB connection, Cloudinary, env validation
│   │   ├── controllers/        # Business logic (auth, admin, teacher, student, qr, report)
│   │   ├── middleware/         # Auth, RBAC, upload, rate limit, security headers
│   │   ├── models/             # Mongoose schemas (User, Course, Attendance, QrSession)
│   │   ├── routes/             # Route definitions
│   │   ├── validators/         # express-validator rules
│   │   ├── constants/          # Centralized enums and config values
│   │   ├── utils/              # Helpers, API errors, geo, response formatters
│   │   └── jobs/               # Scheduled tasks (auto-absence marking)
│   └── uploads/                # Local file storage
│
└── attendance-app/             # 📱 Android — Kotlin + Jetpack Compose
    └── app/src/main/java/com/attendanceapp/
        ├── core/               # Network layer (Retrofit, OkHttp, token management)
        ├── data/
        │   ├── api/            # API interfaces (Auth, Admin, Teacher, Student, Report)
        │   ├── model/          # Data classes (User, Course, Attendance, Report)
        │   └── repository/     # Repository pattern (Auth, Admin, Teacher, Student)
        └── ui/
            ├── auth/           # Login, Register, Profile screens
            ├── student/        # Dashboard, Courses, QR Scanner, Check-in, Reports
            ├── teacher/        # Dashboard, QR Session, Course Attendance
            ├── admin/          # Dashboard, User/Course Management, Reports
            ├── components/     # Shared UI components
            ├── navigation/     # Compose Navigation (AppNavGraph, Routes)
            └── theme/          # Material 3 theme (Color, Typography)
```

---

## ✨ Features

### 👨‍🎓 Student
- View enrolled courses and schedules
- Check in / check out with **camera selfie**
- Scan **dynamic QR code** with geolocation verification
- View personal attendance history and statistics

### 👩‍🏫 Teacher
- View assigned courses and student rosters
- **Generate rotating QR codes** for attendance sessions (15s rotation)
- View and manually edit attendance records per course
- Start/stop/refresh QR attendance sessions

### 🛡️ Admin
- Create and manage users (students, teachers)
- Create courses, assign teachers, enroll/remove students
- Query attendance records across all courses
- Generate per-course and per-student reports

---

## 🛠️ Tech Stack

### Backend (`attendance-system/`)

| Layer | Technology |
|---|---|
| **Runtime** | Node.js |
| **Framework** | Express.js 5 |
| **Database** | MongoDB + Mongoose 9 |
| **Auth** | JWT + bcryptjs |
| **Validation** | express-validator |
| **File Upload** | Multer (local) / Cloudinary (cloud) |
| **Security** | Custom security headers, rate limiting, request tracing |
| **Logging** | Morgan (dev mode) |
| **Jobs** | Auto-absence scheduler (setInterval-based) |

### Android App (`attendance-app/`)

| Layer | Technology |
|---|---|
| **Language** | Kotlin |
| **UI** | Jetpack Compose + Material 3 |
| **Architecture** | MVVM + Repository Pattern |
| **DI** | Hilt (Dagger) |
| **Networking** | Retrofit + OkHttp + Moshi |
| **Camera** | CameraX |
| **QR Scanning** | ML Kit Barcode |
| **QR Generation** | ZXing Core |
| **Navigation** | Compose Navigation |
| **Local Storage** | DataStore Preferences |
| **Image Loading** | Coil |
| **Async** | Kotlin Coroutines |
| **Min SDK** | 26 (Android 8.0) · Target SDK 35 |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18 and **npm**
- **MongoDB** (Atlas or local instance)
- **Android Studio** Hedgehog+ (for the Android app)
- **JDK 17**

---

### Backend Setup

```bash
# Navigate to backend
cd attendance-system

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, etc.

# Start development server (with hot reload)
npm run dev

# Or start production server
npm start
```

The API runs on `http://localhost:5000` by default. Verify at `GET /health`.

#### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `JWT_SECRET` | ✅ | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | — | Token expiry (default: `7d`) |
| `PORT` | — | Server port (default: `5000`) |
| `NODE_ENV` | — | `development` or `production` |
| `UPLOAD_MODE` | — | `local` or `cloudinary` |
| `QR_SECRET` | — | Secret for QR token generation |
| `QR_TOKEN_EXPIRY` | — | QR token lifetime in seconds (default: `15`) |
| `QR_SESSION_DURATION` | — | QR session duration in minutes (default: `60`) |
| `GEO_DEFAULT_RADIUS` | — | Geofence radius in meters (default: `100`) |

See [`.env.example`](attendance-system/.env.example) for all options.

---

### Android App Setup

1. Open `attendance-app/` in **Android Studio**
2. Sync Gradle dependencies
3. Update the API base URL in `core/network/ApiConstants.kt` to point to your backend
4. Run on emulator or physical device (min SDK 26)

#### Required Permissions

| Permission | Purpose |
|---|---|
| `INTERNET` | API communication |
| `CAMERA` | Selfie check-in + QR scanning |
| `ACCESS_FINE_LOCATION` | Geofence verification |
| `ACCESS_COARSE_LOCATION` | Geofence fallback |

---

## 📡 API Reference

Base URL: `http://localhost:5000`

### Auth (`/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a new user |
| `POST` | `/auth/login` | Public | Login & receive JWT |
| `GET` | `/auth/me` | Auth | Get current user profile |
| `PUT` | `/auth/me` | Auth | Update profile (+ image upload) |

### Admin (`/admin`) — Admin only

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/admin/users` | Create a user |
| `GET` | `/admin/users` | List all users |
| `PATCH` | `/admin/users/:id` | Update a user |
| `POST` | `/admin/courses` | Create a course |
| `GET` | `/admin/courses` | List all courses |
| `GET` | `/admin/courses/:id` | Get course details |
| `PATCH` | `/admin/courses/:id` | Update a course |
| `POST` | `/admin/courses/:id/students` | Enroll students |
| `DELETE` | `/admin/courses/:id/students/:studentId` | Remove student |
| `GET` | `/admin/attendance` | Query attendance |

### Teacher (`/teacher`) — Teacher only

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/teacher/courses` | List my courses |
| `GET` | `/teacher/courses/:courseId/students` | List course students |
| `GET` | `/teacher/courses/:courseId/attendance` | View attendance |
| `PATCH` | `/teacher/courses/:courseId/attendance/:id` | Update record |
| `POST` | `/teacher/qr/start` | Start QR session |
| `GET` | `/teacher/qr/refresh/:sessionId` | Refresh QR token |
| `POST` | `/teacher/qr/stop/:sessionId` | Stop QR session |

### Student (`/student`) — Student only

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/student/courses` | List enrolled courses |
| `POST` | `/student/attendance/check-in` | Image check-in |
| `POST` | `/student/attendance/check-out` | Image check-out |
| `POST` | `/student/attendance/qr-check-in` | QR + geo check-in |
| `POST` | `/student/attendance/qr-check-out` | QR + geo check-out |
| `GET` | `/student/attendance` | Attendance history |

### Reports (`/reports`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/reports/course/:courseId` | Admin, Teacher | Course report |
| `GET` | `/reports/student/:studentId` | Admin, Teacher, Self | Student report |

### Utility

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check (uptime, environment) |

---

## 📍 QR Attendance Flow

```
┌──────────────┐     POST /teacher/qr/start       ┌───────────────┐
│   Teacher     │ ──────────────────────────────►  │  QR Session   │
│  (App/Web)    │                                   │   Created     │
└──────┬───────┘                                    └──────┬────────┘
       │                                                   │
       │  GET /teacher/qr/refresh/:sessionId               │ Token rotates
       │ ◄─────────────────────────────────────────────────┘  every 15s
       │
       ▼  Display QR Code on Screen
┌──────────────┐     POST /student/attendance/qr-check-in
│   Student     │ ──────────────────────────────►   Server validates:
│ (Scans QR     │                                   ✓ Token matches active session
│  via CameraX) │                                   ✓ Session not expired
└──────────────┘                                    ✓ Student within geofence (Haversine)
                                                    ✓ Student enrolled in course
                                                    ✓ Within class schedule window
```

---

## 🗄️ Data Models

### User
| Field | Type | Notes |
|---|---|---|
| `name` | String | Max 100 chars |
| `email` | String | Unique, lowercase |
| `passwordHash` | String | Bcrypt hashed, excluded from queries |
| `role` | Enum | `student` · `teacher` · `admin` |
| `profileImageUrl` | String | Optional |
| `phone` | String | Optional |
| `isActive` | Boolean | Default `true` |
| `courses` | ObjectId[] | Enrolled/assigned courses |

### Course
| Field | Type | Notes |
|---|---|---|
| `name` / `code` | String | Code is unique + uppercase |
| `teacher` | ObjectId | Assigned teacher |
| `students` | ObjectId[] | Max 30 students |
| `schedule` | Object | `days[]`, `startTime`, `endTime` |
| `location` | Object | `latitude`, `longitude`, `radius` (meters) |

### Attendance
| Field | Type | Notes |
|---|---|---|
| `course` / `student` | ObjectId | Compound unique with `date` |
| `date` | Date | One record per student per course per day |
| `status` | Enum | `present` · `absent` · `late` · `partial` |
| `verificationMethod` | Enum | `qr_geo` · `manual` · `image_only` |
| `checkInTime` / `checkOutTime` | Date | Timestamps |
| `checkInImageUrl` / `checkOutImageUrl` | String | Selfie URLs |
| `checkInLocation` / `checkOutLocation` | Object | GPS coordinates |

### QrSession
| Field | Type | Notes |
|---|---|---|
| `course` / `teacher` | ObjectId | References |
| `token` | String | Rotating QR token |
| `expiresAt` | Date | Token-level expiry |
| `sessionExpiresAt` | Date | Session-level expiry (TTL auto-cleanup) |
| `isActive` | Boolean | Active toggle |

---

## 🔐 Security

- **JWT Authentication** — Tokens returned on login, sent via `Authorization: Bearer <token>`
- **Role-Based Access Control** — Middleware guards endpoints by role
- **Scoped Data Access** — Teachers see only their courses; students see only their data
- **Security Headers** — `X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, `Referrer-Policy`
- **Rate Limiting** — 100 requests per 15 minutes per IP
- **Request Tracing** — Unique `X-Request-Id` on every request
- **Env Validation** — Server fails fast if critical environment variables are missing
- **Password Hashing** — bcrypt with 12 salt rounds

---

## 📜 Scripts

### Backend
```bash
npm start       # Production server
npm run dev     # Development with hot reload (nodemon)
```

### Android
```bash
./gradlew assembleDebug     # Build debug APK
./gradlew assembleRelease   # Build release APK
```

---

## 🤝 Contributing

See [CONTRIBUTING.md](attendance-system/CONTRIBUTING.md) for guidelines.

---

## 📄 License

ISC
