// public/js/risk.js
const token = localStorage.getItem('token');

async function loadRiskScores() {
    const res = await fetch('/api/students/risk-scores', { headers: { Authorization: 'Bearer ' + token } });
    const json = await res.json();
    const tbody = document.getElementById('riskTableBody');

    if (!json.success) {
        tbody.innerHTML = '<tr><td colspan="4">Failed to load data.</td></tr>';
        return;
    }
    if (json.data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">No students yet.</td></tr>';
        return;
    }

    tbody.innerHTML = json.data.map(s => {
        const barColor = s.riskLevel === 'High' ? '#e74c3c' : s.riskLevel === 'Medium' ? '#f39c12' : '#27ae60';
        return `
            <tr>
                <td><a href="/students/${s.student_id}">${s.name}</a><br><small>${s.email}</small></td>
                <td>
                    <span class="score-bar-bg">
                        <span class="score-bar-fill" style="width:${s.riskScore}%; background:${barColor}"></span>
                    </span>
                    ${s.riskScore}/100
                </td>
                <td><span class="badge ${s.riskLevel}">${s.riskLevel}</span></td>
                <td>${s.breakdown.attendanceScore} / ${s.breakdown.gradeTrendScore} / ${s.breakdown.submissionScore}</td>
            </tr>
        `;
    }).join('');
}

loadRiskScores();

const socket = io();
socket.on('studentCreated', loadRiskScores);
socket.on('studentUpdated', loadRiskScores);
socket.on('studentDeleted', loadRiskScores);
