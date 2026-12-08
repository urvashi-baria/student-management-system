// public/js/students.js
const tbody = document.getElementById('studentsTableBody');
const canDeleteStudents = document.body.dataset.userRole === 'admin';

function showTableMessage(message) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.textContent = message;
    row.appendChild(cell);
    tbody.replaceChildren(row);
}

async function loadStudents() {
    const res = await apiFetch('/api/students');
    const json = await res.json();

    if (!json.success) {
        showTableMessage('Failed to load students.');
        return;
    }

    if (json.data.length === 0) {
        showTableMessage('No students yet. Register one to get started.');
        return;
    }

    const rows = json.data.map(s => {
        const row = document.createElement('tr');
        const nameCell = document.createElement('td');
        const profileLink = document.createElement('a');
        profileLink.href = `/students/${encodeURIComponent(s.student_id)}`;
        profileLink.textContent = s.name;
        nameCell.appendChild(profileLink);

        const emailCell = document.createElement('td');
        emailCell.textContent = s.email;

        const courseCell = document.createElement('td');
        courseCell.textContent = s.course || '-';

        const enrollmentCell = document.createElement('td');
        enrollmentCell.textContent = new Date(s.enrollment_date).toLocaleDateString();

        const actionsCell = document.createElement('td');
        const editLink = document.createElement('a');
        editLink.href = `/students/${encodeURIComponent(s.student_id)}/edit`;
        editLink.className = 'btn btn-secondary';
        editLink.style.cssText = 'padding:6px 10px; font-size:12px;';
        editLink.textContent = 'Edit';

        actionsCell.appendChild(editLink);
        if (canDeleteStudents) {
            const deleteButton = document.createElement('button');
            deleteButton.className = 'btn btn-danger';
            deleteButton.style.cssText = 'padding:6px 10px; font-size:12px;';
            deleteButton.textContent = 'Delete';
            deleteButton.addEventListener('click', () => deleteStudent(s.student_id));
            actionsCell.append(document.createTextNode(' '), deleteButton);
        }
        row.append(nameCell, emailCell, courseCell, enrollmentCell, actionsCell);
        return row;
    });

    tbody.replaceChildren(...rows);
}

async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    const res = await apiFetch(`/api/students/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) loadStudents();
    else alert(json.message || 'Failed to delete');
}

loadStudents();

// Live refresh when any client makes a change
const socket = io();
socket.on('studentCreated', loadStudents);
socket.on('studentUpdated', loadStudents);
socket.on('studentDeleted', loadStudents);
