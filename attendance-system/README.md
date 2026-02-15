# 📋 Student Attendance Management System — API

A robust REST API for managing student attendance in educational institutions, built with **Express.js** and **MongoDB**. Features JWT authentication, role-based access control, dynamic QR code attendance with geolocation verification, image-based check-in/out, and comprehensive reporting.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **JWT Authentication** | Secure token-based auth with bcrypt password hashing |
| **Role-Based Access** | Three roles — `student`, `teacher`, `admin` — each with scoped permissions |
| **QR + Geolocation** | Dynamic QR sessions with Haversine-based proximity validation |
| **Image Uploads** | Check-in/out selfies via Multer (local) or Cloudinary (cloud) |
| **Attendance Tracking** | Statuses: `present`, `absent`, `late`, `partial` with check-in/out timestamps |
| **Reporting** | Per-course and per-student attendance reports with percentage stats |
| **Input Validation** | Request validation via `express-validator` with custom error messages |
| **Global Error Handler** | Catches Mongoose, Multer, and custom API errors uniformly |

---

## 🏗️ Architecture

```
attendance-system/
├── server.js                   # App entry point
├── package.json
├── .env                        # Environment variables
├── uploads/                    # Local file uploads
└── src/
    ├── config/
    │   ├── db.js               # MongoDB connection
    │   └── cloudinary.js       # Cloudinary config
    ├── controllers/
    │   ├── auth.controller.js
    │   ├── admin.controller.js
    │   ├── teacher.controller.js
    │   ├── student.controller.js
    │   ├── qr.controller.js
    │   └── report.controller.js
    ├── middleware/
    │   ├── auth.js             # JWT verification
    │   ├── role.js             # Role-based guard
    │   ├── upload.js           # Multer file handling
    │   ├── validate.js         # Validation result check
    │   └── errorHandler.js     # Global error handler
    ├── models/
    │   ├── User.js
    │   ├── Course.js
    │   ├── Attendance.js
    │   └── QrSession.js
    ├── routes/
    │   ├── auth.routes.js
    │   ├── admin.routes.js
    │   ├── teacher.routes.js
    │   ├── student.routes.js
    │   └── report.routes.js
    ├── utils/
    │   ├── ApiError.js         # Custom error class
    │   ├── geo.js              # Haversine distance & proximity check
    │   └── helpers.js
    └── validators/
        ├── auth.validator.js
        ├── admin.validator.js
        ├── teacher.validator.js
        ├── student.validator.js
        └── qr.validator.js
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB** (Atlas or local)
- **npm**

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd attendance-system

# Install dependencies
npm install

# Create .env file (see Environment Variables below)
cp .env.example .env

# Start development server
npm run dev

# Start production server
npm start
```

The server runs on `http://localhost:5000` by default. Check the health endpoint at `/health`.

---

## ⚙️ Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

# Cloudinary (optional — for cloud image storage)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Upload
UPLOAD_MODE=local          # 'local' or 'cloudinary'
MAX_FILE_SIZE=5242880      # 5MB in bytes

# QR Attendance
QR_SECRET=your_qr_secret_key_change_in_production
QR_TOKEN_EXPIRY=15         # Token lifetime in seconds
QR_SESSION_DURATION=60     # Session duration in minutes
GEO_DEFAULT_RADIUS=100     # Default geofence radius in meters
```

---

## 📡 API Reference

Base URL: `http://localhost:5000`

### Auth (`/auth`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/auth/register` | Public | Register a new user |
| `POST` | `/auth/login` | Public | Login & receive JWT |
| `GET` | `/auth/me` | Authenticated | Get current user profile |
| `PUT` | `/auth/me` | Authenticated | Update profile (+ profile image upload) |

### Admin (`/admin`) — *Requires `admin` role*

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/admin/users` | Create a user (student/teacher) |
| `GET` | `/admin/users` | List all users |
| `PATCH` | `/admin/users/:id` | Update a user |
| `POST` | `/admin/courses` | Create a course |
| `GET` | `/admin/courses` | List all courses |
| `GET` | `/admin/courses/:id` | Get course details |
| `PATCH` | `/admin/courses/:id` | Update a course |
| `POST` | `/admin/courses/:id/students` | Enroll students into a course |
| `DELETE` | `/admin/courses/:id/students/:studentId` | Remove a student from a course |
| `GET` | `/admin/attendance` | Query attendance records |

### Teacher (`/teacher`) — *Requires `teacher` role*

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/teacher/courses` | List my courses |
| `GET` | `/teacher/courses/:courseId/students` | List students in my course |
| `GET` | `/teacher/courses/:courseId/attendance` | View course attendance |
| `PATCH` | `/teacher/courses/:courseId/attendance/:attendanceId` | Update an attendance record |
| `POST` | `/teacher/qr/start` | Start a QR attendance session |
| `GET` | `/teacher/qr/refresh/:sessionId` | Refresh QR token |
| `POST` | `/teacher/qr/stop/:sessionId` | Stop a QR session |

### Student (`/student`) — *Requires `student` role*

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/student/courses` | List my enrolled courses |
| `POST` | `/student/attendance/check-in` | Check in with image upload |
| `POST` | `/student/attendance/check-out` | Check out with image upload |
| `POST` | `/student/attendance/qr-check-in` | Check in via QR + geolocation |
| `POST` | `/student/attendance/qr-check-out` | Check out via QR + geolocation |
| `GET` | `/student/attendance` | View my attendance history |

### Reports (`/reports`) — *Authenticated*

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/reports/course/:courseId` | Admin, Teacher | Course attendance report |
| `GET` | `/reports/student/:studentId` | Admin, Teacher, Student (own) | Student attendance report |

### Utility

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |

---

## 🗄️ Data Models

### User

| Field | Type | Notes |
|-------|------|-------|
| `name` | String | Required, max 100 chars |
| `email` | String | Required, unique, lowercase |
| `passwordHash` | String | Bcrypt hashed, excluded from queries by default |
| `role` | Enum | `student` · `teacher` · `admin` |
| `profileImageUrl` | String | Optional |
| `phone` | String | Optional |
| `isActive` | Boolean | Default `true` |
| `courses` | ObjectId[] | References to Course |

### Course

| Field | Type | Notes |
|-------|------|-------|
| `name` | String | Required |
| `code` | String | Required, unique, uppercase |
| `teacher` | ObjectId | Ref → User |
| `students` | ObjectId[] | Max 30 students |
| `schedule` | Object | `days[]`, `startTime`, `endTime` |
| `location` | Object | `latitude`, `longitude`, `radius` (meters) |
| `description` | String | Optional |
| `isActive` | Boolean | Default `true` |

### Attendance

| Field | Type | Notes |
|-------|------|-------|
| `course` | ObjectId | Ref → Course |
| `student` | ObjectId | Ref → User |
| `date` | Date | Unique per student+course+day |
| `checkInTime` / `checkOutTime` | Date | Timestamps |
| `checkInImageUrl` / `checkOutImageUrl` | String | Uploaded selfies |
| `status` | Enum | `present` · `absent` · `late` · `partial` |
| `verificationMethod` | Enum | `qr_geo` · `manual` · `image_only` |
| `checkInLocation` / `checkOutLocation` | Object | `latitude`, `longitude` |
| `markedBy` | ObjectId | For manual marking |

### QrSession

| Field | Type | Notes |
|-------|------|-------|
| `course` | ObjectId | Ref → Course |
| `teacher` | ObjectId | Ref → User |
| `token` | String | Auto-rotating QR token |
| `expiresAt` | Date | Token expiry |
| `sessionExpiresAt` | Date | Session expiry (TTL auto-cleanup) |
| `isActive` | Boolean | Default `true` |

---

## 🔐 Authentication & Authorization

1. **JWT tokens** are returned on login and must be sent in the `Authorization: Bearer <token>` header.
2. **Role middleware** restricts endpoints by role (`admin`, `teacher`, `student`).
3. **Scoped access** — Teachers can only manage their own courses; students can only view their own data.

---

## 📍 QR Attendance Flow

```
┌─────────────┐     POST /teacher/qr/start      ┌──────────────┐
│   Teacher    │ ──────────────────────────────▶  │  QR Session  │
│  (Frontend)  │                                  │   Created    │
└─────┬───────┘                                   └──────┬───────┘
      │                                                  │
      │  GET /teacher/qr/refresh/:sessionId              │ token rotates
      │ ◄────────────────────────────────────────────────┘  every 15s
      │
      ▼  Display QR Code
┌─────────────┐     POST /student/attendance/qr-check-in
│   Student    │ ──────────────────────────────▶  Validates:
│  (Scans QR)  │                                  ✓ Token matches
└─────────────┘                                   ✓ Session active
                                                  ✓ Within geofence
                                                  ✓ Student enrolled
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Runtime** | Node.js |
| **Framework** | Express.js 5 |
| **Database** | MongoDB + Mongoose 9 |
| **Auth** | JWT + bcryptjs |
| **Validation** | express-validator |
| **File Upload** | Multer (local) / Cloudinary (cloud) |
| **Logging** | Morgan (dev mode) |

---

## 📜 Scripts

```bash
npm start      # Start production server
npm run dev    # Start with nodemon (hot reload)
```

---

## 📄 License

ISC
