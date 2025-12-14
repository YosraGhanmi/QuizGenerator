// Authentication Hub - Admin Login & Registration
// Configuration
const API_BASE_URL = 'http://localhost:3000';

// State
let resetEmail = '';
let resetCode = '';

// DOM Elements
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const loginTab = document.getElementById('login-tab');
const registerTab = document.getElementById('register-tab');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const forgotPasswordLink = document.getElementById('forgot-password-link');
const forgotPasswordModal = document.getElementById('forgot-modal');
const validateCodeModal = document.getElementById('validate-modal');
const resetPasswordModal = document.getElementById('reset-modal');

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initMobileMenu();
    initTabSwitching();
    initPasswordReset();
    initPasswordVisibility();
    initPasswordStrength();
    initAuthForms();
    initNotifications();
    checkAuthStatus();
});

// Mobile Menu
function initMobileMenu() {
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
}

// Tab Switching
function initTabSwitching() {
    if (loginTab && registerTab) {
        loginTab.addEventListener('click', () => {
            switchToTab('login');
        });
        
        registerTab.addEventListener('click', () => {
            switchToTab('register');
        });
    }
}

function switchToTab(tab) {
    if (tab === 'login') {
        loginTab.classList.add('active');
        loginTab.classList.remove('text-text-secondary');
        registerTab.classList.remove('active');
        registerTab.classList.add('text-text-secondary');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
    } else {
        registerTab.classList.add('active');
        registerTab.classList.remove('text-text-secondary');
        loginTab.classList.remove('active');
        loginTab.classList.add('text-text-secondary');
        registerForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
    }
}

// Password Reset Modals
function initPasswordReset() {
    if (forgotPasswordLink && forgotPasswordModal) {
        forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const forgotEmailInput = document.getElementById('forgot-email');
            if (forgotEmailInput) {
                forgotEmailInput.value = '';
            }
            openModal(forgotPasswordModal);
        });
    }
    
    // Close modal handlers
    document.getElementById('close-forgot-btn')?.addEventListener('click', () => closeModal(forgotPasswordModal));
    document.getElementById('forgot-overlay')?.addEventListener('click', () => closeModal(forgotPasswordModal));
    document.getElementById('close-validate-btn')?.addEventListener('click', () => closeModal(validateCodeModal));
    document.getElementById('validate-overlay')?.addEventListener('click', () => closeModal(validateCodeModal));
    document.getElementById('close-reset-btn')?.addEventListener('click', () => closeModal(resetPasswordModal));
    document.getElementById('reset-overlay')?.addEventListener('click', () => closeModal(resetPasswordModal));
}

function closeModal(modal) {
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('show');
        modal.style.display = 'none';
    }
}

function openModal(modal) {
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('show');
        modal.style.display = 'block';
    }
}

// Password Visibility Toggle
function initPasswordVisibility() {
    const toggleLoginPassword = document.getElementById('toggle-login-password');
    const loginPassword = document.getElementById('login-password');
    if (toggleLoginPassword && loginPassword) {
        toggleLoginPassword.addEventListener('click', () => {
            const type = loginPassword.getAttribute('type') === 'password' ? 'text' : 'password';
            loginPassword.setAttribute('type', type);
        });
    }

    const toggleRegisterPassword = document.getElementById('toggle-register-password');
    const registerPassword = document.getElementById('register-password');
    if (toggleRegisterPassword && registerPassword) {
        toggleRegisterPassword.addEventListener('click', () => {
            const type = registerPassword.getAttribute('type') === 'password' ? 'text' : 'password';
            registerPassword.setAttribute('type', type);
        });
    }
}

// Password Strength Indicator
function initPasswordStrength() {
    const registerPassword = document.getElementById('register-password');
    if (registerPassword) {
        registerPassword.addEventListener('input', (e) => {
            const password = e.target.value;
            const strength = calculatePasswordStrength(password);
            updateStrengthIndicator(strength);
        });
    }
}

function calculatePasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
    if (password.match(/\d/)) strength++;
    if (password.match(/[^a-zA-Z\d]/)) strength++;
    return strength;
}

function updateStrengthIndicator(strength) {
    const indicators = ['strength-1', 'strength-2', 'strength-3', 'strength-4'];
    const strengthText = document.getElementById('strength-text');
    const colors = ['bg-error', 'bg-warning', 'bg-primary', 'bg-success'];
    const texts = [
        'Mot de passe faible',
        'Mot de passe moyen',
        'Mot de passe fort',
        'Mot de passe excellent'
    ];

    indicators.forEach((id, index) => {
        const element = document.getElementById(id);
        if (element) {
            element.className = 'h-1 flex-1 rounded';
            if (index < strength) {
                element.classList.add(colors[strength - 1]);
            } else {
                element.classList.add('bg-border-light');
            }
        }
    });

    if (strengthText) {
        if (strength > 0) {
            strengthText.textContent = texts[strength - 1];
            strengthText.className = `text-xs mt-1 ${colors[strength - 1].replace('bg-', 'text-')}`;
        } else {
            strengthText.textContent = 'Utilisez au moins 8 caractères avec des lettres et des chiffres';
            strengthText.className = 'text-xs text-text-secondary mt-1';
        }
    }
}

// Notifications
function showNotification(message, type = 'success') {
    document.querySelectorAll('.custom-notification').forEach(el => el.remove());

    const notification = document.createElement('div');
    notification.className = `custom-notification fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg transform transition-all duration-300 ${
        type === 'success' ? 'bg-green-500' :
        type === 'error' ? 'bg-red-500' :
        'bg-blue-500'
    } text-white`;
    notification.innerHTML = `
        <div class="flex-center">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                ${type === 'success' ? 
                    '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>' :
                    '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>'
                }
            </svg>
            <span>${message}</span>
        </div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.remove('opacity-0', 'translate-x-full');
    }, 10);

    setTimeout(() => {
        notification.classList.add('opacity-0', 'translate-x-full');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function initNotifications() {
    const style = document.createElement('style');
    style.textContent = `
        .custom-notification {
            opacity: 0;
            transform: translateX(100%);
            transition: opacity 0.3s, transform 0.3s;
        }
        .custom-notification.show {
            opacity: 1;
            transform: translateX(0);
        }
        .btn-primary:disabled {
            opacity: 0.7;
            cursor: not-allowed;
        }
    `;
    document.head.appendChild(style);
}

// Admin Login
function initAuthForms() {
    const loginFormEl = document.getElementById('loginForm');
    const registerFormEl = document.getElementById('registerForm');
    const forgotFormEl = document.getElementById('forgot-form');
    const validateFormEl = document.getElementById('validate-form');
    const resetFormEl = document.getElementById('reset-form');

    if (loginFormEl) {
        loginFormEl.addEventListener('submit', handleAdminLogin);
    }

    if (registerFormEl) {
        registerFormEl.addEventListener('submit', handleAdminRegistration);
    }

    if (forgotFormEl) {
        forgotFormEl.addEventListener('submit', handleForgotPassword);
    }

    if (validateFormEl) {
        validateFormEl.addEventListener('submit', handleValidateCode);
    }

    if (resetFormEl) {
        resetFormEl.addEventListener('submit', handleResetPassword);
    }
}

async function handleAdminLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    submitBtn.textContent = 'Connexion...';
    submitBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (data.success) {
            localStorage.setItem('quiz_token', data.token);
            localStorage.setItem('quiz_refresh_token', data.refreshToken);
            localStorage.setItem('quiz_user', JSON.stringify(data.admin || data.user));
            localStorage.setItem('is_admin', 'true');
            
            showNotification('Connexion admin réussie !', 'success');
            setTimeout(() => {
                window.location.href = 'creator_dashboard.html';
            }, 1500);
        } else {
            showNotification(data.message || 'Erreur de connexion', 'error');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    } catch (error) {
        console.error('Erreur:', error);
        showNotification('Erreur de connexion au serveur', 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

async function handleAdminRegistration(e) {
    e.preventDefault();
    
    const fullName = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    
    if (password.length < 8) {
        showNotification('Le mot de passe doit faire au moins 8 caractères', 'error');
        return;
    }

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Création...';
    submitBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/admin/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullName, email, password })
        });

        const data = await response.json();

        if (data.success) {
            localStorage.setItem('quiz_token', data.token);
            localStorage.setItem('quiz_refresh_token', data.refreshToken);
            localStorage.setItem('quiz_user', JSON.stringify(data.admin || data.user));
            localStorage.setItem('is_admin', 'true');
            
            showNotification('Compte admin créé avec succès !', 'success');
            setTimeout(() => {
                window.location.href = 'creator_dashboard.html';
            }, 1500);
        } else {
            showNotification(data.message || 'Erreur d\'inscription', 'error');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    } catch (error) {
        console.error('Erreur:', error);
        showNotification('Erreur de connexion au serveur', 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

async function handleForgotPassword(e) {
    e.preventDefault();
    
    const email = document.getElementById('forgot-email').value;
    resetEmail = email;
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Envoi...';
    submitBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/admin/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (data.success) {
            showNotification('Code de réinitialisation envoyé par email', 'success');
            closeModal(forgotPasswordModal);
            setTimeout(() => {
                openModal(validateCodeModal);
                const validateEmailInput = document.getElementById('validate-email');
                if (validateEmailInput) {
                    validateEmailInput.value = email;
                }
            }, 500);
        } else {
            showNotification(data.message || 'Erreur lors de l\'envoi du code', 'error');
        }
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    } catch (error) {
        console.error('Erreur:', error);
        showNotification('Erreur de connexion au serveur', 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

async function handleValidateCode(e) {
    e.preventDefault();
    
    const email = document.getElementById('validate-email').value;
    const code = document.getElementById('reset-code').value;
    resetEmail = email;
    resetCode = code;
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Validation...';
    submitBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/admin/validate-reset-code`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, code })
        });

        const data = await response.json();

        if (data.success) {
            showNotification('Code validé avec succès', 'success');
            closeModal(validateCodeModal);
            setTimeout(() => {
                openModal(resetPasswordModal);
            }, 500);
        } else {
            showNotification(data.message || 'Code invalide', 'error');
        }
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    } catch (error) {
        console.error('Erreur:', error);
        showNotification('Erreur de connexion au serveur', 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

async function handleResetPassword(e) {
    e.preventDefault();
    
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    if (newPassword !== confirmPassword) {
        showNotification('Les mots de passe ne correspondent pas', 'error');
        return;
    }

    if (newPassword.length < 8) {
        showNotification('Le mot de passe doit contenir au moins 8 caractères', 'error');
        return;
    }
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Réinitialisation...';
    submitBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/admin/reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                email: resetEmail, 
                code: resetCode, 
                newPassword 
            })
        });

        const data = await response.json();

        if (data.success) {
            showNotification('Mot de passe réinitialisé avec succès', 'success');
            closeModal(resetPasswordModal);
            resetEmail = '';
            resetCode = '';
            setTimeout(() => {
                window.location.href = 'authentication_hub.html';
            }, 1500);
        } else {
            showNotification(data.message || 'Erreur lors de la réinitialisation', 'error');
        }
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    } catch (error) {
        console.error('Erreur:', error);
        showNotification('Erreur de connexion au serveur', 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// Check Auth Status
function checkAuthStatus() {
    window.addEventListener('load', () => {
        const token = localStorage.getItem('quiz_token');
        const user = localStorage.getItem('quiz_user');
        
        if (token && user) {
            // User is already logged in
        }
    });
}

