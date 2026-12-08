# Student Management System

A complete full-stack Student Management System built with **Node.js, Express, MySQL, EJS,
JWT auth, and Socket.io** — including an **At-Risk Student Predictor** as the standout feature.

## Features

- 🔐 **Authentication** — bcrypt passwords, JWTs in HttpOnly SameSite cookies, and CSRF protection for writes
- 👤 **Student CRUD** — register, view, edit, delete student profiles
- 🛡️ **Role permissions** — public registrations create teacher accounts; only admins can delete students
- 🔌 **RESTful API** — full JSON API under `/api/students` for all CRUD operations
- ⚡ **Real-time updates** — Socket.io broadcasts live changes to every connected dashboard
  (create/update/delete a student and every open browser tab updates instantly, no refresh)
- 🎯 **At-Risk Predictor** — a weighted score combining attendance %, grade trend (via SQL
  `LAG()` window function), and late/missing submissions — ranks students by risk instead of
  a single pass/fail filter, so it catches students who look fine on one metric but are
  declining overall (e.g. perfect attendance + crashing grades)

## Tech Stack

| Layer      | Technology |
|------------|-----------|
| Backend    | Node.js, Express.js |
| Database   | MySQL |
| Views      | EJS (server-rendered) |
| Auth       | JWT + bcrypt + HttpOnly cookies + CSRF tokens |
| Real-time  | Socket.io |
| Frontend   | Vanilla JS + fetch API (no framework needed) |

## Project Structure

```
student-management-system/
├── server.js                  # Entry point - Express + Socket.io setup
├── config/db.js                # MySQL connection pool
├── controllers/                # Business logic
│   ├── authController.js
│   ├── studentController.js
│   └── riskController.js
├── middleware/authMiddleware.js # JWT verification
├── routes/                     # Route definitions
│   ├── authRoutes.js
│   ├── studentRoutes.js
│   ├── riskRoutes.js
│   └── pageRoutes.js
├── services/                   # Risk scoring logic (reusable, testable)
│   ├── riskData.js
│   └── riskScore.js
├── views/                      # EJS templates
│   ├── login.ejs / register.ejs
│   ├── dashboard.ejs
│   ├── students.ejs / student-form.ejs / student-profile.ejs
│   ├── risk.ejs
│   └── partials/navbar.ejs
├── public/                     # Static assets
│   ├── css/style.css
│   └── js/students.js, risk.js
├── sql/
│   ├── schema.sql
│   └── seed.sql
└── scripts/hashPassword.js     # Helper to generate bcrypt hashes
```

## Setup Instructions

### 1. Install dependencies
```bash
cd student-management-system
npm install
```

### 2. Set up the database
Create a MySQL database, then run:
```bash
mysql -u root -p student_management < sql/schema.sql
```

### 3. Configure environment variables
```bash
cp .env.example .env
```
Edit `.env` with your MySQL credentials and a random JWT secret.

### 4. Create your first account
Start the server and register through the UI (easiest path):
```bash
npm start
```
Then open `http://localhost:3000/register` and create an account.
Public registration always creates a teacher account. Teachers can view, create, and update
student and academic records; only admins can delete students. Provision admin accounts through
a trusted database seed or bootstrap process.

Alternatively, seed sample data (3 demo students with different risk patterns) by running
`sql/seed.sql` — but first generate a real password hash for the admin user:
```bash
node scripts/hashPassword.js admin123
```
Paste the printed hash into `sql/seed.sql` in place of the placeholder, then run:
```bash
mysql -u root -p student_management < sql/seed.sql
```
Login with `admin@example.com` / `admin123`.

### 5. Run the app
```bash
npm start
```
Visit `http://localhost:3000`.

## How the At-Risk Predictor Works

Instead of a single filter like `WHERE attendance < 75`, three signals are combined into one
score (0–100):

| Factor | Weight | What it measures |
|---|---|---|
| Attendance | 40% | % present in the last 30 days |
| Grade trend | 40% | Change vs. the student's previous test (via SQL `LAG()`) |
| Submissions | 20% | Ratio of late/missing assignments |

This is plain weighted arithmetic — **no machine learning** — which makes it easy to explain
and defend in a viva, while still demonstrating real problem-solving beyond basic CRUD. The
key example to mention: a student with **100% attendance but a sharp grade drop** is missed
entirely by a simple attendance filter, but is correctly flagged as Medium/High risk here
because the grade-trend signal catches it.

## Possible Extensions (future scope)

- Email/SMS alerts (Nodemailer) when a student crosses into "High" risk
- Charts (Chart.js) showing each student's attendance/grade trend over time
- More granular role-based permissions
- Swap the hand-tuned formula for a trained ML model (logistic regression) once you have
  historical outcome data (did the flagged students actually struggle later?)
