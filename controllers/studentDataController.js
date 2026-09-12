const pool = require('../config/db');

async function getAttendance(req, res) {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM attendance WHERE student_id = ? ORDER BY attendance_date DESC',
            [req.params.id]
        );
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to fetch attendance' });
    }
}

async function addAttendance(req, res) {
    try {
        const { attendance_date, status } = req.body;
        if (!attendance_date || !status) {
            return res.status(400).json({ success: false, message: 'attendance_date and status are required' });
        }
        await pool.query(
            'INSERT INTO attendance (student_id, attendance_date, status) VALUES (?, ?, ?)',
            [req.params.id, attendance_date, status]
        );
        req.app.get('io').emit('studentDataUpdated', { student_id: Number(req.params.id) });
        res.status(201).json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to add attendance' });
    }
}

async function getGrades(req, res) {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM grades WHERE student_id = ? ORDER BY test_date DESC',
            [req.params.id]
        );
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to fetch grades' });
    }
}

async function addGrade(req, res) {
    try {
        const { subject, test_date, marks_obtained, max_marks } = req.body;
        if (!subject || !test_date || marks_obtained === undefined) {
            return res.status(400).json({ success: false, message: 'subject, test_date, and marks_obtained are required' });
        }
        await pool.query(
            'INSERT INTO grades (student_id, subject, test_date, marks_obtained, max_marks) VALUES (?, ?, ?, ?, ?)',
            [req.params.id, subject, test_date, marks_obtained, max_marks || 100]
        );
        req.app.get('io').emit('studentDataUpdated', { student_id: Number(req.params.id) });
        res.status(201).json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to add grade' });
    }
}

async function getSubmissions(req, res) {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM submissions WHERE student_id = ? ORDER BY due_date DESC',
            [req.params.id]
        );
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to fetch submissions' });
    }
}

async function addSubmission(req, res) {
    try {
        const { assignment_name, due_date, submitted_date } = req.body;
        if (!assignment_name || !due_date) {
            return res.status(400).json({ success: false, message: 'assignment_name and due_date are required' });
        }
        await pool.query(
            'INSERT INTO submissions (student_id, assignment_name, due_date, submitted_date) VALUES (?, ?, ?, ?)',
            [req.params.id, assignment_name, due_date, submitted_date || null]
        );
        req.app.get('io').emit('studentDataUpdated', { student_id: Number(req.params.id) });
        res.status(201).json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to add submission' });
    }
}

module.exports = {
    getAttendance, addAttendance,
    getGrades, addGrade,
    getSubmissions, addSubmission,
};