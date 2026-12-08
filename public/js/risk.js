// public/js/risk.js
function showTableMessage(tbody, message) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 4;
    cell.textContent = message;
    row.appendChild(cell);
    tbody.replaceChildren(row);
}

async function loadRiskScores() {
    const res = await apiFetch('/api/students/risk-scores');
    const json = await res.json();
    const tbody = document.getElementById('riskTableBody');

    if (!json.success) {
        showTableMessage(tbody, 'Failed to load data.');
        return;
    }
    if (json.data.length === 0) {
        showTableMessage(tbody, 'No students yet.');
        return;
    }

    const colors = { High: '#e74c3c', Medium: '#f39c12', Low: '#27ae60' };
    const rows = json.data.map(s => {
        const row = document.createElement('tr');
        const studentCell = document.createElement('td');
        const profileLink = document.createElement('a');
        profileLink.href = `/students/${encodeURIComponent(s.student_id)}`;
        profileLink.textContent = s.name;
        const email = document.createElement('small');
        email.textContent = s.email;
        studentCell.append(profileLink, document.createElement('br'), email);

        const scoreCell = document.createElement('td');
        const score = Number(s.riskScore);
        const scoreBar = document.createElement('span');
        scoreBar.className = 'score-bar-bg';
        const scoreBarFill = document.createElement('span');
        scoreBarFill.className = 'score-bar-fill';
        scoreBarFill.style.width = `${Math.max(0, Math.min(100, score))}%`;
        scoreBarFill.style.background = colors[s.riskLevel] || colors.Low;
        scoreBar.appendChild(scoreBarFill);
        scoreCell.append(scoreBar, document.createTextNode(` ${s.riskScore}/100`));

        const levelCell = document.createElement('td');
        const badge = document.createElement('span');
        badge.classList.add('badge', colors[s.riskLevel] ? s.riskLevel : 'Low');
        badge.textContent = s.riskLevel;
        levelCell.appendChild(badge);

        const breakdownCell = document.createElement('td');
        breakdownCell.textContent =
            `${s.breakdown.attendanceScore} / ${s.breakdown.gradeTrendScore} / ${s.breakdown.submissionScore}`;

        row.append(studentCell, scoreCell, levelCell, breakdownCell);
        return row;
    });

    tbody.replaceChildren(...rows);
}

loadRiskScores();

const socket = io();
socket.on('studentCreated', loadRiskScores);
socket.on('studentUpdated', loadRiskScores);
socket.on('studentDeleted', loadRiskScores);
