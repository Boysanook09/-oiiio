// Admin Dashboard Main JavaScript
import './admin.css';

class AdminDashboard {
  constructor() {
    this.jobs = JSON.parse(localStorage.getItem('repairJobs') || '[]');
    this.currentJobId = parseInt(localStorage.getItem('currentJobId') || '1000');
    this.currentJob = null;
    
    this.init();
  }

  init() {
    this.initializeEventListeners();
    this.initializeKanban();
    this.updateStats();
    this.loadJobs();
    this.initializeTheme();
    this.createSampleData();
    this.initAuth();
  }

  initAuth() {
    // Display user info
    const user = LoginAuth?.getUser();
    if (user) {
      const userNameElement = document.getElementById('userName');
      if (userNameElement) {
        userNameElement.textContent = user.name || user.username;
      }
    }

    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        if (confirm('คุณต้องการออกจากระบบหรือไม่?')) {
          this.logout();
        }
      });
    }

    // Periodic session check
    setInterval(() => {
      if (!this.isAuthenticated()) {
        alert('Session หมดอายุ กรุณาเข้าสู่ระบบใหม่');
        this.logout();
      }
    }, 60000); // Check every minute
  }

  isAuthenticated() {
    const sessionKey = 'tkelectrical_admin_session';
    try {
      const sessionData = localStorage.getItem(sessionKey) || sessionStorage.getItem(sessionKey);
      if (!sessionData) return false;

      const session = JSON.parse(sessionData);
      const loginTime = new Date(session.loginTime);
      const now = new Date();
      const maxAge = session.remember ? 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
      
      return (now - loginTime) < maxAge;
    } catch (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
  }

  logout() {
    const sessionKey = 'tkelectrical_admin_session';
    localStorage.removeItem(sessionKey);
    sessionStorage.removeItem(sessionKey);
    window.location.href = '/login.html';
  }

  initializeEventListeners() {
    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', () => {
      this.toggleTheme();
    });

    // New job modal
    document.getElementById('newJobBtn').addEventListener('click', () => {
      this.openNewJobModal();
    });

    document.getElementById('closeNewJobModal').addEventListener('click', () => {
      this.closeModal('newJobModal');
    });

    document.getElementById('cancelNewJob').addEventListener('click', () => {
      this.closeModal('newJobModal');
    });

    // New job form
    document.getElementById('newJobForm').addEventListener('submit', (e) => {
      this.handleNewJobSubmit(e);
    });

    // Job detail modal
    document.getElementById('closeJobDetailModal').addEventListener('click', () => {
      this.closeModal('jobDetailModal');
    });

    // Search functionality
    document.getElementById('searchJobs').addEventListener('input', (e) => {
      this.searchJobs(e.target.value);
    });

    // Clear data
    document.getElementById('clearDataBtn').addEventListener('click', () => {
      this.clearAllData();
    });

    // Image upload preview
    document.getElementById('deviceImages').addEventListener('change', (e) => {
      this.previewImages(e.target.files);
    });

    // Notification modal
    document.getElementById('closeNotificationModal').addEventListener('click', () => {
      this.closeModal('notificationModal');
    });

    document.getElementById('cancelNotification').addEventListener('click', () => {
      this.closeModal('notificationModal');
    });

    document.getElementById('sendNotificationConfirm').addEventListener('click', () => {
      this.sendNotification();
    });

    // Notification tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.switchNotificationTab(e.target.dataset.tab);
      });
    });

    // Message templates
    document.querySelectorAll('.template-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.applyMessageTemplate(e.target.dataset.template);
      });
    });

    // Modal actions
    document.getElementById('printQRBtn').addEventListener('click', () => {
      this.printJobQR();
    });

    document.getElementById('createQuoteBtn').addEventListener('click', () => {
      this.createQuotePDF();
    });

    document.getElementById('createInvoiceBtn').addEventListener('click', () => {
      this.createInvoicePDF();
    });

    document.getElementById('sendNotificationBtn').addEventListener('click', () => {
      this.openNotificationModal();
    });

    // Close modals when clicking outside
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal')) {
        this.closeModal(e.target.id);
      }
    });
  }

  initializeKanban() {
    const columns = ['pending', 'checking', 'waiting-quote', 'repairing', 'ready', 'completed'];
    
    columns.forEach(status => {
      const container = document.getElementById(`${status}Jobs`);
      if (container) {
        new Sortable(container, {
          group: 'jobs',
          animation: 150,
          ghostClass: 'sortable-ghost',
          chosenClass: 'sortable-chosen',
          dragClass: 'dragging',
          onEnd: (evt) => {
            this.handleJobMove(evt);
          }
        });
      }
    });
  }

  createSampleData() {
    if (this.jobs.length === 0) {
      const sampleJobs = [
        {
          id: 'J001',
          customerName: 'นางสาว สมใจ ใจดี',
          customerPhone: '063-671-8151',
          customerAddress: '123 หมู่ 1 ต.ในเมือง อ.เมืองสุรินทร์ จ.สุรินทร์ 32000',
          deviceType: 'fridge',
          deviceBrand: 'Samsung',
          deviceModel: 'RF28R7351SG',
          deviceSerial: 'SN12345678',
          problemDescription: 'ตู้เย็นไม่เย็น น้ำแข็งไม่แข็ง',
          urgency: 'normal',
          estimatedCost: 2500,
          status: 'pending',
          createdAt: new Date().toISOString(),
          images: []
        },
        {
          id: 'J002',
          customerName: 'นายวิชัย รักดี',
          customerPhone: '089-876-5432',
          customerAddress: '456 ซอย 7 ถ.ธนสาร อำเภอเมืองสุรินทร์ สุรินทร์ 32000',
          deviceType: 'ac',
          deviceBrand: 'Daikin',
          deviceModel: 'FTXM25MVMA',
          deviceSerial: 'AC87654321',
          problemDescription: 'แอร์ไม่เย็น มีเสียงดัง',
          urgency: 'urgent',
          estimatedCost: 3500,
          status: 'checking',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          images: []
        },
        {
          id: 'J003',
          customerName: 'คุณแม่มาลี สวยงาม',
          customerPhone: '092-111-2233',
          customerAddress: '789 หมู่บ้านสวนผึ้ง ต.ในเมือง อ.เมืองสุรินทร์ สุรินทร์ 32000',
          deviceType: 'washing',
          deviceBrand: 'LG',
          deviceModel: 'F2721HTTV',
          deviceSerial: 'WM99887766',
          problemDescription: 'เครื่องซักผ้าไม่หมุน มีเสียงแปลก',
          urgency: 'normal',
          estimatedCost: 1800,
          status: 'waiting-quote',
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          images: []
        }
      ];

      this.jobs = sampleJobs;
      this.currentJobId = 1004;
      this.saveData();
    }
  }

  generateJobId() {
    const id = `J${String(this.currentJobId).padStart(3, '0')}`;
    this.currentJobId++;
    localStorage.setItem('currentJobId', this.currentJobId.toString());
    return id;
  }

  openNewJobModal() {
    document.getElementById('newJobModal').classList.add('active');
    document.getElementById('newJobForm').reset();
    document.getElementById('imagePreview').innerHTML = '';
  }

  closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
  }

  handleNewJobSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const images = this.getUploadedImages();
    
    const newJob = {
      id: this.generateJobId(),
      customerName: formData.get('customerName'),
      customerPhone: formData.get('customerPhone'),
      customerAddress: formData.get('customerAddress'),
      deviceType: formData.get('deviceType'),
      deviceBrand: formData.get('deviceBrand'),
      deviceModel: formData.get('deviceModel'),
      deviceSerial: formData.get('deviceSerial'),
      problemDescription: formData.get('problemDescription'),
      urgency: formData.get('urgency'),
      estimatedCost: parseInt(formData.get('estimatedCost')) || 0,
      status: 'pending',
      createdAt: new Date().toISOString(),
      images: images
    };

    this.jobs.push(newJob);
    this.saveData();
    this.loadJobs();
    this.updateStats();
    this.closeModal('newJobModal');
    
    // Show success message and QR code
    this.showJobCreatedMessage(newJob);
  }

  getUploadedImages() {
    const images = [];
    const preview = document.getElementById('imagePreview');
    const imgs = preview.querySelectorAll('img');
    
    imgs.forEach(img => {
      images.push(img.src);
    });
    
    return images;
  }

  previewImages(files) {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    
    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = document.createElement('img');
          img.src = e.target.result;
          preview.appendChild(img);
        };
        reader.readAsDataURL(file);
      }
    });
  }

  showJobCreatedMessage(job) {
    const qrContainer = document.createElement('div');
    qrContainer.className = 'qr-container';
    qrContainer.innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <h3 style="color: var(--success); margin-bottom: 1rem;">
          <i class="fas fa-check-circle"></i> สร้างงานสำเร็จ!
        </h3>
        <p style="margin-bottom: 1rem;">เลขงาน: <strong>${job.id}</strong></p>
        <div id="qrcode-${job.id}"></div>
        <p style="margin-top: 1rem; color: var(--text-secondary);">
          ให้ลูกค้าสแกน QR Code เพื่อติดตามสถานะงาน
        </p>
        <button class="btn btn-primary" onclick="window.print()" style="margin-top: 1rem;">
          <i class="fas fa-print"></i> พิมพ์ QR Code
        </button>
      </div>
    `;
    
    // Create temporary modal
    const tempModal = document.createElement('div');
    tempModal.className = 'modal active';
    tempModal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h2>งานใหม่ ${job.id}</h2>
          <button class="close-modal" onclick="this.closest('.modal').remove()">&times;</button>
        </div>
        <div class="modal-body">
          ${qrContainer.outerHTML}
        </div>
      </div>
    `;
    
    document.body.appendChild(tempModal);
    
    // Generate QR code
    setTimeout(() => {
      const qrElement = document.getElementById(`qrcode-${job.id}`);
      if (qrElement) {
        QRCode.toCanvas(qrElement, `https://repair-service.com/track/${job.id}`, {
          width: 200,
          height: 200
        });
      }
    }, 100);
  }

  loadJobs() {
    const statusContainers = {
      'pending': document.getElementById('pendingJobs'),
      'checking': document.getElementById('checkingJobs'),
      'waiting-quote': document.getElementById('waitingQuoteJobs'),
      'repairing': document.getElementById('repairingJobs'),
      'ready': document.getElementById('readyJobs'),
      'completed': document.getElementById('completedJobs')
    };

    // Clear all containers
    Object.values(statusContainers).forEach(container => {
      if (container) container.innerHTML = '';
    });

    // Load jobs into appropriate containers
    this.jobs.forEach(job => {
      const container = statusContainers[job.status];
      if (container) {
        container.appendChild(this.createJobCard(job));
      }
    });

    this.updateCounters();
  }

  createJobCard(job) {
    const card = document.createElement('div');
    card.className = 'job-card';
    card.dataset.jobId = job.id;
    card.addEventListener('click', () => this.openJobDetail(job));

    const urgencyIndicator = job.urgency !== 'normal' 
      ? `<div class="job-urgency ${job.urgency}"></div>` 
      : '';

    const deviceTypeNames = {
      'fridge': 'ตู้เย็น',
      'ac': 'แอร์',
      'washing': 'เครื่องซักผ้า',
      'microwave': 'ไมโครเวฟ',
      'tv': 'ทีวี',
      'fan': 'พัดลม',
      'other': 'อื่นๆ'
    };

    const statusNames = {
      'pending': 'รับเครื่อง',
      'checking': 'ตรวจเช็ค',
      'waiting-quote': 'รอใบเสนอราคา',
      'repairing': 'กำลังซ่อม',
      'ready': 'รอรับเครื่อง',
      'completed': 'ปิดงาน'
    };

    card.innerHTML = `
      ${urgencyIndicator}
      <div class="job-header">
        <div class="job-id">${job.id}</div>
        <div class="job-status ${job.status}">${statusNames[job.status]}</div>
      </div>
      <div class="job-customer">${job.customerName}</div>
      <div class="job-device">
        ${deviceTypeNames[job.deviceType] || job.deviceType} ${job.deviceBrand} ${job.deviceModel}
      </div>
      <div class="job-problem">${job.problemDescription}</div>
      <div class="job-footer">
        <div class="job-date">
          <i class="fas fa-calendar"></i>
          ${new Date(job.createdAt).toLocaleDateString('th-TH')}
        </div>
        <div class="job-cost">฿${job.estimatedCost?.toLocaleString() || '0'}</div>
      </div>
    `;

    return card;
  }

  openJobDetail(job) {
    this.currentJob = job;
    const modal = document.getElementById('jobDetailModal');
    const content = document.getElementById('jobDetailContent');
    
    document.getElementById('jobDetailTitle').textContent = `รายละเอียดงาน ${job.id}`;
    
    const deviceTypeNames = {
      'fridge': 'ตู้เย็น',
      'ac': 'เครื่องปรับอากาศ',
      'washing': 'เครื่องซักผ้า',
      'microwave': 'ไมโครเวฟ',
      'tv': 'ทีวี',
      'fan': 'พัดลม',
      'other': 'อื่นๆ'
    };

    const urgencyNames = {
      'normal': 'ปกติ',
      'urgent': 'เร่งด่วน',
      'emergency': 'ฉุกเฉิน'
    };

    const statusNames = {
      'pending': 'รับเครื่อง',
      'checking': 'ตรวจเช็ค',
      'waiting-quote': 'รอใบเสนอราคา',
      'repairing': 'กำลังซ่อม',
      'ready': 'รอรับเครื่อง',
      'completed': 'ปิดงาน'
    };

    const imagesHtml = job.images && job.images.length > 0 
      ? `<div class="job-images">
          ${job.images.map(img => `<img src="${img}" alt="รูปอุปกรณ์" onclick="window.open('${img}', '_blank')">`).join('')}
         </div>`
      : '<p style="color: var(--text-secondary);">ไม่มีรูปภาพ</p>';

    content.innerHTML = `
      <div class="job-detail-grid">
        <div class="detail-section">
          <h3><i class="fas fa-user"></i> ข้อมูลลูกค้า</h3>
          <div class="detail-row">
            <span class="detail-label">ชื่อ-นามสกุล:</span>
            <span class="detail-value">${job.customerName}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">เบอร์โทร:</span>
            <span class="detail-value">${job.customerPhone}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">ที่อยู่:</span>
            <span class="detail-value">${job.customerAddress || 'ไม่ระบุ'}</span>
          </div>
        </div>

        <div class="detail-section">
          <h3><i class="fas fa-cog"></i> ข้อมูลอุปกรณ์</h3>
          <div class="detail-row">
            <span class="detail-label">ประเภท:</span>
            <span class="detail-value">${deviceTypeNames[job.deviceType] || job.deviceType}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">ยี่ห้อ:</span>
            <span class="detail-value">${job.deviceBrand || 'ไม่ระบุ'}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">รุ่น:</span>
            <span class="detail-value">${job.deviceModel || 'ไม่ระบุ'}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Serial:</span>
            <span class="detail-value">${job.deviceSerial || 'ไม่ระบุ'}</span>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3><i class="fas fa-tools"></i> รายละเอียดงาน</h3>
        <div class="detail-row">
          <span class="detail-label">เลขงาน:</span>
          <span class="detail-value">${job.id}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">สถานะ:</span>
          <span class="detail-value">
            <span class="job-status ${job.status}">${statusNames[job.status]}</span>
          </span>
        </div>
        <div class="detail-row">
          <span class="detail-label">ความเร่งด่วน:</span>
          <span class="detail-value">${urgencyNames[job.urgency]}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">ค่าซ่อมคาดการณ์:</span>
          <span class="detail-value">฿${job.estimatedCost?.toLocaleString() || '0'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">วันที่รับงาน:</span>
          <span class="detail-value">${new Date(job.createdAt).toLocaleString('th-TH')}</span>
        </div>
        <div style="margin-top: 1rem;">
          <div class="detail-label">อาการเสีย/ปัญหา:</div>
          <div class="detail-value" style="margin-top: 0.5rem; padding: 1rem; background: var(--bg-primary); border-radius: 0.5rem;">
            ${job.problemDescription}
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3><i class="fas fa-images"></i> รูปภาพ</h3>
        ${imagesHtml}
      </div>

      <div class="qr-container">
        <div id="jobQRCode"></div>
      </div>
    `;

    modal.classList.add('active');

    // Generate QR code
    setTimeout(() => {
      const qrElement = document.getElementById('jobQRCode');
      if (qrElement) {
        QRCode.toCanvas(qrElement, `https://repair-service.com/track/${job.id}`, {
          width: 150,
          height: 150
        });
      }
    }, 100);
  }

  handleJobMove(evt) {
    const jobId = evt.item.dataset.jobId;
    const newStatus = evt.to.parentElement.dataset.status;
    
    // Find and update job
    const job = this.jobs.find(j => j.id === jobId);
    if (job) {
      job.status = newStatus;
      this.saveData();
      this.updateStats();
      this.updateCounters();
      
      // Show notification about status change
      this.showStatusChangeNotification(job, newStatus);
    }
  }

  showStatusChangeNotification(job, newStatus) {
    const statusNames = {
      'pending': 'รับเครื่อง',
      'checking': 'ตรวจเช็ค',
      'waiting-quote': 'รอใบเสนอราคา',
      'repairing': 'กำลังซ่อม',
      'ready': 'รอรับเครื่อง',
      'completed': 'ปิดงาน'
    };

    const notification = document.createElement('div');
    notification.className = 'message success';
    notification.innerHTML = `
      <i class="fas fa-check-circle"></i>
      เปลี่ยนสถานะงาน ${job.id} เป็น "${statusNames[newStatus]}" แล้ว
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  updateStats() {
    const stats = {
      pending: this.jobs.filter(j => j.status === 'pending' || j.status === 'checking').length,
      progress: this.jobs.filter(j => j.status === 'waiting-quote' || j.status === 'repairing').length,
      completed: this.jobs.filter(j => j.status === 'ready' || j.status === 'completed').length,
      revenue: this.jobs
        .filter(j => j.status === 'completed')
        .reduce((sum, j) => sum + (j.estimatedCost || 0), 0)
    };

    document.getElementById('pendingCount').textContent = stats.pending;
    document.getElementById('progressCount').textContent = stats.progress;
    document.getElementById('completedCount').textContent = stats.completed;
    document.getElementById('revenueCount').textContent = `฿${stats.revenue.toLocaleString()}`;
  }

  updateCounters() {
    const statusCounts = {
      pending: this.jobs.filter(j => j.status === 'pending').length,
      checking: this.jobs.filter(j => j.status === 'checking').length,
      'waiting-quote': this.jobs.filter(j => j.status === 'waiting-quote').length,
      repairing: this.jobs.filter(j => j.status === 'repairing').length,
      ready: this.jobs.filter(j => j.status === 'ready').length,
      completed: this.jobs.filter(j => j.status === 'completed').length
    };

    Object.entries(statusCounts).forEach(([status, count]) => {
      const counter = document.getElementById(`${status.replace('-', '')}Counter`);
      if (counter) {
        counter.textContent = count;
      }
    });
  }

  searchJobs(query) {
    const allCards = document.querySelectorAll('.job-card');
    
    if (!query.trim()) {
      allCards.forEach(card => card.style.display = 'block');
      return;
    }

    const searchTerm = query.toLowerCase();
    
    allCards.forEach(card => {
      const jobId = card.dataset.jobId;
      const job = this.jobs.find(j => j.id === jobId);
      
      if (job) {
        const searchText = [
          job.id,
          job.customerName,
          job.customerPhone,
          job.deviceBrand,
          job.deviceModel,
          job.problemDescription
        ].join(' ').toLowerCase();
        
        card.style.display = searchText.includes(searchTerm) ? 'block' : 'none';
      }
    });
  }

  clearAllData() {
    if (confirm('คุณต้องการล้างข้อมูลทั้งหมดใช่หรือไม่?\n\n⚠️ การดำเนินการนี้ไม่สามารถยกเลิกได้')) {
      this.jobs = [];
      this.currentJobId = 1000;
      this.saveData();
      this.loadJobs();
      this.updateStats();
      
      const message = document.createElement('div');
      message.className = 'message success';
      message.innerHTML = '<i class="fas fa-check-circle"></i> ล้างข้อมูลเรียบร้อยแล้ว';
      document.body.appendChild(message);
      
      setTimeout(() => message.remove(), 3000);
    }
  }

  // Notification functionality
  openNotificationModal() {
    if (!this.currentJob) return;
    
    document.getElementById('notificationModal').classList.add('active');
    document.getElementById('smsPhone').value = this.currentJob.customerPhone;
    this.switchNotificationTab('sms');
  }

  switchNotificationTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    
    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.toggle('active', pane.id === `${tab}Tab`);
    });
  }

  applyMessageTemplate(template) {
    if (!this.currentJob) return;

    const templates = {
      received: `สวัสดีครับ/ค่ะ คุณ${this.currentJob.customerName}

เราได้รับเครื่อง${this.getDeviceTypeName(this.currentJob.deviceType)}ของคุณเรียบร้อยแล้ว
เลขงาน: ${this.currentJob.id}

ทางเราจะทำการตรวจสอบและแจ้งใบเสนอราคาให้ทราบในวันถัดไป

ติดตามสถานะได้ที่: https://repair-service.com/track/${this.currentJob.id}

T&K Electrical
โทร: 063-671-8151`,

      quote: `สวัสดีครับ/ค่ะ คุณ${this.currentJob.customerName}

ใบเสนอราคางาน ${this.currentJob.id}
อุปกรณ์: ${this.getDeviceTypeName(this.currentJob.deviceType)} ${this.currentJob.deviceBrand}
อาการ: ${this.currentJob.problemDescription}

ค่าซ่อม: ${this.currentJob.estimatedCost?.toLocaleString()} บาท
ประกันงาน: 3 เดือน

กรุณายืนยันการซ่อมภายใน 3 วัน มิฉะนั้นจะถือว่ายกเลิกงาน

T&K Electrical`,

      ready: `สวัสดีครับ/ค่ะ คุณ${this.currentJob.customerName}

งาน ${this.currentJob.id} ซ่อมเสร็จเรียบร้อยแล้ว ✅

คุณสามารถมารับเครื่องได้แล้ว
เวลาทำการ: จันทร์-เสาร์ 9:00-18:00

กรุณานำใบรับงานมาด้วย
ค่าซ่อม: ${this.currentJob.estimatedCost?.toLocaleString()} บาท

T&K Electrical
917 หมู่ที่ 20 ตำบลในเมือง อำเภอเมืองสุรินทร์ สุรินทร์ 32000
โทร: 063-671-8151`,

      pickup: `แจ้งเตือนครับ/ค่ะ คุณ${this.currentJob.customerName}

เครื่อง${this.getDeviceTypeName(this.currentJob.deviceType)}งาน ${this.currentJob.id} พร้อมรับแล้ว

กรุณามารับภายใน 7 วัน มิฉะนั้นจะคิดค่าฝากเครื่อง วันละ 50 บาท

T&K Electrical
โทร: 063-671-8151`
    };

    const message = templates[template];
    if (message) {
      document.getElementById('smsMessage').value = message;
      document.getElementById('lineMessage').value = message;
    }
  }

  getDeviceTypeName(type) {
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

  sendNotification() {
    const activeTab = document.querySelector('.tab-btn.active').dataset.tab;
    
    if (activeTab === 'sms') {
      const phone = document.getElementById('smsPhone').value;
      const message = document.getElementById('smsMessage').value;
      
      if (!phone || !message) {
        alert('กรุณากรอกข้อมูลให้ครบถ้วน');
        return;
      }
      
      // Simulate SMS sending
      this.simulateSMSSend(phone, message);
    } else {
      const lineId = document.getElementById('lineUserId').value;
      const message = document.getElementById('lineMessage').value;
      
      if (!lineId || !message) {
        alert('กรุณากรอกข้อมูลให้ครบถ้วน');
        return;
      }
      
      // Simulate LINE sending
      this.simulateLINESend(lineId, message);
    }
  }

  simulateSMSSend(phone, message) {
    const loading = document.createElement('div');
    loading.className = 'message';
    loading.innerHTML = '<div class="spinner"></div> กำลังส่ง SMS...';
    document.body.appendChild(loading);
    
    setTimeout(() => {
      loading.remove();
      this.closeModal('notificationModal');
      
      const success = document.createElement('div');
      success.className = 'message success';
      success.innerHTML = `<i class="fas fa-check-circle"></i> ส่ง SMS ไปยัง ${phone} เรียบร้อยแล้ว`;
      document.body.appendChild(success);
      
      setTimeout(() => success.remove(), 3000);
    }, 2000);
  }

  simulateLINESend(lineId, message) {
    const loading = document.createElement('div');
    loading.className = 'message';
    loading.innerHTML = '<div class="spinner"></div> กำลังส่ง LINE...';
    document.body.appendChild(loading);
    
    setTimeout(() => {
      loading.remove();
      this.closeModal('notificationModal');
      
      const success = document.createElement('div');
      success.className = 'message success';
      success.innerHTML = `<i class="fas fa-check-circle"></i> ส่ง LINE ไปยัง ${lineId} เรียบร้อยแล้ว`;
      document.body.appendChild(success);
      
      setTimeout(() => success.remove(), 3000);
    }, 2000);
  }

  // PDF Generation
  createQuotePDF() {
    if (!this.currentJob) return;
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Thai font support would need additional setup
    // For demo purposes, using default font
    
    doc.setFontSize(20);
    doc.text('ใบเสนอราคา', 20, 30);
    
    doc.setFontSize(12);
    doc.text(`เลขงาน: ${this.currentJob.id}`, 20, 50);
    doc.text(`วันที่: ${new Date().toLocaleDateString('th-TH')}`, 120, 50);
    
    doc.text(`ลูกค้า: ${this.currentJob.customerName}`, 20, 70);
    doc.text(`เบอร์โทร: ${this.currentJob.customerPhone}`, 20, 80);
    
    doc.text(`อุปกรณ์: ${this.getDeviceTypeName(this.currentJob.deviceType)} ${this.currentJob.deviceBrand} ${this.currentJob.deviceModel}`, 20, 100);
    doc.text(`อาการ: ${this.currentJob.problemDescription}`, 20, 110);
    
    doc.text(`ค่าซ่อม: ${this.currentJob.estimatedCost?.toLocaleString()} บาท`, 20, 130);
    doc.text('ประกันงาน: 3 เดือน', 20, 140);
    
    doc.text('T&K Electrical', 20, 170);
    doc.text('917 หมู่ที่ 20 ตำบลในเมือง อำเภอเมืองสุรินทร์ สุรินทร์ 32000', 20, 180);
    doc.text('โทร: 063-671-8151', 20, 190);

    doc.save(`quote-${this.currentJob.id}.pdf`);
  }

  createInvoicePDF() {
    if (!this.currentJob) return;
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text('ใบเสร็จรับเงิน', 20, 30);
    
    doc.setFontSize(12);
    doc.text(`เลขงาน: ${this.currentJob.id}`, 20, 50);
    doc.text(`วันที่: ${new Date().toLocaleDateString('th-TH')}`, 120, 50);
    
    doc.text(`ลูกค้า: ${this.currentJob.customerName}`, 20, 70);
    doc.text(`เบอร์โทร: ${this.currentJob.customerPhone}`, 20, 80);
    
    doc.text('รายการ:', 20, 100);
    doc.text(`ค่าซ่อม${this.getDeviceTypeName(this.currentJob.deviceType)}`, 30, 110);
    doc.text(`${this.currentJob.estimatedCost?.toLocaleString()} บาท`, 120, 110);
    
    doc.text('รวมทั้งสิ้น:', 20, 130);
    doc.text(`${this.currentJob.estimatedCost?.toLocaleString()} บาท`, 120, 130);
    
    doc.text('ขอบคุณที่ใช้บริการ', 20, 160);
    doc.text('T&K Electrical', 20, 180);

    doc.save(`invoice-${this.currentJob.id}.pdf`);
  }

  printJobQR() {
    if (!this.currentJob) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>QR Code - ${this.currentJob.id}</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 2rem; }
            .qr-container { margin: 2rem 0; }
            h1 { color: #2563eb; }
          </style>
        </head>
        <body>
          <h1>งาน ${this.currentJob.id}</h1>
          <p>ลูกค้า: ${this.currentJob.customerName}</p>
          <p>เบอร์โทร: ${this.currentJob.customerPhone}</p>
          <div class="qr-container" id="printQR"></div>
          <p>สแกน QR Code เพื่อติดตามสถานะงาน</p>
          <p>T&K Electrical - โทร: 063-671-8151</p>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    
    // Generate QR code in print window
    const script = printWindow.document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode/1.5.3/qrcode.min.js';
    script.onload = () => {
      QRCode.toCanvas(printWindow.document.getElementById('printQR'), 
        `https://repair-service.com/track/${this.currentJob.id}`, {
          width: 200,
          height: 200
        }, () => {
          setTimeout(() => printWindow.print(), 500);
        });
    };
    printWindow.document.head.appendChild(script);
  }

  // Theme functionality
  initializeTheme() {
    const savedTheme = localStorage.getItem('admin-theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
  }

  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('admin-theme', newTheme);
  }

  saveData() {
    localStorage.setItem('repairJobs', JSON.stringify(this.jobs));
  }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new AdminDashboard();
});
