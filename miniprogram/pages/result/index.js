const api = require('../../services/api');
const track = require('../../utils/track');

const PLATFORM_LABEL = { taobao: '淘宝', jd: '京东', pdd: '拼多多', vip: '唯品会' };
const ITEM_LABEL = { top: '上装', bottom: '下装', shoes: '鞋子', accessory: '配饰' };

Page({
  data: {
    outfit: null,
    currentIdx: 0,
    currentPlan: null,
    itemList: [],
    products: [],
    ABC: ['A', 'B', 'C'],
  },

  async onLoad(query) {
    track.pageView('result');
    if (!query.id) {
      wx.showToast({ title: '缺少穿搭ID', icon: 'none' });
      return;
    }
    try {
      const outfit = await api.outfit.detail(query.id);
      this.applyOutfit(outfit, 0);
    } catch (err) {
      wx.showToast({ title: err.message, icon: 'none' });
    }
  },

  applyOutfit(outfit, idx) {
    const plan = outfit.plans[idx];
    if (!plan) return;
    const decorated = {
      ...plan,
      suitabilityPercent: Math.round((plan.suitabilityScore || 0.85) * 100),
    };
    const itemList = [
      { ...plan.items.top, label: ITEM_LABEL.top, key: 'top' },
      { ...plan.items.bottom, label: ITEM_LABEL.bottom, key: 'bottom' },
      { ...plan.items.shoes, label: ITEM_LABEL.shoes, key: 'shoes' },
      ...plan.items.accessories.map((a, i) => ({
        ...a,
        label: ITEM_LABEL.accessory,
        key: 'acc' + i,
      })),
    ];
    this.setData({
      outfit,
      currentIdx: idx,
      currentPlan: decorated,
      itemList,
      products: [],
    });
    this.loadSameStyle(plan);
  },

  async loadSameStyle(plan) {
    try {
      const data = await api.product.search({
        keyword: plan.items.top.keyword,
        color: plan.items.top.color,
        limit: 8,
      });
      this.setData({
        products: (data.items || []).map((p) => ({
          ...p,
          platformLabel: PLATFORM_LABEL[p.platform] || p.platform,
          returnRatePercent: Math.round(p.returnRate * 100),
        })),
      });
    } catch (e) {}
  },

  onSwitchPlan(e) {
    const idx = Number(e.currentTarget.dataset.idx);
    if (idx === this.data.currentIdx) return;
    this.applyOutfit(this.data.outfit, idx);
  },

  async onSearchItem(e) {
    const { keyword, color } = e.currentTarget.dataset;
    track.track('product_click', { keyword });
    wx.showLoading({ title: '搜索中...' });
    try {
      const data = await api.product.search({ keyword, color, limit: 8 });
      wx.hideLoading();
      this.setData({
        products: (data.items || []).map((p) => ({
          ...p,
          platformLabel: PLATFORM_LABEL[p.platform] || p.platform,
          returnRatePercent: Math.round(p.returnRate * 100),
        })),
      });
      wx.pageScrollTo({ scrollTop: 99999, duration: 200 });
    } catch (err) {
      wx.hideLoading();
      wx.showToast({ title: err.message, icon: 'none' });
    }
  },

  onSearchAll() {
    const plan = this.data.currentPlan;
    if (!plan) return;
    this.onSearchItem({
      currentTarget: { dataset: { keyword: plan.items.top.keyword, color: plan.items.top.color } },
    });
  },

  onOpenProduct(e) {
    track.track('product_click', { url: e.currentTarget.dataset.url });
    wx.showModal({
      title: '即将跳转电商',
      content: 'MVP 阶段使用 Mock 数据，真实版本将通过深度链接跳转到淘宝/京东/拼多多',
      showCancel: false,
    });
  },

  async onSave() {
    if (this.data.outfit.saved) return;
    try {
      await api.outfit.save({ outfitId: this.data.outfit.id });
      track.track('outfit_save', { outfit_id: this.data.outfit.id });
      this.setData({ outfit: { ...this.data.outfit, saved: true } });
      wx.showToast({ title: '已保存到日历', icon: 'success' });
    } catch (err) {
      wx.showToast({ title: err.message, icon: 'none' });
    }
  },

  async onShareVote() {
    try {
      const data = await api.share.vote({ outfitId: this.data.outfit.id });
      track.track('share_vote', { outfit_id: this.data.outfit.id });
      wx.showModal({
        title: '闺蜜投票已生成',
        content: `分享链接：${data.shareUrl}\n\n点击右上角分享给微信好友吧～`,
        showCancel: false,
      });
    } catch (err) {
      wx.showToast({ title: err.message, icon: 'none' });
    }
  },

  async onSavePoster() {
    try {
      const data = await api.share.poster({ outfitId: this.data.outfit.id });
      track.track('share_poster', {});
      wx.previewImage({ urls: [data.posterImage] });
    } catch (err) {
      wx.showToast({ title: err.message, icon: 'none' });
    }
  },

  onShareAppMessage() {
    return {
      title: '帮我选今天穿哪套？搭搭AI 已生成 3 套方案',
      path: `/pages/result/index?id=${this.data.outfit.id}`,
      imageUrl: this.data.currentPlan?.imageUrl,
    };
  },

  onShareTimeline() {
    return {
      title: `今日穿搭由搭搭AI推荐 · ${this.data.currentPlan?.name || ''}`,
      imageUrl: this.data.currentPlan?.imageUrl,
    };
  },
});
