// routes/pageRoutes.js
const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', (req, res) => res.redirect('/dashboard'));
router.get('/login', (req, res) => res.render('login'));
router.get('/register', (req, res) => res.render('register'));

router.get('/dashboard', verifyToken, (req, res) => res.render('dashboard', { user: req.user }));
router.get('/students', verifyToken, (req, res) => res.render('students', { user: req.user }));
router.get('/students/new', verifyToken, (req, res) => res.render('student-form', { user: req.user, student: null }));
router.get('/students/:id/edit', verifyToken, (req, res) =>
    res.render('student-form', { user: req.user, studentId: req.params.id })
);
router.get('/students/:id', verifyToken, (req, res) =>
    res.render('student-profile', { user: req.user, studentId: req.params.id })
);
router.get('/risk', verifyToken, (req, res) => res.render('risk', { user: req.user }));

module.exports = router;
