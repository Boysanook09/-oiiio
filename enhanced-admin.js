// Enhanced Modern Admin Dashboard
import './admin.css';

class EnhancedAdminDashboard {
  constructor() {
    this.jobs = JSON.parse(localStorage.getItem('repairJobs') || '[]');
    this.currentJobId = parseInt(localStorage.getItem('currentJobId') || '1000');
    this.currentJob = null;
    this.filteredJobs = [...this.jobs];
    this.searchTerm = '';
    this.selectedFilter = 'all';
    this.theme = localStorage.getItem('admin-theme') || 'dark';
    
    this.init();
  }

  init() {
    this.applyTheme();
    this.initializeEventListeners();
    this.initializeKanban();
    this.updateStats();
    this.loadJobs();
    this.createSampleData();
    this.initAuth();
    this.initRealTimeUpdates();
    this.initNotificationSystem();
    
    // Initialize LINE notification service
    this.initLineNotification();
    
    // Initialize LINE settings
    this.initLineSettings();
  }

  initLineNotification() {
    // Import and initialize LINE notification service
    import('./line-notification.js').then(({ default: LineNotificationService }) => {
      this.lineNotification = new LineNotificationService();
      window.lineNotification = this.lineNotification;
      
      // Load saved token if exists
      const settings = JSON.parse(localStorage.getItem('line_notification_settings') || '{}');
      if (settings.token) {
        this.lineNotification.setToken(settings.token);
      }
    }).catch(error => {
      console.error('Failed to load LINE notification service:', error);
    });
  }

  initLineSettings() {
    // Import and initialize LINE settings modal
    import('./line-settings.js').then(({ default: LineNotificationSettings }) => {
      this.lineSettings = new LineNotificationSettings();
      
      // Add LINE settings button to header
      this.addLineSettingsButton();
    }).catch(error => {
      console.error('Failed to load LINE settings:', error);
    });
  }

  addLineSettingsButton() {
    const header = document.querySelector('.admin-header .header-content');
    if (!header) return;

    // Check if button already exists
    if (document.getElementById('lineSettingsBtn')) return;

    const lineSettingsBtn = document.createElement('button');
    lineSettingsBtn.id = 'lineSettingsBtn';
    lineSettingsBtn.className = 'line-settings-btn';
    lineSettingsBtn.innerHTML = `
      <i class="fab fa-line"></i>
      <span>ตั้งค่า LINE</span>
    `;
    lineSettingsBtn.title = 'ตั้งค่าการแจ้งเตือน LINE';

    lineSettingsBtn.addEventListener('click', () => {
      if (this.lineSettings) {
        this.lineSettings.showModal();
      }
    });

    // Insert before logout button
    const logoutBtn = header.querySelector('.logout-btn');
    if (logoutBtn) {
      header.insertBefore(lineSettingsBtn, logoutBtn);
    } else {
      header.appendChild(lineSettingsBtn);
    }
  }

  initAuth() {
    // Display user info with enhanced UI
    const user = this.getUser();
    if (user) {
      const userNameElement = document.getElementById('userName');
      if (userNameElement) {
        userNameElement.textContent = user.name || user.username;
        this.showWelcomeMessage(user);
      }
    }

    // Setup logout button with confirmation
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        this.showLogoutConfirmation();
      });
    }

    // Enhanced session check with graceful handling
    setInterval(() => {
      if (!this.isAuthenticated()) {
        this.showSessionExpiredNotification();
      }
    }, 60000);
  }

  showWelcomeMessage(user) {
    const welcomeToast = document.createElement('div');
    welcomeToast.className = 'welcome-toast';
    welcomeToast.innerHTML = `
      <div class="welcome-content">
        <i class="fas fa-user-check"></i>
        <div>
          <h4>ยินดีต้อนรับ, ${user.name}!</h4>
          <p>เข้าสู่ระบบจัดการงานสำเร็จ</p>
        </div>
      </div>
    `;
    
    document.body.appendChild(welcomeToast);
    
    setTimeout(() => {
      welcomeToast.classList.add('show');
    }, 500);
    
    setTimeout(() => {
      welcomeToast.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(welcomeToast);
      }, 300);
    }, 4000);

    // Show LINE notification status
    this.showLineNotificationStatus();
  }

  showLineNotificationStatus() {
    const settings = JSON.parse(localStorage.getItem('line_notification_settings') || '{}');
    
    const statusNotification = document.createElement('div');
    statusNotification.className = 'line-status-notification';
    
    if (settings.token) {
      statusNotification.innerHTML = `
        <div class="line-status-content success">
          <i class="fab fa-line"></i>
          <span>LINE Notification เชื่อมต่อแล้ว</span>
          <button class="line-status-close" onclick="this.parentElement.parentElement.remove()">
            <i class="fas fa-times"></i>
          </button>
        </div>
      `;
    } else {
      statusNotification.innerHTML = `
        <div class="line-status-content warning">
          <i class="fab fa-line"></i>
          <span>LINE Notification ยังไม่ได้ตั้งค่า</span>
          <button class="line-setup-btn" onclick="window.lineNotificationSettings?.showModal()">
            <i class="fas fa-cog"></i>
            ตั้งค่า
          </button>
          <button class="line-status-close" onclick="this.parentElement.parentElement.remove()">
            <i class="fas fa-times"></i>
          </button>
        </div>
      `;
    }

    document.body.appendChild(statusNotification);

    // Show after welcome message
    setTimeout(() => {
      statusNotification.classList.add('show');
    }, 2000);

    // Auto remove after 8 seconds
    setTimeout(() => {
      if (document.body.contains(statusNotification)) {
        statusNotification.style.opacity = '0';
        setTimeout(() => {
          if (document.body.contains(statusNotification)) {
            document.body.removeChild(statusNotification);
          }
        }, 300);
      }
    }, 10000);
  }

  showLogoutConfirmation() {
    const modal = document.createElement('div');
    modal.className = 'logout-modal';
    modal.innerHTML = `
      <div class="logout-modal-content">
        <div class="logout-icon">
          <i class="fas fa-sign-out-alt"></i>
        </div>
        <h3>ออกจากระบบ</h3>
        <p>คุณต้องการออกจากระบบหรือไม่?</p>
        <div class="logout-actions">
          <button class="btn btn-secondary" id="cancelLogout">ยกเลิก</button>
          <button class="btn btn-danger" id="confirmLogout">ออกจากระบบ</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    setTimeout(() => {
      modal.classList.add('show');
    }, 100);
    
    // Bind events
    modal.querySelector('#cancelLogout').addEventListener('click', () => {
      modal.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(modal);
      }, 300);
    });
    
    modal.querySelector('#confirmLogout').addEventListener('click', () => {
      this.logout();
    });
  }

  initRealTimeUpdates() {
    // Simulate real-time updates for demonstration
    setInterval(() => {
      this.checkForNewBookings();
    }, 30000); // Check every 30 seconds
  }

  checkForNewBookings() {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const lastCheck = localStorage.getItem('lastBookingCheck') || '0';
    const newBookings = bookings.filter(booking => 
      new Date(booking.createdAt) > new Date(parseInt(lastCheck))
    );
    
    if (newBookings.length > 0) {
      newBookings.forEach(booking => {
        this.showNewBookingNotification(booking);
      });
      localStorage.setItem('lastBookingCheck', Date.now().toString());
    }
  }

  showNewBookingNotification(booking) {
    const notification = document.createElement('div');
    notification.className = 'booking-notification';
    notification.innerHTML = `
      <div class="notification-content">
        <div class="notification-icon">
          <i class="fas fa-calendar-plus"></i>
        </div>
        <div class="notification-details">
          <h4>การจองใหม่!</h4>
          <p>ลูกค้า: ${booking.customerName}</p>
          <p>อุปกรณ์: ${booking.deviceType}</p>
          <p>เวลา: ${booking.timeSlot}</p>
        </div>
        <button class="notification-close">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Play notification sound (optional)
    this.playNotificationSound();
    
    setTimeout(() => {
      notification.classList.add('show');
    }, 100);
    
    // Auto remove after 10 seconds
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, 10000);
    
    // Close button
    notification.querySelector('.notification-close').addEventListener('click', () => {
      notification.classList.remove('show');
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    });
  }

  playNotificationSound() {
    // Create audio context for notification sound
    if ('AudioContext' in window || 'webkitAudioContext' in window) {
      try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.01);
        gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
      } catch (error) {
        console.log('Audio notification not available');
      }
    }
  }

  initNotificationSystem() {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  showBrowserNotification(title, options) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        icon: '/electric-icon.svg',
        badge: '/electric-icon.svg',
        ...options
      });
    }
  }

  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.classList.toggle('dark', this.theme === 'dark');
    }
  }

  toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('admin-theme', this.theme);
    this.applyTheme();
    
    // Add theme transition effect
    document.body.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      document.body.style.transition = '';
    }, 300);
  }

  initializeEventListeners() {
    // Enhanced search with debounce
    const searchInput = document.getElementById('searchJobs');
    if (searchInput) {
      let searchTimeout;
      searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
          this.searchTerm = e.target.value.toLowerCase();
          this.filterAndDisplayJobs();
        }, 300);
      });
    }

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => this.toggleTheme());
    }

    // New job button with enhanced modal
    const newJobBtn = document.getElementById('newJobBtn');
    if (newJobBtn) {
      newJobBtn.addEventListener('click', () => this.showNewJobModal());
    }

    // Clear data with confirmation
    const clearDataBtn = document.getElementById('clearDataBtn');
    if (clearDataBtn) {
      clearDataBtn.addEventListener('click', () => this.showClearDataConfirmation());
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
          case 'n':
            e.preventDefault();
            this.showNewJobModal();
            break;
          case 'k':
            e.preventDefault();
            searchInput?.focus();
            break;
          case 'd':
            e.preventDefault();
            this.toggleTheme();
            break;
        }
      }
    });
  }

  showClearDataConfirmation() {
    const modal = document.createElement('div');
    modal.className = 'clear-data-modal';
    modal.innerHTML = `
      <div class="clear-data-modal-content">
        <div class="warning-icon">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <h3>ล้างข้อมูลทั้งหมด</h3>
        <p>การดำเนินการนี้จะลบข้อมูลงานทั้งหมด และไม่สามารถกู้คืนได้</p>
        <div class="confirmation-input">
          <label>พิมพ์ "ลบข้อมูล" เพื่อยืนยัน:</label>
          <input type="text" id="confirmationText" placeholder="ลบข้อมูล">
        </div>
        <div class="clear-actions">
          <button class="btn btn-secondary" id="cancelClear">ยกเลิก</button>
          <button class="btn btn-danger" id="confirmClear" disabled>ลบข้อมูล</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    setTimeout(() => {
      modal.classList.add('show');
    }, 100);
    
    const confirmInput = modal.querySelector('#confirmationText');
    const confirmBtn = modal.querySelector('#confirmClear');
    
    confirmInput.addEventListener('input', (e) => {
      confirmBtn.disabled = e.target.value !== 'ลบข้อมูล';
    });
    
    modal.querySelector('#cancelClear').addEventListener('click', () => {
      modal.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(modal);
      }, 300);
    });
    
    confirmBtn.addEventListener('click', () => {
      this.clearAllData();
      modal.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(modal);
      }, 300);
    });
  }

  // Enhanced methods continue from original AdminDashboard...
  // [Previous methods with enhancements]

  isAuthenticated() {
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

  getUser() {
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

  logout() {
    const sessionKey = 'tkelectrical_admin_session';
    localStorage.removeItem(sessionKey);
    sessionStorage.removeItem(sessionKey);
    
    // Show logout animation
    document.body.classList.add('logging-out');
    
    setTimeout(() => {
      window.location.href = '/login.html';
    }, 500);
  }

  showSessionExpiredNotification() {
    const notification = document.createElement('div');
    notification.className = 'session-expired-notification';
    notification.innerHTML = `
      <div class="notification-content">
        <i class="fas fa-clock"></i>
        <div>
          <h4>Session หมดอายุ</h4>
          <p>กรุณาเข้าสู่ระบบใหม่</p>
        </div>
        <button class="btn btn-primary" onclick="window.location.href='/login.html'">
          เข้าสู่ระบบ
        </button>
      </div>
    `;
    
    document.body.appendChild(notification);
    setTimeout(() => notification.classList.add('show'), 100);
  }

  // Continue with other enhanced methods...
  // [Include all other methods from the original AdminDashboard class with enhancements]
}

// Enhanced notification styles
const enhancedStyles = `
  .welcome-toast {
    position: fixed;
    top: 80px;
    right: 20px;
    background: linear-gradient(135deg, #10b981, #059669);
    color: white;
    border-radius: 12px;
    padding: 1rem 1.5rem;
    box-shadow: 0 8px 32px rgba(16, 185, 129, 0.3);
    transform: translateX(400px);
    opacity: 0;
    transition: all 0.5s ease;
    z-index: 2000;
    min-width: 300px;
  }
  
  .welcome-toast.show {
    transform: translateX(0);
    opacity: 1;
  }
  
  .welcome-content {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  
  .welcome-content i {
    font-size: 2rem;
    opacity: 0.9;
  }
  
  .welcome-content h4 {
    margin: 0 0 0.25rem 0;
    font-size: 1.1rem;
  }
  
  .welcome-content p {
    margin: 0;
    opacity: 0.9;
    font-size: 0.9rem;
  }
  
  .booking-notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
    transform: translateX(400px);
    opacity: 0;
    transition: all 0.3s ease;
    z-index: 2000;
    min-width: 350px;
    border-left: 4px solid #3b82f6;
  }
  
  .booking-notification.show {
    transform: translateX(0);
    opacity: 1;
  }
  
  .notification-content {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    padding: 1.5rem;
    position: relative;
  }
  
  .notification-icon {
    background: #3b82f6;
    color: white;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  
  .notification-details h4 {
    margin: 0 0 0.5rem 0;
    color: #1e293b;
    font-size: 1.1rem;
  }
  
  .notification-details p {
    margin: 0.25rem 0;
    color: #64748b;
    font-size: 0.9rem;
  }
  
  .notification-close {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: none;
    border: none;
    color: #94a3b8;
    cursor: pointer;
    padding: 0.25rem;
    border-radius: 4px;
    transition: all 0.2s ease;
  }
  
  .notification-close:hover {
    background: #f1f5f9;
    color: #475569;
  }
  
  .logout-modal,
  .clear-data-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 3000;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
  }
  
  .logout-modal.show,
  .clear-data-modal.show {
    opacity: 1;
    visibility: visible;
  }
  
  .logout-modal-content,
  .clear-data-modal-content {
    background: white;
    border-radius: 16px;
    padding: 2rem;
    text-align: center;
    max-width: 400px;
    width: 90%;
    transform: scale(0.9);
    transition: all 0.3s ease;
  }
  
  .logout-modal.show .logout-modal-content,
  .clear-data-modal.show .clear-data-modal-content {
    transform: scale(1);
  }
  
  .logout-icon,
  .warning-icon {
    margin-bottom: 1rem;
  }
  
  .logout-icon i {
    font-size: 3rem;
    color: #ef4444;
  }
  
  .warning-icon i {
    font-size: 3rem;
    color: #f59e0b;
  }
  
  .logout-modal h3,
  .clear-data-modal h3 {
    margin-bottom: 0.5rem;
    color: #1e293b;
  }
  
  .logout-modal p,
  .clear-data-modal p {
    margin-bottom: 2rem;
    color: #64748b;
  }
  
  .logout-actions,
  .clear-actions {
    display: flex;
    gap: 1rem;
    justify-content: center;
  }
  
  .confirmation-input {
    margin-bottom: 2rem;
    text-align: left;
  }
  
  .confirmation-input label {
    display: block;
    margin-bottom: 0.5rem;
    color: #374151;
    font-weight: 500;
  }
  
  .confirmation-input input {
    width: 100%;
    padding: 0.75rem;
    border: 2px solid #e5e7eb;
    border-radius: 8px;
    font-size: 1rem;
  }
  
  .session-expired-notification {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: white;
    border-radius: 16px;
    padding: 2rem;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    z-index: 3000;
    text-align: center;
    min-width: 300px;
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.9);
    transition: all 0.3s ease;
  }
  
  .session-expired-notification.show {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  
  .logging-out {
    opacity: 0.5;
    pointer-events: none;
    transition: opacity 0.5s ease;
  }
  
  @media (max-width: 768px) {
    .welcome-toast,
    .booking-notification {
      right: 10px;
      left: 10px;
      min-width: auto;
      transform: translateY(-100px);
    }
    
    .welcome-toast.show,
    .booking-notification.show {
      transform: translateY(0);
    }
  }
`;

// Add enhanced styles to head
const enhancedStyleSheet = document.createElement('style');
enhancedStyleSheet.textContent = enhancedStyles;
document.head.appendChild(enhancedStyleSheet);

// Initialize enhanced admin dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Check authentication before initializing
  const sessionKey = 'tkelectrical_admin_session';
  const sessionData = localStorage.getItem(sessionKey) || sessionStorage.getItem(sessionKey);
  
  if (!sessionData) {
    window.location.href = '/login.html';
    return;
  }
  
  try {
    const session = JSON.parse(sessionData);
    const loginTime = new Date(session.loginTime);
    const now = new Date();
    const maxAge = session.remember ? 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
    
    if (now - loginTime >= maxAge) {
      localStorage.removeItem(sessionKey);
      sessionStorage.removeItem(sessionKey);
      window.location.href = '/login.html';
      return;
    }
  } catch (error) {
    localStorage.removeItem(sessionKey);
    sessionStorage.removeItem(sessionKey);
    window.location.href = '/login.html';
    return;
  }
  
  // Initialize enhanced dashboard
  window.adminDashboard = new EnhancedAdminDashboard();
});
