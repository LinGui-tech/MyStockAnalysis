import config from '../config/api';
import { tokenService } from './tokenService';

// Base API service class
class ApiService {
  constructor() {
    this.baseURL = config.API_BASE_URL;
    this.timeout = config.TIMEOUT;
  }

  // Helper method to build full URL
  buildURL(endpoint, params = {}) {
    let url = `${this.baseURL}${endpoint}`;
    Object.keys(params).forEach(key => {
      url = url.replace(`{${key}}`, params[key]);
    });
    return url;
  }

  // Helper method to get headers with authentication
  getHeaders(includeAuth = true, customHeaders = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...customHeaders
    };

    if (includeAuth) {
      const token = tokenService.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const {
      method = 'GET',
      data = null,
      includeAuth = true,
      customHeaders = {},
      pathParams = {}
    } = options;

    const url = this.buildURL(endpoint, pathParams);
    const headers = this.getHeaders(includeAuth, customHeaders);

    const requestOptions = {
      method,
      headers,
      ...(data && { body: JSON.stringify(data) })
    };

    if (config.DEBUG) {
      console.log(`API Request: ${method} ${url}`, requestOptions);
    }

    try {
      const response = await fetch(url, requestOptions);
      
      if (config.DEBUG) {
        console.log(`API Response: ${response.status}`, response);
      }

      const contentType = response.headers.get('content-type');
      let responseData;
      
      if (contentType && contentType.includes('application/json')) {
        responseData = await response.json();
      } else {
        responseData = await response.text();
      }

      if (!response.ok) {
        if (response.status === 400 && Array.isArray(responseData.errors)) {
          const errorMessages = responseData.errors
            .map(err => err.msg || err.message || err)
            .filter(Boolean);
          const error = new Error(errorMessages.length > 0 ? errorMessages.join(', ') : 'Validation error');
          error.validationErrors = responseData.errors;
          throw error;
        }
        
        if (response.status === 400 && typeof responseData === 'object' && responseData !== null && !Array.isArray(responseData)) {
          const errorMessages = [];
          for (const [field, messages] of Object.entries(responseData)) {
            if (Array.isArray(messages)) {
              errorMessages.push(`${field}: ${messages[0]}`);
            } else {
              errorMessages.push(`${field}: ${messages}`);
            }
          }
          const error = new Error(errorMessages.join(', '));
          error.validationErrors = responseData;
          throw error;
        }
        
        throw new Error(responseData.message || responseData.error || `HTTP error! status: ${response.status}`);
      }

      return { data: responseData, status: response.status, ok: response.ok };
    } catch (error) {
      if (config.DEBUG) {
        console.error('API Error:', error);
      }
      throw error;
    }
  }

  // User Authentication APIs
  async login(credentials) {
    return this.request(config.ENDPOINTS.USER_LOGIN, {
      method: 'POST',
      data: credentials,
      includeAuth: false
    });
  }

  async register(userData) {
    return this.request(config.ENDPOINTS.USER_REGISTER, {
      method: 'POST',
      data: userData,
      includeAuth: false
    });
  }

  async getUserInfo() {
    return this.request(config.ENDPOINTS.USER_INFO);
  }

  async getUserPermissions() {
    return this.request(config.ENDPOINTS.USER_PERMISSIONS);
  }

  async getUserProfile() {
    return this.request(config.ENDPOINTS.USER_PROFILE);
  }

  async updateUserProfile(profileData) {
    return this.request(config.ENDPOINTS.USER_PROFILE, {
      method: 'PUT',
      data: profileData
    });
  }

  async changePassword(passwordData) {
    return this.request(config.ENDPOINTS.USER_CHANGE_PASSWORD, {
      method: 'POST',
      data: passwordData
    });
  }

  async directPasswordReset(resetData) {
    return this.request(config.ENDPOINTS.USER_DIRECT_PASSWORD_RESET, {
      method: 'POST',
      data: resetData,
      includeAuth: false
    });
  }

  async getUserList() {
    return this.request(config.ENDPOINTS.USER_LIST);
  }

  async getUserPermissions() {
    return this.request(config.ENDPOINTS.USER_PERMISSIONS);
  }

  async checkUserPermissionChanges() {
    return this.request(config.ENDPOINTS.USER_PERMISSION_CHANGES);
  }

  // Stock APIs
  async getStocks(params = {}) {
    const { skip = 0, take = 100, search = '' } = params;
    const queryString = new URLSearchParams({
      skip,
      take,
      ...(search && { search })
    }).toString();
    
    return this.request(`${config.ENDPOINTS.STOCKS_LIST}?${queryString}`, {
      includeAuth: false
    });
  }

  async getStockDetail(symbol) {
    return this.request(`${config.ENDPOINTS.STOCK_DETAIL}/${symbol}/`);
  }

  async getStockPrices(symbol) {
    return this.request(`${config.ENDPOINTS.STOCK_PRICES}/${symbol}/prices/`);
  }

  // Import logs
  async getImportLogs() {
    return this.request(config.ENDPOINTS.STOCK_IMPORT_LOGS);
  }

  // AI Stock Analysis APIs
  async collectStockData(stockSymbol) {
    return this.request(config.ENDPOINTS.AI_COLLECT, {
      method: 'POST',
      data: { stockSymbol }
    });
  }

  async processStockData(stockSymbol) {
    return this.request(config.ENDPOINTS.AI_PROCESS, {
      method: 'POST',
      data: { stockSymbol }
    });
  }

  async storeVectors(stockSymbol) {
    return this.request(config.ENDPOINTS.AI_STORE, {
      method: 'POST',
      data: { stockSymbol }
    });
  }

  async getIndexStats() {
    return this.request(config.ENDPOINTS.AI_STATS);
  }

  async stockDiagnosis(question, topK = 5) {
    return this.request(config.ENDPOINTS.AI_DIAGNOSIS, {
      method: 'POST',
      data: { question, topK }
    });
  }

  async generateStockSummary(stockSymbol) {
    return this.request(config.ENDPOINTS.AI_SUMMARY, {
      method: 'POST',
      data: { stockSymbol }
    });
  }

  async fullAnalysis(stockSymbol) {
    return this.request(config.ENDPOINTS.AI_ANALYZE, {
      method: 'POST',
      data: { stockSymbol }
    });
  }

  async processAllStocks() {
    return this.request(config.ENDPOINTS.AI_PROCESS_ALL, {
      method: 'POST',
      data: {}
    });
  }

  // Bulk Data APIs
  async getStockStats() {
    return this.request(config.ENDPOINTS.BULK_DATA_STATS, {
      includeAuth: false
    });
  }
}

const apiService = new ApiService();
export default apiService;
