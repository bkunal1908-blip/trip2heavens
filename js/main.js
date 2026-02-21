// Trip2Heavens - Main JavaScript File

// ===== Mobile Navigation Handler =====
document.addEventListener('DOMContentLoaded', function() {
  initializeMobileNav();
  initializeSearch();
  initializeFormValidation();
  setActiveNavigation();
});

/**
 * Initialize mobile bottom navigation
 * Sets click handlers for navigation links
 */
function initializeMobileNav() {
  const navItems = document.querySelectorAll('.mobile-nav-item');
  
  navItems.forEach(item => {
    item.addEventListener('click', function(e) {
      // Remove active class from all items
      navItems.forEach(nav => nav.classList.remove('active'));
      // Add active class to clicked item
      this.classList.add('active');
    });
  });
}

/**
 * Set active navigation based on current page
 */
function setActiveNavigation() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navItems = document.querySelectorAll('.mobile-nav-item, .desktop-nav-links a');
  
  navItems.forEach(item => {
    const href = item.getAttribute('href');
    if (href && (href.includes(currentPage) || 
        (currentPage === '' && href === 'index.html'))) {
      item.classList.add('active');
    }
  });
}

/**
 * Initialize search functionality
 */
function initializeSearch() {
  const searchForm = document.getElementById('searchForm');
  if (searchForm) {
    searchForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const destination = document.getElementById('destination')?.value;
      const checkIn = document.getElementById('checkIn')?.value;
      const checkOut = document.getElementById('checkOut')?.value;
      
      // Store search parameters and redirect
      sessionStorage.setItem('searchDestination', destination);
      sessionStorage.setItem('searchCheckIn', checkIn);
      sessionStorage.setItem('searchCheckOut', checkOut);
      
      window.location.href = 'packages.html';
    });
  }
}

/**
 * Initialize form validation
 */
function initializeFormValidation() {
  const forms = document.querySelectorAll('form[data-validate="true"]');
  
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      if (!validateForm(this)) {
        e.preventDefault();
        showAlert('Please fill in all required fields correctly', 'error');
      }
    });
  });
}

/**
 * Validate form inputs
 * @param {HTMLFormElement} form
 * @returns {boolean}
 */
function validateForm(form) {
  const inputs = form.querySelectorAll('input, textarea, select');
  let isValid = true;
  
  inputs.forEach(input => {
    if (input.hasAttribute('required') && !input.value.trim()) {
      isValid = false;
      highlightInvalidField(input);
    } else if (input.type === 'email' && input.value) {
      if (!isValidEmail(input.value)) {
        isValid = false;
        highlightInvalidField(input);
      }
    } else if (input.type === 'phone' && input.value) {
      if (!isValidPhone(input.value)) {
        isValid = false;
        highlightInvalidField(input);
      }
    }
  });
  
  return isValid;
}

/**
 * Validate email format
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone format
 * @param {string} phone
 * @returns {boolean}
 */
function isValidPhone(phone) {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

/**
 * Highlight invalid form field
 * @param {HTMLElement} field
 */
function highlightInvalidField(field) {
  field.style.borderColor = '#dc3545';
  field.addEventListener('focus', function() {
    this.style.borderColor = '';
  }, { once: true });
}

/**
 * Show alert message
 * @param {string} message
 * @param {string} type - 'success', 'error', 'info'
 */
function showAlert(message, type = 'info') {
  const alertContainer = document.createElement('div');
  alertContainer.className = `alert alert-${type} fade-in`;
  alertContainer.textContent = message;
  
  // Insert at top of main content
  const mainContent = document.querySelector('main') || document.body;
  mainContent.insertBefore(alertContainer, mainContent.firstChild);
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    alertContainer.remove();
  }, 5000);
}

/**
 * Open modal
 * @param {string} modalId
 */
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
  }
}

/**
 * Close modal
 * @param {string} modalId
 */
function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
  }
}

/**
 * Format price for display
 * @param {number} price
 * @returns {string}
 */
function formatPrice(price) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(price);
}

/**
 * Format date for display
 * @param {string} date
 * @returns {string}
 */
function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Set minimum date for input
 * @param {string} inputId
 */
function setMinDate(inputId) {
  const input = document.getElementById(inputId);
  if (input) {
    const today = new Date().toISOString().split('T')[0];
    input.setAttribute('min', today);
  }
}

/**
 * Filter packages by criteria
 * @param {string} destination
 * @param {number} maxPrice
 * @param {number} duration
 */
function filterPackages(destination, maxPrice, duration) {
  const packages = document.querySelectorAll('.package-card');
  
  packages.forEach(pkg => {
    let show = true;
    
    if (destination && !pkg.dataset.destination?.toLowerCase().includes(destination.toLowerCase())) {
      show = false;
    }
    
    if (maxPrice && parseInt(pkg.dataset.price) > maxPrice) {
      show = false;
    }
    
    if (duration && parseInt(pkg.dataset.duration) !== duration) {
      show = false;
    }
    
    pkg.style.display = show ? 'block' : 'none';
  });
}

/**
 * Add to cart or wishlist
 * @param {string} packageId
 * @param {string} action - 'cart' or 'wishlist'
 */
function addToCart(packageId, action = 'cart') {
  const cart = JSON.parse(localStorage.getItem('trip2heavens_cart') || '[]');
  
  if (!cart.includes(packageId)) {
    cart.push(packageId);
    localStorage.setItem('trip2heavens_cart', JSON.stringify(cart));
    showAlert('Package added to ' + action, 'success');
    updateCartBadge();
  } else {
    showAlert('Package already in ' + action, 'info');
  }
}

/**
 * Remove from cart
 * @param {string} packageId
 */
function removeFromCart(packageId) {
  const cart = JSON.parse(localStorage.getItem('trip2heavens_cart') || '[]');
  const index = cart.indexOf(packageId);
  
  if (index > -1) {
    cart.splice(index, 1);
    localStorage.setItem('trip2heavens_cart', JSON.stringify(cart));
    showAlert('Package removed from cart', 'success');
    updateCartBadge();
  }
}

/**
 * Update cart badge count
 */
function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('trip2heavens_cart') || '[]');
  const badge = document.getElementById('cartBadge');
  
  if (badge) {
    badge.textContent = cart.length;
    badge.style.display = cart.length > 0 ? 'inline-block' : 'none';
  }
}

/**
 * Get cart items
 * @returns {Array}
 */
function getCartItems() {
  return JSON.parse(localStorage.getItem('trip2heavens_cart') || '[]');
}

/**
 * Initialize filters on packages page
 */
function initializeFilters() {
  const filterForm = document.getElementById('filterForm');
  if (filterForm) {
    filterForm.addEventListener('change', function() {
      const destination = document.getElementById('destinationFilter')?.value;
      const maxPrice = document.getElementById('priceFilter')?.value;
      const duration = document.getElementById('durationFilter')?.value;
      
      filterPackages(destination, maxPrice, duration);
    });
  }
}

/**
 * Initialize tour date picker
 */
function initializeDatePickers() {
  const checkInInput = document.getElementById('checkIn');
  const checkOutInput = document.getElementById('checkOut');
  
  if (checkInInput && checkOutInput) {
    const today = new Date().toISOString().split('T')[0];
    checkInInput.setAttribute('min', today);
    
    checkInInput.addEventListener('change', function() {
      const checkInDate = new Date(this.value);
      checkInDate.setDate(checkInDate.getDate() + 1);
      checkOutInput.setAttribute('min', checkInDate.toISOString().split('T')[0]);
    });
  }
}

/**
 * Initialize booking form
 */
function initializeBookingForm() {
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    setMinDate('travelDate');
    bookingForm.addEventListener('submit', function(e) {
      // Form will submit to PHP handler
      // Validation happens in initializeFormValidation()
    });
  }
}

/**
 * Initialize login form
 */
function initializeLoginForm() {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
      // Form will submit to login.php
    });
  }
}

/**
 * Initialize register form
 */
function initializeRegisterForm() {
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    if (passwordInput && confirmPasswordInput) {
      registerForm.addEventListener('submit', function(e) {
        if (passwordInput.value !== confirmPasswordInput.value) {
          e.preventDefault();
          showAlert('Passwords do not match', 'error');
          highlightInvalidField(confirmPasswordInput);
        }
      });
    }
  }
}

/**
 * Load user dashboard data
 */
function loadDashboard() {
  // This would typically load from an API
  // For now, we'll load cached data from localStorage
  const userData = JSON.parse(localStorage.getItem('trip2heavens_user') || '{}');
  
  if (document.getElementById('userNameDisplay')) {
    document.getElementById('userNameDisplay').textContent = userData.name || 'User';
  }
  
  if (document.getElementById('userEmailDisplay')) {
    document.getElementById('userEmailDisplay').textContent = userData.email || '';
  }
  
  if (document.getElementById('bookingsContainer')) {
    // Load bookings data
    const bookings = JSON.parse(localStorage.getItem('trip2heavens_bookings') || '[]');
    displayBookings(bookings);
  }
}

/**
 * Display bookings in dashboard
 * @param {Array} bookings
 */
function displayBookings(bookings) {
  const container = document.getElementById('bookingsContainer');
  if (container) {
    if (bookings.length === 0) {
      container.innerHTML = '<p>No bookings yet. <a href="packages.html">Start exploring packages</a></p>';
      return;
    }
    
    container.innerHTML = bookings.map(booking => `
      <div class="card-shadow p-20 mb-20">
        <h3>${booking.packageName}</h3>
        <p>Travel Date: ${formatDate(booking.travelDate)}</p>
        <p>Number of Travelers: ${booking.travelers}</p>
        <span class="badge badge-primary">Pending</span>
      </div>
    `).join('');
  }
}

/**
 * Logout user
 */
function logoutUser() {
  localStorage.removeItem('trip2heavens_user');
  showAlert('Logged out successfully', 'success');
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 1500);
}

// Initialize everything when page loads
window.addEventListener('load', function() {
  updateCartBadge();
  initializeFilters();
  initializeDatePickers();
  initializeBookingForm();
  initializeLoginForm();
  initializeRegisterForm();
  loadDashboard();
});
