const API_URL = 'http://localhost:5000/api/questions';

// 1. Dynamic Question Bank Setup
let questions = []; // Starts empty, populated from backend server
let currentQIndex = 0;
let userAnswers = [];
let timeLeft = 10800; // 3 Hours

const defaultQuestions = [
    { id: 1, text: "Which planet is known as the 'Red Planet'?", options: ["Venus", "Mars", "Jupiter", "Saturn"], correct: 1 },
    { id: 2, text: "Who was the first person to step on the Moon?", options: ["Buzz Aldrin", "Yuri Gagarin", "Neil Armstrong", "Michael Collins"], correct: 2 },
    { id: 3, text: "What is the largest ocean on Earth?", options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"], correct: 3 },
    { id: 4, text: "Which scientist developed general relativity?", options: ["Isaac Newton", "Albert Einstein", "Nikola Tesla", "Stephen Hawking"], correct: 1 },
    { id: 5, text: "In which year did the Titanic sink?", options: ["1912", "1905", "1920", "1898"], correct: 0 }
];

// New: Initialization routine that reaches out to your backend API
function initializeExamEngine() {
    fetch(API_URL)
        .then(res => res.json())
        .then(dbQuestions => {
            // Use database questions if they exist; otherwise use default fallbacks
            questions = (dbQuestions && dbQuestions.length > 0) ? dbQuestions : defaultQuestions;
            
            // Re-initialize dynamic components once questions are verified
            userAnswers = new Array(questions.length).fill(null);
            
            // Kickstart the visual elements
            createNavigationGrid();
            loadQuestion(0);
            updateOverviewStats();
        })
        .catch(err => {
            console.error("Failed to sync with quiz bank server. Loading fallback questions.", err);
            questions = defaultQuestions;
            userAnswers = new Array(questions.length).fill(null);
            createNavigationGrid();
            loadQuestion(0);
            updateOverviewStats();
        });
}

// 2. Timer Logic
function updateTimer() {
    const h = Math.floor(timeLeft / 3600);
    const m = Math.floor((timeLeft % 3600) / 60);
    const s = timeLeft % 60;

    const hrsEl = document.getElementById('hrs');
    const minsEl = document.getElementById('mins');
    const secsEl = document.getElementById('secs');

    if (hrsEl) hrsEl.innerText = h.toString().padStart(2, '0');
    if (minsEl) minsEl.innerText = m.toString().padStart(2, '0');
    if (secsEl) secsEl.innerText = s.toString().padStart(2, '0');

    if (timeLeft > 0) {
        timeLeft--;
        setTimeout(updateTimer, 1000);
    } else {
        submitExam(); 
    }
}

// 3. Navigation Grid
function createNavigationGrid() {
    const grid = document.getElementById('questionGrid');
    if (!grid) return;
    grid.innerHTML = ''; 
    
    questions.forEach((_, i) => {
        const box = document.createElement('div');
        box.className = 'q-box';
        box.innerText = i + 1;
        if (userAnswers[i] !== null) box.classList.add('answered');
        box.onclick = () => {
            currentQIndex = i;
            loadQuestion(i);
        };
        grid.appendChild(box);
    });
    highlightActiveBox(currentQIndex);
}

function highlightActiveBox(index) {
    const boxes = document.querySelectorAll('.q-box');
    boxes.forEach(box => box.classList.remove('active'));
    if (boxes[index]) boxes[index].classList.add('active');
}

// 4. Load Question
function loadQuestion(index) {
    if (questions.length === 0) return;
    const q = questions[index];
    const qNumEl = document.getElementById('qNumber');
    const qTextEl = document.getElementById('questionText');
    const container = document.getElementById('optionsContainer');

    if (qNumEl) qNumEl.innerText = `Q: ${index + 1}`;
    if (qTextEl) qTextEl.innerText = q.text;
    if (!container) return;

    container.innerHTML = '';
    q.options.forEach((opt, i) => {
        const div = document.createElement('div');
        div.className = 'option';
        if (userAnswers[index] === i) div.classList.add('selected');
        div.innerHTML = `<span>${String.fromCharCode(97 + i)})</span> ${opt}`;
        div.onclick = () => {
            document.querySelectorAll('.option').forEach(el => el.classList.remove('selected'));
            div.classList.add('selected');
            userAnswers[index] = i; 
            updateStatusGrid(index);
        };
        container.appendChild(div);
    });
    highlightActiveBox(index);
}

function updateStatusGrid(index) {
    const boxes = document.querySelectorAll('.q-box');
    if (boxes[index]) {
        if (userAnswers[index] !== null) boxes[index].classList.add('answered');
        else boxes[index].classList.remove('answered');
    }
    updateOverviewStats();
}

function updateOverviewStats() {
    const answeredCount = userAnswers.filter(a => a !== null).length;
    const unansweredCount = questions.length - answeredCount;
    
    const greenLabel = document.querySelector('.count.green');
    const redLabel = document.querySelector('.count.red');
    
    const totalQuestionsRow = document.querySelector('.overview-table .stat-row:first-of-type span:last-child');
    if (totalQuestionsRow) totalQuestionsRow.innerText = questions.length;

    if(greenLabel) greenLabel.innerText = answeredCount;
    if(redLabel) redLabel.innerText = unansweredCount;
}

// 5. Controls
document.getElementById('nextBtn').onclick = () => {
    if (currentQIndex < questions.length - 1) {
        currentQIndex++;
        loadQuestion(currentQIndex);
    } else {
        alert("Last question reached.");
    }
};

document.getElementById('clearBtn').onclick = () => {
    userAnswers[currentQIndex] = null;
    loadQuestion(currentQIndex);
    updateStatusGrid(currentQIndex);
};

// ==========================================
// READ INSTRUCTIONS MODAL LOGIC
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('instructionsModal');
    const openBtn = document.getElementById('instructionsBtn');
    const closeX = document.getElementById('closeInstructionsBtn');
    const acknowledgeBtn = document.getElementById('acknowledgeInstructionsBtn');

    if (openBtn && modal) {
        openBtn.onclick = () => {
            modal.style.display = 'flex';
        };

        if (closeX) {
            closeX.onclick = () => {
                modal.style.display = 'none';
            };
        }

        if (acknowledgeBtn) {
            acknowledgeBtn.onclick = () => {
                modal.style.display = 'none';
            };
        }

        window.onclick = (event) => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        };
    }
});

// 6. Submission Evaluation Engine
function submitExam() {
    console.log("Submit function started...");
    let correct = 0, wrong = 0, unanswered = 0;

    questions.forEach((q, i) => {
        if (userAnswers[i] === null) unanswered++;
        else if (userAnswers[i] === q.correct) correct++;
        else wrong++;
    });

    // Calculate percentage grade safely
    const totalQuestions = questions.length;
    const computedPercentage = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;

    // Preserve metrics locally inside fallback system variables
    localStorage.setItem('examTimestamp', Date.now()); 
    localStorage.setItem('correctAnswers', correct);
    localStorage.setItem('wrongAnswers', wrong);
    localStorage.setItem('unanswered', unanswered);
    localStorage.setItem('totalQuestions', totalQuestions);

    // 🔄 NEW DATABASE PERSISTENCE LAYER: Post metrics directly to backend API Route 4
    const resultPayload = {
        username: localStorage.getItem('loggedInUser') || 'student', // Captures logged-in USN identifier
        correct_answers: correct,
        wrong_answers: wrong,
        unanswered: unanswered,
        total_questions: totalQuestions,
        score_percentage: computedPercentage
    };

    console.log("Sending exam results to backend server database:", resultPayload);

    fetch('http://localhost:5000/api/results', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(resultPayload)
    })
    .then(res => {
        if (!res.ok) {
            throw new Error(`Server returned HTTP Error Status: ${res.status}`);
        }
        return res.json();
    })
    .then(data => {
        console.log("Successfully recorded metrics into MySQL:", data);
        alert("Exam scores successfully pushed to database! Loading metrics dashboards...");
        window.location.href = 'result.html';
    })
    .catch(err => {
        console.error("Critical Connection Error: Could not save scores down to MySQL!", err);
        alert("Warning: Score metrics calculated locally but backend server could not be reached. Navigating forward anyway.");
        window.location.href = 'result.html';
    });
}

document.getElementById('finalSubmit').onclick = () => {
    if(confirm("Are you sure you want to submit the exam?")) {
        submitExam();
    }
};

// Start Runtime Operations safely
updateTimer();
initializeExamEngine();