document.addEventListener('DOMContentLoaded', () => {
    // Load student records from MySQL immediately on page load
    loadStudents();

    const form = document.getElementById('studentForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // 1. Grab values from the form inputs
            const studentPayload = {
                name: document.getElementById('stdName').value,
                usn: document.getElementById('stdUSN').value,
                phone: document.getElementById('stdPhone').value,
                section: document.getElementById('stdSection').value,
                dept: document.getElementById('stdDept').value
            };

            try {
                // 2. Send the student data to your live MySQL Backend
                const response = await fetch('http://localhost:5000/api/students', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(studentPayload)
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    alert("Success: Student profile permanently saved to MySQL database!");
                    form.reset(); // Clear input fields
                    loadStudents(); // Refresh the table list data
                } else {
                    alert("Database Error: " + (data.message || "Could not register student."));
                }
            } catch (error) {
                console.error("Failed to connect to backend student router:", error);
                alert("Network Error: Could not connect to the database server.");
            }
        });
    }
});

/**
 * Pulls student list dynamically from MySQL and updates the UI Table
 */
async function loadStudents() {
    const tbody = document.getElementById('studentTableBody');
    if (!tbody) return;

    try {
        // Query your Node server for live rows
        const response = await fetch('http://localhost:5000/api/students');
        const studentList = await response.json();

        if (!studentList || studentList.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 15px; color: #64748b;">No students registered in MySQL.</td></tr>';
            return;
        }

        // Map the database table rows into your HTML rows (Newest entries at the top)
        tbody.innerHTML = [...studentList].reverse().map(student => `
            <tr>
                <td>${student.name}</td>
                <td>${student.usn}</td>
                <td>${student.phone}</td>
                <td>${student.section}</td>
                <td>${student.dept}</td>
            </tr>
        `).join('');

    } catch (error) {
        console.error("Error loading student repository from database:", error);
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#ef4444; padding: 15px;">Failed to connect to the MySQL data repository.</td></tr>';
    }
}

/**
 * Truncates the student records table
 */
async function clearStudents() {
    if (confirm("Security Warning: Are you sure you want to delete all student records from the MySQL database? This action cannot be undone.")) {
        try {
            const response = await fetch('http://localhost:5000/api/students', {
                method: 'DELETE'
            });
            const data = await response.json();

            if (response.ok && data.success) {
                alert("Database table cleared successfully.");
                loadStudents();
            } else {
                alert("Failed to clear database table records.");
            }
        } catch (error) {
            console.error("Error during table truncate operation:", error);
            alert("Network Error: Verification drop failed.");
        }
    }
}