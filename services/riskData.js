// services/riskData.js
const pool = require('../config/db');

async function getAttendancePercentages() {
    const [rows] = await pool.query(`
        SELECT
            student_id,
            ROUND(100.0 * SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) / COUNT(*), 2) AS attendance_percent
        FROM attendance
        WHERE attendance_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY student_id
    `);
    const map = {};
    rows.forEach(r => { map[r.student_id] = Number(r.attendance_percent); });
    return map;
}

async function getGradeTrends() {
    const [rows] = await pool.query(`
        SELECT
            student_id,
            subject,
            test_date,
            marks_obtained,
            max_marks,
            LAG(marks_obtained) OVER (
                PARTITION BY student_id, subject
                ORDER BY test_date
            ) AS previous_marks,
            LAG(max_marks) OVER (
                PARTITION BY student_id, subject
                ORDER BY test_date
            ) AS previous_max_marks
        FROM grades
        ORDER BY student_id, subject, test_date
    `);

    const map = {};
    rows.forEach(r => {
        const marks = Number(r.marks_obtained);
        const maxMarks = Number(r.max_marks);
        const previousMarks = Number(r.previous_marks);
        const previousMaxMarks = Number(r.previous_max_marks);
        if (r.previous_marks === null || r.previous_max_marks === null ||
            !Number.isFinite(marks) || !Number.isFinite(previousMarks) ||
            !Number.isFinite(maxMarks) || maxMarks <= 0 ||
            !Number.isFinite(previousMaxMarks) || previousMaxMarks <= 0) {
            return;
        }

        const change = Number(((marks / maxMarks - previousMarks / previousMaxMarks) * 100).toFixed(2));
        if (!map[r.student_id]) map[r.student_id] = [];
        const idx = map[r.student_id].findIndex(e => e.subject === r.subject);
        if (idx >= 0) map[r.student_id][idx] = { subject: r.subject, change };
        else map[r.student_id].push({ subject: r.subject, change });
    });
    return map;
}

async function getSubmissionStats() {
    const [rows] = await pool.query(`
        SELECT
            student_id,
            COUNT(*) AS total_assignments,
            SUM(CASE
                    WHEN submitted_date IS NULL THEN 1
                    WHEN submitted_date > due_date THEN 1
                    ELSE 0
                END) AS late_or_missing
        FROM submissions
        WHERE due_date < CURDATE()
        GROUP BY student_id
    `);
    const map = {};
    rows.forEach(r => {
        map[r.student_id] = { total: r.total_assignments, lateOrMissing: r.late_or_missing };
    });
    return map;
}

module.exports = { getAttendancePercentages, getGradeTrends, getSubmissionStats };
