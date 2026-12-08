// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { register, login, logout } = require('../controllers/authController');
const { issueCsrfToken, verifyCsrfToken } = require('../middleware/csrfMiddleware');

router.get('/csrf', issueCsrfToken);
router.post('/register', verifyCsrfToken, register);
router.post('/login', verifyCsrfToken, login);
router.post('/logout', verifyCsrfToken, logout);

module.exports = router;
