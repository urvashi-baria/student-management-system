// public/js/students.js
const token = localStorage.getItem('token');
const tbody = document.getElementById('studentsTableBody');

function authHeaders() {
    return { Authorization: 'Bearer ' + token };
}

async function loadStudents() {
    const res = await fetch('/api/students', { headers: authHeaders() });
    const json = await res.json();

    if (!json.success) {
        tbody.innerHTML = '<tr><td colspan="5">Failed to load students.</td></tr>';
        return;
    }

    if (json.data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">No students yet. Register one to get started.</td></tr>';
        return;
    }

    tbody.innerHTML = json.data.map(s => `
        <tr>
            <td><a href="/students/${s.student_id}">${s.name}</a></td>
            <td>${s.email}</td>
            <td>${s.course || '-'}</td>
            <td>${new Date(s.enrollment_date).toLocaleDateString()}</td>
            <td>
                <a href="/students/${s.student_id}/edit" class="btn btn-secondary" style="padding:6px 10px; font-size:12px;">Edit</a>
                <button class="btn btn-danger" style="padding:6px 10px; font-size:12px;" onclick="deleteStudent(${s.student_id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    const res = await fetch(`/api/students/${id}`, { method: 'DELETE', headers: authHeaders() });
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
