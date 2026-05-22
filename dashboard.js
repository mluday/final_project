document.addEventListener('DOMContentLoaded', () => {
    // 1. Get the role from localStorage
    const userRole = localStorage.getItem('userRole');

    // 2. Security Check: If no role is found, send them back to login
    if (!userRole) {
        window.location.href = 'index.html';
        return;
    }

    // 3. Update the UI based on Role
    const welcomeText = document.getElementById('welcomeUser');
    const roleBadge = document.getElementById('roleBadge');
    const adminElements = document.querySelectorAll('.admin-only');

    if (userRole === 'admin') {
        welcomeText.innerText = "Welcome back, Administrator";
        roleBadge.innerText = "Admin Account";
        roleBadge.style.background = "#fee2e2";
        roleBadge.style.color = "#b91c1c";
        
        // Show all Admin features
        adminElements.forEach(el => el.style.display = 'flex');
    } else {
        welcomeText.innerText = "Welcome to your Portal";
        roleBadge.innerText = "Student";
        
        // Hide Admin features from Students
        adminElements.forEach(el => el.style.display = 'none');
    }

    // 4. Logout Logic
    document.getElementById('logoutBtn').onclick = () => {
        if(confirm("Do you want to logout?")) {
            localStorage.clear(); // Clear the role memory
            window.location.href = 'index.html';
        }
    };
});