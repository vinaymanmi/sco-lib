import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const BACKEND_ORIGIN = API_BASE_URL.startsWith('http')
  ? API_BASE_URL.replace(/\/api\/?$/, '')
  : '';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sco_admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthCheck = error.config?.url?.includes('/auth/login');
      if (!isAuthCheck) {
        localStorage.removeItem('sco_admin_token');
      }
    }
    return Promise.reject(error);
  }
);

// Lightweight client-side cache + request deduplication for instant page loads
const memoryCache = new Map();
const inflightRequests = new Map();
const CACHE_TTL_MS = 60 * 1000;
const SESSION_PREFIX = 'scolib_cache_v2:';

const buildCacheKey = (url, params = {}) => {
  const sortedParams = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        acc[key] = params[key];
      }
      return acc;
    }, {});
  return `${url}?${JSON.stringify(sortedParams)}`;
};

export const getCachedValue = (url, params = {}) => {
  const key = buildCacheKey(url, params);
  const mem = memoryCache.get(key);
  if (mem) return mem.data;

  try {
    const raw = sessionStorage.getItem(SESSION_PREFIX + key);
    if (raw) {
      const parsed = JSON.parse(raw);
      memoryCache.set(key, parsed);
      return parsed.data;
    }
  } catch {
    // ignore storage quota errors
  }
  return null;
};

const cachedGet = async (url, params = {}, options = {}) => {
  const { forceRefresh = false } = options;
  const key = buildCacheKey(url, params);
  const now = Date.now();
  const mem = memoryCache.get(key);

  if (!forceRefresh && mem && now - mem.ts < CACHE_TTL_MS) {
    return mem.data;
  }

  if (inflightRequests.has(key)) {
    return inflightRequests.get(key);
  }

  const req = api
    .get(url, { params })
    .then((r) => {
      const entry = { data: r.data, ts: Date.now() };
      memoryCache.set(key, entry);
      try {
        sessionStorage.setItem(SESSION_PREFIX + key, JSON.stringify(entry));
      } catch {
        // ignore storage quota errors
      }
      return r.data;
    })
    .finally(() => {
      inflightRequests.delete(key);
    });

  inflightRequests.set(key, req);
  return req;
};

export const clearLibraryCache = () => {
  memoryCache.clear();
  try {
    Object.keys(sessionStorage).forEach((k) => {
      if (k.startsWith(SESSION_PREFIX)) {
        sessionStorage.removeItem(k);
      }
    });
  } catch {
    // ignore
  }
};

export const libraryApi = {
  getCached: getCachedValue,
  getHighlights: (opts) => cachedGet('/materials/highlights', {}, opts),
  getClasses: (params = {}, opts) => cachedGet('/classes', params, opts),
  getClassByNumber: (classNumber, opts) => cachedGet(`/classes/${classNumber}`, {}, opts),
  getSubjects: (params = {}, opts) => cachedGet('/subjects', params, opts),
  getSubjectById: (id, params = {}, opts) => cachedGet(`/subjects/${id}`, params, opts),
  getCategories: (params = {}, opts) => cachedGet('/categories', params, opts),
  getMaterials: (params = {}, opts) => cachedGet('/materials', params, opts),
  getMaterialById: (id) => api.get(`/materials/${id}`).then((r) => r.data),
  trackMaterialAction: (id, action) =>
    api.post(`/materials/${id}/track`, { action }).then((r) => r.data),
  submitContact: (payload) => api.post('/contact', payload).then((r) => r.data),
  prefetchCore: () => {
    cachedGet('/materials/highlights').catch(() => {});
    cachedGet('/classes').catch(() => {});
    cachedGet('/categories').catch(() => {});
  },
};

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  changePassword: (payload) => api.put('/auth/change-password', payload).then((r) => r.data),
};

const mutateAndClear = (promise) =>
  promise.then((r) => {
    clearLibraryCache();
    return r.data;
  });

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  uploadThumbnail: (formData) =>
    api
      .post('/admin/upload-thumbnail', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  validateDriveLink: (url) => api.post('/materials/validate-drive', { url }).then((r) => r.data),
  createMaterial: (payload) => mutateAndClear(api.post('/materials', payload)),
  updateMaterial: (id, payload) => mutateAndClear(api.put(`/materials/${id}`, payload)),
  deleteMaterial: (id) => mutateAndClear(api.delete(`/materials/${id}`)),
  createSubject: (payload) => mutateAndClear(api.post('/subjects', payload)),
  updateSubject: (id, payload) => mutateAndClear(api.put(`/subjects/${id}`, payload)),
  deleteSubject: (id) => mutateAndClear(api.delete(`/subjects/${id}`)),
  createClass: (payload) => mutateAndClear(api.post('/classes', payload)),
  updateClass: (id, payload) => mutateAndClear(api.put(`/classes/${id}`, payload)),
  deleteClass: (id) => mutateAndClear(api.delete(`/classes/${id}`)),
  createCategory: (payload) => mutateAndClear(api.post('/categories', payload)),
  updateCategory: (id, payload) => mutateAndClear(api.put(`/categories/${id}`, payload)),
  deleteCategory: (id) => mutateAndClear(api.delete(`/categories/${id}`)),
  getContactMessages: () => api.get('/contact').then((r) => r.data),
};

export default api;
