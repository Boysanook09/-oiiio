// Tracking System JavaScript
class TrackingSystem {
    constructor() {
        this.currentJobData = null;
        this.refreshInterval = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadRecentJobs();
        
        // Check if there's a tracking ID in URL
        const urlParams = new URLSearchParams(window.location.search);
        const trackingId = urlParams.get('id');
        if (trackingId) {
            document.getElementById('trackingInput').value = trackingId;
            this.searchJob();
        }
    }

    setupEventListeners() {
        const searchBtn = document.getElementById('searchBtn');
        const trackingInput = document.getElementById('trackingInput');

        searchBtn.addEventListener('click', () => this.searchJob());
        trackingInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchJob();
            }
        });

        trackingInput.addEventListener('input', (e) => {
            // Format input as user types
            let value = e.target.value.replace(/[^0-9BKbk-]/g, '');
            if (value.length > 0 && !value.startsWith('BK')) {
                // If it's a phone number, format it
                if (value.length <= 10 && /^\d+$/.test(value)) {
                    value = value.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
                }
            }
            e.target.value = value;
        });

        // Setup action buttons
        document.querySelector('.contact-btn')?.addEventListener('click', () => {
            if (this.currentJobData?.technicianPhone) {
                window.open(`tel:${this.currentJobData.technicianPhone}`);
            }
        });

        document.querySelector('.chat-btn')?.addEventListener('click', () => {
            window.open('https://lin.ee/iHVHaz9', '_blank');
        });

        document.querySelector('.feedback-btn')?.addEventListener('click', () => {
            this.openFeedbackModal();
        });

        document.querySelector('.receipt-btn')?.addEventListener('click', () => {
            this.downloadReceipt();
        });

        // Setup star ratings
        this.setupStarRatings();
    }

    async searchJob() {
        const input = document.getElementById('trackingInput').value.trim();
        if (!input) {
            alert('กรุณาใส่รหัสจองหรือเบอร์โทรศัพท์');
            return;
        }

        const searchBtn = document.getElementById('searchBtn');
        const originalText = searchBtn.innerHTML;
        
        // Show loading
        searchBtn.innerHTML = '<div class="loading"></div> ค้นหา...';
        searchBtn.disabled = true;

        try {
            // Simulate API call
            const jobData = await this.fetchJobData(input);
            
            if (jobData) {
                this.displayJobData(jobData);
                this.startRealTimeUpdates();
            } else {
                this.showEmptyState();
            }
        } catch (error) {
            alert('เกิดข้อผิดพลาดในการค้นหา กรุณาลองใหม่อีกครั้ง');
        } finally {
            searchBtn.innerHTML = originalText;
            searchBtn.disabled = false;
        }
    }

    async fetchJobData(searchTerm) {
        // Simulate API call with delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Mock data - in real implementation, this would call your API
        const mockJobs = {
            'BK20240816001': {
                id: 'BK20240816001',
                title: 'ซ่อมตู้เย็น Samsung',
                customerName: 'คุณสมชาย ใจดี',
                customerPhone: '063-671-8151',
                bookingDate: '16 สิงหาคม 2567',
                appointmentTime: '09:00 - 12:00',
                address: '123/45 หมู่ 2 ตำบลในเมือง อำเภอเมืองสุรินทร์',
                status: 'travel',
                technicianName: 'ช่างโต้',
                technicianPhone: '081-234-5678',
                costs: {
                    inspection: 200,
                    service: 500,
                    travel: 100,
                    total: 800
                },
                paymentStatus: 'paid',
                paymentMethod: 'PromptPay',
                timeline: [
                    { step: 'booking', completed: true, time: '16 ส.ค. 2567 - 08:30' },
                    { step: 'payment', completed: true, time: '16 ส.ค. 2567 - 08:45' },
                    { step: 'travel', active: true, time: 'กำลังดำเนินการ...' },
                    { step: 'inspection', pending: true },
                    { step: 'repair', pending: true },
                    { step: 'testing', pending: true },
                    { step: 'completed', pending: true }
                ]
            },
            '0636718151': {
                id: 'BK20240816001',
                title: 'ซ่อมตู้เย็น Samsung',
                customerName: 'คุณสมชาย ใจดี',
                customerPhone: '063-671-8151',
                bookingDate: '16 สิงหาคม 2567',
                appointmentTime: '09:00 - 12:00',
                address: '123/45 หมู่ 2 ตำบลในเมือง อำเภอเมืองสุรินทร์',
                status: 'travel',
                technicianName: 'ช่างโต้',
                technicianPhone: '081-234-5678',
                costs: {
                    inspection: 200,
                    service: 500,
                    travel: 100,
                    total: 800
                },
                paymentStatus: 'paid',
                paymentMethod: 'PromptPay',
                timeline: [
                    { step: 'booking', completed: true, time: '16 ส.ค. 2567 - 08:30' },
                    { step: 'payment', completed: true, time: '16 ส.ค. 2567 - 08:45' },
                    { step: 'travel', active: true, time: 'กำลังดำเนินการ...' },
                    { step: 'inspection', pending: true },
                    { step: 'repair', pending: true },
                    { step: 'testing', pending: true },
                    { step: 'completed', pending: true }
                ]
            }
        };

        // Clean search term
        const cleanTerm = searchTerm.replace(/[-\s]/g, '');
        return mockJobs[cleanTerm] || mockJobs[searchTerm] || null;
    }

    displayJobData(jobData) {
        this.currentJobData = jobData;

        // Hide empty state and recent jobs
        document.getElementById('emptyState').style.display = 'none';
        document.getElementById('recentJobs').style.display = 'none';

        // Show tracking results
        const trackingResults = document.getElementById('trackingResults');
        trackingResults.style.display = 'block';

        // Update job info
        document.getElementById('jobTitle').textContent = jobData.title;
        document.getElementById('jobId').textContent = `#${jobData.id}`;
        document.getElementById('customerName').textContent = jobData.customerName;
        document.getElementById('customerPhone').textContent = jobData.customerPhone;
        document.getElementById('bookingDate').textContent = jobData.bookingDate;
        document.getElementById('appointmentTime').textContent = jobData.appointmentTime;
        document.getElementById('customerAddress').textContent = jobData.address;

        // Update status badge
        this.updateStatusBadge(jobData.status);

        // Update timeline
        this.updateTimeline(jobData.timeline);

        // Update costs
        this.updateCostBreakdown(jobData.costs, jobData.paymentStatus, jobData.paymentMethod);

        // Show/hide live tracking
        const liveTracking = document.getElementById('liveTracking');
        if (jobData.status === 'travel') {
            liveTracking.style.display = 'block';
            this.updateLiveLocation();
        } else {
            liveTracking.style.display = 'none';
        }
    }

    updateStatusBadge(status) {
        const statusBadge = document.getElementById('statusBadge');
        const statusMap = {
            'booking': { text: 'รอยืนยัน', class: 'warning' },
            'payment': { text: 'รอชำระเงิน', class: 'warning' },
            'travel': { text: 'กำลังดำเนินการ', class: 'info' },
            'inspection': { text: 'กำลังตรวจสอบ', class: 'info' },
            'repair': { text: 'กำลังซ่อม', class: 'warning' },
            'testing': { text: 'กำลังทดสอบ', class: 'info' },
            'completed': { text: 'เสร็จสิ้น', class: 'success' }
        };

        const statusInfo = statusMap[status] || { text: 'ไม่ทราบสถานะ', class: 'default' };
        statusBadge.textContent = statusInfo.text;
        statusBadge.className = `status-badge ${statusInfo.class}`;
    }

    updateTimeline(timeline) {
        timeline.forEach(item => {
            const timelineElement = document.querySelector(`[data-step="${item.step}"]`);
            if (timelineElement) {
                // Reset classes
                timelineElement.className = 'timeline-item';
                
                // Add appropriate class
                if (item.completed) {
                    timelineElement.classList.add('completed');
                } else if (item.active) {
                    timelineElement.classList.add('active');
                } else {
                    timelineElement.classList.add('pending');
                }

                // Update time
                const timeElement = timelineElement.querySelector('small');
                if (timeElement && item.time) {
                    timeElement.textContent = item.time;
                }
            }
        });
    }

    updateCostBreakdown(costs, paymentStatus, paymentMethod) {
        const costItems = document.querySelectorAll('.cost-item:not(.total):not(.payment-status)');
        const values = [costs.inspection, costs.service, costs.travel];
        
        costItems.forEach((item, index) => {
            const amountSpan = item.querySelector('span:last-child');
            if (amountSpan && values[index] !== undefined) {
                amountSpan.textContent = `฿${values[index]}`;
            }
        });

        // Update total
        const totalElement = document.querySelector('.cost-item.total span:last-child');
        if (totalElement) {
            totalElement.textContent = `฿${costs.total}`;
        }

        // Update payment status
        const paymentStatusElement = document.querySelector('.payment-status');
        if (paymentStatusElement) {
            if (paymentStatus === 'paid') {
                paymentStatusElement.className = 'payment-status paid';
                paymentStatusElement.innerHTML = `
                    <i class="fas fa-check-circle"></i>
                    <span>ชำระเงินแล้ว - ${paymentMethod}</span>
                `;
            } else {
                paymentStatusElement.className = 'payment-status pending';
                paymentStatusElement.innerHTML = `
                    <i class="fas fa-clock"></i>
                    <span>รอชำระเงิน</span>
                `;
            }
        }
    }

    updateLiveLocation() {
        // Simulate real-time location updates
        const etaElement = document.querySelector('.eta-time');
        const distanceElement = document.querySelector('.distance');
        
        if (etaElement && distanceElement) {
            // Simulate decreasing ETA and distance
            let eta = 15;
            let distance = 8.5;
            
            const updateLocation = () => {
                eta = Math.max(0, eta - 1);
                distance = Math.max(0, distance - 0.5);
                
                etaElement.textContent = eta > 0 ? `เหลือประมาณ ${eta} นาที` : 'มาถึงแล้ว!';
                distanceElement.textContent = `ระยะทาง ${distance.toFixed(1)} กม.`;
                
                if (eta > 0) {
                    setTimeout(updateLocation, 60000); // Update every minute
                }
            };
            
            setTimeout(updateLocation, 60000);
        }
    }

    startRealTimeUpdates() {
        // Start periodic updates every 30 seconds
        this.refreshInterval = setInterval(() => {
            this.refreshJobStatus();
        }, 30000);
    }

    async refreshJobStatus() {
        if (!this.currentJobData) return;

        try {
            // Fetch updated job data
            const updatedData = await this.fetchJobData(this.currentJobData.id);
            if (updatedData && updatedData.status !== this.currentJobData.status) {
                this.displayJobData(updatedData);
                this.showStatusNotification(updatedData.status);
            }
        } catch (error) {
            console.error('Failed to refresh job status:', error);
        }
    }

    showStatusNotification(newStatus) {
        const statusMap = {
            'inspection': 'ช่างเริ่มตรวจสอบปัญหาแล้ว',
            'repair': 'เริ่มดำเนินการซ่อมแล้ว',
            'testing': 'กำลังทดสอบการทำงาน',
            'completed': 'งานซ่อมเสร็จสิ้นแล้ว!'
        };

        const message = statusMap[newStatus];
        if (message) {
            this.showNotification(message, 'success');
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-bell"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    showEmptyState() {
        document.getElementById('trackingResults').style.display = 'none';
        document.getElementById('recentJobs').style.display = 'block';
        document.getElementById('emptyState').style.display = 'block';
    }

    loadRecentJobs() {
        // Load recent jobs from localStorage or API
        const recentJobs = [
            {
                id: 'BK20240815001',
                title: 'ซ่อมแอร์ LG',
                status: 'เสร็จแล้ว',
                date: '15 สิงหาคม 2567',
                amount: 1200,
                icon: 'fas fa-snowflake'
            },
            {
                id: 'BK20240810001',
                title: 'ซ่อมเครื่องซักผ้า',
                status: 'เสร็จแล้ว',
                date: '10 สิงหาคม 2567',
                amount: 800,
                icon: 'fas fa-tshirt'
            }
        ];

        // Display recent jobs (already in HTML)
    }

    openFeedbackModal() {
        const modal = document.getElementById('feedbackModal');
        modal.classList.add('show');
    }

    setupStarRatings() {
        document.querySelectorAll('.star-rating').forEach(rating => {
            const stars = rating.querySelectorAll('i');
            
            stars.forEach(star => {
                star.addEventListener('click', () => {
                    const ratingValue = parseInt(star.dataset.rating);
                    
                    // Update stars
                    stars.forEach((s, index) => {
                        if (index < ratingValue) {
                            s.classList.add('active');
                        } else {
                            s.classList.remove('active');
                        }
                    });
                    
                    // Store rating
                    rating.dataset.value = ratingValue;
                });

                star.addEventListener('mouseenter', () => {
                    const ratingValue = parseInt(star.dataset.rating);
                    
                    stars.forEach((s, index) => {
                        if (index < ratingValue) {
                            s.classList.add('hover');
                        } else {
                            s.classList.remove('hover');
                        }
                    });
                });
            });

            rating.addEventListener('mouseleave', () => {
                stars.forEach(s => s.classList.remove('hover'));
            });
        });
    }

    downloadReceipt() {
        if (!this.currentJobData) return;

        // Create receipt content
        const receiptContent = `
            <div class="receipt">
                <div class="receipt-header">
                    <h2>T&K Electrical Repair</h2>
                    <p>ใบเสร็จรับเงิน</p>
                </div>
                <div class="receipt-details">
                    <p><strong>รหัสงาน:</strong> ${this.currentJobData.id}</p>
                    <p><strong>ลูกค้า:</strong> ${this.currentJobData.customerName}</p>
                    <p><strong>วันที่:</strong> ${this.currentJobData.bookingDate}</p>
                    <p><strong>บริการ:</strong> ${this.currentJobData.title}</p>
                </div>
                <div class="receipt-costs">
                    <div class="cost-line">ค่าตรวจเช็ค: ฿${this.currentJobData.costs.inspection}</div>
                    <div class="cost-line">ค่าบริการ: ฿${this.currentJobData.costs.service}</div>
                    <div class="cost-line">ค่าเดินทาง: ฿${this.currentJobData.costs.travel}</div>
                    <div class="cost-total">รวม: ฿${this.currentJobData.costs.total}</div>
                </div>
            </div>
        `;

        // Create and download
        const blob = new Blob([receiptContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `receipt-${this.currentJobData.id}.html`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // Cleanup
    destroy() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
    }
}

// Global functions for modal and other interactions
function closeFeedbackModal() {
    document.getElementById('feedbackModal').classList.remove('show');
}

function submitFeedback() {
    const ratings = {};
    document.querySelectorAll('.star-rating').forEach(rating => {
        const ratingName = rating.id.replace('Rating', '');
        ratings[ratingName] = parseInt(rating.dataset.value || '0');
    });

    const comment = document.querySelector('#feedbackModal textarea').value;

    // Here you would send the feedback to your API
    console.log('Feedback submitted:', { ratings, comment });

    // Show success message
    alert('ขอบคุณสำหรับความคิดเห็น!');
    closeFeedbackModal();
}

// Initialize tracking system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.trackingSystem = new TrackingSystem();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.trackingSystem) {
        window.trackingSystem.destroy();
    }
});
