const api = require('../../services/api');

Page({
  data: { list: [] },
  async onShow() {
    try {
      const list = await api.outfit.favoriteList();
      this.setData({ list });
    } catch (err) {
      wx.showToast({ title: err.message, icon: 'none' });
    }
  },
  onOpen(e) {
    wx.navigateTo({ url: `/pages/result/index?id=${e.currentTarget.dataset.id}` });
  },
});
