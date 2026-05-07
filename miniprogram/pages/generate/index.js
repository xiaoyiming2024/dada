const api = require('../../services/api');
const config = require('../../config/index');
const track = require('../../utils/track');
const { outfitStore } = require('../../stores/outfit');
const { authStore } = require('../../stores/auth');

const SCENE_LABEL = config.scenes.reduce((acc, s) => {
  acc[s.key] = s.label;
  return acc;
}, {});

Page({
  data: {
    step: 1,
    scenes: config.scenes,
    bodyTypes: config.bodyTypes,
    privacy: config.privacy,
    showAuth: false,
    draft: { scene: 'commute', photoUrl: '', bodyType: '' },
    sceneLabel: SCENE_LABEL.commute,
    weather: { city: '上海', temp: 22, condition: '晴' },
    generating: false,
  },

  onLoad(query) {
    track.pageView('generate');
    const scene = query.scene || outfitStore.draft.scene || 'commute';
    this.setData({
      draft: { ...outfitStore.draft, scene },
      sceneLabel: SCENE_LABEL[scene] || '日常',
    });
    if (query.fromQuick === '1') this.setData({ step: 2 });
  },

  onSelectScene(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({
      draft: { ...this.data.draft, scene: key },
      sceneLabel: SCENE_LABEL[key],
    });
    outfitStore.setDraft({ scene: key });
  },

  onNext1() {
    this.setData({ step: 2 });
  },

  onPrev() {
    this.setData({ step: this.data.step - 1 });
  },

  onChooseImage() {
    this.setData({ showAuth: true });
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        const filePath = res.tempFiles[0].tempFilePath;
        wx.showLoading({ title: '上传中...' });
        api.upload
          .photo(filePath)
          .then((data) => {
            wx.hideLoading();
            this.setData({
              draft: { ...this.data.draft, photoUrl: data.url },
            });
            outfitStore.setDraft({ photoUrl: data.url });
          })
          .catch((err) => {
            wx.hideLoading();
            wx.showToast({ title: err.message || '上传失败', icon: 'none' });
          });
      },
    });
  },

  onSelectBody(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({
      draft: { ...this.data.draft, bodyType: key },
    });
    outfitStore.setDraft({ bodyType: key });
  },

  onNext2() {
    if (!this.data.draft.photoUrl && !this.data.draft.bodyType) {
      this.setData({
        draft: { ...this.data.draft, bodyType: '沙漏形' },
      });
      wx.showToast({ title: '已为您使用默认身材模型', icon: 'none' });
    }
    this.setData({ step: 3 });
  },

  async onGenerate() {
    if (this.data.generating) return;
    track.track('outfit_generate_start', {
      scene: this.data.draft.scene,
      has_photo: !!this.data.draft.photoUrl,
      body_type: this.data.draft.bodyType,
    });
    this.setData({ generating: true });
    const t0 = Date.now();
    try {
      await authStore.ensureLogin();

      // 如果用户选择了身材类型，先同步到 profile
      if (this.data.draft.bodyType) {
        await api.user.updateProfile({ bodyType: this.data.draft.bodyType });
      }

      const result = await api.outfit.generate({
        scene: this.data.draft.scene,
        photoUrl: this.data.draft.photoUrl,
        weather: this.data.weather,
      });
      const duration = Date.now() - t0;
      track.track('outfit_generate_success', {
        duration,
        outfit_count: result.plans.length,
        quality_score: result.plans[0]?.qualityScore,
      });
      outfitStore.setCurrent(result);
      wx.redirectTo({ url: `/pages/result/index?id=${result.id}` });
    } catch (err) {
      track.track('outfit_generate_fail', { error_msg: err.message });
      wx.showModal({
        title: '生成失败',
        content: err.message || 'AI 暂时不可用，先看看缓存方案？',
        confirmText: '查看缓存',
        cancelText: '稍后再试',
        success: (r) => {
          if (r.confirm) wx.switchTab({ url: '/pages/home/index' });
        },
      });
    } finally {
      this.setData({ generating: false });
    }
  },
});
