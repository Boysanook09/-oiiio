# วิธีการตั้งค่า LINE Notification สำหรับ T&K Electrical

## ขั้นตอนการตั้งค่า LINE Notify

### 1. สร้าง LINE Notify Token

1. เข้าไปที่ [LINE Notify](https://notify-bot.line.me/my/)
2. เข้าสู่ระบบด้วย LINE Account
3. คลิก "Generate token"
4. ใส่ชื่อ Token เช่น "T&K Electrical Admin"
5. เลือกกลุ่มที่ต้องการรับการแจ้งเตือน
6. คลิก "Generate token"
7. **สำคัญ:** คัดลอก Token และเก็บไว้อย่างปลอดภัย

### 2. ตั้งค่า Token ในระบบ

#### วิธีที่ 1: แก้ไขไฟล์ `line-notification.js`
```javascript
this.lineNotifyToken = 'YOUR_ACTUAL_TOKEN_HERE'; // แทนที่ด้วย Token จริง
```

#### วิธีที่ 2: ตั้งค่าผ่านหน้าแอดมิน (แนะนำ)
1. เข้าหน้าแอดมิน
2. ไปที่เมนู "ตั้งค่าระบบ"
3. ใส่ LINE Notify Token
4. คลิก "บันทึก"

### 3. ทดสอบการทำงาน

1. เข้าไปที่หน้า `/booking.html`
2. กรอกข้อมูลการจองให้ครบถ้วน
3. ส่งคำขอจอง
4. ตรวจสอบการแจ้งเตือนใน LINE

## ข้อความที่จะได้รับใน LINE

```
🔧 T&K Electrical - การจองใหม่ 🔧

📋 หมายเลขจอง: TK123456789
⏰ เวลาจอง: 16 สิงหาคม 2567 14:30

👤 ข้อมูลลูกค้า:
• ชื่อ: นายสมชาย ใจดี
• โทร: 086-123-4567
• อีเมล: somchai@email.com
• ที่อยู่: 123 ถ.สุรินทร์ อ.เมือง จ.สุรินทร์

❄️ รายละเอียดงาน:
• อุปกรณ์: เครื่องปรับอากาศ
• ยี่ห้อ/รุ่น: Samsung AR123
• อาการเสีย: ไม่เย็น มีเสียงแปลก
• ประเภทบริการ: 🏠 เข้าไปซ่อมที่บ้าน

📅 วันเวลานัดหมาย:
• วันที่: วันจันทร์ที่ 19 สิงหาคม 2567
• เวลา: 09:00-12:00

📝 หมายเหตุ: ช่วงเช้าสะดวกมากที่สุด

🔔 กรุณาติดต่อลูกค้าเพื่อยืนยันการนัดหมาย
📞 โทร: 086-123-4567

#TKElectrical #การจองใหม่ #เครื่องปรับอากาศ
```

## การตั้งค่าเพิ่มเติม

### การแจ้งเตือนอัปเดตสถานะงาน
ระบบจะส่งการแจ้งเตือนเมื่อ:
- มีการจองใหม่
- เปลี่ยนสถานะงาน
- สร้างใบเสนอราคา
- งานเสร็จสิ้น

### การปรับแต่งข้อความ
แก้ไขไฟล์ `line-notification.js` ในฟังก์ชัน:
- `createBookingNotificationMessage()`
- `createJobStatusUpdateMessage()`
- `createQuoteRequestMessage()`

### การเพิ่มรูปภาพ
```javascript
await lineService.sendNotification(message, 'https://example.com/image.jpg');
```

## ข้อควรระวัง

1. **ความปลอดภัย Token:**
   - อย่าแชร์ Token ให้ใครฟัง
   - อย่า commit Token ลง Git
   - ใช้ Environment Variables ในการ Deploy

2. **ข้อจำกัดการใช้งาน:**
   - LINE Notify: 1,000 ข้อความต่อชั่วโมง
   - ข้อความยาวสุด 1,000 ตัวอักษร

3. **การทดสอบ:**
   - ทดสอบก่อนใช้งานจริง
   - ตรวจสอบ Token Status ด้วย `checkTokenStatus()`

## แก้ไขปัญหา

### Token ไม่ทำงาน
1. ตรวจสอบ Token ถูกต้อง
2. ตรวจสอบกลุ่ม LINE ยังคงมีอยู่
3. ลองสร้าง Token ใหม่

### ไม่ได้รับการแจ้งเตือน
1. ตรวจสอบ Console ใน Browser
2. ตรวจสอบ Network Tab ใน Developer Tools
3. ตรวจสอบการตั้งค่า CORS

### ข้อความผิดพลาด
1. ตรวจสอบรูปแบบข้อความ
2. ตรวจสอบขนาดข้อความ
3. ตรวจสอบ Character Encoding

## การใช้งานขั้นสูง

### การใช้ LINE Bot แทน LINE Notify
สำหรับการโต้ตอบสองทาง สามารถใช้ LINE Bot API:

```javascript
// ตัวอย่างการส่งข้อความผ่าน LINE Bot
async function sendLineBot(userId, message) {
  const response = await fetch('https://api.line.me/v2/bot/message/push', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer YOUR_BOT_TOKEN'
    },
    body: JSON.stringify({
      to: userId,
      messages: [{
        type: 'text',
        text: message
      }]
    })
  });
}
```

### การตั้งค่า Webhook
สำหรับการรับข้อความจากลูกค้า:

1. ตั้งค่า Webhook URL ใน LINE Developers Console
2. สร้าง Endpoint สำหรับรับข้อความ
3. ประมวลผลและตอบกลับอัตโนมัติ

ระบบ LINE Notification พร้อมใช้งานแล้ว! 🚀
