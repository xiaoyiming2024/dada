const http = require('../utils/request');

module.exports = {
  auth: {
    login: (data) => http.post('/auth/login', data),
  },
  user: {
    profile: () => http.get('/user/profile'),
    updateProfile: (data) => http.put('/user/profile', data),
    bodyAnalysis: (data) => http.post('/user/body-analysis', data),
  },
  outfit: {
    generate: (data) => http.post('/outfit/generate', data),
    detail: (id) => http.get(`/outfit/${id}`),
    save: (data) => http.post('/outfit/save', data),
    deleteSaved: (id) => http.del(`/outfit/save/${id}`),
    recent: (limit) => http.get('/outfit/recent', { limit }),
    favorite: (id) => http.post(`/outfit/favorite/${id}`),
    favoriteList: () => http.get('/outfit/favorite/list'),
  },
  calendar: {
    month: (month) => http.get(`/calendar/${month}`),
    stats: (month) => http.get('/calendar/stats', { month }),
  },
  product: {
    search: (data) => http.post('/product/search', data),
  },
  share: {
    vote: (data) => http.post('/share/vote', data),
    poster: (data) => http.post('/share/poster', data),
    cast: (data) => http.post('/share/vote/cast', data),
  },
  member: {
    subscribe: (data) => http.post('/member/subscribe', data),
    status: () => http.get('/member/status'),
    cancel: () => http.post('/member/cancel'),
  },
  upload: {
    photo: (filePath) => http.uploadFile('/upload/photo', filePath),
  },
};
