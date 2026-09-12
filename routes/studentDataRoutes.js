const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const {
    getAttendance, addAttendance,
    getGrades, addGrade,
    getSubmissions, addSubmission,
} = require('../controllers/studentDataController');

router.use(verifyToken);

router.get('/:id/attendance', getAttendance);
router.post('/:id/attendance', addAttendance);

router.get('/:id/grades', getGrades);
router.post('/:id/grades', addGrade);

router.get('/:id/submissions', getSubmissions);
router.post('/:id/submissions', addSubmission);

module.exports = router;