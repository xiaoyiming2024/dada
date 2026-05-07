const { authStore } = require('../../stores/auth');

Page({
  async onLogin() {
    try {
      await authStore.ensureLogin();
      wx.switchTab({ url: '/pages/home/index' });
    } catch (e) {
      wx.showToast({ title: e.message, icon: 'none' });
    }
  },
});
