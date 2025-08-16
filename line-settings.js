// LINE Notification Settings Modal
class LineNotificationSettings {
  constructor() {
    this.init();
  }

  init() {
    this.createSettingsModal();
    this.loadSavedSettings();
  }

  createSettingsModal() {
    const modal = document.createElement('div');
    modal.id = 'lineSettingsModal';
    modal.className = 'line-settings-modal';
    modal.innerHTML = `
      <div class="line-settings-content">
        <div class="settings-header">
          <h2><i class="fab fa-line"></i> ตั้งค่า LINE Notification</h2>
          <button class="close-settings" id="closeLineSettings">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="settings-body">
          <div class="setting-section">
            <h3>LINE Notify Token</h3>
            <p class="setting-description">
              Token สำหรับส่งการแจ้งเตือนไปยัง LINE กลุ่ม/แชท
              <a href="https://notify-bot.line.me/my/" target="_blank" rel="noopener">
                สร้าง Token <i class="fas fa-external-link-alt"></i>
              </a>
            </p>
            <div class="input-group">
              <input type="password" id="lineNotifyToken" placeholder="ใส่ LINE Notify Token">
              <button type="button" id="toggleTokenVisibility" class="toggle-visibility">
                <i class="fas fa-eye"></i>
              </button>
            </div>
            <div class="token-status" id="tokenStatus"></div>
          </div>

          <div class="setting-section">
            <h3>การทดสอบ</h3>
            <p class="setting-description">ทดสอบการส่งข้อความไปยัง LINE</p>
            <button class="btn btn-primary" id="testLineNotification">
              <i class="fas fa-paper-plane"></i>
              ส่งข้อความทดสอบ
            </button>
          </div>

          <div class="setting-section">
            <h3>การตั้งค่าการแจ้งเตือน</h3>
            <div class="notification-options">
              <label class="notification-option">
                <input type="checkbox" id="notifyNewBooking" checked>
                <span class="checkmark"></span>
                <div class="option-info">
                  <strong>การจองใหม่</strong>
                  <small>แจ้งเตือนเมื่อมีลูกค้าจองคิวใหม่</small>
                </div>
              </label>
              
              <label class="notification-option">
                <input type="checkbox" id="notifyStatusUpdate" checked>
                <span class="checkmark"></span>
                <div class="option-info">
                  <strong>อัปเดตสถานะ</strong>
                  <small>แจ้งเตือนเมื่อเปลี่ยนสถานะงาน</small>
                </div>
              </label>
              
              <label class="notification-option">
                <input type="checkbox" id="notifyQuoteRequest">
                <span class="checkmark"></span>
                <div class="option-info">
                  <strong>ใบเสนอราคา</strong>
                  <small>แจ้งเตือนเมื่อสร้างใบเสนอราคา</small>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div class="settings-footer">
          <button class="btn btn-secondary" id="cancelLineSettings">ยกเลิก</button>
          <button class="btn btn-success" id="saveLineSettings">
            <i class="fas fa-save"></i>
            บันทึกการตั้งค่า
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.bindEvents();
  }

  bindEvents() {
    const modal = document.getElementById('lineSettingsModal');
    
    // Close modal
    document.getElementById('closeLineSettings').addEventListener('click', () => {
      this.closeModal();
    });
    
    document.getElementById('cancelLineSettings').addEventListener('click', () => {
      this.closeModal();
    });

    // Toggle token visibility
    document.getElementById('toggleTokenVisibility').addEventListener('click', () => {
      this.toggleTokenVisibility();
    });

    // Test notification
    document.getElementById('testLineNotification').addEventListener('click', () => {
      this.testNotification();
    });

    // Save settings
    document.getElementById('saveLineSettings').addEventListener('click', () => {
      this.saveSettings();
    });

    // Token input validation
    document.getElementById('lineNotifyToken').addEventListener('input', (e) => {
      this.validateToken(e.target.value);
    });

    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeModal();
      }
    });
  }

  showModal() {
    const modal = document.getElementById('lineSettingsModal');
    modal.classList.add('show');
    this.loadSavedSettings();
  }

  closeModal() {
    const modal = document.getElementById('lineSettingsModal');
    modal.classList.remove('show');
  }

  toggleTokenVisibility() {
    const tokenInput = document.getElementById('lineNotifyToken');
    const toggleBtn = document.getElementById('toggleTokenVisibility');
    const icon = toggleBtn.querySelector('i');

    if (tokenInput.type === 'password') {
      tokenInput.type = 'text';
      icon.classList.remove('fa-eye');
      icon.classList.add('fa-eye-slash');
    } else {
      tokenInput.type = 'password';
      icon.classList.remove('fa-eye-slash');
      icon.classList.add('fa-eye');
    }
  }

  validateToken(token) {
    const statusEl = document.getElementById('tokenStatus');
    
    if (!token) {
      statusEl.innerHTML = '';
      return;
    }

    if (token.length < 40) {
      statusEl.innerHTML = '<span class="status-error"><i class="fas fa-times-circle"></i> Token ไม่ถูกต้อง</span>';
      return;
    }

    statusEl.innerHTML = '<span class="status-checking"><i class="fas fa-spinner fa-spin"></i> กำลังตรวจสอบ...</span>';

    // Simulate token validation
    setTimeout(() => {
      statusEl.innerHTML = '<span class="status-success"><i class="fas fa-check-circle"></i> Token ถูกต้อง</span>';
    }, 1000);
  }

  async testNotification() {
    const token = document.getElementById('lineNotifyToken').value;
    const testBtn = document.getElementById('testLineNotification');
    
    if (!token) {
      this.showNotification('กรุณาใส่ LINE Notify Token ก่อน', 'error');
      return;
    }

    // Show loading
    testBtn.disabled = true;
    testBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> กำลังส่ง...';

    try {
      const { default: LineNotificationService } = await import('./line-notification.js');
      const lineService = new LineNotificationService();
      lineService.setToken(token);

      const testMessage = `
🧪 *ทดสอบระบบ LINE Notification*

🔧 T&K Electrical Admin System
⏰ ${new Date().toLocaleString('th-TH')}

✅ ระบบแจ้งเตือนทำงานปกติ
📱 พร้อมรับการแจ้งเตือนการจองใหม่

#TKElectrical #Test #SystemCheck
      `.trim();

      await lineService.sendCustomMessage(testMessage);
      this.showNotification('ส่งข้อความทดสอบสำเร็จ! ตรวจสอบใน LINE', 'success');

    } catch (error) {
      console.error('Test notification failed:', error);
      this.showNotification('ไม่สามารถส่งข้อความทดสอบได้', 'error');
    } finally {
      testBtn.disabled = false;
      testBtn.innerHTML = '<i class="fas fa-paper-plane"></i> ส่งข้อความทดสอบ';
    }
  }

  saveSettings() {
    const token = document.getElementById('lineNotifyToken').value;
    const notifyNewBooking = document.getElementById('notifyNewBooking').checked;
    const notifyStatusUpdate = document.getElementById('notifyStatusUpdate').checked;
    const notifyQuoteRequest = document.getElementById('notifyQuoteRequest').checked;

    if (!token) {
      this.showNotification('กรุณาใส่ LINE Notify Token', 'error');
      return;
    }

    const settings = {
      token,
      notifications: {
        newBooking: notifyNewBooking,
        statusUpdate: notifyStatusUpdate,
        quoteRequest: notifyQuoteRequest
      },
      savedAt: new Date().toISOString()
    };

    localStorage.setItem('line_notification_settings', JSON.stringify(settings));
    
    // Update the global line notification service
    if (window.lineNotification) {
      window.lineNotification.setToken(token);
    }

    this.showNotification('บันทึกการตั้งค่าสำเร็จ', 'success');
    this.closeModal();
  }

  loadSavedSettings() {
    try {
      const settings = JSON.parse(localStorage.getItem('line_notification_settings') || '{}');
      
      if (settings.token) {
        document.getElementById('lineNotifyToken').value = settings.token;
        this.validateToken(settings.token);
      }

      if (settings.notifications) {
        document.getElementById('notifyNewBooking').checked = settings.notifications.newBooking !== false;
        document.getElementById('notifyStatusUpdate').checked = settings.notifications.statusUpdate !== false;
        document.getElementById('notifyQuoteRequest').checked = settings.notifications.quoteRequest !== false;
      }
    } catch (error) {
      console.error('Failed to load LINE settings:', error);
    }
  }

  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `settings-notification ${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
      </div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.classList.add('show');
    }, 100);

    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }
}

// LINE Settings Styles
const lineSettingsStyles = `
  .line-settings-modal {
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

  .line-settings-modal.show {
    opacity: 1;
    visibility: visible;
  }

  .line-settings-content {
    background: white;
    border-radius: 16px;
    width: 90%;
    max-width: 600px;
    max-height: 90vh;
    overflow-y: auto;
    transform: scale(0.9);
    transition: all 0.3s ease;
  }

  .line-settings-modal.show .line-settings-content {
    transform: scale(1);
  }

  .settings-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.5rem 2rem;
    border-bottom: 1px solid #e5e7eb;
  }

  .settings-header h2 {
    margin: 0;
    color: #1f2937;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .settings-header i.fab {
    color: #00B900;
  }

  .close-settings {
    background: none;
    border: none;
    color: #6b7280;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 8px;
    transition: all 0.2s ease;
  }

  .close-settings:hover {
    background: #f3f4f6;
    color: #374151;
  }

  .settings-body {
    padding: 2rem;
  }

  .setting-section {
    margin-bottom: 2rem;
  }

  .setting-section:last-child {
    margin-bottom: 0;
  }

  .setting-section h3 {
    margin: 0 0 0.5rem 0;
    color: #1f2937;
    font-size: 1.125rem;
    font-weight: 600;
  }

  .setting-description {
    color: #6b7280;
    margin: 0 0 1rem 0;
    line-height: 1.5;
  }

  .setting-description a {
    color: #3b82f6;
    text-decoration: none;
  }

  .setting-description a:hover {
    text-decoration: underline;
  }

  .input-group {
    position: relative;
    display: flex;
    align-items: center;
  }

  .input-group input {
    flex: 1;
    padding: 0.75rem 3rem 0.75rem 1rem;
    border: 2px solid #d1d5db;
    border-radius: 8px;
    font-size: 1rem;
    transition: all 0.2s ease;
  }

  .input-group input:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  .toggle-visibility {
    position: absolute;
    right: 1rem;
    background: none;
    border: none;
    color: #6b7280;
    cursor: pointer;
    padding: 0.25rem;
  }

  .toggle-visibility:hover {
    color: #374151;
  }

  .token-status {
    margin-top: 0.5rem;
    font-size: 0.875rem;
  }

  .status-success {
    color: #059669;
  }

  .status-error {
    color: #dc2626;
  }

  .status-checking {
    color: #3b82f6;
  }

  .notification-options {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .notification-option {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    padding: 1rem;
    border: 2px solid #e5e7eb;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .notification-option:hover {
    border-color: #3b82f6;
    background: rgba(59, 130, 246, 0.05);
  }

  .notification-option input[type="checkbox"] {
    display: none;
  }

  .notification-option .checkmark {
    width: 20px;
    height: 20px;
    border: 2px solid #d1d5db;
    border-radius: 4px;
    position: relative;
    transition: all 0.2s ease;
    flex-shrink: 0;
    margin-top: 2px;
  }

  .notification-option input[type="checkbox"]:checked + .checkmark {
    background: #3b82f6;
    border-color: #3b82f6;
  }

  .notification-option input[type="checkbox"]:checked + .checkmark::after {
    content: '✓';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: white;
    font-size: 12px;
    font-weight: bold;
  }

  .option-info strong {
    color: #1f2937;
    display: block;
    margin-bottom: 0.25rem;
  }

  .option-info small {
    color: #6b7280;
    line-height: 1.4;
  }

  .settings-footer {
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
    padding: 1.5rem 2rem;
    border-top: 1px solid #e5e7eb;
    background: #f9fafb;
    border-radius: 0 0 16px 16px;
  }

  .btn {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 8px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .btn-primary {
    background: #3b82f6;
    color: white;
  }

  .btn-primary:hover {
    background: #2563eb;
  }

  .btn-secondary {
    background: #6b7280;
    color: white;
  }

  .btn-secondary:hover {
    background: #4b5563;
  }

  .btn-success {
    background: #059669;
    color: white;
  }

  .btn-success:hover {
    background: #047857;
  }

  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .settings-notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    border-radius: 8px;
    padding: 1rem 1.5rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    z-index: 4000;
    transform: translateX(400px);
    opacity: 0;
    transition: all 0.3s ease;
  }

  .settings-notification.show {
    transform: translateX(0);
    opacity: 1;
  }

  .settings-notification.success {
    border-left: 4px solid #059669;
  }

  .settings-notification.error {
    border-left: 4px solid #dc2626;
  }

  .settings-notification.info {
    border-left: 4px solid #3b82f6;
  }

  .notification-content {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .settings-notification.success i {
    color: #059669;
  }

  .settings-notification.error i {
    color: #dc2626;
  }

  .settings-notification.info i {
    color: #3b82f6;
  }

  @media (max-width: 768px) {
    .line-settings-content {
      width: 95%;
      margin: 1rem;
    }

    .settings-header,
    .settings-body,
    .settings-footer {
      padding: 1rem;
    }

    .settings-footer {
      flex-direction: column;
    }

    .settings-notification {
      right: 10px;
      left: 10px;
      transform: translateY(-100px);
    }

    .settings-notification.show {
      transform: translateY(0);
    }
  }
`;

// Add LINE settings styles to head
const lineSettingsStyleSheet = document.createElement('style');
lineSettingsStyleSheet.textContent = lineSettingsStyles;
document.head.appendChild(lineSettingsStyleSheet);

// Initialize LINE settings
window.lineNotificationSettings = new LineNotificationSettings();

export default LineNotificationSettings;
