// Login Authentication System
class LoginAuth {
  constructor() {
    this.users = [
      {
        username: 'boysanook',
        password: '159753',
        role: 'admin',
        name: 'ผู้ดูแลระบบ'
      },
      {
        username: 'manager',
        password: 'manager123',
        role: 'manager',
        name: 'ผู้จัดการ'
      }
    ];
    
    this.sessionKey = 'tkelectrical_admin_session';
    this.init();
  }

  init() {
    this.bindEvents();
    this.checkExistingSession();
  }

  bindEvents() {
    const loginForm = document.getElementById('loginForm');
    const togglePassword = document.getElementById('togglePassword');
    const fillDemoBtn = document.getElementById('fillDemo');

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    if (togglePassword) {
      togglePassword.addEventListener('click', () => this.togglePassword());
    }

    if (fillDemoBtn) {
      fillDemoBtn.addEventListener('click', () => this.fillDemoCredentials());
    }

    // Handle Enter key in form fields
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.closest('.login-form')) {
        e.preventDefault();
        this.handleLogin(e);
      }
    });
  }

  async handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;
    const loginBtn = document.getElementById('loginBtn');
    const errorMessage = document.getElementById('errorMessage');

    // Clear previous errors
    this.hideError();

    // Validate inputs
    if (!username || !password) {
      this.showError('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
      return;
    }

    // Show loading state
    this.setLoadingState(true);

    try {
      // Simulate API call delay
      await this.delay(1000);

      // Check credentials
      const user = this.users.find(u => 
        u.username === username && u.password === password
      );

      if (user) {
        // Create session
        const session = {
          user: {
            username: user.username,
            role: user.role,
            name: user.name
          },
          loginTime: new Date().toISOString(),
          remember: remember
        };

        // Store session
        if (remember) {
          localStorage.setItem(this.sessionKey, JSON.stringify(session));
        } else {
          sessionStorage.setItem(this.sessionKey, JSON.stringify(session));
        }

        // Show success animation
        this.showSuccessAnimation();

        // Redirect to admin page
        setTimeout(() => {
          window.location.href = '/admin.html';
        }, 1500);

      } else {
        this.showError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
      }

    } catch (error) {
      console.error('Login error:', error);
      this.showError('เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง');
    } finally {
      this.setLoadingState(false);
    }
  }

  togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.getElementById('togglePassword');
    const icon = toggleBtn.querySelector('i');

    if (passwordInput.type === 'password') {
      passwordInput.type = 'text';
      icon.classList.remove('fa-eye');
      icon.classList.add('fa-eye-slash');
      toggleBtn.setAttribute('title', 'ซ่อนรหัสผ่าน');
    } else {
      passwordInput.type = 'password';
      icon.classList.remove('fa-eye-slash');
      icon.classList.add('fa-eye');
      toggleBtn.setAttribute('title', 'แสดงรหัสผ่าน');
    }
  }

  fillDemoCredentials() {
    document.getElementById('username').value = 'boysanook';
    document.getElementById('password').value = '159753';
    
    // Add animation to highlight filled fields
    const inputs = document.querySelectorAll('#username, #password');
    inputs.forEach(input => {
      input.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
      input.style.borderColor = '#10b981';
      
      setTimeout(() => {
        input.style.backgroundColor = '';
        input.style.borderColor = '';
      }, 2000);
    });
  }

  setLoadingState(loading) {
    const loginBtn = document.getElementById('loginBtn');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const btnText = loginBtn.querySelector('span');

    if (loading) {
      loginBtn.classList.add('loading');
      loginBtn.disabled = true;
    } else {
      loginBtn.classList.remove('loading');
      loginBtn.disabled = false;
    }
  }

  showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    const errorText = errorMessage.querySelector('span');
    
    errorText.textContent = message;
    errorMessage.classList.add('show');

    // Auto hide after 5 seconds
    setTimeout(() => {
      this.hideError();
    }, 5000);
  }

  hideError() {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.classList.remove('show');
  }

  showSuccessAnimation() {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-animation';
    successDiv.innerHTML = '<i class="fas fa-check"></i>';
    
    document.body.appendChild(successDiv);

    setTimeout(() => {
      document.body.removeChild(successDiv);
    }, 1500);
  }

  checkExistingSession() {
    const session = this.getSession();
    
    if (session) {
      // Check if session is still valid (24 hours for remember, 2 hours for session)
      const loginTime = new Date(session.loginTime);
      const now = new Date();
      const maxAge = session.remember ? 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000; // 24h or 2h
      
      if (now - loginTime < maxAge) {
        // Session is still valid, redirect to admin
        window.location.href = '/admin.html';
        return;
      } else {
        // Session expired, clear it
        this.clearSession();
      }
    }
  }

  getSession() {
    try {
      const sessionData = localStorage.getItem(this.sessionKey) || sessionStorage.getItem(this.sessionKey);
      return sessionData ? JSON.parse(sessionData) : null;
    } catch (error) {
      console.error('Error parsing session data:', error);
      this.clearSession();
      return null;
    }
  }

  clearSession() {
    localStorage.removeItem(this.sessionKey);
    sessionStorage.removeItem(this.sessionKey);
  }

  static isAuthenticated() {
    const sessionKey = 'tkelectrical_admin_session';
    try {
      const sessionData = localStorage.getItem(sessionKey) || sessionStorage.getItem(sessionKey);
      if (!sessionData) return false;

      const session = JSON.parse(sessionData);
      const loginTime = new Date(session.loginTime);
      const now = new Date();
      const maxAge = session.remember ? 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
      
      return (now - loginTime) < maxAge;
    } catch (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
  }

  static getUser() {
    const sessionKey = 'tkelectrical_admin_session';
    try {
      const sessionData = localStorage.getItem(sessionKey) || sessionStorage.getItem(sessionKey);
      if (!sessionData) return null;

      const session = JSON.parse(sessionData);
      return session.user;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  static logout() {
    const sessionKey = 'tkelectrical_admin_session';
    localStorage.removeItem(sessionKey);
    sessionStorage.removeItem(sessionKey);
    window.location.href = '/login.html';
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Initialize login system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new LoginAuth();
});

// Export for use in other modules
window.LoginAuth = LoginAuth;
