const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const { verifyCsrfToken } = require('../middleware/csrfMiddleware');
const {
    getAttendance, addAttendance,
    getGrades, addGrade,
    getSubmissions, addSubmission,
} = require('../controllers/studentDataController');

router.use(verifyToken);

router.get('/:id/attendance', getAttendance);
router.post('/:id/attendance', verifyCsrfToken, addAttendance);

router.get('/:id/grades', getGrades);
router.post('/:id/grades', verifyCsrfToken, addGrade);

router.get('/:id/submissions', getSubmissions);
router.post('/:id/submissions', verifyCsrfToken, addSubmission);

module.exports = router;