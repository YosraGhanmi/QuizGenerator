// js/api.js
const API_BASE_URL = 'http://localhost:3000';

class ApiService {
    constructor() {
        this.token = localStorage.getItem('quiz_token');
        this.user = JSON.parse(localStorage.getItem('quiz_user') || 'null');
    }
    
    // Méthode générique pour les requêtes
    async request(endpoint, method = 'GET', data = null) {
        const url = `${API_BASE_URL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json'
        };
        
        // Ajouter le token si disponible
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        
        const config = {
            method,
            headers,
            credentials: 'include'
        };
        
        if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            config.body = JSON.stringify(data);
        }
        
        try {
            const response = await fetch(url, config);
            const result = await response.json();
            
            // Si token expiré, déconnecter
            if (result.message === 'Token invalide ou expiré') {
                this.logout();
                window.location.href = '/pages/authentification_hub.html';
                return null;
            }
            
            return result;
        } catch (error) {
            console.error('API Error:', error);
            return {
                success: false,
                message: 'Erreur de connexion au serveur'
            };
        }
    }
    
    // Méthodes spécifiques
async login(email, password) {
    return this.request('/auth/login', 'POST', { email, password });
}

async signup(userData) {
    return this.request('/auth/signup', 'POST', userData);
}

async getProfile() {
    return this.request('/auth/profile', 'GET');
}
    
    async createQuiz(quizData) {
        return this.request('/quizzes', 'POST', quizData);
    }
    
    async getQuizzes() {
        return this.request('/quizzes', 'GET');
    }
    
    // Admin authentication methods
    async adminSignup(adminData) {
        return this.request('/admin/signup', 'POST', adminData);
    }
    
    async adminLogin(email, password) {
        return this.request('/admin/login', 'POST', { email, password });
    }
    
    async adminLogout() {
        return this.request('/admin/logout', 'POST');
    }
    
    async adminForgotPassword(email) {
        return this.request('/admin/forgot-password', 'POST', { email });
    }
    
    async adminValidateResetCode(email, code) {
        return this.request('/admin/validate-reset-code', 'POST', { email, code });
    }
    
    async adminResetPassword(email, code, newPassword) {
        return this.request('/admin/reset-password', 'POST', { email, code, newPassword });
    }
    
    // Chatbot API for quiz creation assistance
    async getChatbotSuggestion(topic, questionCount = 5) {
        // This will be integrated with a chatbot API
        // For now, using a placeholder endpoint
        return this.request('/chatbot/suggest-questions', 'POST', { topic, questionCount });
    }
    
    // Gestion token
    setAuthData(token, user) {
        this.token = token;
        this.user = user;
        localStorage.setItem('quiz_token', token);
        localStorage.setItem('quiz_user', JSON.stringify(user));
    }
    
    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('quiz_token');
        localStorage.removeItem('quiz_user');
    }
    
    isAuthenticated() {
        return !!this.token && !!this.user;
    }
    
    getUser() {
        return this.user;
    }
}

// Instance globale
const api = new ApiService();