// Modern Booking System with LINE Notification
class BookingSystem {
  constructor() {
    this.currentStep = 1;
    this.maxStep = 4;
    this.bookingData = {};
    this.selectedDate = null;
    this.timeSlots = [
      { value: '09:00-12:00', label: 'ช่วงเช้า', icon: 'fas fa-sun' },
      { value: '13:00-17:00', label: 'ช่วงบ่าย', icon: 'fas fa-sun' },
      { value: '18:00-20:00', label: 'ช่วงเย็น', icon: 'fas fa-moon' }
    ];
    
    this.init();
  }

  init() {
    this.bindEvents();
    this.initDatePicker();
    this.initPhoneValidation();
    this.updateProgressSteps();
  }

  bindEvents() {
    // Step navigation
    document.querySelectorAll('.next-step').forEach(btn => {
      btn.addEventListener('click', () => this.nextStep());
    });

    document.querySelectorAll('.prev-step').forEach(btn => {
      btn.addEventListener('click', () => this.prevStep());
    });

    // Form submission
    const form = document.getElementById('bookingForm');
    form.addEventListener('submit', (e) => this.handleSubmit(e));

    // Modal actions
    document.getElementById('downloadTicket')?.addEventListener('click', () => this.downloadTicket());
    document.getElementById('shareTicket')?.addEventListener('click', () => this.shareTicket());

    // Close modal on outside click
    document.getElementById('successModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'successModal') {
        this.closeModal();
      }
    });

    // Device type change
    document.getElementById('deviceType')?.addEventListener('change', (e) => {
      this.updateDeviceInfo(e.target.value);
    });

    // Service type change
    document.querySelectorAll('input[name="serviceType"]').forEach(radio => {
      radio.addEventListener('change', () => this.updateServiceInfo());
    });
  }

  initDatePicker() {
    const datePicker = document.getElementById('datePicker');
    if (!datePicker) return;

    // Create simple date picker
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    datePicker.innerHTML = this.generateDatePickerHTML(today, nextWeek);
    
    // Bind date selection events
    datePicker.querySelectorAll('.date-option').forEach(option => {
      option.addEventListener('click', (e) => {
        datePicker.querySelectorAll('.date-option').forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');
        this.selectedDate = option.dataset.date;
        this.updateTimeSlots();
      });
    });
  }

  generateDatePickerHTML(startDate, endDate) {
    let html = '<div class="date-grid">';
    const current = new Date(startDate);
    
    while (current <= endDate) {
      if (current >= new Date()) { // Only show future dates
        const dateStr = current.toISOString().split('T')[0];
        const dayName = current.toLocaleDateString('th-TH', { weekday: 'short' });
        const day = current.getDate();
        const month = current.toLocaleDateString('th-TH', { month: 'short' });
        
        html += `
          <div class="date-option" data-date="${dateStr}">
            <span class="day-name">${dayName}</span>
            <span class="day-number">${day}</span>
            <span class="month-name">${month}</span>
          </div>
        `;
      }
      current.setDate(current.getDate() + 1);
    }
    
    html += '</div>';
    return html;
  }

  updateTimeSlots() {
    const timeSlotsContainer = document.getElementById('timeSlots');
    if (!timeSlotsContainer || !this.selectedDate) return;

    // Check if selected date is today
    const today = new Date().toISOString().split('T')[0];
    const currentHour = new Date().getHours();
    
    let html = '';
    this.timeSlots.forEach(slot => {
      const [startHour] = slot.value.split('-')[0].split(':').map(Number);
      const isDisabled = this.selectedDate === today && currentHour >= startHour;
      
      html += `
        <label class="time-slot ${isDisabled ? 'disabled' : ''}">
          <input type="radio" name="timeSlot" value="${slot.value}" ${isDisabled ? 'disabled' : ''} required>
          <span class="slot-display">
            <i class="${slot.icon}"></i>
            <div>
              <strong>${slot.value}</strong>
              <small>${slot.label}</small>
            </div>
          </span>
        </label>
      `;
    });
    
    timeSlotsContainer.innerHTML = html;
  }

  initPhoneValidation() {
    const phoneInput = document.getElementById('customerPhone');
    if (!phoneInput) return;

    phoneInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      
      if (value.length > 0) {
        if (value.length <= 3) {
          value = value;
        } else if (value.length <= 6) {
          value = value.slice(0, 3) + '-' + value.slice(3);
        } else {
          value = value.slice(0, 3) + '-' + value.slice(3, 6) + '-' + value.slice(6, 10);
        }
      }
      
      e.target.value = value;
    });
  }

  nextStep() {
    if (!this.validateCurrentStep()) return;
    
    this.collectStepData();
    
    if (this.currentStep < this.maxStep) {
      this.currentStep++;
      this.showStep(this.currentStep);
      this.updateProgressSteps();
      
      if (this.currentStep === 4) {
        this.showBookingSummary();
      }
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.showStep(this.currentStep);
      this.updateProgressSteps();
    }
  }

  showStep(step) {
    document.querySelectorAll('.form-step').forEach(stepEl => {
      stepEl.classList.remove('active');
    });
    
    document.querySelector(`[data-step="${step}"]`).classList.add('active');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateProgressSteps() {
    document.querySelectorAll('.step').forEach((step, index) => {
      const stepNumber = index + 1;
      step.classList.remove('active', 'completed');
      
      if (stepNumber < this.currentStep) {
        step.classList.add('completed');
      } else if (stepNumber === this.currentStep) {
        step.classList.add('active');
      }
    });
  }

  validateCurrentStep() {
    const currentStepEl = document.querySelector(`[data-step="${this.currentStep}"]`);
    const requiredFields = currentStepEl.querySelectorAll('[required]');
    
    let isValid = true;
    requiredFields.forEach(field => {
      if (!field.value.trim()) {
        field.focus();
        this.showFieldError(field, 'กรุณากรอกข้อมูลนี้');
        isValid = false;
        return false;
      }
      
      // Validate phone number
      if (field.name === 'customerPhone') {
        const phoneRegex = /^\d{3}-\d{3}-\d{4}$/;
        if (!phoneRegex.test(field.value)) {
          this.showFieldError(field, 'รูปแบบเบอร์โทรไม่ถูกต้อง');
          isValid = false;
          return false;
        }
      }
      
      // Validate email
      if (field.name === 'customerEmail' && field.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value)) {
          this.showFieldError(field, 'รูปแบบอีเมลไม่ถูกต้อง');
          isValid = false;
          return false;
        }
      }
      
      this.clearFieldError(field);
    });
    
    // Special validation for step 3 (date and time)
    if (this.currentStep === 3) {
      if (!this.selectedDate) {
        this.showError('กรุณาเลือกวันที่');
        isValid = false;
      }
      
      const timeSlot = currentStepEl.querySelector('input[name="timeSlot"]:checked');
      if (!timeSlot) {
        this.showError('กรุณาเลือกช่วงเวลา');
        isValid = false;
      }
    }
    
    return isValid;
  }

  collectStepData() {
    const currentStepEl = document.querySelector(`[data-step="${this.currentStep}"]`);
    const formData = new FormData(document.getElementById('bookingForm'));
    
    // Update booking data
    for (let [key, value] of formData.entries()) {
      this.bookingData[key] = value;
    }
    
    // Add selected date
    if (this.selectedDate) {
      this.bookingData.selectedDate = this.selectedDate;
    }
  }

  showBookingSummary() {
    const summaryContainer = document.getElementById('bookingSummary');
    if (!summaryContainer) return;

    const selectedDateFormatted = this.selectedDate ? 
      new Date(this.selectedDate).toLocaleDateString('th-TH', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }) : '';

    summaryContainer.innerHTML = `
      <div class="summary-section">
        <h4><i class="fas fa-user"></i> ข้อมูลลูกค้า</h4>
        <p>ชื่อ: ${this.bookingData.customerName}</p>
        <p>เบอร์โทร: ${this.bookingData.customerPhone}</p>
        ${this.bookingData.customerEmail ? `<p>อีเมล: ${this.bookingData.customerEmail}</p>` : ''}
        <p>ที่อยู่: ${this.bookingData.customerAddress}</p>
      </div>
      
      <div class="summary-section">
        <h4><i class="fas fa-tools"></i> รายละเอียดงาน</h4>
        <p>ประเภทเครื่องใช้ไฟฟ้า: ${this.bookingData.deviceType}</p>
        ${this.bookingData.deviceBrand ? `<p>ยี่ห้อ/รุ่น: ${this.bookingData.deviceBrand}</p>` : ''}
        <p>อาการเสีย: ${this.bookingData.problemDescription}</p>
        <p>ประเภทบริการ: ${this.bookingData.serviceType}</p>
      </div>
      
      <div class="summary-section">
        <h4><i class="fas fa-calendar-alt"></i> วันเวลานัดหมาย</h4>
        <p>วันที่: ${selectedDateFormatted}</p>
        <p>เวลา: ${this.bookingData.timeSlot}</p>
        ${this.bookingData.additionalNotes ? `<p>หมายเหตุ: ${this.bookingData.additionalNotes}</p>` : ''}
      </div>
    `;
  }

  async handleSubmit(e) {
    e.preventDefault();
    
    if (!this.validateCurrentStep()) return;
    
    this.collectStepData();
    
    // Check terms acceptance
    const acceptTerms = document.getElementById('acceptTerms').checked;
    if (!acceptTerms) {
      this.showError('กรุณายอมรับเงื่อนไขการให้บริการ');
      return;
    }

    // Show loading
    this.showLoading(true);

    try {
      // Generate booking ID
      const bookingId = this.generateBookingId();
      this.bookingData.bookingId = bookingId;
      this.bookingData.createdAt = new Date().toISOString();
      this.bookingData.status = 'รอดำเนินการ';

      // Save to localStorage (simulate database)
      this.saveBooking();

      // Send LINE notification
      await this.sendLineNotification();

      // Show success modal
      this.showSuccessModal();

    } catch (error) {
      console.error('Booking submission error:', error);
      this.showError('เกิดข้อผิดพลาดในการส่งคำขอจอง กรุณาลองใหม่อีกครั้ง');
    } finally {
      this.showLoading(false);
    }
  }

  generateBookingId() {
    const prefix = 'TK';
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}${timestamp}${random}`;
  }

  saveBooking() {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    bookings.push(this.bookingData);
    localStorage.setItem('bookings', JSON.stringify(bookings));
    
    // Also save to repair jobs for admin system
    const repairJobs = JSON.parse(localStorage.getItem('repairJobs') || '[]');
    const newJob = {
      id: this.bookingData.bookingId,
      customerName: this.bookingData.customerName,
      phone: this.bookingData.customerPhone,
      email: this.bookingData.customerEmail || '',
      address: this.bookingData.customerAddress,
      device: this.bookingData.deviceType,
      brand: this.bookingData.deviceBrand || '',
      problem: this.bookingData.problemDescription,
      serviceType: this.bookingData.serviceType,
      appointmentDate: this.bookingData.selectedDate,
      appointmentTime: this.bookingData.timeSlot,
      notes: this.bookingData.additionalNotes || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
      source: 'online_booking'
    };
    
    repairJobs.push(newJob);
    localStorage.setItem('repairJobs', JSON.stringify(repairJobs));
  }

  async sendLineNotification() {
    try {
      // Import LINE notification service
      const { default: LineNotificationService } = await import('./line-notification.js');
      const lineService = new LineNotificationService();
      
      // Send booking notification
      const result = await lineService.notifyNewBooking(this.bookingData);
      
      if (result.status === 200) {
        console.log('✅ LINE notification sent successfully');
      } else {
        console.warn('⚠️ LINE notification failed:', result);
      }
      
      return result;
    } catch (error) {
      console.error('❌ LINE notification error:', error);
      
      // Fallback: แสดงข้อความใน console สำหรับการทดสอบ
      console.log('📱 จำลองการส่ง LINE Notification:');
      console.log('-----------------------------------');
      console.log(`🔧 T&K Electrical - การจองใหม่`);
      console.log(`📋 หมายเลขจอง: ${this.bookingData.bookingId}`);
      console.log(`👤 ลูกค้า: ${this.bookingData.customerName}`);
      console.log(`📞 โทร: ${this.bookingData.customerPhone}`);
      console.log(`⚡ อุปกรณ์: ${this.bookingData.deviceType}`);
      console.log(`📅 วันที่: ${this.selectedDate}`);
      console.log(`⏰ เวลา: ${this.bookingData.timeSlot}`);
      console.log('-----------------------------------');
      
      return { status: 'demo', message: 'Notification logged to console' };
    }
  }

  createLineMessage() {
    const selectedDateFormatted = new Date(this.selectedDate).toLocaleDateString('th-TH', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    return `
🔧 *มีการจองคิวซ่อมใหม่* 🔧

📋 **หมายเลขจอง:** ${this.bookingData.bookingId}

👤 **ข้อมูลลูกค้า:**
• ชื่อ: ${this.bookingData.customerName}
• เบอร์: ${this.bookingData.customerPhone}
• ที่อยู่: ${this.bookingData.customerAddress}

🔧 **รายละเอียดงาน:**
• อุปกรณ์: ${this.bookingData.deviceType}
• ยี่ห้อ/รุ่น: ${this.bookingData.deviceBrand || 'ไม่ระบุ'}
• อาการเสีย: ${this.bookingData.problemDescription}
• ประเภทบริการ: ${this.bookingData.serviceType}

📅 **วันเวลานัดหมาย:**
• วันที่: ${selectedDateFormatted}
• เวลา: ${this.bookingData.timeSlot}

${this.bookingData.additionalNotes ? `📝 **หมายเหตุ:** ${this.bookingData.additionalNotes}` : ''}

กรุณาติดต่อลูกค้าเพื่อยืนยันการนัดหมาย
    `.trim();
  }

  showSuccessModal() {
    const modal = document.getElementById('successModal');
    this.generateBookingTicket();
    modal.classList.add('show');
  }

  closeModal() {
    const modal = document.getElementById('successModal');
    modal.classList.remove('show');
  }

  generateBookingTicket() {
    const ticketContainer = document.getElementById('bookingTicket');
    if (!ticketContainer) return;

    const selectedDateFormatted = new Date(this.selectedDate).toLocaleDateString('th-TH', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    ticketContainer.innerHTML = `
      <div class="ticket-header">
        <div class="ticket-logo">
          <i class="fas fa-bolt"></i>
          T&K Electrical
        </div>
        <div class="ticket-number">#${this.bookingData.bookingId}</div>
      </div>
      
      <div class="ticket-content">
        <div class="ticket-row">
          <span class="ticket-label">ชื่อลูกค้า</span>
          <span class="ticket-value">${this.bookingData.customerName}</span>
        </div>
        <div class="ticket-row">
          <span class="ticket-label">เบอร์โทรศัพท์</span>
          <span class="ticket-value">${this.bookingData.customerPhone}</span>
        </div>
        <div class="ticket-row">
          <span class="ticket-label">อุปกรณ์</span>
          <span class="ticket-value">${this.bookingData.deviceType}</span>
        </div>
        <div class="ticket-row">
          <span class="ticket-label">ประเภทบริการ</span>
          <span class="ticket-value">${this.bookingData.serviceType}</span>
        </div>
        <div class="ticket-row">
          <span class="ticket-label">วันที่นัดหมาย</span>
          <span class="ticket-value">${selectedDateFormatted}</span>
        </div>
        <div class="ticket-row">
          <span class="ticket-label">เวลา</span>
          <span class="ticket-value">${this.bookingData.timeSlot}</span>
        </div>
        <div class="ticket-row">
          <span class="ticket-label">สถานะ</span>
          <span class="ticket-value">รอดำเนินการ</span>
        </div>
      </div>
      
      <div class="qr-section">
        <div class="qr-code" id="qrCode"></div>
        <small>QR Code สำหรับตรวจสอบสถานะ</small>
      </div>
    `;

    // Generate QR Code
    this.generateQRCode();
  }

  generateQRCode() {
    const qrContainer = document.getElementById('qrCode');
    if (!qrContainer || !window.QRCode) return;

    const qrData = {
      bookingId: this.bookingData.bookingId,
      customerName: this.bookingData.customerName,
      phone: this.bookingData.customerPhone,
      checkUrl: `${window.location.origin}/booking-status.html?id=${this.bookingData.bookingId}`
    };

    new QRCode(qrContainer, {
      text: JSON.stringify(qrData),
      width: 128,
      height: 128,
      colorDark: "#000000",
      colorLight: "#ffffff",
    });
  }

  downloadTicket() {
    // Create a printable version
    const ticketContent = document.getElementById('bookingTicket').cloneNode(true);
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>ใบจองคิว - ${this.bookingData.bookingId}</title>
        <style>
          body { font-family: 'Kanit', sans-serif; margin: 20px; }
          .booking-ticket { border: 2px solid #333; padding: 20px; border-radius: 10px; }
          .ticket-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
          .ticket-row { display: flex; justify-content: space-between; margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #eee; }
          .qr-section { text-align: center; margin-top: 20px; }
        </style>
      </head>
      <body>
        ${ticketContent.outerHTML}
      </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
  }

  shareTicket() {
    if (navigator.share) {
      navigator.share({
        title: `ใบจองคิว T&K Electrical - ${this.bookingData.bookingId}`,
        text: `จองคิวซ่อม ${this.bookingData.deviceType} สำเร็จแล้ว หมายเลขจอง: ${this.bookingData.bookingId}`,
        url: window.location.href
      });
    } else {
      // Fallback to clipboard
      const shareText = `จองคิวซ่อม ${this.bookingData.deviceType} สำเร็จแล้ว\nหมายเลขจอง: ${this.bookingData.bookingId}\nวันที่: ${this.selectedDate}\nเวลา: ${this.bookingData.timeSlot}`;
      navigator.clipboard.writeText(shareText).then(() => {
        this.showSuccess('คัดลอกข้อมูลไปยังคลิปบอร์ดแล้ว');
      });
    }
  }

  showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (show) {
      overlay.classList.add('show');
    } else {
      overlay.classList.remove('show');
    }
  }

  showError(message) {
    // Create toast notification
    const toast = document.createElement('div');
    toast.className = 'toast toast-error';
    toast.innerHTML = `
      <i class="fas fa-exclamation-circle"></i>
      <span>${message}</span>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 3000);
  }

  showSuccess(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.innerHTML = `
      <i class="fas fa-check-circle"></i>
      <span>${message}</span>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 3000);
  }

  showFieldError(field, message) {
    field.style.borderColor = '#ef4444';
    
    // Remove existing error
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
      existingError.remove();
    }
    
    // Add error message
    const errorEl = document.createElement('div');
    errorEl.className = 'field-error';
    errorEl.textContent = message;
    errorEl.style.color = '#ef4444';
    errorEl.style.fontSize = '0.875rem';
    errorEl.style.marginTop = '0.25rem';
    
    field.parentNode.appendChild(errorEl);
  }

  clearFieldError(field) {
    field.style.borderColor = '';
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
      existingError.remove();
    }
  }

  updateDeviceInfo(deviceType) {
    // Update form based on device type selection
    // This could be expanded to show device-specific fields
    console.log('Device type selected:', deviceType);
  }

  updateServiceInfo() {
    // Update form based on service type selection
    const serviceType = document.querySelector('input[name="serviceType"]:checked')?.value;
    console.log('Service type selected:', serviceType);
  }
}

// Toast notification styles
const toastStyles = `
  .toast {
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    border-radius: 8px;
    padding: 1rem 1.5rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    display: flex;
    align-items: center;
    gap: 0.5rem;
    z-index: 3000;
    transform: translateX(400px);
    opacity: 0;
    transition: all 0.3s ease;
  }
  
  .toast.show {
    transform: translateX(0);
    opacity: 1;
  }
  
  .toast-error {
    border-left: 4px solid #ef4444;
  }
  
  .toast-success {
    border-left: 4px solid #10b981;
  }
  
  .toast-error i {
    color: #ef4444;
  }
  
  .toast-success i {
    color: #10b981;
  }
`;

// Add toast styles to head
const styleSheet = document.createElement('style');
styleSheet.textContent = toastStyles;
document.head.appendChild(styleSheet);

// Add date picker styles
const datePickerStyles = `
  .date-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
    gap: 0.5rem;
  }
  
  .date-option {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 1rem 0.5rem;
    border: 2px solid #e2e8f0;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
    background: white;
  }
  
  .date-option:hover {
    border-color: #3b82f6;
    transform: translateY(-2px);
  }
  
  .date-option.selected {
    border-color: #3b82f6;
    background: rgba(59, 130, 246, 0.1);
  }
  
  .day-name {
    font-size: 0.75rem;
    color: #64748b;
    margin-bottom: 0.25rem;
  }
  
  .day-number {
    font-size: 1.25rem;
    font-weight: 600;
    color: #1e293b;
  }
  
  .month-name {
    font-size: 0.75rem;
    color: #64748b;
    margin-top: 0.25rem;
  }
  
  .time-slot.disabled {
    opacity: 0.5;
    pointer-events: none;
  }
`;

const datePickerStyleSheet = document.createElement('style');
datePickerStyleSheet.textContent = datePickerStyles;
document.head.appendChild(datePickerStyleSheet);

// Initialize booking system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new BookingSystem();
});
