// API Configuration
const config = {
  API_BASE_URL: import.meta.env.VITE_APP_API_BASE_URL || 'http://localhost:8000',
  
  ENDPOINTS: {
    USER_LOGIN: '/api/auth/login',
    USER_REGISTER: '/api/auth/register',
    USER_INFO: '/api/users/profile',
    USER_PROFILE: '/api/users/profile',
    USER_CHANGE_PASSWORD: '/api/users/change-password',
    USER_FORGOT_PASSWORD: '/api/users/forgot-password',
    USER_DIRECT_PASSWORD_RESET: '/api/users/direct-password-reset',
    
    STOCKS_LIST: '/api/bulk-data/stocks',
    STOCK_SEARCH: '/api/bulk-data/stocks',
    STOCK_DETAIL: '/api/bulk-data/stocks',
    STOCK_PRICES: '/api/stocks',
    
    AI_COLLECT: '/api/ai/collect',
    AI_PROCESS: '/api/ai/process',
    AI_STORE: '/api/ai/store',
    AI_STATS: '/api/ai/stats',
    AI_DIAGNOSIS: '/api/ai/diagnosis',
    AI_SUMMARY: '/api/ai/summary',
    AI_ANALYZE: '/api/ai/analyze',
    AI_PROCESS_ALL: '/api/ai/process-all',
    
    // Bulk Data Sync Endpoints (from FMP)
    BULK_DATA_POPULAR_SYMBOLS: '/api/bulk-data/symbols/popular',
    BULK_DATA_SYNC_STOCK_LIST: '/api/bulk-data/sync/stock-list',
    BULK_DATA_SYNC_PROFILES: '/api/bulk-data/sync/profiles',
    BULK_DATA_SYNC_STATEMENTS: '/api/bulk-data/sync/income-statements',
    BULK_DATA_SYNC_RATIOS: '/api/bulk-data/sync/ratios',
    BULK_DATA_SYNC_QUOTES: '/api/bulk-data/sync/quotes',
    BULK_DATA_SYNC_KEY_METRICS: '/api/bulk-data/sync/key-metrics',
    
    // Stock Query Endpoints
    BULK_DATA_STATS: '/api/bulk-data/stats',
    BULK_DATA_BY_EXCHANGE: '/api/bulk-data/exchange',
    BULK_DATA_BY_SECTOR: '/api/bulk-data/sector',
    BULK_DATA_TOP_BY_SECTOR: '/api/bulk-data/top-by-sector',
  },
  
  TIMEOUT: 10000,
  APP_NAME: import.meta.env.VITE_APP_NAME || 'Stock Analysis Platform',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  DEBUG: import.meta.env.VITE_APP_DEBUG === 'true' || import.meta.env.MODE === 'development',
};

export default config;
