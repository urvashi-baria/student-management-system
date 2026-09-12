// controllers/studentController.js
const pool = require('../config/db');

// GET /api/students
async function getAllStudents(req, res) {
    try {
        const [rows] = await pool.query('SELECT * FROM students ORDER BY created_at DESC');
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to fetch students' });
    }
}

// GET /api/students/:id
async function getStudentById(req, res) {
    try {
        const [rows] = await pool.query('SELECT * FROM students WHERE student_id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }
        res.json({ success: true, data: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to fetch student' });
    }
}

// POST /api/students
async function createStudent(req, res) {
    try {
        const { name, email, phone, course, enrollment_date } = req.body;
        if (!name || !email || !enrollment_date) {
            return res.status(400).json({ success: false, message: 'name, email, and enrollment_date are required' });
        }

        const [result] = await pool.query(
            'INSERT INTO students (name, email, phone, course, enrollment_date, created_by) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, phone || null, course || null, enrollment_date, req.user?.user_id || null]
        );

        const newStudent = { student_id: result.insertId, name, email, phone, course, enrollment_date };

        // Real-time: notify all connected dashboards
        req.app.get('io').emit('studentCreated', newStudent);

        res.status(201).json({ success: true, data: newStudent });
    } catch (err) {
        console.error(err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'A student with this email already exists' });
        }
        res.status(500).json({ success: false, message: 'Failed to create student' });
    }
}

// PUT /api/students/:id
async function updateStudent(req, res) {
    try {
        const { name, email, phone, course, enrollment_date } = req.body;
        const [result] = await pool.query(
            `UPDATE students SET name = ?, email = ?, phone = ?, course = ?, enrollment_date = ?
             WHERE student_id = ?`,
            [name, email, phone, course, enrollment_date, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        const updatedStudent = { student_id: Number(req.params.id), name, email, phone, course, enrollment_date };
        req.app.get('io').emit('studentUpdated', updatedStudent);

        res.json({ success: true, data: updatedStudent });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to update student' });
    }
}

// DELETE /api/students/:id
async function deleteStudent(req, res) {
    try {
        const [result] = await pool.query('DELETE FROM students WHERE student_id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        req.app.get('io').emit('studentDeleted', { student_id: Number(req.params.id) });

        res.json({ success: true, message: 'Student deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to delete student' });
    }
}

module.exports = {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent,
};
