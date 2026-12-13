# EduSphere — Student Management Portal (MERN Stack)

##screenshots

<img width="1848" height="843" alt="Screenshot 2026-12-13 211416" src="https://github.com/user-attachments/assets/b295cbf5-15f4-4715-be97-69d53828b7c7" />
<img width="1873" height="812" alt="Screenshot 2026-12-13 211603" src="https://github.com/user-attachments/assets/eea64d01-3283-4cdc-8f73-f1154d753b0b" />
<img width="1897" height="837" alt="Screenshot 2026-12-13 211833" src="https://github.com/user-attachments/assets/afb770f0-9aa9-4287-ae1b-37cf7b22d437" />
<img width="1884" height="822" alt="Screenshot 2026-12-13 211742" src="https://github.com/user-attachments/assets/5ad139ec-a60f-433d-898e-65d8d2e6e0f5" />
<img width="1877" height="820" alt="Screenshot 2026-12-13 211724" src="https://github.com/user-attachments/assets/c4453d0f-a60e-4fab-bf37-8f397594cf49" />
<img width="1897" height="829" alt="Screenshot 2026-12-13 211552" src="https://github.com/user-attachments/assets/546c1227-a365-4409-843e-7730963e7824" />
<img width="1901" height="814" alt="Screenshot 2026-12-13 211533" src="https://github.com/user-attachments/assets/95506ff1-4c93-4f3f-83b8-56cd7684ffe9" />
<img width="1888" height="833" alt="Screenshot 2026-12-13 211433" src="https://github.com/user-attachments/assets/887e187f-436e-4347-a55e-c17033c39535" />
<img width="1848" height="843" alt="Screenshot 2026-12-13 211416" src="https://github.com/user-attachments/assets/ffe11655-2411-4087-be65-2715bed949d5" />
<img width="1884" height="841" alt="Screenshot 2026-12-13 211522" src="https://github.com/user-attachments/assets/8c7832a4-84f0-4129-bd69-57135eb87f03" />











A full-stack **Student Management Portal** built with **MongoDB, Express.js, React, and Node.js**, featuring role-based access control, academic analytics, student profiles, attendance tracking, grade/GPA calculation, fee ledgers, and campus announcements.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, React Router v7, Vite, Lucide Icons, Custom `App.css` (Light & Dark Theme) |
| **Backend** | Node.js, Express.js, REST API |
| **Database** | MongoDB Atlas / Mongoose ODM |
| **Auth & Security** | JSON Web Tokens (JWT), `bcryptjs` password hashing, role-based middleware |

---

## Core Modules & Features

- **Role-Based Authentication (`JWT`):** Separate workflows for **Admin**, **Faculty**, and **Student** accounts, plus one-click demo login (`Demo@123`).
- **Academic Dashboard:** Live KPI cards (total students, active courses, attendance rate, fee collections), enrollment by course bar chart, student status breakdown, `< 75%` attendance alerts, and recent notices.
- **Student Directory:** Instant search (name, ID, email), multi-filter (Course, Year, Status), pagination, CSV export, and Add/Edit/Delete student modal.
- **Rich Student Profile (`/students/:id`):** Tabbed profile covering Personal & Guardian details, Attendance log, Exam Results, Fee Ledger, Printable Profile, and Printable Digital Student ID Card.
- **Courses & Curriculum:** Manage degree programs, annual fees, subject credits, and live enrolled counts.
- **Attendance Management:** Bulk class attendance marking by course, subject, and date (`present` / `late` / `absent`), plus student attendance reports with `< 75%` at-risk flags.
- **Grades & Exam Results:** Publish marks with automatic percentage, letter grade (`A+`–`F`), and GPA calculation + printable report cards.
- **Fee Management:** Create semester invoices, record full or partial payments, and generate printable payment receipts.
- **Campus Notices:** Pinned announcements, category tags (`Academic`, `Exam`, `Event`, `Urgent`), and audience targeting.

---

## Project Structure

```text
student-management-portal/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/             # Fetch wrapper with JWT header
│   │   ├── components/      # Layout, Modal, StatusBadge, Toast
│   │   ├── context/         # AuthContext, ThemeContext
│   │   ├── pages/           # Login, Dashboard, Students, StudentProfile, Courses, Attendance, Results, Fees, Notices
│   │   └── App.css          # Theme variables, responsive layout & print styles
│   └── vite.config.js       # /api proxy to backend
├── server/                  # Express + Mongoose backend
│   ├── src/
│   │   ├── config/db.js     # MongoDB Atlas connection (+ optional in-memory fallback)
│   │   ├── middleware/      # verifyJWT, requireRole, errorHandler
│   │   ├── models/          # User, Student, Course, Attendance, Result, Fee, Notice
│   │   ├── routes/          # Modular REST API routes
│   │   └── utils/           # Grade/GPA calculator & database seeder
│   ├── tests/api.test.js    # Integration tests (node:test)
│   └── .env.example         # Environment variable template
└── package.json
```

---

## Key API Endpoints

| Resource | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me` |
| **Dashboard** | `GET /api/dashboard/stats` |
| **Students** | `GET /api/students`, `GET /api/students/:id`, `POST /api/students`, `PUT /api/students/:id`, `DELETE /api/students/:id` |
| **Courses** | `GET /api/courses`, `POST /api/courses`, `PUT /api/courses/:id`, `DELETE /api/courses/:id` |
| **Attendance** | `GET /api/attendance`, `GET /api/attendance/report`, `POST /api/attendance/bulk` |
| **Results** | `GET /api/results`, `POST /api/results`, `DELETE /api/results/:id` |
| **Fees** | `GET /api/fees`, `POST /api/fees`, `POST /api/fees/:id/pay` |
| **Notices** | `GET /api/notices`, `POST /api/notices`, `PATCH /api/notices/:id/pin`, `DELETE /api/notices/:id` |

---

## Local Setup & Running

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```
2. **Configure environment variables:**
   Copy `server/.env.example` to `server/.env` and set your MongoDB Atlas URI:
   ```env
   PORT=5001
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/student_portal?retryWrites=true&w=majority
   ALLOW_MEMORY_DB_FALLBACK=false
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ```
3. **Run Backend & Frontend:**
   - **Backend:** `cd server && node src/index.js` (`http://localhost:5001`)
   - **Frontend:** `cd client && npm run dev` (`http://localhost:5173`)
   - Or run both from root: `npm run dev`

---

## Demo Credentials (Password: `Demo@123`)

| Role | Email | Access Level |
| :--- | :--- | :--- |
| **Admin** | `admin@campus.edu` | Full CRUD across students, courses, attendance, results, fees, and notices |
| **Faculty** | `faculty@campus.edu` | Manage students, mark class attendance, publish grades, post notices |
| **Student** | `student@campus.edu` | View personal profile, attendance, exam results, fee receipts, and notices |
