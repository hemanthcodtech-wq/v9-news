import axios from 'axios';

// API URL - uses relative path for production, can be overridden for dev
const API_URL = (import.meta as any).env?.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add token to headers
api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem('staff_token') ||
    localStorage.getItem('user_token') ||
    localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle expired tokens or unauthorized access
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // If it's a staff page and staff token expired
      if (window.location.pathname.startsWith('/employee') || window.location.pathname.startsWith('/admin')) {
        localStorage.removeItem('staff_token');
        localStorage.removeItem('staff_data');
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/employee/login';
        }
      } else {
        // Public user token expired
        localStorage.removeItem('user_token');
        localStorage.removeItem('user_data');
      }
    }
    return Promise.reject(error);
  }
);

// ---- Auth ----
export const authApi = {
  // Staff login (admin/employee)
  login: (credentials: { email: string; password: string }) => api.post('/auth/login', credentials),
  // Public user registration
  userRegister: (data: { name: string; email: string; password: string }) => api.post('/auth/user-register', data),
  // Public user login
  userLogin: (credentials: { email: string; password: string }) => api.post('/auth/user-login', credentials),
};

// ---- Articles ----
export const articleApi = {
  getAll: (params?: { category?: string; status?: string; page?: number; limit?: number; author_id?: string; search?: string }) =>
    api.get('/articles', { params }),
  getOne: (id: string | number) => api.get(`/articles/${id}`),
  create: (data: any) => api.post('/articles', data),
  update: (id: string | number, data: any) => api.put(`/articles/${id}`, data),
  updateStatus: (id: string | number, status: string, rejection_reason?: string, slug?: string) =>
    api.put(`/articles/${id}/status`, { status, rejection_reason, slug }),
  delete: (id: string | number) => api.delete(`/articles/${id}`),
  getTrending: (limit?: number) => api.get('/articles-trending', { params: { limit } }),
  getMy: (params?: { page?: number; limit?: number }) => api.get('/articles-my', { params }),
  
  // New: Reactions & Comments
  react: (id: string | number, type: 'like' | 'dislike') => api.post(`/articles/${id}/react`, { type }),
  comment: (id: string | number, text: string) => api.post(`/articles/${id}/comment`, { text }),
  getComments: (id: string | number) => api.get(`/articles/${id}/comments`),
  share: (id: string | number, platform: string) => api.post(`/articles/${id}/share`, { platform }),
};

// ---- Categories ----
export const categoryApi = {
  getAll: () => api.get('/categories'),
  create: (data: { id: string; name: string; path?: string; parent_id?: string | null; sort_order?: number; is_header?: boolean }) => api.post('/categories', data),
  update: (id: string, data: { name: string; parent_id?: string | null; sort_order?: number; is_header?: boolean }) => api.put(`/categories/${id}`, data),
  delete: (id: string) => api.delete(`/categories/${id}`),
};

// ---- Users (Staff management) ----
export const userApi = {
  getAll: () => api.get('/users'),
  getMe: () => api.get('/users/me'),
  create: (data: any) => api.post('/users', data),
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
};

// ---- Notifications ----
export const notificationApi = {
  getAll: () => api.get('/notifications'),
  markAllRead: () => api.put('/notifications/read-all'),
  delete: (id: string | number) => api.delete(`/notifications/${id}`),
};

// ---- Stats ----
export const employeeStatsApi = {
  get: () => api.get('/employee/stats'),
};

export const adminStatsApi = {
  get: () => api.get('/admin/stats'),
};

// ---- Breaking News ----
export const breakingNewsApi = {
  getAll: () => api.get('/breaking-news'),
  create: (data: { text: string; article_id?: number | null }) => api.post('/breaking-news', data),
  update: (id: number, data: { text?: string; is_active?: boolean; article_id?: number | null }) => api.put(`/breaking-news/${id}`, data),
  delete: (id: number) => api.delete(`/breaking-news/${id}`),
};

// ---- Video Gallery ----
export const videoApi = {
  getAll: () => api.get('/videos'),
  create: (data: any) => api.post('/videos', data),
  delete: (id: number) => api.delete(`/videos/${id}`),
};

// ---- E-Paper ----
export const epaperApi = {
  getAll: () => api.get('/epaper'),
  create: (data: { name: string; edition_date: string; image?: string; page_images?: string[] }) =>
    api.post('/epaper', data),
  update: (id: number, data: any) => api.put(`/epaper/${id}`, data),
  delete: (id: number) => api.delete(`/epaper/${id}`),
  saveClip: (data: { edition_id: number; page_no: number; image: string; clip_rect: any }) =>
    api.post('/epaper/clip', data),
};

// ---- CMS Pages ----
export const cmsApi = {
  getAll: () => api.get('/cms'),
  getOne: (id: string) => api.get(`/cms/${id}`),
  update: (id: string, data: { title?: string; content?: string }) => api.put(`/cms/${id}`, data),
};

// ---- Saved Articles ----
export const savedApi = {
  getAll: () => api.get('/saved'),
  save: (articleId: number) => api.post(`/saved/${articleId}`),
  unsave: (articleId: number) => api.delete(`/saved/${articleId}`),
};

// ---- Settings ----
export const settingsApi = {
  getAll: () => api.get('/settings'),
  update: (data: Record<string, string>) => api.put('/settings', data),
};

// ---- Public Editors ----
export const editorsApi = {
  getAll: (q?: string) => api.get('/editors', { params: q ? { q } : undefined }),
};

// ---- Ads ----
export const adsApi = {
  getPublic: () => api.get('/ads'),
  getAllAdmin: () => api.get('/admin/ads'),
  create: (data: { title: string; image_url: string; link_url?: string; placement: string; is_active?: boolean }) =>
    api.post('/ads', data),
  update: (id: number, data: any) => api.put(`/ads/${id}`, data),
  delete: (id: number) => api.delete(`/ads/${id}`),
};

// ---- File Upload ----
export const uploadApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;
