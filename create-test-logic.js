const API_URL = 'http://localhost:5000/api/questions';

document.addEventListener('DOMContentLoaded', () => {
    loadSavedQuestions();

    const form = document.getElementById('questionForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const newQuestion = {
            text: document.getElementById('questionPrompt').value,
            options: [
                document.getElementById('optA').value,
                document.getElementById('optB').value,
                document.getElementById('optC').value,
                document.getElementById('optD').value
            ],
            correct: parseInt(document.getElementById('correctOption').value)
        };

        // Send data directly to backend
        fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newQuestion)
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                form.reset();
                loadSavedQuestions();
                alert("Question successfully saved to your Server Database!");
            }
        })
        .catch(err => console.error("Database connection error:", err));
    });
});

function loadSavedQuestions() {
    const tbody = document.getElementById('questionTableBody');

    fetch(API_URL)
        .then(res => res.json())
        .then(customPool => {
            if (!customPool || customPool.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; padding: 20px; color: #64748b;">The server question database is empty. Fallback default questions will load on the live exam.</td></tr>';
                return;
            }

            tbody.innerHTML = customPool.map((q, idx) => `
                <tr>
                    <td><strong>#${idx + 1}</strong></td>
                    <td>${q.text}</td>
                    <td><span class="badge">Option ${String.fromCharCode(65 + q.correct)}</span> (${q.options[q.correct]})</td>
                </tr>
            `).join('');
        })
        .catch(err => console.error("Error fetching data from server:", err));
}

function clearQuestions() {
    if (confirm("Are you sure you want to completely clear out the backend database?")) {
        fetch(API_URL, { method: 'DELETE' })
            .then(res => res.json())
            .then(() => loadSavedQuestions())
            .catch(err => console.error("Error clearing backend database:", err));
    }
}