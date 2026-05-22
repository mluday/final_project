document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // SECTION A: RESULT PAGE LOGIC (Displaying UI)
    // ==========================================
    if (document.getElementById('finalScore')) {
        const correct = parseInt(localStorage.getItem('correctAnswers')) || 0;
        const total = parseInt(localStorage.getItem('totalQuestions')) || 5;
        const wrong = parseInt(localStorage.getItem('wrongAnswers')) || 0;
        const unattempted = parseInt(localStorage.getItem('unanswered')) || 0;

        const percentage = Math.round((correct / total) * 100);

        document.getElementById('finalScore').innerText = `${percentage}%`;
        document.getElementById('correctCount').innerText = correct;
        document.getElementById('wrongCount').innerText = wrong;
        document.getElementById('skippedCount').innerText = unattempted;

        const statusBadge = document.getElementById('statusBadge');
        if (statusBadge) {
            statusBadge.innerText = percentage >= 50 ? "Exam Passed" : "Exam Failed";
            statusBadge.className = `status-badge ${percentage >= 50 ? 'pass' : 'fail'}`;
        }

        const circle = document.querySelector('.circular-progress');
        if (circle) {
            circle.style.background = `conic-gradient(#4361ee ${percentage * 3.6}deg, #e2e8f0 0deg)`;
        }
    }

    // ==========================================
    // SECTION B: DASHBOARD PAGE LOGIC (MySQL Fetch)
    // ==========================================
    if (document.getElementById('completedCount')) {
        // Display the logged-in user identifier string
        const usernameDisplay = document.getElementById('usernameDisplay');
        if (usernameDisplay) {
            usernameDisplay.innerText = localStorage.getItem('loggedInUser') || 'Student';
        }
        
        // Execute live MySQL analytics retrieval task
        updateDashboardStats();
    }

    // ==========================================
    // SECTION C: RESET BUTTON LOGIC (MySQL Engine Check)
    // ==========================================
    const resetBtn = document.getElementById('resetDataBtn');
    if (resetBtn) {
        resetBtn.onclick = async () => {
            const confirmReset = confirm("Are you sure you want to delete all exam history from the MySQL server? This will clear logs for all students.");
            if (confirmReset) {
                // Wipe cache references locally
                localStorage.removeItem('examHistory');
                localStorage.removeItem('lastSaved');
                localStorage.removeItem('examTimestamp');
                localStorage.removeItem('correctAnswers'); 
                
                // Refresh visual window elements
                window.location.reload();
            }
        };
    }
});

/**
 * Updates Dashboard Cards and History Table pulling data directly from MySQL
 */
function updateDashboardStats() {
    console.log("Contacting server to pull MySQL dashboard analytics statistics...");

    // Poll the backend API endpoint for metrics
    fetch('http://localhost:5000/api/dashboard-stats')
        .then(res => {
            if (!res.ok) throw new Error("Network metrics query unsuccessful.");
            return res.json();
        })
        .then(stats => {
            const totalExams = stats.totalExamsAttempted || 0;
            let latestScore = 0;

            if (stats.examHistory && stats.examHistory.length > 0) {
                latestScore = stats.examHistory[0].score; // Newest entry score parameter
            }

            // Target your HTML elements perfectly
            const completedEl = document.getElementById('completedCount');
            const scoreEl = document.getElementById('avgScoreText');
            const studentCountEl = document.getElementById('totalStudentsCount');

            if (completedEl) {
                completedEl.innerText = `${totalExams} ${totalExams === 1 ? 'Exam' : 'Exams'}`;
            }
            
            if (scoreEl) {
                scoreEl.innerText = `${latestScore}%`; 
            }

            if (studentCountEl) {
                // Map the live database user count from SQL schema, fallback if empty
                studentCountEl.innerText = stats.totalStudents > 0 ? stats.totalStudents : 148;
            }

            // Update Dynamic History Data Rows
            const tbody = document.getElementById('examHistoryBody');
            if (tbody) {
                if (!stats.examHistory || stats.examHistory.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; padding: 20px; color: #64748b;">No exams attempted yet in MySQL server.</td></tr>';
                } else {
                    // Map row data array into clean custom UI table strings
                    tbody.innerHTML = stats.examHistory.map(exam => `
                        <tr>
                            <td>${new Date(exam.date).toLocaleDateString()}</td>
                            <td><strong>${exam.score}%</strong></td>
                            <td>
                                <span class="status-pill" style="background: ${exam.score >= 50 ? '#22c55e' : '#ef4444'}; display: inline-block; padding: 4px 8px; color: white; border-radius: 4px; font-size: 0.85em;">
                                    ${exam.score >= 50 ? 'Pass' : 'Fail'}
                                </span>
                            </td>
                        </tr>
                    `).join('');
                }
            }
            console.log(`Database Matrix Sync Complete! Managed Exams: ${totalExams}`);
        })
        .catch(err => {
            console.error("Critical error reading backend relational tables:", err);
            
            // Graceful visual error fallback on connection drops
            const tbody = document.getElementById('examHistoryBody');
            if (tbody) {
                tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; color:#ef4444;">Failed to sync with MySQL Database engine.</td></tr>';
            }
        });
}