/* ===== KEYSTONE v2 - UTILITIES ===== */

/**
 * Format date to readable format
 */
function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-AU', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Format date as YYYY-MM-DD
 */
function toISODate(date) {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

/**
 * Format date and time
 */
function formatDateTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-AU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }) + ' ' + date.toLocaleTimeString('en-AU', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Get month and year
 */
function getMonthYear(date) {
  const d = new Date(date);
  return d.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' });
}

/**
 * Get day of week
 */
function getDayOfWeek(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-AU', { weekday: 'long' });
}

/**
 * Get today's date as YYYY-MM-DD
 */
function getTodayISO() {
  return toISODate(new Date());
}

/**
 * Format currency (AUD)
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount || 0);
}

/**
 * Format number with decimals
 */
function formatNumber(num, decimals = 2) {
  return Number(num || 0).toFixed(decimals);
}

/**
 * Debounce function
 */
function debounce(func, delay = 300) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Throttle function
 */
function throttle(func, limit = 300) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Generate random ID
 */
function generateId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

/**
 * Get initials from name
 */
function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0].toUpperCase())
    .slice(0, 2)
    .join('');
}

/**
 * Deep clone object
 */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if object is empty
 */
function isEmpty(obj) {
  return Object.keys(obj || {}).length === 0;
}

/**
 * Merge objects
 */
function mergeObjects(target, source) {
  return { ...target, ...source };
}

/**
 * Get value from nested object
 */
function getNestedValue(obj, path, defaultValue = undefined) {
  const keys = path.split('.');
  let result = obj;
  for (let key of keys) {
    result = result?.[key];
    if (result === undefined) return defaultValue;
  }
  return result;
}

/**
 * Capitalize first letter
 */
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Truncate text
 */
function truncate(text, maxLength = 50) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * Validate email
 */
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * Parse query parameters
 */
function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

/**
 * Get CSS variable
 */
function getCSSVar(varName) {
  return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
}

/**
 * Set CSS variable
 */
function setCSSVar(varName, value) {
  document.documentElement.style.setProperty(varName, value);
}

/**
 * Smooth scroll to element
 */
function smoothScrollTo(element) {
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/**
 * Get calendar days for month
 */
function getCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const days = [];

  // Previous month days
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const daysInPrevMonth = new Date(prevYear, prevMonth + 1, 0).getDate();

  for (let i = daysInPrevMonth - startingDayOfWeek + 1; i <= daysInPrevMonth; i++) {
    days.push({
      date: toISODate(new Date(prevYear, prevMonth, i)),
      day: i,
      isCurrentMonth: false,
      isPrevMonth: true
    });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({
      date: toISODate(new Date(year, month, i)),
      day: i,
      isCurrentMonth: true,
      isPrevMonth: false
    });
  }

  // Next month days
  const remainingDays = 42 - days.length;
  for (let i = 1; i <= remainingDays; i++) {
    days.push({
      date: toISODate(new Date(year, month + 1, i)),
      day: i,
      isCurrentMonth: false,
      isPrevMonth: false
    });
  }

  return days;
}

/**
 * Get next/previous month
 */
function getNextMonth(year, month) {
  return month === 11 ? [year + 1, 0] : [year, month + 1];
}

function getPrevMonth(year, month) {
  return month === 0 ? [year - 1, 11] : [year, month - 1];
}

/**
 * Calculate days difference
 */
function daysDifference(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2 - d1);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Check if date is today
 */
function isToday(dateString) {
  return dateString === getTodayISO();
}

/**
 * Add days to date
 */
function addDaysToDate(dateString, days) {
  const date = new Date(dateString + 'T00:00:00');
  date.setDate(date.getDate() + days);
  return toISODate(date);
}
