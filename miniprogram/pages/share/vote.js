const api = require('../../services/api');

Page({
  data: { shareId: '', plans: [] },

  onLoad(query) {
    this.setData({ shareId: query.id || '' });
    // MVP：分享链接直接使用结果页参数携带 plans，否则通过专用查询接口（V1.1）
    if (query.plans) {
      try {
        this.setData({ plans: JSON.parse(decodeURIComponent(query.plans)) });
      } catch (e) {}
    }
  },

  async onVote(e) {
    if (!this.data.shareId) {
      wx.showToast({ title: '链接已失效', icon: 'none' });
      return;
    }
    try {
      const r = await api.share.cast({ shareId: this.data.shareId, planId: e.currentTarget.dataset.id });
      wx.showToast({ title: `投票成功！共 ${r.totalVotes} 票`, icon: 'success' });
    } catch (err) {
      wx.showToast({ title: err.message, icon: 'none' });
    }
  },
});
