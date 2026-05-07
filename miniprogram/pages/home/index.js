const api = require('../../services/api');
const { authStore } = require('../../stores/auth');
const { outfitStore } = require('../../stores/outfit');
const config = require('../../config/index');
const track = require('../../utils/track');

const SCENE_LABEL = config.scenes.reduce((acc, s) => {
  acc[s.key] = s.label;
  return acc;
}, {});

Page({
  data: {
    user: null,
    scenes: config.scenes.slice(0, 6),
    recent: [],
    loading: true,
    greeting: '',
    weather: { city: '上海', temp: 22, condition: '晴' },
  },

  onShow() {
    track.pageView('home');
    this.setData({ greeting: this.buildGreeting() });
    this.refresh();
  },

  buildGreeting() {
    const h = new Date().getHours();
    if (h < 6) return '夜深啦，';
    if (h < 11) return '早安，';
    if (h < 14) return '中午好，';
    if (h < 18) return '下午好，';
    return '晚上好，';
  },

  async refresh() {
    try {
      this.setData({ loading: true });
      await authStore.ensureLogin();
      this.setData({ user: authStore.user });
      const list = await api.outfit.recent(6);
      this.setData({
        recent: list.map((o) => ({
          ...o,
          sceneLabel: SCENE_LABEL[o.scene] || '日常',
          dateLabel: this.formatDate(o.createdAt),
        })),
        loading: false,
      });
    } catch (err) {
      this.setData({ loading: false });
      wx.showToast({ title: err.message || '刷新失败', icon: 'none' });
    }
  },

  formatDate(iso) {
    const d = new Date(iso);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return d.toTimeString().slice(0, 5);
    }
    return `${d.getMonth() + 1}/${d.getDate()}`;
  },

  onStart() {
    track.track('outfit_generate_start', { source: 'home_button', scene: '' });
    outfitStore.resetDraft();
    wx.navigateTo({ url: '/pages/generate/index' });
  },

  onQuickScene(e) {
    const scene = e.currentTarget.dataset.scene;
    track.track('outfit_generate_start', { source: 'home_quick', scene });
    outfitStore.setDraft({ scene });
    wx.navigateTo({ url: `/pages/generate/index?scene=${scene}&fromQuick=1` });
  },

  onOpenOutfit(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/result/index?id=${id}` });
  },

  onMore() {
    wx.switchTab({ url: '/pages/calendar/index' });
  },
});
