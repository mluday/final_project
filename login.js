document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const roleRadios = document.querySelectorAll('input[name="role"]');
    
    // 1. Dynamic UI Feedback
    roleRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const role = e.target.id;
            const welcomeText = document.querySelector('.header p');
            
            if (role === 'admin') {
                welcomeText.innerText = "Administrator access. Please enter your secure credentials.";
                welcomeText.style.color = "#2d3748"; 
            } else {
                welcomeText.innerText = "Sign in to start your examination session.";
                welcomeText.style.color = "#718096";
            }
        });
    });

    // 2. Form Submission Handling (Connected to MySQL Backend API)
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // FIXED: Changed type="email" to type="text" to grab username/USN perfectly
        const usernameInput = loginForm.querySelector('input[type="text"]').value;
        const passwordInput = loginForm.querySelector('input[type="password"]').value;
        const submitBtn = document.querySelector('.sign-in-btn');

        if (passwordInput.length < 8) {
            alert("Security Alert: Password must be at least 8 characters long.");
            return;
        }

        // UI Loading State
        const originalBtnText = submitBtn.innerText;
        submitBtn.innerText = "Verifying Credentials...";
        submitBtn.disabled = true;
        submitBtn.style.opacity = "0.7";
        submitBtn.style.cursor = "not-allowed";

        // Build Payload matching index.js schema
        const loginPayload = {
            username: usernameInput,
            password: passwordInput
        };

        try {
            // Hit your live Node backend API running on port 5000
            const response = await fetch('http://localhost:5000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginPayload)
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Save session identities to browser storage for local dashboard rendering
                localStorage.setItem('loggedInUser', data.user.username);
                localStorage.setItem('userRole', data.user.role);

                console.log(`Login Successful for: ${data.user.username} (${data.user.role})`);
                alert(`Welcome back, ${data.user.username}!`);

                // Dynamic routing based on the authorized database role string
                if (data.user.role === 'admin') {
                    window.location.href = 'create-test.html';
                } else {
                    window.location.href = 'dashboard.html';
                }
            } else {
                // Throws server-side authentication messages (e.g., mismatch checks)
                alert(data.message || "Invalid database user credentials.");
            }

        } catch (error) {
            console.error("Database connection failure:", error);
            alert("Unable to connect to the login authentication server. Ensure your backend is running!");
        } finally {
            // Reset button state
            submitBtn.innerText = originalBtnText;
            submitBtn.disabled = false;
            submitBtn.style.opacity = "1";
            submitBtn.style.cursor = "pointer";
        }
    });

    // 3. Social Login Placeholders
    const socialButtons = document.querySelectorAll('.social-btns button');
    socialButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            alert("Social authentication is currently being integrated for the Examination System.");
        });
    });
});