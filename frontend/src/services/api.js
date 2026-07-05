const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

class ApiService {
  constructor() {
    this.baseURL = BASE_URL
  }

  getToken() {
    return localStorage.getItem('token')
  }

  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    }
    const token = this.getToken()
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    return headers
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    })

    if (response.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
      return
    }

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      throw new Error(data?.message || `HTTP ${response.status}`)
    }

    return data
  }

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' })
  }

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    })
  }

  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    })
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' })
  }
}

export const api = new ApiService()

// ───────────────────────────────────────────────
// AUTH ENDPOINTS (Already working in your backend)
// ───────────────────────────────────────────────
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
}

// ───────────────────────────────────────────────
// STOCK ENDPOINTS (Already working in your backend)
// ───────────────────────────────────────────────
export const stockAPI = {
  getAll: () => api.get('/stocks'),
  getById: (id) => api.get(`/stocks/${id}`),
  search: (query) => api.get(`/stocks/search?q=${encodeURIComponent(query)}`),
}

// ───────────────────────────────────────────────
// PORTFOLIO ENDPOINTS (The 5 NEW endpoints you need to add)
// ───────────────────────────────────────────────
export const portfolioAPI = {
  /** GET /api/portfolio — Returns portfolio stats (balance, total_value) */
  getPortfolio: () => api.get('/portfolio'),

  /** GET /api/portfolio/holdings — Returns array of holdings with stock relation */
  getHoldings: () => api.get('/portfolio/holdings'),

  /** GET /api/portfolio/transactions — Returns array of transactions with stock relation */
  getTransactions: () => api.get('/portfolio/transactions'),

  /** POST /api/portfolio/buy — { stock_id, quantity } */
  buy: (data) => api.post('/portfolio/buy', data),

  /** POST /api/portfolio/sell — { stock_id, quantity } */
  sell: (data) => api.post('/portfolio/sell', data),
}

// ───────────────────────────────────────────────
// WATCHLIST ENDPOINTS (Optional — can use localStorage fallback)
// ───────────────────────────────────────────────
export const watchlistAPI = {
  getAll: () => api.get('/watchlist').catch(() => []),
  add: (stockId) => api.post('/watchlist', { stock_id: stockId }).catch(() => null),
  remove: (stockId) => api.delete(`/watchlist/${stockId}`).catch(() => null),
}

// ───────────────────────────────────────────────
// ADMIN ENDPOINTS (Optional — for admin panel)
// ───────────────────────────────────────────────
export const adminAPI = {
  getStocks: () => api.get('/stocks'),
  createStock: (data) => api.post('/stocks', data),
  updateStock: (id, data) => api.put(`/stocks/${id}`, data),
  deleteStock: (id) => api.delete(`/stocks/${id}`),
  updatePrice: (id, data) => api.put(`/stocks/${id}/price`, data),
}