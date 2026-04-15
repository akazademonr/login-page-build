/**
 * UI INTERACTION LOGIC
 * Focus: DOM Manipulation, Event Listeners, and Form State
 */

// 1. Initialize Icons
lucide.createIcons();

// 2. Select Elements
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const toggleLoginBtn = document.getElementById('toggleLogin');
const toggleSignupBtn = document.getElementById('toggleSignup');

// Dynamic API URL: Automatically works on localhost and Vercel
const API_URL = "/api";

// 3. Form Switching
const showLoginForm = () => {
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    toggleLoginBtn.classList.add('active');
    toggleSignupBtn.classList.remove('active');
};

const showSignupForm = () => {
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    toggleSignupBtn.classList.add('active');
    toggleLoginBtn.classList.remove('active');
};

toggleLoginBtn.addEventListener('click', showLoginForm);
toggleSignupBtn.addEventListener('click', showSignupForm);

// 4. Password Visibility Toggle
document.querySelectorAll('.eye-icon').forEach(icon => {
    icon.addEventListener('click', function () {
        const passwordInput = this.previousElementSibling;
        const isPassword = passwordInput.type === 'password';
        passwordInput.type = isPassword ? 'text' : 'password';
        this.setAttribute('data-lucide', isPassword ? 'eye-off' : 'eye');
        lucide.createIcons();
    });
});

// 5. Real-time Frontend Validation
const signupPass = document.getElementById('signupPassword');
const confirmPass = document.getElementById('confirmPassword');

const checkPasswordsMatch = () => {
    if (confirmPass.value.length > 0) {
        if (signupPass.value !== confirmPass.value) {
            confirmPass.style.borderStyle = 'dashed';
            confirmPass.style.borderWidth = '3px';
            confirmPass.style.borderColor = '#ff4d4d';
        } else {
            confirmPass.style.borderStyle = 'solid';
            confirmPass.style.borderWidth = '2px';
            confirmPass.style.borderColor = '#000';
        }
    }
};

signupPass.addEventListener('input', checkPasswordsMatch);
confirmPass.addEventListener('input', checkPasswordsMatch);

// 6. Handle Backend Authentication
const handleAuth = async (e, type) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('.btn-main');
    const originalText = submitBtn.textContent;

    // Get data
    const email = e.target.querySelector('input[type="email"]').value;
    const password = e.target.querySelector('input[type="password"]').value;

    if (type === 'signup') {
        const confirmPassword = document.getElementById('confirmPassword').value;
        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }
    }

    submitBtn.textContent = "PROCESSING...";
    submitBtn.disabled = true;

    try {
        const response = await fetch(`${API_URL}/${type}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            if (type === 'login') {
                localStorage.setItem('token', data.token);
                submitBtn.textContent = "SUCCESS!";
                setTimeout(() => {
                    window.location.href = 'https://jj-portfolio-jet.vercel.app/';
                }, 1000);
            } else {
                alert("Account created successfully! Please login.");
                showLoginForm();
            }
        } else {
            alert(data.message || "An error occurred");
        }
    } catch (error) {
        console.error("Auth error:", error);
        alert("Server connection failed. Make sure your environment variables are configured in Vercel.");
    } finally {
        if (submitBtn.textContent !== "SUCCESS!") {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }
};

loginForm.addEventListener('submit', (e) => handleAuth(e, 'login'));
signupForm.addEventListener('submit', (e) => handleAuth(e, 'signup'));