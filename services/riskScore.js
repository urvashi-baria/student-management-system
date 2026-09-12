// services/riskScore.js
//
// Weighted risk scoring - plain arithmetic, no ML.
// Attendance 40% + Grade trend 40% + Late submissions 20%.

function scoreAttendance(attendancePercent) {
    if (attendancePercent === undefined) return 20;
    if (attendancePercent >= 90) return 0;
    if (attendancePercent >= 75) return 15;
    if (attendancePercent >= 60) return 30;
    return 40;
}

function scoreGradeTrend(subjectChanges) {
    if (!subjectChanges || subjectChanges.length === 0) return 10;
    const worstChange = Math.min(...subjectChanges.map(s => s.change));
    if (worstChange >= 0) return 0;
    if (worstChange >= -10) return 10;
    if (worstChange >= -20) return 25;
    return 40;
}

function scoreSubmissions(submissionStats) {
    if (!submissionStats || submissionStats.total === 0) return 5;
    const lateRatio = submissionStats.lateOrMissing / submissionStats.total;
    if (lateRatio === 0) return 0;
    if (lateRatio <= 0.25) return 8;
    if (lateRatio <= 0.5) return 15;
    return 20;
}

function getRiskLevel(score) {
    if (score >= 50) return 'High';
    if (score >= 25) return 'Medium';
    return 'Low';
}

function calculateRiskScore({ attendancePercent, gradeTrends, submissionStats }) {
    const attendanceScore = scoreAttendance(attendancePercent);
    const gradeTrendScore = scoreGradeTrend(gradeTrends);
    const submissionScore = scoreSubmissions(submissionStats);
    const totalScore = attendanceScore + gradeTrendScore + submissionScore;

    return {
        totalScore,
        breakdown: { attendanceScore, gradeTrendScore, submissionScore },
        level: getRiskLevel(totalScore),
    };
}

module.exports = { calculateRiskScore, getRiskLevel };
