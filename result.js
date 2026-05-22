document.addEventListener('DOMContentLoaded', () => {
    // 1. Get data from localStorage
    const correct = parseInt(localStorage.getItem('correctAnswers')) || 0;
    const wrong = parseInt(localStorage.getItem('wrongAnswers')) || 0;
    const unattempted = parseInt(localStorage.getItem('unanswered')) || 0;
    const total = parseInt(localStorage.getItem('totalQuestions')) || 5;

    // 2. Calculation
    const percentage = Math.round((correct / total) * 100);
    const passMarks = 50; // Threshold to pass

    // 3. Update Text
    document.getElementById('finalScore').innerText = `${percentage}%`;
    document.getElementById('correctCount').innerText = correct;
    document.getElementById('wrongCount').innerText = wrong;
    document.getElementById('skippedCount').innerText = unattempted;

    // 4. Update Status Badge
    const statusBadge = document.getElementById('statusBadge');
    if (percentage >= passMarks) {
        statusBadge.innerText = "Exam Passed";
        statusBadge.className = "status-badge pass";
    } else {
        statusBadge.innerText = "Exam Failed";
        statusBadge.className = "status-badge fail";
    }

    // 5. Animate the circular progress
    const circle = document.querySelector('.circular-progress');
    circle.style.background = `conic-gradient(var(--primary) ${percentage * 3.6}deg, #e2e8f0 0deg)`;
});