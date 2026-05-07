const api = require('../../services/api');
const { authStore } = require('../../stores/auth');
const track = require('../../utils/track');

const MEMBER_LABEL = { monthly: '月度会员', yearly: '年度会员', premium: '高级会员' };

Page({
  data: {
    user: {},
    member: {},
    memberLabel: '',
    counts: {},
    version: '1.0.0-mvp',
  },

  async onShow() {
    track.pageView('mine');
    try {
      await authStore.ensureLogin();
      const [user, member] = await Promise.all([
        api.user.profile(),
        api.member.status().catch(() => ({})),
      ]);
      const recent = await api.outfit.recent(20).catch(() => []);
      const favorites = await api.outfit.favoriteList().catch(() => []);
      const ym = new Date();
      const monthStr = `${ym.getFullYear()}-${String(ym.getMonth() + 1).padStart(2, '0')}`;
      const stats = await api.calendar.stats(monthStr).catch(() => ({}));

      this.setData({
        user,
        member,
        memberLabel: MEMBER_LABEL[member.plan] || '',
        counts: {
          recent: recent.length,
          favorite: favorites.length,
          savedDays: stats.totalSaved || 0,
        },
      });
    } catch (err) {
      wx.showToast({ title: err.message, icon: 'none' });
    }
  },

  goFavorites() { wx.navigateTo({ url: '/pages/favorites/index' }); },
  goMember() { wx.navigateTo({ url: '/pages/member/index' }); },
  goInvite() { wx.navigateTo({ url: '/pages/invite/index' }); },
  goPrivacy() { wx.navigateTo({ url: '/pages/privacy/index' }); },
  goSettings() { wx.navigateTo({ url: '/pages/settings/index' }); },
});
