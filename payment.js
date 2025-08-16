// Payment System JavaScript
class PaymentSystem {
    constructor() {
        this.selectedMethod = null;
        this.orderData = this.loadOrderData();
        this.init();
    }

    init() {
        this.updateOrderSummary();
        this.setupEventListeners();
        this.generateQRCode();
    }

    loadOrderData() {
        // จำลองข้อมูลการจองจาก localStorage หรือ URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const bookingId = urlParams.get('booking') || 'BK' + Date.now().toString().slice(-8);
        
        return {
            bookingId: bookingId,
            service: urlParams.get('service') || 'ซ่อมตู้เย็น',
            description: urlParams.get('description') || 'ตรวจเช็คและซ่อมระบบความเย็น',
            basePrice: parseInt(urlParams.get('base') || '500'),
            inspectionFee: parseInt(urlParams.get('inspection') || '200'),
            travelFee: parseInt(urlParams.get('travel') || '100'),
            urgentFee: parseInt(urlParams.get('urgent') || '0'),
            customerName: urlParams.get('name') || 'ลูกค้า',
            customerPhone: urlParams.get('phone') || '063-671-8151'
        };
    }

    updateOrderSummary() {
        const total = this.orderData.basePrice + this.orderData.inspectionFee + 
                     this.orderData.travelFee + this.orderData.urgentFee;

        document.getElementById('serviceDescription').textContent = this.orderData.service;
        document.getElementById('serviceDetails').textContent = this.orderData.description;
        document.getElementById('bookingId').textContent = `รหัสจอง: #${this.orderData.bookingId}`;
        document.getElementById('basePrice').textContent = `฿${this.orderData.basePrice}`;
        document.getElementById('inspectionFee').textContent = `฿${this.orderData.inspectionFee}`;
        document.getElementById('travelFee').textContent = `฿${this.orderData.travelFee}`;
        document.getElementById('totalAmount').textContent = `฿${total}`;
        document.getElementById('servicePrice').textContent = `฿${total}`;
        document.getElementById('qrAmount').textContent = `฿${total}`;
    }

    setupEventListeners() {
        // Payment method selection
        document.querySelectorAll('.payment-option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.selectPaymentMethod(e.currentTarget.dataset.method);
            });
        });

        // File upload
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('receiptFile');

        uploadZone.addEventListener('click', () => fileInput.click());
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
        });
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            this.handleFileUpload(e.dataTransfer.files[0]);
        });

        fileInput.addEventListener('change', (e) => {
            this.handleFileUpload(e.target.files[0]);
        });

        // Confirm payment
        document.getElementById('confirmPayment').addEventListener('click', () => {
            this.processPayment();
        });

        // Card input formatting
        this.setupCardInputFormatting();
    }

    selectPaymentMethod(method) {
        this.selectedMethod = method;
        
        // Update UI
        document.querySelectorAll('.payment-option').forEach(opt => {
            opt.classList.remove('active');
        });
        document.querySelector(`[data-method="${method}"]`).classList.add('active');

        // Show payment details
        const paymentDetails = document.getElementById('paymentDetails');
        const uploadSection = document.getElementById('uploadSection');
        
        paymentDetails.classList.remove('hidden');
        paymentDetails.style.display = 'block';

        // Hide all forms first
        document.querySelectorAll('.payment-form').forEach(form => {
            form.classList.add('hidden');
            form.style.display = 'none';
        });

        // Show selected form
        const selectedForm = document.getElementById(`${method}Form`);
        if (selectedForm) {
            selectedForm.classList.remove('hidden');
            selectedForm.style.display = 'block';
        }

        // Show upload section for digital payments
        if (method === 'promptpay' || method === 'transfer') {
            uploadSection.classList.remove('hidden');
            uploadSection.style.display = 'block';
        } else {
            uploadSection.classList.add('hidden');
            uploadSection.style.display = 'none';
        }

        // Update confirm button
        const confirmBtn = document.getElementById('confirmPayment');
        switch(method) {
            case 'promptpay':
                confirmBtn.innerHTML = '<i class="fas fa-qrcode"></i> ยืนยันการสแกน QR Code';
                break;
            case 'transfer':
                confirmBtn.innerHTML = '<i class="fas fa-university"></i> ยืนยันการโอนเงิน';
                break;
            case 'cash':
                confirmBtn.innerHTML = '<i class="fas fa-money-bill-wave"></i> ยืนยันการชำระเงินสด';
                break;
            case 'card':
                confirmBtn.innerHTML = '<i class="fas fa-credit-card"></i> ชำระด้วยบัตร';
                break;
        }
    }

    generateQRCode() {
        // จำลองการสร้าง QR Code สำหรับ PromptPay
        const canvas = document.getElementById('qrCanvas');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            canvas.width = 200;
            canvas.height = 200;
            
            // สร้าง QR Code จำลอง (ในการใช้งานจริงใช้ library เช่น qrcode.js)
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, 200, 200);
            ctx.fillStyle = '#fff';
            ctx.fillText('QR Code จำลอง', 50, 100);
            ctx.fillText('PromptPay:', 60, 120);
            ctx.fillText('063-671-8151', 55, 140);
        }
    }

    handleFileUpload(file) {
        if (!file) return;

        // Validate file
        if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
            alert('กรุณาอัปโหลดไฟล์รูปภาพหรือ PDF เท่านั้น');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('ขนาดไฟล์ต้องไม่เกิน 5MB');
            return;
        }

        // Show preview
        const preview = document.getElementById('uploadPreview');
        const reader = new FileReader();

        reader.onload = (e) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            
            let previewContent = '';
            if (file.type.startsWith('image/')) {
                previewContent = `<img src="${e.target.result}" alt="หลักฐานการชำระเงิน">`;
            } else {
                previewContent = `<div class="file-icon"><i class="fas fa-file-pdf"></i></div>`;
            }

            previewItem.innerHTML = `
                ${previewContent}
                <div class="preview-info">
                    <h4>${file.name}</h4>
                    <p>ขนาด: ${(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <div class="preview-actions">
                    <button onclick="this.closest('.preview-item').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;

            preview.innerHTML = '';
            preview.appendChild(previewItem);
        };

        reader.readAsDataURL(file);
    }

    setupCardInputFormatting() {
        const cardInput = document.querySelector('input[placeholder="1234 5678 9012 3456"]');
        const expiryInput = document.querySelector('input[placeholder="MM/YY"]');
        const cvvInput = document.querySelector('input[placeholder="123"]');

        if (cardInput) {
            cardInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
                let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
                e.target.value = formattedValue;
            });
        }

        if (expiryInput) {
            expiryInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.substring(0, 2) + '/' + value.substring(2, 4);
                }
                e.target.value = value;
            });
        }

        if (cvvInput) {
            cvvInput.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/[^0-9]/g, '');
            });
        }
    }

    async processPayment() {
        if (!this.selectedMethod) {
            alert('กรุณาเลือกวิธีการชำระเงิน');
            return;
        }

        const confirmBtn = document.getElementById('confirmPayment');
        const originalText = confirmBtn.innerHTML;
        
        // Show loading
        confirmBtn.innerHTML = '<div class="loading"></div> กำลังดำเนินการ...';
        confirmBtn.disabled = true;

        try {
            // Validate payment method specific requirements
            if (!this.validatePaymentData()) {
                throw new Error('ข้อมูลไม่ครบถ้วน');
            }

            // Simulate payment processing
            await this.simulatePaymentProcessing();

            // Show success modal
            this.showPaymentSuccess();

            // Send notification (if LINE integration is available)
            this.sendPaymentNotification();

        } catch (error) {
            alert('เกิดข้อผิดพลาด: ' + error.message);
            confirmBtn.innerHTML = originalText;
            confirmBtn.disabled = false;
        }
    }

    validatePaymentData() {
        switch(this.selectedMethod) {
            case 'promptpay':
            case 'transfer':
                // Check if receipt is uploaded
                const preview = document.getElementById('uploadPreview');
                return preview.children.length > 0;
            
            case 'card':
                // Validate card inputs
                const cardNumber = document.querySelector('input[placeholder="1234 5678 9012 3456"]').value;
                const expiry = document.querySelector('input[placeholder="MM/YY"]').value;
                const cvv = document.querySelector('input[placeholder="123"]').value;
                const name = document.querySelector('input[placeholder="CARDHOLDER NAME"]').value;
                
                return cardNumber.replace(/\s/g, '').length >= 13 && 
                       expiry.length === 5 && 
                       cvv.length >= 3 && 
                       name.trim().length > 0;
            
            case 'cash':
                return true; // Cash payment doesn't need validation
            
            default:
                return false;
        }
    }

    async simulatePaymentProcessing() {
        // Simulate API call delay
        return new Promise((resolve) => {
            setTimeout(resolve, 2000);
        });
    }

    showPaymentSuccess() {
        const modal = document.getElementById('paymentModal');
        const total = this.orderData.basePrice + this.orderData.inspectionFee + 
                     this.orderData.travelFee + this.orderData.urgentFee;
        
        // Update transaction details
        document.getElementById('transactionId').textContent = 'TXN' + Date.now().toString().slice(-10);
        document.getElementById('paidAmount').textContent = `฿${total}`;
        document.getElementById('paymentTime').textContent = new Date().toLocaleString('th-TH');

        // Show modal
        modal.classList.add('show');

        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    }

    async sendPaymentNotification() {
        try {
            // Check if LINE notification is available
            if (window.lineNotification) {
                const total = this.orderData.basePrice + this.orderData.inspectionFee + 
                             this.orderData.travelFee + this.orderData.urgentFee;
                
                const message = `💰 การชำระเงินสำเร็จ!
รหัสจอง: ${this.orderData.bookingId}
ลูกค้า: ${this.orderData.customerName}
เบอร์: ${this.orderData.customerPhone}
บริการ: ${this.orderData.service}
จำนวนเงิน: ฿${total}
วิธีชำระ: ${this.getPaymentMethodName()}
เวลา: ${new Date().toLocaleString('th-TH')}`;

                await window.lineNotification.sendMessage(message);
            }
        } catch (error) {
            console.log('LINE notification failed:', error);
        }
    }

    getPaymentMethodName() {
        const methods = {
            'promptpay': 'PromptPay QR Code',
            'transfer': 'โอนเงินผ่านธนาคาร',
            'cash': 'เงินสด',
            'card': 'บัตรเครดิต/เดบิต'
        };
        return methods[this.selectedMethod] || 'ไม่ระบุ';
    }
}

// Initialize payment system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PaymentSystem();
});

// Export for use in other modules
window.PaymentSystem = PaymentSystem;
