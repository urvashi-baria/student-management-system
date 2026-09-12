// routes/riskRoutes.js
const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const { getRiskScores } = require('../controllers/riskController');

router.get('/risk-scores', verifyToken, getRiskScores);

module.exports = router;
