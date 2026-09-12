// controllers/riskController.js
const pool = require('../config/db');
const { getAttendancePercentages, getGradeTrends, getSubmissionStats } = require('../services/riskData');
const { calculateRiskScore } = require('../services/riskScore');

async function getRiskScores(req, res) {
    try {
        const [[students], attendanceMap, gradeTrendMap, submissionMap] = await Promise.all([
            pool.query('SELECT student_id, name, email, course FROM students'),
            getAttendancePercentages(),
            getGradeTrends(),
            getSubmissionStats(),
        ]);

        const results = students.map(student => {
            const { totalScore, breakdown, level } = calculateRiskScore({
                attendancePercent: attendanceMap[student.student_id],
                gradeTrends: gradeTrendMap[student.student_id],
                submissionStats: submissionMap[student.student_id],
            });

            return {
                student_id: student.student_id,
                name: student.name,
                email: student.email,
                course: student.course,
                riskScore: totalScore,
                riskLevel: level,
                breakdown,
            };
        });

        results.sort((a, b) => b.riskScore - a.riskScore);
        res.json({ success: true, data: results });
    } catch (err) {
        console.error('Error computing risk scores:', err);
        res.status(500).json({ success: false, message: 'Failed to compute risk scores' });
    }
}

module.exports = { getRiskScores };
