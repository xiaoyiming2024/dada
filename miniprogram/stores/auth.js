const { observable, action } = require('mobx-miniprogram');
const api = require('../services/api');
const http = require('../utils/request');

const authStore = observable({
  user: null,
  member: null,

  setUser: action(function (u) {
    this.user = u;
  }),
  setMember: action(function (m) {
    this.member = m;
  }),

  async ensureLogin() {
    if (http.getToken() && this.user) return this.user;

    let nickname = wx.getStorageSync('dada_nickname');
    if (!nickname) {
      nickname = '搭搭用户' + Math.floor(Math.random() * 9000 + 1000);
      wx.setStorageSync('dada_nickname', nickname);
    }

    const data = await api.auth.login({ code: 'mock_' + Date.now(), nickname });
    http.setToken(data.token);
    this.setUser(data.user);
    return data.user;
  },

  async refreshProfile() {
    const u = await api.user.profile();
    this.setUser(u);
    try {
      const m = await api.member.status();
      this.setMember(m);
    } catch (e) {}
    return u;
  },

  logout() {
    http.clearToken();
    this.setUser(null);
    this.setMember(null);
  },
});

module.exports = { authStore };
