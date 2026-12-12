export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    SIGNUP: '/api/auth/signup',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    ME: '/api/auth/me',
    VERIFY_EMAIL: '/api/auth/verify-email',
    RESEND_VERIFICATION: '/api/auth/resend-verification',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
    CHANGE_PASSWORD: '/api/auth/change-password',
    SESSIONS: '/api/auth/sessions',
    SESSION_BY_ID: (id: string) => `/api/auth/sessions/${id}`,
  },
  ME: {
    BASE: '/api/me',
    THEME: '/api/me/theme',
    SETTINGS: '/api/me/settings',
    USERNAME_AVAILABLE: '/api/me/username-available',
  },
  USER: {
    BY_ID: (id: string) => `/api/users/${id}`,
  },
  LINKS: {
    ALL: '/api/links',
    BY_ID: (id: string) => `/api/links/${id}`,
    CREATE: '/api/links',
    UPDATE: (id: string) => `/api/links/${id}`,
    DELETE: (id: string) => `/api/links/${id}`,
    REORDER: '/api/links/reorder',
    TOGGLE: (id: string) => `/api/links/${id}/toggle`,
    DUPLICATE: (id: string) => `/api/links/${id}/duplicate`,
  }
} as const;
