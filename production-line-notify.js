// Production LINE Notification System
class ProductionLineNotification {
    constructor() {
        this.token = localStorage.getItem('lineNotifyToken') || null;
        this.apiUrl = 'https://notify-api.line.me/api/notify';
        this.statusUrl = 'https://notify-api.line.me/api/status';
        this.init();
    }

    init() {
        this.setupCORS();
        this.loadSettings();
    }

    setupCORS() {
        // For production, you'll need a proxy server or use backend integration
        // This is a demo setup - replace with your backend API
        this.proxyUrl = 'https://your-api-server.com/line-notify'; // Replace with your server
    }

    async setToken(token) {
        if (!token || token.trim() === '') {
            throw new Error('กรุณาใส่ LINE Notify Token');
        }

        try {
            // Validate token
            const isValid = await this.validateToken(token);
            if (!isValid) {
                throw new Error('LINE Notify Token ไม่ถูกต้อง');
            }

            this.token = token;
            localStorage.setItem('lineNotifyToken', token);
            
            return true;
        } catch (error) {
            throw new Error('ไม่สามารถตั้งค่า LINE Token ได้: ' + error.message);
        }
    }

    async validateToken(token) {
        try {
            const response = await fetch(this.statusUrl, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            return response.ok && data.status === 200;
        } catch (error) {
            console.error('Token validation failed:', error);
            return false;
        }
    }

    async sendMessage(message, imageUrl = null) {
        if (!this.token) {
            console.log('LINE Notify not configured - Message would be:', message);
            return { success: false, error: 'LINE Notify ยังไม่ได้ตั้งค่า' };
        }

        try {
            const formData = new FormData();
            formData.append('message', message);
            
            if (imageUrl) {
                formData.append('imageThumbnail', imageUrl);
                formData.append('imageFullsize', imageUrl);
            }

            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`
                },
                body: formData
            });

            const data = await response.json();
            
            if (response.ok && data.status === 200) {
                console.log('LINE notification sent successfully');
                return { success: true, data };
            } else {
                throw new Error(data.message || 'Failed to send notification');
            }
        } catch (error) {
            console.error('LINE notification failed:', error);
            return { success: false, error: error.message };
        }
    }

    async sendBookingNotification(bookingData) {
        const message = `🔧 การจองใหม่!
━━━━━━━━━━━━━━━━━━━━━━
📝 รหัสจอง: ${bookingData.id}
👤 ลูกค้า: ${bookingData.customerName}
📞 เบอร์: ${bookingData.customerPhone}
🔧 บริการ: ${bookingData.serviceType}
📅 วันที่: ${bookingData.preferredDate}
🕐 เวลา: ${bookingData.preferredTime}
📍 ที่อยู่: ${bookingData.address}
💰 ราคาประเมิน: ฿${bookingData.pricing?.total || 'N/A'}
❗ ปัญหา: ${bookingData.problemDescription || 'ไม่ระบุ'}
━━━━━━━━━━━━━━━━━━━━━━
✅ กรุณาติดต่อลูกค้าเพื่อยืนยันการนัดหมาย`;

        return await this.sendMessage(message);
    }

    async sendPaymentNotification(paymentData) {
        const message = `💰 ได้รับการชำระเงิน!
━━━━━━━━━━━━━━━━━━━━━━
📝 รหัสจอง: ${paymentData.bookingId}
👤 ลูกค้า: ${paymentData.customerName}
📞 เบอร์: ${paymentData.customerPhone}
💳 วิธีชำระ: ${paymentData.paymentMethod}
💰 จำนวน: ฿${paymentData.amount}
🆔 Transaction: ${paymentData.transactionId}
📅 เวลา: ${new Date().toLocaleString('th-TH')}
━━━━━━━━━━━━━━━━━━━━━━
✅ สามารถเริ่มงานได้แล้ว`;

        return await this.sendMessage(message);
    }

    async sendJobStatusUpdate(jobData) {
        const statusMessages = {
            'assigned': `👨‍🔧 มอบหมายงาน\n📝 รหัส: ${jobData.id}\n👤 ช่าง: ${jobData.technicianName}\n✅ งานได้รับมอบหมายแล้ว`,
            'traveling': `🚗 ช่างเดินทาง\n📝 รหัส: ${jobData.id}\n👨‍🔧 ช่าง: ${jobData.technicianName}\n🕐 ETA: ${jobData.eta || 'ประมาณ 30 นาที'}`,
            'arrived': `📍 ช่างมาถึงแล้ว\n📝 รหัส: ${jobData.id}\n👨‍🔧 ช่าง: ${jobData.technicianName}\n✅ เริ่มตรวจสอบปัญหา`,
            'in-progress': `🔧 เริ่มซ่อมแล้ว\n📝 รหัส: ${jobData.id}\n⚡ สถานะ: กำลังดำเนินการซ่อม\n⏱️ ระยะเวลาประมาณ: ${jobData.estimatedTime || '1-2 ชั่วโมง'}`,
            'completed': `✅ งานเสร็จสิ้น!\n📝 รหัส: ${jobData.id}\n💰 ค่าใช้จ่ายรวม: ฿${jobData.totalCost}\n⭐ กรุณาให้คะแนนบริการ`,
            'cancelled': `❌ ยกเลิกงาน\n📝 รหัส: ${jobData.id}\n📝 เหตุผล: ${jobData.reason}\n📞 ติดต่อลูกค้าเพื่อแจ้งรายละเอียด`
        };

        const message = statusMessages[jobData.status] || `📋 อัพเดทสถานะงาน ${jobData.id}: ${jobData.status}`;
        return await this.sendMessage(message);
    }

    async sendDailyReport() {
        const today = new Date().toLocaleDateString('th-TH');
        const stats = await this.getDailyStats();
        
        const message = `📊 รายงานประจำวัน (${today})
━━━━━━━━━━━━━━━━━━━━━━
💰 รายได้วันนี้: ฿${stats.revenue}
🔧 งานที่เสร็จ: ${stats.completedJobs} งาน
📞 งานใหม่: ${stats.newBookings} งาน
👥 ลูกค้าใหม่: ${stats.newCustomers} คน
⭐ คะแนนเฉลี่ย: ${stats.averageRating}/5
━━━━━━━━━━━━━━━━━━━━━━
📈 เทียบเมื่อวาน: ${stats.revenue > stats.yesterdayRevenue ? '📈 เพิ่มขึ้น' : '📉 ลดลง'} ฿${Math.abs(stats.revenue - stats.yesterdayRevenue)}`;

        return await this.sendMessage(message);
    }

    async getDailyStats() {
        // This would connect to your real database
        // For demo, return mock data
        return {
            revenue: 3200,
            completedJobs: 4,
            newBookings: 6,
            newCustomers: 2,
            averageRating: 4.8,
            yesterdayRevenue: 2800
        };
    }

    async sendEmergencyAlert(alertData) {
        const message = `🚨 แจ้งเตือนฉุกเฉิน!
━━━━━━━━━━━━━━━━━━━━━━
⚠️ ประเภท: ${alertData.type}
📝 รหัสจอง: ${alertData.bookingId}
👤 ลูกค้า: ${alertData.customerName}
📞 เบอร์: ${alertData.customerPhone}
📍 ที่อยู่: ${alertData.address}
📋 รายละเอียด: ${alertData.details}
━━━━━━━━━━━━━━━━━━━━━━
🚨 ต้องการการดำเนินการด่วน!`;

        return await this.sendMessage(message);
    }

    async getTokenStatus() {
        if (!this.token) {
            return { connected: false, message: 'ไม่ได้ตั้งค่า Token' };
        }

        try {
            const response = await fetch(this.statusUrl, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            const data = await response.json();
            
            if (response.ok && data.status === 200) {
                return {
                    connected: true,
                    targetType: data.targetType,
                    target: data.target,
                    message: 'เชื่อมต่อสำเร็จ'
                };
            } else {
                return {
                    connected: false,
                    message: 'Token หมดอายุหรือไม่ถูกต้อง'
                };
            }
        } catch (error) {
            return {
                connected: false,
                message: 'ไม่สามารถเชื่อมต่อได้: ' + error.message
            };
        }
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('lineNotificationSettings') || '{}');
        this.settings = {
            enabled: settings.enabled !== false, // Default to true
            notifications: {
                newBooking: settings.notifications?.newBooking !== false,
                payment: settings.notifications?.payment !== false,
                jobStatus: settings.notifications?.jobStatus !== false,
                dailyReport: settings.notifications?.dailyReport !== false,
                emergency: settings.notifications?.emergency !== false
            },
            dailyReportTime: settings.dailyReportTime || '18:00'
        };
    }

    saveSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        localStorage.setItem('lineNotificationSettings', JSON.stringify(this.settings));
    }

    isNotificationEnabled(type) {
        return this.settings.enabled && this.settings.notifications[type];
    }

    // Schedule daily report
    scheduleDailyReport() {
        const [hours, minutes] = this.settings.dailyReportTime.split(':');
        const now = new Date();
        const scheduledTime = new Date();
        scheduledTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

        if (scheduledTime <= now) {
            scheduledTime.setDate(scheduledTime.getDate() + 1);
        }

        const timeUntilReport = scheduledTime.getTime() - now.getTime();
        
        setTimeout(async () => {
            if (this.isNotificationEnabled('dailyReport')) {
                await this.sendDailyReport();
            }
            // Schedule for next day
            setTimeout(() => this.scheduleDailyReport(), 24 * 60 * 60 * 1000);
        }, timeUntilReport);
    }

    // Test notification
    async sendTestMessage() {
        const message = `🧪 ทดสอบการแจ้งเตือน LINE
━━━━━━━━━━━━━━━━━━━━━━
✅ ระบบ LINE Notify ทำงานปกติ
🕐 เวลา: ${new Date().toLocaleString('th-TH')}
🏪 T&K Electrical Repair Center
━━━━━━━━━━━━━━━━━━━━━━
หากได้รับข้อความนี้ แสดงว่าการตั้งค่าถูกต้อง!`;

        return await this.sendMessage(message);
    }

    // Remove token
    removeToken() {
        this.token = null;
        localStorage.removeItem('lineNotifyToken');
    }
}

// Create global instance
window.productionLineNotification = new ProductionLineNotification();

// Start daily report scheduling
if (window.productionLineNotification.settings.enabled) {
    window.productionLineNotification.scheduleDailyReport();
}

// Export for use in other modules
export default ProductionLineNotification;
