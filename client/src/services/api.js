import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// Separate instance for file uploads without default content-type
const fileApi = axios.create({
  baseURL: '/api',
  timeout: 60000,
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

fileApi.interceptors.request.use(config => {
  const token = localStorage.getItem('admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => {
    const normalizedData = res?.data?.data ?? res?.data
    return { ...res, data: normalizedData, raw: res.data }
  },
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token')
      window.location.href = '/admin'
    }
    return Promise.reject(err)
  }
)

fileApi.interceptors.response.use(
  res => {
    const normalizedData = res?.data?.data ?? res?.data
    return { ...res, data: normalizedData, raw: res.data }
  },
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token')
      window.location.href = '/admin'
    }
    return Promise.reject(err)
  }
)

const normalizeSliderPayload = (data = {}) => ({
  ...data,
  imageUrl: data.imageUrl || data.image || '',
  isActive: data.isActive ?? data.active ?? true,
})

const normalizeJobPayload = (data = {}) => ({
  ...data,
  jobType: data.jobType || data.type || 'Full-Time',
  salaryRange: data.salaryRange || data.salary || '',
})

const normalizeContactPayload = (data = {}) => ({
  ...data,
  mobile: data.mobile || data.phone || '',
})

export const sliderAPI = {
  getAll: () => api.get('/sliders'),
  getActive: () => api.get('/sliders/active'),
  create: (data) => api.post('/sliders', normalizeSliderPayload(data)),
  update: (id, data) => api.put(`/sliders/${id}`, normalizeSliderPayload(data)),
  delete: (id) => api.delete(`/sliders/${id}`),
  reorder: (data) => api.put('/sliders/reorder', data),
}

export const testimonialAPI = {
  getAll: () => api.get('/testimonials'),
  getActive: () => api.get('/testimonials/active'),
  create: (data) => api.post('/testimonials', data),
  update: (id, data) => api.put(`/testimonials/${id}`, data),
  delete: (id) => api.delete(`/testimonials/${id}`),
}

export const faqAPI = {
  getAll: () => api.get('/faqs'),
  getActive: () => api.get('/faqs/active'),
  create: (data) => api.post('/faqs', data),
  update: (id, data) => api.put(`/faqs/${id}`, data),
  delete: (id) => api.delete(`/faqs/${id}`),
}

export const jobAPI = {
  getAll: () => api.get('/jobs'),
  getActive: () => api.get('/jobs/active'),
  create: (data) => api.post('/jobs', normalizeJobPayload(data)),
  update: (id, data) => api.put(`/jobs/${id}`, normalizeJobPayload(data)),
  delete: (id) => api.delete(`/jobs/${id}`),
}

export const contactAPI = {
  submit: (data) => api.post('/contact', normalizeContactPayload(data)),
  getAll: () => api.get('/contact'),
  delete: (id) => api.delete(`/contact/${id}`),
}

export const quickEnquiryAPI = {
  submit: (data) => api.post('/quick-enquiry', normalizeContactPayload(data)),
  getAll: () => api.get('/quick-enquiry'),
  delete: (id) => api.delete(`/quick-enquiry/${id}`),
}

export const companyAPI = {
  getAll: () => api.get('/company'),
  getAllAdmin: () => api.get('/company/admin/all'),
  create: (data) => api.post('/company', data),
  update: (id, data) => api.put(`/company/${id}`, data),
  delete: (id) => api.delete(`/company/${id}`),
}

export const productAPI = {
  getAll: () => api.get('/products'),
  getAllAdmin: () => api.get('/products/admin/all'),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
}

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
}

export const contentAPI = {
  getPublic: (prefix = '') => api.get('/content', { params: prefix ? { prefix } : {} }),
  getAdmin: () => api.get('/content/admin/all'),
  upsert: (key, value, isActive = true) => api.put(`/content/${encodeURIComponent(key)}`, { value, isActive }),
  delete: (key) => api.delete(`/content/${encodeURIComponent(key)}`),
}

export const uploadAPI = {
  uploadImage: (file) => {
    const formData = new FormData()
    formData.append('image', file)
    return fileApi.post('/upload', formData)
  },
}

export const notificationsAPI = {
  getCounts: () => api.get('/notifications/count'),
  markContactRead: () => api.put('/notifications/read/contact'),
  markQuickRead: () => api.put('/notifications/read/quick'),
  markChatRead: () => api.put('/notifications/read/chat'),
}

export const chatAPI = {
  getAllAdmin: () => api.get('/chat'),
  upsertSession: (data) => api.post('/chat', data),
  getByUserId: (userId, sessionToken) => api.get(`/chat/${encodeURIComponent(userId)}`, {
    headers: sessionToken ? { 'x-chat-token': sessionToken } : undefined,
  }),
  updateStatus: (chatId, status) => api.put(`/chat/${encodeURIComponent(chatId)}/status`, { status }),
  deleteChat: (chatId) => api.delete(`/chat/${encodeURIComponent(chatId)}`),
  markAdminRead: (userId) => api.put(`/chat/${encodeURIComponent(userId)}/read/admin`),
  uploadAttachment: (userId, file, sessionToken) => {
    const formData = new FormData()
    formData.append('file', file)
    return fileApi.post(`/chat/${encodeURIComponent(userId)}/attachment`, formData, {
      headers: {
        ...(sessionToken ? { 'x-chat-token': sessionToken } : {}),
      },
    })
  },
}

export const autoReplyAPI = {
  getAll: () => api.get('/auto-replies'),
  create: (data) => api.post('/auto-replies', data),
  update: (id, data) => api.put(`/auto-replies/${id}`, data),
  delete: (id) => api.delete(`/auto-replies/${id}`),
}

export default api
