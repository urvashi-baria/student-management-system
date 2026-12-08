const assert = require('assert');
const pool = require('../config/db');
const { getGradeTrends, getSubmissionStats } = require('../services/riskData');

async function testGradeTrendsComparePercentages() {
    let query;
    pool.query = async sql => {
        query = sql;
        return [[
            {
                student_id: 1,
                subject: 'Math',
                marks_obtained: '80.00',
                max_marks: '100.00',
                previous_marks: null,
                previous_max_marks: null,
            },
            {
                student_id: 1,
                subject: 'Math',
                marks_obtained: '40.00',
                max_marks: '50.00',
                previous_marks: '80.00',
                previous_max_marks: '100.00',
            },
            {
                student_id: 1,
                subject: 'Math',
                marks_obtained: '35.00',
                max_marks: '50.00',
                previous_marks: '40.00',
                previous_max_marks: '50.00',
            },
            {
                student_id: 1,
                subject: 'Invalid assessment',
                marks_obtained: '10.00',
                max_marks: '0.00',
                previous_marks: '20.00',
                previous_max_marks: '100.00',
            },
        ], []];
    };

    const trends = await getGradeTrends();
    assert(query.includes('LAG(max_marks)'));
    assert.deepStrictEqual(trends[1], [{ subject: 'Math', change: -10 }]);
}

async function testSubmissionStatsExcludeNotYetDueAssignments() {
    let query;
    pool.query = async sql => {
        query = sql;
        return [[
            { student_id: 1, total_assignments: 2, late_or_missing: 1 },
        ], []];
    };

    const stats = await getSubmissionStats();
    assert(query.includes('WHERE due_date < CURDATE()'));
    assert.deepStrictEqual(stats[1], { total: 2, lateOrMissing: 1 });
}

async function testNoPastDueAssignmentsHaveNoSubmissionStats() {
    pool.query = async () => [[], []];

    const stats = await getSubmissionStats();
    assert.deepStrictEqual(stats, {});
}

(async () => {
    const originalQuery = pool.query;
    try {
        await testGradeTrendsComparePercentages();
        await testSubmissionStatsExcludeNotYetDueAssignments();
        await testNoPastDueAssignmentsHaveNoSubmissionStats();
        console.log('Risk data tests passed');
    } finally {
        pool.query = originalQuery;
        await pool.end();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
