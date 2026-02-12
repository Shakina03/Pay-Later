// API Configuration
export const API_BASE_URL = '/api';

// App Configuration
export const APP_NAME = 'Pay Later';
export const APP_VERSION = '1.0.0';

// Credit Limits by Age
export const CREDIT_LIMITS = {
  YOUNG: 2000,    // Age <= 25
  MID: 5000,      // Age 26-50
  ELDER: 10000,   // Age >= 51
} as const;

// Age Brackets
export const AGE_BRACKETS = {
  YOUNG: { min: 0, max: 25, limit: CREDIT_LIMITS.YOUNG },
  MID: { min: 26, max: 50, limit: CREDIT_LIMITS.MID },
  ELDER: { min: 51, max: 999, limit: CREDIT_LIMITS.ELDER },
} as const;

// Transaction Status
export const TRANSACTION_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REPAID: 'repaid',
} as const;

// User Roles
export const USER_ROLES = {
  USER: 'user',
  MERCHANT: 'merchant',
  ADMIN: 'admin',
} as const;

// Form Validation
export const VALIDATION_RULES = {
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 50,
    PATTERN: /^[a-zA-Z0-9_]+$/,
  },
  PASSWORD: {
    MIN_LENGTH: 6,
    MAX_LENGTH: 100,
  },
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50,
  },
  PHONE: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 15,
    PATTERN: /^\+?[\d\s\-\(\)]+$/,
  },
  AMOUNT: {
    MIN: 0.01,
    MAX: 100000,
    DECIMAL_PLACES: 2,
  },
  COMMISSION: {
    MIN: 0,
    MAX: 100,
  },
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Please enter a valid email address',
  INVALID_PHONE: 'Please enter a valid phone number',
  INVALID_AMOUNT: 'Please enter a valid amount',
  INSUFFICIENT_CREDIT: 'Insufficient credit limit',
  INVALID_CREDENTIALS: 'Invalid username or password',
  NETWORK_ERROR: 'Network error. Please try again.',
  UNAUTHORIZED: 'You are not authorized to perform this action',
  SERVER_ERROR: 'Server error. Please try again later.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful',
  REGISTER_SUCCESS: 'Registration successful',
  TRANSACTION_SUCCESS: 'Transaction completed successfully',
  REPAYMENT_SUCCESS: 'Repayment processed successfully',
  LOAN_SUCCESS: 'Loan approved successfully',
  PROFILE_UPDATED: 'Profile updated successfully',
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
  LANGUAGE: 'language',
} as const;

// Route Paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  TRANSACTIONS: '/transactions',
  REPAY: '/repay',
  BORROW: '/borrow',
  MERCHANTS: '/merchants',
  MERCHANT_REGISTER: '/merchant/register',
  MERCHANT_DASHBOARD: '/merchant/dashboard',
  ADMIN: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_MERCHANTS: '/admin/merchants',
  ADMIN_TRANSACTIONS: '/admin/transactions',
  PROFILE: '/profile',
  SETTINGS: '/settings',
} as const;

// Chart Colors
export const CHART_COLORS = {
  PRIMARY: '#3B82F6',
  SUCCESS: '#10B981',
  WARNING: '#F59E0B',
  DANGER: '#EF4444',
  INFO: '#06B6D4',
  PURPLE: '#8B5CF6',
  PINK: '#EC4899',
  GRAY: '#6B7280',
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
} as const;

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  DISPLAY_WITH_TIME: 'MMM dd, yyyy HH:mm',
  API: 'yyyy-MM-dd',
  API_WITH_TIME: 'yyyy-MM-dd HH:mm:ss',
} as const;

// Currency
export const CURRENCY = {
  CODE: 'USD',
  SYMBOL: '$',
  LOCALE: 'en-US',
} as const;




