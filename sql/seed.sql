-- ===================================================
-- Seed data
-- Default login -> email: admin@example.com | password: admin123
-- (hash below corresponds to "admin123" using bcrypt, generated separately)
-- ===================================================

INSERT INTO users (name, email, password_hash, role) VALUES
('Admin User', 'admin@example.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8Q9x6c7lBOP.Y6cldGiUFrqOhE7NBK', 'admin');
-- NOTE: this hash is a placeholder. Run `node scripts/hashPassword.js admin123`
-- (included below) to generate a real one for your machine and replace it,
-- OR just register a new account via the /register page — easier.

INSERT INTO students (name, email, phone, course, enrollment_date, created_by) VALUES
('Aarav Sharma', 'aarav@example.com', '9990001111', 'B.Tech CSE', '2024-01-10', 1),
('Priya Verma',  'priya@example.com', '9990002222', 'B.Tech CSE', '2024-01-10', 1),
('Rohan Gupta',  'rohan@example.com', '9990003333', 'B.Tech CSE', '2024-01-10', 1);

INSERT INTO attendance (student_id, attendance_date, status) VALUES
(1,'2026-08-01','present'),(1,'2026-08-02','present'),(1,'2026-08-03','present'),
(1,'2026-08-04','absent'), (1,'2026-08-05','present'),

(2,'2026-08-01','present'),(2,'2026-08-02','present'),(2,'2026-08-03','present'),
(2,'2026-08-04','present'),(2,'2026-08-05','present'),

(3,'2026-08-01','absent'), (3,'2026-08-02','absent'), (3,'2026-08-03','present'),
(3,'2026-08-04','absent'), (3,'2026-08-05','absent');

INSERT INTO grades (student_id, subject, test_date, marks_obtained, max_marks) VALUES
(1,'Math','2026-06-01',85,100),(1,'Math','2026-07-01',88,100),(1,'Math','2026-08-01',90,100),
(2,'Math','2026-06-01',90,100),(2,'Math','2026-07-01',75,100),(2,'Math','2026-08-01',58,100),
(3,'Math','2026-06-01',60,100),(3,'Math','2026-07-01',50,100),(3,'Math','2026-08-01',38,100);

INSERT INTO submissions (student_id, assignment_name, due_date, submitted_date) VALUES
(1,'Assignment 1','2026-07-01','2026-07-01'),
(1,'Assignment 2','2026-07-15','2026-07-14'),
(2,'Assignment 1','2026-07-01','2026-07-02'),
(2,'Assignment 2','2026-07-15','2026-07-15'),
(3,'Assignment 1','2026-07-01', NULL),
(3,'Assignment 2','2026-07-15','2026-07-20');
