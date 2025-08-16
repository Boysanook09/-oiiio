// Database configuration for Supabase
export const supabaseConfig = {
  url: 'YOUR_SUPABASE_URL',
  anonKey: 'YOUR_SUPABASE_ANON_KEY'
};

// Database schema for Prisma
export const databaseSchema = `
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Customer {
  id        String   @id @default(cuid())
  name      String
  phone     String   @unique
  address   String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  jobs RepairJob[]
  
  @@map("customers")
}

model RepairJob {
  id                  String    @id @default(cuid())
  jobNumber          String    @unique
  customerId         String
  customer           Customer  @relation(fields: [customerId], references: [id])
  
  // Device information
  deviceType         String
  deviceBrand        String?
  deviceModel        String?
  deviceSerial       String?
  
  // Problem description
  problemDescription String
  urgency           JobUrgency @default(NORMAL)
  
  // Status tracking
  status            JobStatus  @default(PENDING)
  
  // Cost information
  estimatedCost     Int?
  actualCost        Int?
  
  // Dates
  receivedAt        DateTime   @default(now())
  quotedAt          DateTime?
  startedAt         DateTime?
  completedAt       DateTime?
  deliveredAt       DateTime?
  
  // Images
  beforeImages      String[]
  afterImages       String[]
  
  // Notes
  technicianNotes   String?
  customerNotes     String?
  
  createdAt         DateTime   @default(now())
  updatedAt         DateTime   @updatedAt
  
  // Relations
  statusHistory     StatusHistory[]
  documents         Document[]
  notifications     Notification[]
  
  @@map("repair_jobs")
}

model StatusHistory {
  id          String    @id @default(cuid())
  jobId       String
  job         RepairJob @relation(fields: [jobId], references: [id])
  
  fromStatus  JobStatus?
  toStatus    JobStatus
  notes       String?
  changedBy   String?
  changedAt   DateTime  @default(now())
  
  @@map("status_history")
}

model Document {
  id        String      @id @default(cuid())
  jobId     String
  job       RepairJob   @relation(fields: [jobId], references: [id])
  
  type      DocumentType
  filename  String
  url       String
  createdAt DateTime    @default(now())
  
  @@map("documents")
}

model Notification {
  id        String           @id @default(cuid())
  jobId     String
  job       RepairJob        @relation(fields: [jobId], references: [id])
  
  type      NotificationType
  channel   NotificationChannel
  recipient String
  message   String
  sentAt    DateTime?
  status    NotificationStatus @default(PENDING)
  
  createdAt DateTime         @default(now())
  
  @@map("notifications")
}

enum JobStatus {
  PENDING
  CHECKING
  WAITING_QUOTE
  REPAIRING
  READY
  COMPLETED
  CANCELLED
}

enum JobUrgency {
  NORMAL
  URGENT
  EMERGENCY
}

enum DocumentType {
  QUOTE
  INVOICE
  RECEIPT
  PHOTO_BEFORE
  PHOTO_AFTER
  REPORT
}

enum NotificationType {
  JOB_RECEIVED
  QUOTE_READY
  REPAIR_STARTED
  REPAIR_COMPLETED
  READY_FOR_PICKUP
  REMINDER
}

enum NotificationChannel {
  SMS
  LINE
  EMAIL
}

enum NotificationStatus {
  PENDING
  SENT
  FAILED
  DELIVERED
}
`;

// Environment variables template
export const envTemplate = `
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/repair_service"

# Supabase
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# SMS Provider (example: Twilio)
TWILIO_ACCOUNT_SID="your-twilio-sid"
TWILIO_AUTH_TOKEN="your-twilio-token"
TWILIO_PHONE_NUMBER="+1234567890"

# LINE Bot
LINE_CHANNEL_ACCESS_TOKEN="your-line-token"
LINE_CHANNEL_SECRET="your-line-secret"

# Email
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"

# File Storage
UPLOAD_DIR="./uploads"
MAX_FILE_SIZE="10485760" # 10MB

# Security
JWT_SECRET="your-jwt-secret"
ENCRYPTION_KEY="your-encryption-key"
`;

// API Setup script
export const apiSetupScript = `
// api/setup.js - Database setup and API endpoints

import { PrismaClient } from '@prisma/client';
import express from 'express';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';
import twilio from 'twilio';
import axios from 'axios';

const prisma = new PrismaClient();
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + '.' + file.originalname.split('.').pop());
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Twilio client
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// API Endpoints

// 1. Create new repair job
app.post('/api/jobs', upload.array('images', 10), async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      customerAddress,
      deviceType,
      deviceBrand,
      deviceModel,
      deviceSerial,
      problemDescription,
      urgency,
      estimatedCost
    } = req.body;

    // Check if customer exists, create if not
    let customer = await prisma.customer.findUnique({
      where: { phone: customerPhone }
    });

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          name: customerName,
          phone: customerPhone,
          address: customerAddress
        }
      });
    }

    // Generate job number
    const jobCount = await prisma.repairJob.count();
    const jobNumber = 'J' + String(jobCount + 1).padStart(3, '0');

    // Upload images to Supabase Storage
    const imageUrls = [];
    if (req.files) {
      for (const file of req.files) {
        const { data, error } = await supabase.storage
          .from('job-images')
          .upload(\`before/\${jobNumber}/\${file.filename}\`, file.buffer);
        
        if (!error) {
          imageUrls.push(data.path);
        }
      }
    }

    // Create repair job
    const job = await prisma.repairJob.create({
      data: {
        jobNumber,
        customerId: customer.id,
        deviceType,
        deviceBrand,
        deviceModel,
        deviceSerial,
        problemDescription,
        urgency: urgency.toUpperCase(),
        estimatedCost: estimatedCost ? parseInt(estimatedCost) : null,
        beforeImages: imageUrls
      },
      include: {
        customer: true
      }
    });

    // Create status history
    await prisma.statusHistory.create({
      data: {
        jobId: job.id,
        toStatus: 'PENDING',
        notes: 'Job created'
      }
    });

    // Send welcome notification
    await sendNotification(job, 'JOB_RECEIVED');

    res.json({ success: true, job });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

// 2. Get all jobs
app.get('/api/jobs', async (req, res) => {
  try {
    const { status, search } = req.query;
    
    const where = {};
    if (status) where.status = status.toUpperCase();
    
    if (search) {
      where.OR = [
        { jobNumber: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
        { customer: { phone: { contains: search } } },
        { deviceBrand: { contains: search, mode: 'insensitive' } },
        { problemDescription: { contains: search, mode: 'insensitive' } }
      ];
    }

    const jobs = await prisma.repairJob.findMany({
      where,
      include: {
        customer: true,
        statusHistory: {
          orderBy: { changedAt: 'desc' },
          take: 1
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(jobs);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

// 3. Update job status
app.patch('/api/jobs/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const currentJob = await prisma.repairJob.findUnique({
      where: { id },
      include: { customer: true }
    });

    if (!currentJob) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Update job status
    const updatedJob = await prisma.repairJob.update({
      where: { id },
      data: { 
        status: status.toUpperCase(),
        ...(status === 'REPAIRING' && { startedAt: new Date() }),
        ...(status === 'COMPLETED' && { completedAt: new Date() }),
        ...(status === 'READY' && { deliveredAt: new Date() })
      },
      include: { customer: true }
    });

    // Create status history
    await prisma.statusHistory.create({
      data: {
        jobId: id,
        fromStatus: currentJob.status,
        toStatus: status.toUpperCase(),
        notes
      }
    });

    // Send notification based on status
    const notificationMap = {
      'CHECKING': 'JOB_RECEIVED',
      'WAITING_QUOTE': 'QUOTE_READY',
      'REPAIRING': 'REPAIR_STARTED',
      'READY': 'REPAIR_COMPLETED',
      'COMPLETED': 'READY_FOR_PICKUP'
    };

    if (notificationMap[status.toUpperCase()]) {
      await sendNotification(updatedJob, notificationMap[status.toUpperCase()]);
    }

    res.json(updatedJob);
  } catch (error) {
    console.error('Error updating job status:', error);
    res.status(500).json({ error: 'Failed to update job status' });
  }
});

// 4. Send notification
async function sendNotification(job, type) {
  try {
    const messageTemplates = {
      JOB_RECEIVED: \`สวัสดีครับ/ค่ะ คุณ\${job.customer.name}

เราได้รับเครื่อง\${getDeviceTypeName(job.deviceType)}ของคุณเรียบร้อยแล้ว
เลขงาน: \${job.jobNumber}

ทางเราจะทำการตรวจสอบและแจ้งใบเสนอราคาให้ทราบในวันถัดไป

ติดตามสถานะได้ที่: https://repair-service.com/track/\${job.jobNumber}

T&K Electrical
โทร: 063-671-8151\`,

      QUOTE_READY: \`สวัสดีครับ/ค่ะ คุณ\${job.customer.name}

ใบเสนอราคางาน \${job.jobNumber}
อุปกรณ์: \${getDeviceTypeName(job.deviceType)} \${job.deviceBrand}
อาการ: \${job.problemDescription}

ค่าซ่อม: \${job.estimatedCost?.toLocaleString()} บาท
ประกันงาน: 3 เดือน

กรุณายืนยันการซ่อมภายใน 3 วัน

เซอร์วิส พลัส\`,

      REPAIR_COMPLETED: \`สวัสดีครับ/ค่ะ คุณ\${job.customer.name}

งาน \${job.jobNumber} ซ่อมเสร็จเรียบร้อยแล้ว ✅

คุณสามารถมารับเครื่องได้แล้ว
เวลาทำการ: จันทร์-เสาร์ 9:00-18:00

กรุณานำใบรับงานมาด้วย
ค่าซ่อม: \${job.estimatedCost?.toLocaleString()} บาท

เซอร์วิส พลัส\`
    };

    const message = messageTemplates[type];
    if (!message) return;

    // Save notification to database
    const notification = await prisma.notification.create({
      data: {
        jobId: job.id,
        type,
        channel: 'SMS',
        recipient: job.customer.phone,
        message
      }
    });

    // Send SMS via Twilio
    try {
      await twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: job.customer.phone
      });

      await prisma.notification.update({
        where: { id: notification.id },
        data: { 
          status: 'SENT',
          sentAt: new Date()
        }
      });
    } catch (smsError) {
      console.error('SMS sending failed:', smsError);
      await prisma.notification.update({
        where: { id: notification.id },
        data: { status: 'FAILED' }
      });
    }

  } catch (error) {
    console.error('Error sending notification:', error);
  }
}

// 5. Generate PDF documents
app.get('/api/jobs/:id/documents/:type', async (req, res) => {
  try {
    const { id, type } = req.params;
    
    const job = await prisma.repairJob.findUnique({
      where: { id },
      include: { customer: true }
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Generate PDF based on type
    const pdfBuffer = await generatePDF(job, type);
    
    // Save document record
    await prisma.document.create({
      data: {
        jobId: job.id,
        type: type.toUpperCase(),
        filename: \`\${type}-\${job.jobNumber}.pdf\`,
        url: \`/documents/\${type}-\${job.jobNumber}.pdf\`
      }
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', \`attachment; filename="\${type}-\${job.jobNumber}.pdf"\`);
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Error generating document:', error);
    res.status(500).json({ error: 'Failed to generate document' });
  }
});

// Helper functions
function getDeviceTypeName(type) {
  const names = {
    'fridge': 'ตู้เย็น',
    'ac': 'เครื่องปรับอากาศ',
    'washing': 'เครื่องซักผ้า',
    'microwave': 'ไมโครเวฟ',
    'tv': 'ทีวี',
    'fan': 'พัดลม',
    'other': 'อุปกรณ์'
  };
  return names[type] || type;
}

async function generatePDF(job, type) {
  // PDF generation logic would go here
  // Using libraries like puppeteer, jsPDF, or PDFKit
  return Buffer.from('PDF content placeholder');
}

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(\`API server running on port \${PORT}\`);
});

export default app;
`;

// Package.json for API server
export const apiPackageJson = {
  "name": "repair-service-api",
  "version": "1.0.0",
  "description": "API server for electrical appliance repair service",
  "main": "server.js",
  "scripts": {
    "dev": "nodemon server.js",
    "start": "node server.js",
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:studio": "prisma studio",
    "db:seed": "node prisma/seed.js"
  },
  "dependencies": {
    "@prisma/client": "^5.0.0",
    "@supabase/supabase-js": "^2.0.0",
    "express": "^4.18.0",
    "multer": "^1.4.5",
    "twilio": "^4.0.0",
    "axios": "^1.4.0",
    "cors": "^2.8.5",
    "dotenv": "^16.0.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.0",
    "puppeteer": "^20.0.0"
  },
  "devDependencies": {
    "prisma": "^5.0.0",
    "nodemon": "^3.0.0"
  }
};

// Database seeding script
export const seedScript = `
// prisma/seed.js

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create sample customers
  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        name: 'นางสาว สมใจ ใจดี',
        phone: '063-671-8151',
        address: '123 หมู่ 1 ต.ในเมือง อ.เมืองสุรินทร์ จ.สุรินทร์ 32000'
      }
    }),
    prisma.customer.create({
      data: {
        name: 'นายวิชัย รักดี',
        phone: '089-876-5432',
        address: '456 ซอย 7 ถ.ธนสาร อำเภอเมืองสุรินทร์ สุรินทร์ 32000'
      }
    })
  ]);

  // Create sample repair jobs
  const jobs = await Promise.all([
    prisma.repairJob.create({
      data: {
        jobNumber: 'J001',
        customerId: customers[0].id,
        deviceType: 'fridge',
        deviceBrand: 'Samsung',
        deviceModel: 'RF28R7351SG',
        deviceSerial: 'SN12345678',
        problemDescription: 'ตู้เย็นไม่เย็น น้ำแข็งไม่แข็ง',
        urgency: 'NORMAL',
        estimatedCost: 2500,
        status: 'PENDING'
      }
    }),
    prisma.repairJob.create({
      data: {
        jobNumber: 'J002',
        customerId: customers[1].id,
        deviceType: 'ac',
        deviceBrand: 'Daikin',
        deviceModel: 'FTXM25MVMA',
        deviceSerial: 'AC87654321',
        problemDescription: 'แอร์ไม่เย็น มีเสียงดัง',
        urgency: 'URGENT',
        estimatedCost: 3500,
        status: 'CHECKING'
      }
    })
  ]);

  console.log('Database seeded successfully!');
  console.log('Customers created:', customers.length);
  console.log('Jobs created:', jobs.length);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
`;

console.log('Database configuration files ready!');
console.log('1. Set up Supabase project and get credentials');
console.log('2. Install dependencies: npm install prisma @prisma/client @supabase/supabase-js');
console.log('3. Set up environment variables');
console.log('4. Run: npx prisma init');
console.log('5. Run: npx prisma db push');
console.log('6. Run: npx prisma generate');
console.log('7. Run: npm run db:seed');
