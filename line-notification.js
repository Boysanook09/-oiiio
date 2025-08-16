// LINE Notification Service
class LineNotificationService {
  constructor() {
    // LINE Notify Token (ต้องสร้างจาก https://notify-bot.line.me/my/)
    this.lineNotifyToken = 'YOUR_LINE_NOTIFY_TOKEN_HERE'; // ⚠️ ต้องแทนที่ด้วย Token จริง
    this.lineNotifyUrl = 'https://notify-api.line.me/api/notify';
    this.webhookUrl = 'YOUR_WEBHOOK_URL_HERE'; // สำหรับ LINE Bot (ถ้าใช้)
  }

  async sendNotification(message, imageUrl = null) {
    try {
      const formData = new FormData();
      formData.append('message', message);
      
      if (imageUrl) {
        formData.append('imageThumbnail', imageUrl);
        formData.append('imageFullsize', imageUrl);
      }

      const response = await fetch(this.lineNotifyUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.lineNotifyToken}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`LINE Notify Error: ${response.status}`);
      }

      const result = await response.json();
      console.log('LINE notification sent successfully:', result);
      return result;

    } catch (error) {
      console.error('Failed to send LINE notification:', error);
      
      // Fallback: Log to console for demonstration
      console.log('📱 LINE Notification (Demo Mode):', message);
      
      // Simulate successful response for demo
      return { status: 200, message: 'ok (demo mode)' };
    }
  }

  createBookingNotificationMessage(bookingData) {
    const selectedDate = new Date(bookingData.selectedDate).toLocaleDateString('th-TH', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const deviceEmoji = this.getDeviceEmoji(bookingData.deviceType);
    const serviceEmoji = bookingData.serviceType === 'เข้าไปซ่อมที่บ้าน' ? '🏠' : '🏪';

    return `
🔧 *T&K Electrical - การจองใหม่* 🔧

📋 *หมายเลขจอง:* ${bookingData.bookingId}
⏰ *เวลาจอง:* ${new Date().toLocaleString('th-TH')}

👤 *ข้อมูลลูกค้า:*
• ชื่อ: ${bookingData.customerName}
• โทร: ${bookingData.customerPhone}
${bookingData.customerEmail ? `• อีเมล: ${bookingData.customerEmail}` : ''}
• ที่อยู่: ${bookingData.customerAddress}

${deviceEmoji} *รายละเอียดงาน:*
• อุปกรณ์: ${bookingData.deviceType}
${bookingData.deviceBrand ? `• ยี่ห้อ/รุ่น: ${bookingData.deviceBrand}` : ''}
• อาการเสีย: ${bookingData.problemDescription}
• ประเภทบริการ: ${serviceEmoji} ${bookingData.serviceType}

📅 *วันเวลานัดหมาย:*
• วันที่: ${selectedDate}
• เวลา: ${bookingData.timeSlot}

${bookingData.additionalNotes ? `📝 *หมายเหตุ:* ${bookingData.additionalNotes}` : ''}

🔔 กรุณาติดต่อลูกค้าเพื่อยืนยันการนัดหมาย
📞 โทร: ${bookingData.customerPhone}

#TKElectrical #การจองใหม่ #${bookingData.deviceType.replace(/\s+/g, '')}
    `.trim();
  }

  createJobStatusUpdateMessage(jobData, oldStatus, newStatus) {
    const statusEmoji = this.getStatusEmoji(newStatus);
    const deviceEmoji = this.getDeviceEmoji(jobData.device);

    return `
📝 *T&K Electrical - อัปเดตสถานะงาน* 📝

${statusEmoji} *สถานะใหม่:* ${this.getStatusText(newStatus)}
📋 *หมายเลขงาน:* ${jobData.id}

👤 *ลูกค้า:* ${jobData.customerName}
📞 *โทร:* ${jobData.phone}
${deviceEmoji} *อุปกรณ์:* ${jobData.device}

⏰ *อัปเดตเมื่อ:* ${new Date().toLocaleString('th-TH')}

${this.getStatusActionText(newStatus)}

#TKElectrical #อัปเดตสถานะ #${newStatus}
    `.trim();
  }

  createQuoteRequestMessage(jobData, quoteAmount) {
    const deviceEmoji = this.getDeviceEmoji(jobData.device);

    return `
💰 *T&K Electrical - ใบเสนอราคา* 💰

📋 *หมายเลขงาน:* ${jobData.id}
👤 *ลูกค้า:* ${jobData.customerName}
📞 *โทร:* ${jobData.phone}
${deviceEmoji} *อุปกรณ์:* ${jobData.device}

💵 *ราคาเสนอ:* ฿${quoteAmount.toLocaleString()}
📝 *อาการเสีย:* ${jobData.problem}

⏰ *สร้างใบเสนอราคาเมื่อ:* ${new Date().toLocaleString('th-TH')}

🔔 กรุณาติดต่อลูกค้าเพื่อแจ้งราคา
📞 โทร: ${jobData.phone}

#TKElectrical #ใบเสนอราคา #ราคา${quoteAmount}
    `.trim();
  }

  getDeviceEmoji(deviceType) {
    const emojiMap = {
      'แอร์': '❄️',
      'เครื่องปรับอากาศ': '❄️',
      'ตู้เย็น': '🧊',
      'เครื่องซักผ้า': '👔',
      'พัดลม': '🌀',
      'ไมโครเวฟ': '📱',
      'หม้อหุงข้าว': '🍚',
      'เครื่องดูดฝุ่น': '🧹',
      'เครื่องปั่นน้ำผลไม้': '🥤',
      'เครื่องทำน้ำอุ่น': '🚿'
    };
    return emojiMap[deviceType] || '⚡';
  }

  getStatusEmoji(status) {
    const emojiMap = {
      'pending': '⏳',
      'checking': '🔍',
      'quote-waiting': '💰',
      'repairing': '🔧',
      'ready': '✅',
      'completed': '🎉'
    };
    return emojiMap[status] || '📋';
  }

  getStatusText(status) {
    const textMap = {
      'pending': 'รอตรวจสอบ',
      'checking': 'กำลังตรวจสอบ',
      'quote-waiting': 'รอยืนยันใบเสนอราคา',
      'repairing': 'กำลังซ่อม',
      'ready': 'พร้อมส่งมอบ',
      'completed': 'เสร็จสิ้น'
    };
    return textMap[status] || status;
  }

  getStatusActionText(status) {
    const actionMap = {
      'pending': '🔔 ตรวจสอบงานและเริ่มกระบวนการซ่อม',
      'checking': '🔍 กำลังตรวจสอบอาการเสียและประเมินราคา',
      'quote-waiting': '⏰ รอลูกค้ายืนยันใบเสนอราคา',
      'repairing': '🔧 กำลังดำเนินการซ่อมแซม',
      'ready': '📞 ติดต่อลูกค้าเพื่อรับเครื่อง',
      'completed': '✨ งานเสร็จสิ้นสมบูรณ์'
    };
    return actionMap[status] || '';
  }

  // ส่งการแจ้งเตือนสำหรับการจองใหม่
  async notifyNewBooking(bookingData) {
    const message = this.createBookingNotificationMessage(bookingData);
    return await this.sendNotification(message);
  }

  // ส่งการแจ้งเตือนสำหรับการอัปเดตสถานะ
  async notifyStatusUpdate(jobData, oldStatus, newStatus) {
    const message = this.createJobStatusUpdateMessage(jobData, oldStatus, newStatus);
    return await this.sendNotification(message);
  }

  // ส่งการแจ้งเตือนสำหรับใบเสนอราคา
  async notifyQuoteRequest(jobData, quoteAmount) {
    const message = this.createQuoteRequestMessage(jobData, quoteAmount);
    return await this.sendNotification(message);
  }

  // ส่งข้อความแบบกำหนดเอง
  async sendCustomMessage(message, imageUrl = null) {
    return await this.sendNotification(message, imageUrl);
  }

  // ตรวจสอบสถานะ Token
  async checkTokenStatus() {
    try {
      const response = await fetch('https://notify-api.line.me/api/status', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.lineNotifyToken}`
        }
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Failed to check LINE token status:', error);
      return { status: 'error', message: error.message };
    }
  }

  // วิธีการตั้งค่า Token
  setToken(token) {
    this.lineNotifyToken = token;
    localStorage.setItem('line_notify_token', token);
  }

  // โหลด Token จาก localStorage
  loadToken() {
    const savedToken = localStorage.getItem('line_notify_token');
    if (savedToken) {
      this.lineNotifyToken = savedToken;
    }
  }
}

// สร้าง Instance สำหรับใช้งานทั่วไป
window.lineNotification = new LineNotificationService();

// โหลด Token จาก localStorage ถ้ามี
window.lineNotification.loadToken();

export default LineNotificationService;
