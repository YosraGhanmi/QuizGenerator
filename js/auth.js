// js/auth.js
document.addEventListener('DOMContentLoaded', function() {
    // Vérifier si on est sur la page d'authentification
    if (window.location.pathname.includes('authentification_hub.html')) {
        initAuthForms();
    }
    
    // Mettre à jour l'UI selon l'état de connexion
    updateAuthUI();
});

function initAuthForms() {
    // Formulaire de connexion
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            const result = await api.login(email, password);
            
            if (result.success) {
                api.setAuthData(result.token, result.user);
                showNotification('Connexion réussie !', 'success');
                
                // Rediriger selon le type d'utilisateur
                setTimeout(() => {
                    if (result.user.userType === 'creator') {
                        window.location.href = '/pages/creator_dashbord.html';
                    } else {
                        window.location.href = '/pages/quiz_participation_interface.html';
                    }
                }, 1500);
            } else {
                showNotification(result.message || 'Erreur de connexion', 'error');
            }
        });
    }
    
    // Formulaire d'inscription
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const userData = {
                userType: document.getElementById('userType').value,
                fullName: document.getElementById('fullName').value,
                email: document.getElementById('signupEmail').value,
                password: document.getElementById('signupPassword').value
            };
            
            const result = await api.signup(userData);
            
            if (result.success) {
                api.setAuthData(result.token, result.user);
                showNotification('Inscription réussie !', 'success');
                
                setTimeout(() => {
                    if (result.user.userType === 'creator') {
                        window.location.href = '/pages/creator_dashbord.html';
                    } else {
                        window.location.href = '/pages/quiz_participation_interface.html';
                    }
                }, 1500);
            } else {
                showNotification(result.message || 'Erreur d\'inscription', 'error');
            }
        });
    }
}

function updateAuthUI() {
    const user = api.getUser();
    const authElements = document.querySelectorAll('[data-auth]');
    
    authElements.forEach(element => {
        const action = element.getAttribute('data-auth');
        
        switch(action) {
            case 'show-if-logged-in':
                element.style.display = api.isAuthenticated() ? '' : 'none';
                break;
                
            case 'show-if-logged-out':
                element.style.display = api.isAuthenticated() ? 'none' : '';
                break;
                
            case 'user-name':
                if (user) element.textContent = user.fullName;
                break;
                
            case 'user-email':
                if (user) element.textContent = user.email;
                break;
                
            case 'user-type':
                if (user) element.textContent = user.userType === 'creator' ? 'Créateur' : 'Participant';
                break;
        }
    });
    
    // Bouton de déconnexion (Admin)
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function() {
            try {
                // Call admin logout endpoint if admin
                const isAdmin = localStorage.getItem('is_admin') === 'true';
                if (isAdmin) {
                    await api.adminLogout();
                }
                api.logout();
                localStorage.removeItem('is_admin');
                showNotification('Déconnexion réussie', 'success');
                setTimeout(() => {
                    window.location.href = 'authentication_hub.html';
                }, 1000);
            } catch (error) {
                console.error('Logout error:', error);
                api.logout();
                localStorage.removeItem('is_admin');
                showNotification('Déconnexion réussie', 'success');
                setTimeout(() => {
                    window.location.href = 'authentication_hub.html';
                }, 1000);
            }
        });
    }
}

function showNotification(message, type = 'info') {
    // Créer une notification temporaire
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
        type === 'success' ? 'bg-green-500' :
        type === 'error' ? 'bg-red-500' :
        'bg-blue-500'
    } text-white`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}