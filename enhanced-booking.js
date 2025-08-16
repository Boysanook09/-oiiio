// Enhanced "Book First, Pay Later" Booking System
class PayLaterBookingSystem {
    constructor() {
        this.formData = {};
        this.init();
    }

    init() {
        this.setupFormValidation();
        this.setupDateTimeConstraints();
        this.setupFormSubmission();
        this.setupUIEnhancements();
        this.setupAgreementValidation();
    }

    setupFormValidation() {
        const form = document.getElementById('bookingForm');
        if (!form) return;

        // Real-time validation
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });

        // Phone number formatting
        const phoneInput = document.getElementById('customerPhone');
        if (phoneInput) {
            phoneInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/[^0-9]/g, '');
                if (value.length > 0) {
                    if (value.length <= 3) {
                        value = value;
                    } else if (value.length <= 6) {
                        value = value.slice(0, 3) + '-' + value.slice(3);
                    } else if (value.length <= 10) {
                        value = value.slice(0, 3) + '-' + value.slice(3, 6) + '-' + value.slice(6);
                    } else {
                        value = value.slice(0, 3) + '-' + value.slice(3, 6) + '-' + value.slice(6, 10);
                    }
                }
                e.target.value = value;
            });
        }
    }

    setupDateTimeConstraints() {
        const dateInput = document.getElementById('preferredDate');
        if (dateInput) {
            // Set minimum date to today
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            
            dateInput.min = tomorrow.toISOString().split('T')[0];
            
            // Set maximum date to 30 days from now
            const maxDate = new Date(today);
            maxDate.setDate(maxDate.getDate() + 30);
            dateInput.max = maxDate.toISOString().split('T')[0];

            // Check for blackout dates (Sundays for emergency services)
            dateInput.addEventListener('change', (e) => {
                const selectedDate = new Date(e.target.value);
                const dayOfWeek = selectedDate.getDay();
                
                if (dayOfWeek === 0) { // Sunday
                    const timeSelect = document.getElementById('preferredTime');
                    timeSelect.innerHTML = `
                        <option value="">เลือกเวลา</option>
                        <option value="emergency">เฉพาะกรณีฉุกเฉิน</option>
                    `;
                } else {
                    this.resetTimeOptions();
                }
            });
        }
    }

    resetTimeOptions() {
        const timeSelect = document.getElementById('preferredTime');
        if (timeSelect) {
            timeSelect.innerHTML = `
                <option value="">เลือกเวลา</option>
                <option value="09:00">09:00 - 12:00</option>
                <option value="13:00">13:00 - 16:00</option>
                <option value="16:00">16:00 - 19:00</option>
            `;
        }
    }

    setupAgreementValidation() {
        const checkboxes = ['agreeInspection', 'agreeQuote', 'agreeCancel'];
        const submitBtn = document.querySelector('button[type="submit"]');
        
        checkboxes.forEach(id => {
            const checkbox = document.getElementById(id);
            if (checkbox) {
                checkbox.addEventListener('change', () => {
                    this.updateSubmitButton();
                });
            }
        });
        
        this.updateSubmitButton();
    }

    updateSubmitButton() {
        const checkboxes = ['agreeInspection', 'agreeQuote', 'agreeCancel'];
        const submitBtn = document.querySelector('button[type="submit"]');
        const allChecked = checkboxes.every(id => document.getElementById(id)?.checked);
        
        if (submitBtn) {
            submitBtn.disabled = !allChecked;
            if (!allChecked) {
                submitBtn.classList.add('disabled');
            } else {
                submitBtn.classList.remove('disabled');
            }
        }
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Remove existing error
        this.clearFieldError(field);

        switch (field.type) {
            case 'tel':
                const phoneRegex = /^[0-9]{3}-[0-9]{3}-[0-9]{4}$/;
                if (!phoneRegex.test(value)) {
                    isValid = false;
                    errorMessage = 'กรุณาใส่เบอร์โทรศัพท์ให้ถูกต้อง (เช่น 063-671-8151)';
                }
                break;
            
            case 'date':
                const selectedDate = new Date(value);
                const today = new Date();
                if (selectedDate <= today) {
                    isValid = false;
                    errorMessage = 'กรุณาเลือกวันที่ในอนาคต';
                }
                break;
        }

        if (!isValid) {
            this.showFieldError(field, errorMessage);
        }

        return isValid;
    }

    showFieldError(field, message) {
        field.classList.add('error');
        
        let errorElement = field.parentNode.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            field.parentNode.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
    }

    clearFieldError(field) {
        field.classList.remove('error');
        const errorElement = field.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.remove();
        }
    }

    setupFormSubmission() {
        const form = document.getElementById('bookingForm');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (this.validateForm()) {
                await this.submitBooking();
            }
        });
    }

    validateForm() {
        const form = document.getElementById('bookingForm');
        const requiredFields = form.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        // Validate agreements
        const checkboxes = ['agreeInspection', 'agreeQuote', 'agreeCancel'];
        const allChecked = checkboxes.every(id => document.getElementById(id)?.checked);
        if (!allChecked) {
            isValid = false;
            this.showNotification('กรุณายืนยันข้อตกลงทั้งหมด', 'error');
        }

        return isValid;
    }

    async submitBooking() {
        const submitBtn = document.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Show loading
        submitBtn.innerHTML = '<div class="loading-spinner"></div> กำลังจองคิว...';
        submitBtn.disabled = true;

        try {
            // Collect form data
            this.collectFormData();
            
            // Generate booking ID
            const bookingId = this.generateBookingId();
            
            // Save booking (no payment required)
            await this.saveBookingToServer(bookingId);
            
            // Send notifications
            await this.sendBookingNotifications(bookingId);
            
            // Show success and redirect
            this.showSuccessAndRedirect(bookingId);
            
        } catch (error) {
            this.showNotification('เกิดข้อผิดพลาด: ' + error.message, 'error');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    collectFormData() {
        const form = document.getElementById('bookingForm');
        const formData = new FormData(form);
        
        this.formData = {
            customerName: formData.get('customerName'),
            customerPhone: formData.get('customerPhone'),
            serviceType: formData.get('serviceType'),
            preferredDate: formData.get('preferredDate'),
            preferredTime: formData.get('preferredTime'),
            urgency: formData.get('urgency'),
            address: formData.get('address'),
            problemDescription: formData.get('problemDescription'),
            paymentMethod: formData.get('paymentMethod'),
            timestamp: new Date().toISOString(),
            agreements: {
                inspection: document.getElementById('agreeInspection').checked,
                quote: document.getElementById('agreeQuote').checked,
                cancel: document.getElementById('agreeCancel').checked
            }
        };
    }

    generateBookingId() {
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
        const timeStr = Date.now().toString().slice(-6);
        return `REP${dateStr}${timeStr}`;
    }

    async saveBookingToServer(bookingId) {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Calculate estimated costs
        const estimatedCosts = this.calculateEstimatedCosts();
        
        // Save to localStorage for demo
        const bookingData = {
            id: bookingId,
            ...this.formData,
            status: 'scheduled', // Changed from 'confirmed' to 'scheduled'
            paymentStatus: 'pending', // Will be paid after completion
            estimatedCosts: estimatedCosts,
            actualCosts: null, // To be filled after service
            partsUsed: [], // To be filled during service
            serviceNotes: '', // To be filled by technician
            completedAt: null
        };
        
        localStorage.setItem(`booking_${bookingId}`, JSON.stringify(bookingData));
        
        // Add to scheduled bookings queue
        const scheduledBookings = JSON.parse(localStorage.getItem('scheduledBookings') || '[]');
        scheduledBookings.unshift(bookingData);
        localStorage.setItem('scheduledBookings', JSON.stringify(scheduledBookings));
    }

    calculateEstimatedCosts() {
        const inspectionFee = 200;
        const travelFee = 100;
        const urgentFee = this.formData.urgency === 'urgent' ? 200 : 0;
        const emergencyFee = this.formData.preferredTime === 'emergency' ? 500 : 0;
        
        return {
            inspection: inspectionFee,
            travel: travelFee,
            urgent: urgentFee,
            emergency: emergencyFee,
            estimatedTotal: inspectionFee + travelFee + urgentFee + emergencyFee,
            note: 'ค่าใช้จ่ายจริงจะแจ้งหลังตรวจสอบและแจ้งราคาอะไหล่'
        };
    }

    async sendBookingNotifications(bookingId) {
        try {
            // Send to technician
            if (window.lineNotification) {
                const message = `🔧 การจองใหม่! (จ่ายหลังซ่อมเสร็จ)
รหัสจอง: ${bookingId}
ลูกค้า: ${this.formData.customerName}
เบอร์: ${this.formData.customerPhone}
บริการ: ${this.getServiceTypeName()}
วันที่: ${this.formData.preferredDate}
เวลา: ${this.formData.preferredTime}
ที่อยู่: ${this.formData.address}
ปัญหา: ${this.formData.problemDescription || 'ไม่ระบุ'}

💰 วิธีชำระ: ${this.getPaymentMethodName()}
✅ ลูกค้าตกลงให้แจ้งราคาอะไหล่ก่อนซ่อม
⚠️ แจ้งราคาชัดเจนก่อนเริ่มงาน`;

                await window.lineNotification.sendMessage(message);
            }

            // Send confirmation SMS to customer (simulate)
            await this.sendCustomerConfirmation(bookingId);

        } catch (error) {
            console.log('Notification failed:', error);
        }
    }

    async sendCustomerConfirmation(bookingId) {
        // Simulate SMS/LINE message to customer
        const customerMessage = `สวัสดีค่ะ คุณ${this.formData.customerName}
🔧 T&K Electrical รับจองคิวเรียบร้อยแล้ว
รหัสจอง: ${bookingId}
วันเวลา: ${this.formData.preferredDate} ${this.formData.preferredTime}

📝 ขั้นตอนการบริการ:
1. ช่างไปตรวจสอบ (ค่าตรวจสอบ 200 บาท)
2. แจ้งราคาอะไหล่และค่าแรงให้ทราบ
3. ซ่อมเสร็จแล้วค่อยเก็บเงิน

📞 ติดต่อ: 063-671-8151
🔗 ติดตามสถานะ: ${window.location.origin}/tracking.html?id=${bookingId}`;

        console.log('Customer confirmation:', customerMessage);
        return true;
    }

    getServiceTypeName() {
        const serviceMap = {
            'fridge': 'ซ่อมตู้เย็น',
            'ac': 'ซ่อมเครื่องปรับอากาศ',
            'washing': 'ซ่อมเครื่องซักผ้า',
            'microwave': 'ซ่อมไมโครเวฟ',
            'tv': 'ซ่อมทีวี',
            'other': 'อื่นๆ'
        };
        return serviceMap[this.formData.serviceType] || 'ไม่ระบุ';
    }

    getPaymentMethodName() {
        const paymentMap = {
            'cash': 'เงินสด',
            'transfer': 'โอนเงิน',
            'promptpay': 'PromptPay',
            'credit': 'บัตรเครดิต'
        };
        return paymentMap[this.formData.paymentMethod] || 'ไม่ระบุ';
    }

    showSuccessAndRedirect(bookingId) {
        // Create success modal
        const modal = document.createElement('div');
        modal.className = 'success-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3>จองคิวสำเร็จ!</h3>
                <p>รหัสการจอง: <strong>${bookingId}</strong></p>
                <div class="success-details">
                    <p><i class="fas fa-calendar"></i> ${this.formData.preferredDate} ${this.formData.preferredTime}</p>
                    <p><i class="fas fa-tools"></i> ${this.getServiceTypeName()}</p>
                    <p><i class="fas fa-credit-card"></i> ชำระหลังซ่อมเสร็จ (${this.getPaymentMethodName()})</p>
                </div>
                <div class="next-steps">
                    <h4>ขั้นตอนต่อไป:</h4>
                    <ol>
                        <li>เราจะโทรยืนยันการนัดหมายภายใน 30 นาที</li>
                        <li>ช่างจะไปตรวจสอบตามวันเวลาที่นัด</li>
                        <li>แจ้งราคาอะไหล่และค่าแรงก่อนเริ่มซ่อม</li>
                        <li>ซ่อมเสร็จแล้วค่อยชำระเงิน</li>
                    </ol>
                </div>
                <div class="modal-actions">
                    <button class="btn btn-primary" onclick="window.location.href='tracking.html?id=${bookingId}'">
                        <i class="fas fa-search"></i> ติดตามสถานะ
                    </button>
                    <button class="btn btn-secondary" onclick="this.closest('.success-modal').remove()">
                        <i class="fas fa-home"></i> กลับหน้าหลัก
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Auto redirect after 10 seconds
        setTimeout(() => {
            modal.remove();
        }, 10000);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button onclick="this.parentNode.remove()">×</button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    setupUIEnhancements() {
        // Add service type icons
        const serviceSelect = document.getElementById('serviceType');
        if (serviceSelect) {
            serviceSelect.addEventListener('change', (e) => {
                this.updateServiceIcon(e.target.value);
            });
        }

        // Add estimated costs display
        this.createCostEstimateDisplay();
        
        // Add payment method info
        this.setupPaymentMethodInfo();
    }

    updateServiceIcon(serviceType) {
        const iconMap = {
            'fridge': 'fas fa-snowflake',
            'ac': 'fas fa-wind',
            'washing': 'fas fa-tshirt',
            'microwave': 'fas fa-microwave',
            'tv': 'fas fa-tv',
            'other': 'fas fa-tools'
        };
        
        const serviceIcon = document.querySelector('.service-icon');
        if (serviceIcon) {
            serviceIcon.className = `service-icon ${iconMap[serviceType] || 'fas fa-tools'}`;
        }
    }

    createCostEstimateDisplay() {
        const form = document.getElementById('bookingForm');
        if (!form) return;

        const costEstimate = document.createElement('div');
        costEstimate.className = 'cost-estimate';
        costEstimate.innerHTML = `
            <div class="estimate-header">
                <h4><i class="fas fa-calculator"></i> ประมาณการค่าใช้จ่าย</h4>
                <span class="estimate-badge">ชำระหลังซ่อมเสร็จ</span>
            </div>
            <div class="estimate-breakdown">
                <div class="cost-item">
                    <span>ค่าตรวจสอบ</span>
                    <span>฿200</span>
                </div>
                <div class="cost-item">
                    <span>ค่าเดินทาง</span>
                    <span>฿100</span>
                </div>
                <div class="cost-item urgent-cost" style="display: none;">
                    <span>ค่าเร่งด่วน</span>
                    <span>฿200</span>
                </div>
                <div class="cost-item">
                    <span>ค่าแรง + อะไหล่</span>
                    <span class="estimate-text">แจ้งหลังตรวจสอบ</span>
                </div>
            </div>
            <div class="estimate-note">
                <i class="fas fa-info-circle"></i>
                ช่างจะแจ้งราคาชัดเจนก่อนเริ่มซ่อม ลูกค้าสามารถตัดสินใจได้
            </div>
        `;

        // Insert before cost agreement
        const costAgreement = form.querySelector('.cost-agreement');
        form.insertBefore(costEstimate, costAgreement);

        // Update when urgency changes
        const urgencySelect = document.getElementById('urgency');
        if (urgencySelect) {
            urgencySelect.addEventListener('change', (e) => {
                const urgentCost = costEstimate.querySelector('.urgent-cost');
                if (e.target.value === 'urgent') {
                    urgentCost.style.display = 'flex';
                } else {
                    urgentCost.style.display = 'none';
                }
            });
        }
    }

    setupPaymentMethodInfo() {
        const paymentSelect = document.getElementById('paymentMethod');
        if (!paymentSelect) return;

        paymentSelect.addEventListener('change', (e) => {
            this.showPaymentMethodInfo(e.target.value);
        });
    }

    showPaymentMethodInfo(method) {
        const infoMap = {
            'cash': 'ชำระเงินสดหลังซ่อมเสร็จ',
            'transfer': 'โอนเงินผ่านธนาคารหลังซ่อมเสร็จ',
            'promptpay': 'ชำระผ่าน PromptPay หลังซ่อมเสร็จ',
            'credit': 'ชำระด้วยบัตรเครดิตหลังซ่อมเสร็จ'
        };

        let infoElement = document.querySelector('.payment-method-info');
        if (!infoElement) {
            infoElement = document.createElement('div');
            infoElement.className = 'payment-method-info';
            document.getElementById('paymentMethod').parentNode.appendChild(infoElement);
        }

        infoElement.innerHTML = `
            <div class="payment-info">
                <i class="fas fa-info-circle"></i>
                <span>${infoMap[method] || ''}</span>
            </div>
        `;
    }
}

// Initialize the pay-later booking system
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('bookingForm')) {
        new PayLaterBookingSystem();
    }
});
