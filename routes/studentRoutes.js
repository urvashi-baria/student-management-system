// routes/studentRoutes.js
const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const { verifyCsrfToken } = require('../middleware/csrfMiddleware');
const {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent,
} = require('../controllers/studentController');

router.use(verifyToken); // every route below requires login

router.get('/', getAllStudents);
router.get('/:id', getStudentById);
router.post('/', verifyCsrfToken, createStudent);
router.put('/:id', verifyCsrfToken, updateStudent);
router.delete('/:id', verifyCsrfToken, requireRole('admin'), deleteStudent);

module.exports = router;
