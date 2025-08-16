// Enhanced Tracking System for Pay-Later Workflow
class PayLaterTrackingSystem {
    constructor() {
        this.currentBooking = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadTrackingFromURL();
    }

    setupEventListeners() {
        const searchBtn = document.getElementById('searchBtn');
        const trackingInput = document.getElementById('trackingInput');
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.searchBooking());
        }
        
        if (trackingInput) {
            trackingInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.searchBooking();
                }
            });
        }

        // Quote approval buttons
        document.addEventListener('click', (e) => {
            if (e.target.id === 'approveQuoteBtn') {
                this.approveQuote();
            } else if (e.target.id === 'rejectQuoteBtn') {
                this.rejectQuote();
            } else if (e.target.id === 'contactTechnicianBtn') {
                this.contactTechnician();
            }
        });

        // Payment method buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('payment-method-btn')) {
                this.selectPaymentMethod(e.target.dataset.method);
            }
        });
    }

    loadTrackingFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const bookingId = urlParams.get('id');
        
        if (bookingId) {
            document.getElementById('trackingInput').value = bookingId;
            this.searchBooking();
        }
    }

    async searchBooking() {
        const input = document.getElementById('trackingInput').value.trim();
        if (!input) {
            this.showNotification('กรุณาใส่รหัสจองหรือเบอร์โทรศัพท์', 'error');
            return;
        }

        this.showLoading(true);

        try {
            // Search in localStorage (demo mode)
            const booking = this.findBookingInStorage(input);
            
            if (booking) {
                this.currentBooking = booking;
                this.displayTrackingResults(booking);
            } else {
                // If not found, create a demo booking for demonstration
                this.createDemoBooking(input);
            }
        } catch (error) {
            this.showNotification('เกิดข้อผิดพลาดในการค้นหา', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    findBookingInStorage(searchTerm) {
        // Search by booking ID
        const directBooking = localStorage.getItem(`booking_${searchTerm}`);
        if (directBooking) {
            return JSON.parse(directBooking);
        }

        // Search in scheduled bookings
        const scheduledBookings = JSON.parse(localStorage.getItem('scheduledBookings') || '[]');
        return scheduledBookings.find(booking => 
            booking.id === searchTerm || 
            booking.customerPhone === searchTerm ||
            booking.customerPhone.replace(/-/g, '') === searchTerm
        );
    }

    createDemoBooking(searchTerm) {
        // Create a demo booking for demonstration
        const demoBooking = {
            id: searchTerm.startsWith('REP') ? searchTerm : 'REP20240816001',
            customerName: 'คุณสมชาย ใจดี',
            customerPhone: '063-671-8151',
            serviceType: 'fridge',
            preferredDate: '2024-08-16',
            preferredTime: '09:00',
            address: '123/45 หมู่ 2 ตำบลในเมือง อำเภอเมืองสุรินทร์',
            problemDescription: 'ตู้เย็นไม่เย็น คอมเพรสเซอร์ทำงานแต่ไม่มีลมเย็น',
            status: 'inspection', // scheduled, inspection, quote, approval, repair, payment, completed
            paymentStatus: 'pending',
            timestamp: new Date().toISOString(),
            estimatedCosts: {
                inspection: 200,
                travel: 100,
                estimatedTotal: 300
            },
            quote: null, // Will be filled when technician provides quote
            finalCosts: null, // Will be filled when job is completed
            partsUsed: [],
            statusHistory: [
                {
                    status: 'scheduled',
                    timestamp: '2024-08-16T08:30:00',
                    note: 'จองคิวสำเร็จและยืนยันการนัดหมาย'
                },
                {
                    status: 'inspection',
                    timestamp: '2024-08-16T09:15:00',
                    note: 'ช่างเดินทางถึงหน้างานและเริ่มตรวจสอบ'
                }
            ]
        };

        this.currentBooking = demoBooking;
        this.displayTrackingResults(demoBooking);
    }

    displayTrackingResults(booking) {
        document.getElementById('trackingResults').style.display = 'block';
        
        // Update job info
        document.getElementById('jobTitle').textContent = this.getServiceTypeName(booking.serviceType);
        document.getElementById('jobId').textContent = `#${booking.id}`;
        document.getElementById('statusBadge').textContent = this.getStatusText(booking.status);
        document.getElementById('statusBadge').className = `status-badge ${booking.status}`;
        
        // Update payment badge
        const paymentBadge = document.getElementById('paymentBadge');
        paymentBadge.textContent = this.getPaymentStatusText(booking.paymentStatus);
        paymentBadge.className = `payment-badge ${booking.paymentStatus}`;

        // Update customer details
        document.getElementById('customerName').textContent = booking.customerName;
        document.getElementById('customerPhone').textContent = booking.customerPhone;
        document.getElementById('bookingDate').textContent = this.formatDate(booking.preferredDate);
        document.getElementById('appointmentTime').textContent = booking.preferredTime;
        document.getElementById('customerAddress').textContent = booking.address;

        // Update cost information
        this.updateCostInformation(booking);

        // Update timeline
        this.updateTimeline(booking);
    }

    updateCostInformation(booking) {
        const costInfoCard = document.getElementById('costInfoCard');
        const partsQuoteSection = document.getElementById('partsQuoteSection');
        const finalBillSection = document.getElementById('finalBillSection');

        // Update initial costs
        document.getElementById('initialTotal').textContent = `฿${booking.estimatedCosts.estimatedTotal}`;

        // Update cost status
        const costStatus = document.getElementById('costStatus');
        
        switch (booking.status) {
            case 'scheduled':
            case 'inspection':
                costStatus.textContent = 'รอการตรวจสอบ';
                costStatus.className = 'cost-status pending';
                break;
            case 'quote':
                costStatus.textContent = 'รอใบเสนอราคา';
                costStatus.className = 'cost-status quote';
                partsQuoteSection.style.display = 'block';
                if (booking.quote) {
                    this.displayQuote(booking.quote);
                }
                break;
            case 'approval':
                costStatus.textContent = 'รอการอนุมัติ';
                costStatus.className = 'cost-status approval';
                partsQuoteSection.style.display = 'block';
                if (booking.quote) {
                    this.displayQuote(booking.quote);
                    document.getElementById('quoteActions').style.display = 'block';
                }
                break;
            case 'repair':
                costStatus.textContent = 'อนุมัติแล้ว กำลังซ่อม';
                costStatus.className = 'cost-status approved';
                break;
            case 'payment':
                costStatus.textContent = 'พร้อมชำระเงิน';
                costStatus.className = 'cost-status payment';
                finalBillSection.style.display = 'block';
                if (booking.finalCosts) {
                    this.displayFinalBill(booking.finalCosts);
                }
                break;
            case 'completed':
                costStatus.textContent = 'ชำระเงินแล้ว';
                costStatus.className = 'cost-status completed';
                break;
        }
    }

    displayQuote(quote) {
        const partsList = document.getElementById('partsList');
        partsList.style.display = 'block';
        
        let partsHTML = '<h5>รายการอะไหล่ที่ต้องใช้:</h5><div class="parts-breakdown">';
        
        quote.parts.forEach(part => {
            partsHTML += `
                <div class="part-item">
                    <div class="part-info">
                        <strong>${part.name}</strong>
                        <small>${part.description}</small>
                    </div>
                    <div class="part-cost">฿${part.price}</div>
                </div>
            `;
        });
        
        partsHTML += `
            <div class="labor-item">
                <div class="part-info">
                    <strong>ค่าแรงซ่อม</strong>
                    <small>${quote.laborDescription}</small>
                </div>
                <div class="part-cost">฿${quote.laborCost}</div>
            </div>
            <div class="quote-total">
                <strong>รวมทั้งหมด: ฿${quote.totalCost}</strong>
            </div>
        </div>`;
        
        partsList.innerHTML = partsHTML;
    }

    displayFinalBill(finalCosts) {
        document.getElementById('laborCost').textContent = `฿${finalCosts.labor}`;
        document.getElementById('partsCost').textContent = `฿${finalCosts.parts}`;
        document.getElementById('finalTotal').textContent = `฿${finalCosts.total}`;
    }

    updateTimeline(booking) {
        const timelineItems = document.querySelectorAll('.timeline-item');
        
        // Reset all timeline items
        timelineItems.forEach(item => {
            item.classList.remove('completed', 'active');
        });

        // Update based on current status
        const statusOrder = ['booking', 'inspection', 'quote', 'approval', 'repair', 'payment', 'completed'];
        const currentIndex = this.getStatusIndex(booking.status);

        timelineItems.forEach((item, index) => {
            if (index < currentIndex) {
                item.classList.add('completed');
            } else if (index === currentIndex) {
                item.classList.add('active');
            }
        });

        // Update timeline with actual data from status history
        if (booking.statusHistory) {
            booking.statusHistory.forEach(history => {
                const timelineItem = document.querySelector(`[data-step="${this.getTimelineStep(history.status)}"]`);
                if (timelineItem) {
                    const timeContent = timelineItem.querySelector('small');
                    if (timeContent) {
                        timeContent.textContent = this.formatDateTime(history.timestamp);
                    }
                }
            });
        }
    }

    getStatusIndex(status) {
        const statusMap = {
            'scheduled': 0,
            'inspection': 1,
            'quote': 2,
            'approval': 3,
            'repair': 4,
            'payment': 5,
            'completed': 6
        };
        return statusMap[status] || 0;
    }

    getTimelineStep(status) {
        const stepMap = {
            'scheduled': 'booking',
            'inspection': 'inspection',
            'quote': 'quote',
            'approval': 'approval',
            'repair': 'repair',
            'payment': 'payment',
            'completed': 'completed'
        };
        return stepMap[status] || 'booking';
    }

    async approveQuote() {
        if (!this.currentBooking) return;

        try {
            // Update booking status
            this.currentBooking.status = 'repair';
            this.currentBooking.statusHistory.push({
                status: 'repair',
                timestamp: new Date().toISOString(),
                note: 'ลูกค้าอนุมัติราคาแล้ว เริ่มดำเนินการซ่อม'
            });

            // Save to storage
            localStorage.setItem(`booking_${this.currentBooking.id}`, JSON.stringify(this.currentBooking));

            // Send notification to technician
            await this.sendApprovalNotification();

            this.showNotification('อนุมัติราคาเรียบร้อย ช่างจะเริ่มซ่อมทันที', 'success');
            this.displayTrackingResults(this.currentBooking);

        } catch (error) {
            this.showNotification('เกิดข้อผิดพลาดในการอนุมัติ', 'error');
        }
    }

    async rejectQuote() {
        if (!this.currentBooking) return;

        const confirmed = confirm('คุณต้องการยกเลิกการซ่อมใช่หรือไม่? จะต้องชำระค่าตรวจสอบ 200 บาท');
        if (!confirmed) return;

        try {
            // Update booking status
            this.currentBooking.status = 'payment';
            this.currentBooking.finalCosts = {
                labor: 0,
                parts: 0,
                inspection: 200,
                travel: 100,
                total: 300
            };
            this.currentBooking.statusHistory.push({
                status: 'cancelled',
                timestamp: new Date().toISOString(),
                note: 'ลูกค้าไม่ซ่อม ต้องชำระค่าตรวจสอบ'
            });

            // Save to storage
            localStorage.setItem(`booking_${this.currentBooking.id}`, JSON.stringify(this.currentBooking));

            this.showNotification('ยกเลิกการซ่อม กรุณาชำระค่าตรวจสอบ', 'info');
            this.displayTrackingResults(this.currentBooking);

        } catch (error) {
            this.showNotification('เกิดข้อผิดพลาด', 'error');
        }
    }

    contactTechnician() {
        const phoneNumber = '063-671-8151';
        if (confirm('ต้องการโทรหาช่างเพื่อสอบถามรายละเอียดเพิ่มเติม?')) {
            window.open(`tel:${phoneNumber}`);
        }
    }

    selectPaymentMethod(method) {
        const buttons = document.querySelectorAll('.payment-method-btn');
        buttons.forEach(btn => btn.classList.remove('selected'));
        
        event.target.classList.add('selected');
        
        // Redirect to payment page with selected method
        const params = new URLSearchParams({
            booking: this.currentBooking.id,
            method: method,
            amount: this.currentBooking.finalCosts?.total || 0
        });
        
        window.location.href = `payment.html?${params.toString()}`;
    }

    async sendApprovalNotification() {
        try {
            if (window.lineNotification) {
                const message = `✅ ลูกค้าอนุมัติราคาแล้ว!
รหัสจอง: ${this.currentBooking.id}
ลูกค้า: ${this.currentBooking.customerName}
โทร: ${this.currentBooking.customerPhone}

💰 ราคาที่อนุมัติ: ฿${this.currentBooking.quote?.totalCost || 0}
📍 ที่อยู่: ${this.currentBooking.address}

🔧 กรุณาเริ่มดำเนินการซ่อมได้เลย`;

                await window.lineNotification.sendMessage(message);
            }
        } catch (error) {
            console.log('Notification failed:', error);
        }
    }

    getServiceTypeName(serviceType) {
        const serviceMap = {
            'fridge': 'ซ่อมตู้เย็น',
            'ac': 'ซ่อมเครื่องปรับอากาศ',
            'washing': 'ซ่อมเครื่องซักผ้า',
            'microwave': 'ซ่อมไมโครเวฟ',
            'tv': 'ซ่อมทีวี',
            'other': 'อื่นๆ'
        };
        return serviceMap[serviceType] || 'บริการซ่อม';
    }

    getStatusText(status) {
        const statusMap = {
            'scheduled': 'รอดำเนินการ',
            'inspection': 'กำลังตรวจสอบ',
            'quote': 'รอใบเสนอราคา',
            'approval': 'รอการอนุมัติ',
            'repair': 'กำลังซ่อม',
            'payment': 'รอชำระเงิน',
            'completed': 'เสร็จสิ้น'
        };
        return statusMap[status] || 'ไม่ทราบสถานะ';
    }

    getPaymentStatusText(paymentStatus) {
        const paymentMap = {
            'pending': 'ชำระหลังซ่อมเสร็จ',
            'ready': 'พร้อมชำระ',
            'paid': 'ชำระแล้ว'
        };
        return paymentMap[paymentStatus] || 'ไม่ทราบสถานะ';
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    formatDateTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    showLoading(show) {
        const searchBtn = document.getElementById('searchBtn');
        if (show) {
            searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> กำลังค้นหา...';
            searchBtn.disabled = true;
        } else {
            searchBtn.innerHTML = '<i class="fas fa-search"></i> ค้นหา';
            searchBtn.disabled = false;
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button onclick="this.parentNode.remove()">×</button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

// Initialize the tracking system
document.addEventListener('DOMContentLoaded', () => {
    new PayLaterTrackingSystem();
});

// Demo function to simulate quote being ready
function simulateQuoteReady() {
    const demo = {
        parts: [
            {
                name: 'คอมเพรสเซอร์',
                description: 'คอมเพรสเซอร์ใหม่ สำหรับตู้เย็น Samsung',
                price: 2500
            },
            {
                name: 'น้ำยาแอร์ R134a',
                description: 'น้ำยาแอร์สำหรับเติม 1 กิโลกรัม',
                price: 800
            }
        ],
        laborCost: 1200,
        laborDescription: 'ค่าแรงถอดติดตั้งคอมเพรสเซอร์และเติมน้ำยา',
        totalCost: 4500
    };

    const booking = JSON.parse(localStorage.getItem('booking_REP20240816001') || '{}');
    if (booking.id) {
        booking.status = 'approval';
        booking.quote = demo;
        booking.statusHistory.push({
            status: 'quote',
            timestamp: new Date().toISOString(),
            note: 'ช่างส่งใบเสนอราคาแล้ว'
        });
        localStorage.setItem('booking_REP20240816001', JSON.stringify(booking));
        
        // Refresh if currently viewing this booking
        if (window.payLaterTrackingSystem && window.payLaterTrackingSystem.currentBooking?.id === 'REP20240816001') {
            window.payLaterTrackingSystem.displayTrackingResults(booking);
        }
    }
}

// Make tracking system globally available for demo functions
window.payLaterTrackingSystem = null;
document.addEventListener('DOMContentLoaded', () => {
    window.payLaterTrackingSystem = new PayLaterTrackingSystem();
});
