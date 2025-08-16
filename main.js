import './style.css'

// Dark Mode Toggle
class ThemeManager {
  constructor() {
    this.theme = localStorage.getItem('theme') || 'light';
    this.themeToggle = document.getElementById('themeToggle');
    this.init();
  }
  
  init() {
    this.setTheme(this.theme);
    
    if (this.themeToggle) {
      this.themeToggle.addEventListener('click', () => this.toggleTheme());
    }
  }
  
  setTheme(theme) {
    this.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    
    // Update button icon
    if (this.themeToggle) {
      const moonIcon = this.themeToggle.querySelector('.fa-moon');
      const sunIcon = this.themeToggle.querySelector('.fa-sun');
      
      if (theme === 'dark') {
        moonIcon.style.display = 'none';
        sunIcon.style.display = 'block';
      } else {
        moonIcon.style.display = 'block';
        sunIcon.style.display = 'none';
      }
    }
  }
  
  toggleTheme() {
    const newTheme = this.theme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
    
    // Add animation effect
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    setTimeout(() => {
      document.body.style.transition = '';
    }, 300);
  }
}

// Enhanced Mobile Navigation
class MobileNav {
  constructor() {
    this.hamburger = document.querySelector('.hamburger');
    this.navMenu = document.querySelector('.nav-menu');
    this.navLinks = document.querySelectorAll('.nav-link');
    this.header = document.querySelector('.header');
    
    this.init();
  }
  
  init() {
    if (this.hamburger && this.navMenu) {
      this.hamburger.addEventListener('click', () => this.toggleMenu());
      
      // Close menu when clicking on nav links
      this.navLinks.forEach(link => {
        link.addEventListener('click', () => this.closeMenu());
      });
      
      // Close menu when clicking outside
      document.addEventListener('click', (e) => {
        if (!this.hamburger.contains(e.target) && !this.navMenu.contains(e.target)) {
          this.closeMenu();
        }
      });
      
      // Close menu on escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closeMenu();
        }
      });
    }
  }
  
  toggleMenu() {
    this.hamburger.classList.toggle('active');
    this.navMenu.classList.toggle('active');
    document.body.classList.toggle('menu-open');
  }
  
  closeMenu() {
    this.hamburger.classList.remove('active');
    this.navMenu.classList.remove('active');
    document.body.classList.remove('menu-open');
  }
}

// Enhanced Smooth Scrolling with offset calculation
class SmoothScroll {
  constructor() {
    this.init();
  }
  
  init() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
          const headerHeight = document.querySelector('.header').offsetHeight;
          const targetPosition = target.offsetTop - headerHeight - 20;
          
          // Add smooth scroll with easing
          this.smoothScrollTo(targetPosition, 800);
          
          // Update URL without triggering scroll
          history.pushState(null, null, anchor.getAttribute('href'));
        }
      });
    });
  }
  
  smoothScrollTo(targetPosition, duration) {
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    let startTime = null;
    
    const animation = (currentTime) => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      
      // Easing function (ease-out-cubic)
      const ease = 1 - Math.pow(1 - progress, 3);
      
      window.scrollTo(0, startPosition + distance * ease);
      
      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      }
    };
    
    requestAnimationFrame(animation);
  }
}

// Enhanced Form Validation with better UX
class BookingForm {
  constructor() {
    this.form = document.getElementById('bookingForm');
    this.init();
  }
  
  init() {
    if (this.form) {
      this.setMinDate();
      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
      
      // Real-time validation with debouncing
      this.form.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('blur', () => this.validateField(field));
        field.addEventListener('input', this.debounce(() => {
          if (field.value.length > 0) {
            this.validateField(field);
          }
        }, 300));
      });
      
      // Auto-format phone number
      const phoneInput = document.getElementById('customerPhone');
      if (phoneInput) {
        phoneInput.addEventListener('input', () => this.formatPhoneNumber(phoneInput));
      }
    }
  }
  
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
  
  formatPhoneNumber(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 6) {
      value = value.replace(/(\d{3})(\d{3})(\d+)/, '$1-$2-$3');
    } else if (value.length >= 3) {
      value = value.replace(/(\d{3})(\d+)/, '$1-$2');
    }
    input.value = value;
  }
  
  setMinDate() {
    const dateInput = document.getElementById('preferredDate');
    if (dateInput) {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      dateInput.min = tomorrow.toISOString().split('T')[0];
    }
  }
  
  validateField(field) {
    const errorClass = 'field-error';
    field.classList.remove(errorClass);
    
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.error-message');
    if (existingError) {
      existingError.remove();
    }
    
    let isValid = true;
    let errorMessage = '';
    
    // Required field validation
    if (field.hasAttribute('required') && !field.value.trim()) {
      isValid = false;
      errorMessage = 'กรุณากรอกข้อมูลในช่องนี้';
    }
    
    // Phone number validation
    if (field.type === 'tel' && field.value) {
      const phoneRegex = /^[0-9]{9,10}$/;
      if (!phoneRegex.test(field.value.replace(/[-\s]/g, ''))) {
        isValid = false;
        errorMessage = 'กรุณาใส่เบอร์โทรศัพท์ที่ถูกต้อง (9-10 หลัก)';
      }
    }
    
    // Email validation
    if (field.type === 'email' && field.value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(field.value)) {
        isValid = false;
        errorMessage = 'กรุณาใส่อีเมลที่ถูกต้อง';
      }
    }
    
    // Date validation
    if (field.type === 'date' && field.value) {
      const selectedDate = new Date(field.value);
      const today = new Date();
      if (selectedDate <= today) {
        isValid = false;
        errorMessage = 'กรุณาเลือกวันที่ในอนาคต';
      }
    }
    
    if (!isValid) {
      field.classList.add(errorClass);
      this.showFieldError(field, errorMessage);
    } else {
      this.showFieldSuccess(field);
    }
    
    return isValid;
  }
  
  showFieldError(field, message) {
    const errorElement = document.createElement('span');
    errorElement.className = 'error-message';
    errorElement.textContent = message;
    Object.assign(errorElement.style, {
      color: '#ef4444',
      fontSize: '0.875rem',
      marginTop: '0.25rem',
      display: 'block',
      animation: 'slideIn 0.3s ease'
    });
    field.parentNode.appendChild(errorElement);
  }
  
  showFieldSuccess(field) {
    field.style.borderColor = '#10b981';
    setTimeout(() => {
      field.style.borderColor = '';
    }, 2000);
  }
  
  validateForm() {
    const requiredFields = this.form.querySelectorAll('[required]');
    let isFormValid = true;
    
    requiredFields.forEach(field => {
      if (!this.validateField(field)) {
        isFormValid = false;
      }
    });
    
    return isFormValid;
  }
  
  handleSubmit(e) {
    e.preventDefault();
    
    if (!this.validateForm()) {
      this.showMessage('กรุณาตรวจสอบข้อมูลและกรอกให้ครบถ้วน', 'error');
      return;
    }
    
    // Show loading state with animation
    const submitBtn = this.form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> กำลังส่งข้อมูล...';
    submitBtn.disabled = true;
    
    // Simulate form submission with better UX
    setTimeout(() => {
      this.showMessage('✅ ส่งข้อมูลสำเร็จ! เราจะติดต่อกลับภายใน 30 นาที', 'success');
      this.form.reset();
      this.setMinDate();
      
      // Reset button with success animation
      submitBtn.innerHTML = '<i class="fas fa-check"></i> ส่งสำเร็จ!';
      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }, 2000);
      
      // Optional: Scroll to top of form
      this.form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 2000);
  }
  
  showMessage(message, type) {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.form-message');
    existingMessages.forEach(msg => msg.remove());
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `form-message ${type}`;
    messageDiv.innerHTML = message;
    
    // Enhanced styling
    Object.assign(messageDiv.style, {
      padding: '1.25rem',
      borderRadius: '0.75rem',
      marginBottom: '1.5rem',
      fontWeight: '600',
      backgroundColor: type === 'success' ? '#dcfce7' : '#fee2e2',
      color: type === 'success' ? '#166534' : '#dc2626',
      border: `2px solid ${type === 'success' ? '#bbf7d0' : '#fecaca'}`,
      animation: 'slideInDown 0.5s ease',
      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
    });
    
    this.form.insertBefore(messageDiv, this.form.firstChild);
    
    // Auto remove with fade out
    setTimeout(() => {
      if (messageDiv.parentNode) {
        messageDiv.style.animation = 'fadeOut 0.5s ease';
        setTimeout(() => messageDiv.remove(), 500);
      }
    }, 5000);
  }
}

// Enhanced Intersection Observer for Advanced Animations
class ScrollAnimations {
  constructor() {
    this.init();
    this.addAnimationCSS();
  }
  
  init() {
    const observerOptions = {
      threshold: 0.15,
      rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const animationType = entry.target.dataset.animation || 'fadeInUp';
          entry.target.classList.add('animate-in', animationType);
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);
    
    // Observe elements with different animations
    const animateElements = [
      { selector: '.service-card', animation: 'fadeInUp' },
      { selector: '.pricing-card', animation: 'fadeInScale' },
      { selector: '.info-card', animation: 'slideInRight' },
      { selector: '.contact-item', animation: 'slideInLeft' },
      { selector: '.section-title', animation: 'fadeInDown' },
      { selector: '.section-subtitle', animation: 'fadeInUp' }
    ];
    
    animateElements.forEach(({ selector, animation }) => {
      document.querySelectorAll(selector).forEach((el, index) => {
        el.dataset.animation = animation;
        el.style.opacity = '0';
        el.style.transform = this.getInitialTransform(animation);
        el.style.transition = `all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${index * 0.1}s`;
        observer.observe(el);
      });
    });
  }
  
  getInitialTransform(animation) {
    const transforms = {
      fadeInUp: 'translateY(50px)',
      fadeInDown: 'translateY(-50px)',
      fadeInLeft: 'translateX(-50px)',
      fadeInRight: 'translateX(50px)',
      slideInLeft: 'translateX(-100px)',
      slideInRight: 'translateX(100px)',
      fadeInScale: 'scale(0.8) translateY(30px)'
    };
    return transforms[animation] || 'translateY(30px)';
  }
  
  addAnimationCSS() {
    const style = document.createElement('style');
    style.textContent = `
      .animate-in {
        opacity: 1 !important;
        transform: translateX(0) translateY(0) scale(1) !important;
      }
      
      @keyframes slideInDown {
        0% { opacity: 0; transform: translateY(-30px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      
      @keyframes slideIn {
        0% { opacity: 0; transform: translateX(-10px); }
        100% { opacity: 1; transform: translateX(0); }
      }
      
      @keyframes fadeOut {
        0% { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(-10px); }
      }
      
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.7; }
      }
      
      .field-error {
        border-color: #ef4444 !important;
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1) !important;
        animation: shake 0.5s ease-in-out;
      }
      
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
      }
    `;
    document.head.appendChild(style);
  }
}

// Enhanced Header Scroll Effect with Performance
class HeaderScroll {
  constructor() {
    this.header = document.querySelector('.header');
    this.lastScrollY = 0;
    this.ticking = false;
    this.init();
  }
  
  init() {
    if (this.header) {
      window.addEventListener('scroll', () => this.requestTick());
    }
  }
  
  requestTick() {
    if (!this.ticking) {
      requestAnimationFrame(() => this.updateHeader());
      this.ticking = true;
    }
  }
  
  updateHeader() {
    const currentScrollY = window.scrollY;
    
    if (currentScrollY > 100) {
      this.header.classList.add('scrolled');
    } else {
      this.header.classList.remove('scrolled');
    }
    
    // Hide/show header on scroll direction
    if (currentScrollY > this.lastScrollY && currentScrollY > 200) {
      this.header.style.transform = 'translateY(-100%)';
    } else {
      this.header.style.transform = 'translateY(0)';
    }
    
    this.lastScrollY = currentScrollY;
    this.ticking = false;
  }
}

// Enhanced Map Handler with Loading
class MapHandler {
  constructor() {
    this.init();
  }
  
  init() {
    const mapPlaceholder = document.querySelector('.map-placeholder');
    if (mapPlaceholder) {
      mapPlaceholder.addEventListener('click', () => {
        mapPlaceholder.innerHTML = '<i class="fas fa-spinner fa-spin"></i><p>กำลังเปิดแผนที่...</p>';
        
        setTimeout(() => {
          const mapUrl = 'https://www.google.com/maps/search/123%2F45+%E0%B8%96%E0%B8%99%E0%B8%99%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%A3%E0%B8%B2%E0%B8%A1+4+%E0%B9%81%E0%B8%82%E0%B8%A7%E0%B8%87%E0%B8%97%E0%B8%B8%E0%B9%88%E0%B8%87%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B9%80%E0%B8%A1%E0%B8%86+%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%AA%E0%B8%B2%E0%B8%97%E0%B8%A3/@13.7307503,100.5421628,17z';
          window.open(mapUrl, '_blank');
          
          mapPlaceholder.innerHTML = '<i class="fas fa-map"></i><p>แผนที่ตำแหน่งร้าน</p><small>กรุณาคลิกเพื่อดูแผนที่</small>';
        }, 1000);
      });
    }
  }
}

// Performance Monitor
class PerformanceMonitor {
  constructor() {
    this.init();
  }
  
  init() {
    // Log performance metrics
    window.addEventListener('load', () => {
      setTimeout(() => {
        const perfData = performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`⚡ Page loaded in ${pageLoadTime}ms`);
        
        // Check for Core Web Vitals
        if ('web-vital' in window) {
          this.measureWebVitals();
        }
      }, 0);
    });
  }
  
  measureWebVitals() {
    // This would integrate with web-vitals library if added
    console.log('🔍 Core Web Vitals monitoring ready');
  }
}

// Utility Functions
class Utils {
  static formatPhoneNumber(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 6) {
      value = value.replace(/(\d{3})(\d{3})(\d+)/, '$1-$2-$3');
    } else if (value.length >= 3) {
      value = value.replace(/(\d{3})(\d+)/, '$1-$2');
    }
    input.value = value;
  }
  
  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
  
  static throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    }
  }
  
  static getRandomFloat(min, max) {
    return Math.random() * (max - min) + min;
  }
}

// Easter Egg - Konami Code
class EasterEgg {
  constructor() {
    this.konamiCode = [
      'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
      'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
      'KeyB', 'KeyA'
    ];
    this.userInput = [];
    this.init();
  }
  
  init() {
    document.addEventListener('keydown', (e) => {
      this.userInput.push(e.code);
      this.userInput = this.userInput.slice(-this.konamiCode.length);
      
      if (this.userInput.join(',') === this.konamiCode.join(',')) {
        this.activateEasterEgg();
      }
    });
  }
  
  activateEasterEgg() {
    // Fun animation
    document.body.style.animation = 'rainbow 2s infinite';
    
    const style = document.createElement('style');
    style.textContent = `
      @keyframes rainbow {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
    
    // Show message
    const message = document.createElement('div');
    message.innerHTML = '🎉 คุณเจอ Easter Egg แล้ว! 🎉';
    Object.assign(message.style, {
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      background: 'linear-gradient(45deg, #ff6b6b, #4ecdc4)',
      color: 'white',
      padding: '2rem',
      borderRadius: '1rem',
      fontSize: '1.5rem',
      fontWeight: 'bold',
      zIndex: '10000',
      animation: 'bounce 1s infinite'
    });
    
    document.body.appendChild(message);
    
    setTimeout(() => {
      document.body.style.animation = '';
      message.remove();
      style.remove();
    }, 5000);
  }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Core functionality
  new ThemeManager();
  new MobileNav();
  new SmoothScroll();
  new BookingForm();
  new ScrollAnimations();
  new HeaderScroll();
  new MapHandler();
  new PerformanceMonitor();
  
  // Fun stuff
  new EasterEgg();
  
  // Initial hero animation
  setTimeout(() => {
    const heroContent = document.querySelector('.hero-content');
    const heroImage = document.querySelector('.hero-image');
    if (heroContent) heroContent.classList.add('animate-in');
    if (heroImage) heroImage.classList.add('animate-in');
  }, 100);
  
  // Add subtle parallax effect to hero
  window.addEventListener('scroll', Utils.throttle(() => {
    const scrolled = window.pageYOffset;
    const parallax = document.querySelector('.hero');
    if (parallax) {
      const speed = scrolled * 0.5;
      parallax.style.transform = `translateY(${speed}px)`;
    }
  }, 10));
});

// Service Worker for offline functionality (Progressive Web App)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('🔧 SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('❌ SW registration failed: ', registrationError);
      });
  });
}

// Export for module usage
export { ThemeManager, MobileNav, SmoothScroll, BookingForm, Utils };
