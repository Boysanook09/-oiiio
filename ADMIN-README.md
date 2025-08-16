# ระบบบริหารจัดการงานซ่อมเครื่องใช้ไฟฟ้า

ระบบ Kanban Board สำหรับจัดการงานซ่อมเครื่องใช้ไฟฟ้าแบบครบวงจร พร้อมระบบแจ้งเตือน เอกสาร และฐานข้อมูลจริง

## 🚀 คุณสมบัติหลัก

### 📋 Kanban Board
- **6 สถานะงาน**: รับเครื่อง → ตรวจเช็ค → รอใบเสนอราคา → กำลังซ่อม → รอรับเครื่อง → ปิดงาน
- **Drag & Drop**: ลากการ์ดงานระหว่างคอลัมน์เพื่อเปลี่ยนสถานะ
- **สีสถานะ**: แต่ละสถานะมีสีเฉพาะ พร้อมตัวเลขจำนวนงาน
- **ความเร่งด่วน**: จุดสีแสดงระดับความเร่งด่วน (ปกติ/เร่งด่วน/ฉุกเฉิน)

### 📊 Dashboard สถิติ
- งานรอดำเนินการ
- งานกำลังซ่อม  
- งานเสร็จแล้ว
- รายได้วันนี้

### 🔍 ระบบค้นหา
ค้นหาด้วย:
- เลขงาน
- ชื่อลูกค้า
- เบอร์โทรศัพท์
- ยี่ห้อ/รุ่นอุปกรณ์
- อาการเสีย

### 📱 ฟอร์มรับงานใหม่
- ข้อมูลลูกค้า (ชื่อ, เบอร์, ที่อยู่)
- ข้อมูลอุปกรณ์ (ประเภท, ยี่ห้อ, รุ่น, Serial)
- อธิบายอาการเสีย
- ระดับความเร่งด่วน
- อัปโหลดรูปก่อนซ่อม
- **สร้างเลขงานอัตโนมัติ** เมื่อกดบันทึก
- **แสดง QR Code** ให้ลูกค้าทันที

### 📄 ระบบเอกสาร PDF
- **ใบเสนอราคา**: รายละเอียดงาน, ค่าซ่อม, ประกันงาน
- **ใบแจ้งหนี้**: รายการค่าใช้จ่าย
- **ใบเสร็จ**: สำหรับงานที่เสร็จแล้ว
- **พิมพ์ QR Code**: สำหรับติดตามสถานะ

### 🔔 ระบบแจ้งเตือนอัตโนมัติ
#### SMS (ผ่าน Twilio)
- รับเครื่องแล้ว
- ใบเสนอราคาพร้อม
- ซ่อมเสร็จแล้ว
- รอรับเครื่อง

#### LINE Bot
- ส่งข้อความผ่าน LINE API
- รองรับ Rich Message

#### เทมเพลตข้อความ
```
สวัสดีครับ/ค่ะ คุณ[ชื่อลูกค้า]

เราได้รับเครื่อง[ประเภท]ของคุณเรียบร้อยแล้ว
เลขงาน: [เลขงาน]

ทางเราจะทำการตรวจสอบและแจ้งใบเสนอราคาให้ทราบในวันถัดไป

ติดตามสถานะได้ที่: https://repair-service.com/track/[เลขงาน]

T&K Electrical
โทร: 02-123-4567
```

### 📂 อัปโหลดรูปภาพ
- รูปก่อนซ่อม (เมื่อรับงาน)
- รูปหลังซ่อม (เมื่อเสร็จงาน)
- แสดงใน Gallery ในรายละเอียดงาน
- คลิกเพื่อดูขนาดเต็ม

### 🗃️ ฐานข้อมูลจริง (Supabase + Prisma)

#### Database Schema
```prisma
model Customer {
  id        String   @id @default(cuid())
  name      String
  phone     String   @unique
  address   String?
  jobs      RepairJob[]
}

model RepairJob {
  id                  String    @id @default(cuid())
  jobNumber          String    @unique
  customerId         String
  customer           Customer  @relation(fields: [customerId], references: [id])
  
  deviceType         String
  deviceBrand        String?
  deviceModel        String?
  problemDescription String
  urgency           JobUrgency
  status            JobStatus
  estimatedCost     Int?
  
  beforeImages      String[]
  afterImages       String[]
  
  receivedAt        DateTime
  completedAt       DateTime?
  
  statusHistory     StatusHistory[]
  documents         Document[]
  notifications     Notification[]
}

enum JobStatus {
  PENDING, CHECKING, WAITING_QUOTE, 
  REPAIRING, READY, COMPLETED
}
```

#### API Endpoints
```javascript
POST   /api/jobs              // สร้างงานใหม่
GET    /api/jobs              // ดึงรายการงาน
PATCH  /api/jobs/:id/status   // เปลี่ยนสถานะ
GET    /api/jobs/:id/documents/:type  // สร้าง PDF
POST   /api/notifications     // ส่งการแจ้งเตือน
```

### 🎨 UI/UX Features
- **Dark Mode**: สลับธีมเข้ม/สว่าง
- **Responsive Design**: ใช้งานได้ทุกอุปกรณ์
- **Real-time Updates**: อัปเดตสถานะแบบทันที
- **Smooth Animations**: เอฟเฟกต์นุ่มนวล
- **Glass Morphism**: ดีไซน์สมัยใหม่

### 📱 ESC/POS Printing
สำหรับเครื่องพิมพ์ใบเสร็จ:
```javascript
// ESC/POS Commands
const ESC = '\x1B';
const commands = {
  init: ESC + '@',
  center: ESC + 'a1',
  bold: ESC + 'E1',
  cut: ESC + 'd3'
};
```

## 🛠️ การติดตั้ง

### 1. Clone โปรเจค
```bash
git clone [repository-url]
cd repair-service
```

### 2. ติดตั้ง Dependencies
```bash
npm install
```

### 3. ตั้งค่าฐานข้อมูล
```bash
# ติดตั้ง Prisma
npm install prisma @prisma/client

# สร้าง Database Schema
npx prisma init
npx prisma db push
npx prisma generate

# เพิ่มข้อมูลตัวอย่าง
npm run db:seed
```

### 4. ตั้งค่า Environment Variables
สร้างไฟล์ `.env`:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/repair_service"
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_ANON_KEY="your-anon-key"
TWILIO_ACCOUNT_SID="your-twilio-sid"
TWILIO_AUTH_TOKEN="your-twilio-token"
LINE_CHANNEL_ACCESS_TOKEN="your-line-token"
```

### 5. รันระบบ
```bash
# Development Server
npm run dev

# API Server
npm run api

# Database Studio
npm run db:studio
```

## 📱 การใช้งาน

### สร้างงานใหม่
1. คลิก "งานใหม่"
2. กรอกข้อมูลลูกค้าและอุปกรณ์
3. อธิบายอาการเสีย
4. อัปโหลดรูปภาพ
5. กดบันทึก → ระบบสร้างเลขงานและ QR Code

### จัดการสถานะงาน
1. ลากการ์ดงานจากคอลัมน์หนึ่งไปอีกคอลัมน์
2. ระบบอัปเดตสถานะอัตโนมัติ
3. ส่งการแจ้งเตือนให้ลูกค้า

### สร้างเอกสาร
1. คลิกการ์ดงานเพื่อดูรายละเอียด
2. เลือก "ใบเสนอราคา", "ใบแจ้งหนี้", หรือ "ใบเสร็จ"
3. ระบบสร้าง PDF ให้อัตโนมัติ

### ส่งการแจ้งเตือน
1. เลือกช่องทาง SMS หรือ LINE
2. เลือกเทมเพลตข้อความ
3. แก้ไขข้อความตามต้องการ
4. กดส่ง

## 🔧 เทคโนโลยีที่ใช้

### Frontend
- **Vite**: Build tool รวดเร็ว
- **Vanilla JavaScript**: ES6+ Classes
- **CSS3**: Grid, Flexbox, Custom Properties
- **SortableJS**: Drag & Drop functionality
- **QRCode.js**: สร้าง QR Code
- **jsPDF**: สร้าง PDF

### Backend
- **Express.js**: REST API Server
- **Prisma**: ORM และ Database Schema
- **Supabase**: PostgreSQL Database + Storage
- **Twilio**: SMS Gateway
- **LINE Bot API**: LINE Messaging
- **Multer**: File Upload

### Database
- **PostgreSQL**: Main Database
- **Supabase Storage**: File Storage
- **Prisma Studio**: Database Admin

## 📊 Database Structure

```
├── customers/          # ข้อมูลลูกค้า
├── repair_jobs/        # งานซ่อม
├── status_history/     # ประวัติการเปลี่ยนสถานะ
├── documents/          # เอกสาร PDF
├── notifications/      # การแจ้งเตือน
└── job_images/         # รูปภาพงาน
```

## 🚀 Deployment

### Vercel (Frontend)
```bash
npm run build
vercel --prod
```

### Railway/Heroku (API)
```bash
git push heroku main
```

### Supabase (Database)
- Database Hosting
- File Storage
- Real-time Subscriptions

## 📞 Support

สำหรับคำถามหรือปัญหาการใช้งาน:
- Email: support@repair-service.com
- LINE: @repair-service
- โทร: 02-123-4567

---

**T&K Electrical Appliance Repair Center** - ระบบบริหารงานซ่อมครบวงจรที่ตอบโจทย์ธุรกิจสมัยใหม่
