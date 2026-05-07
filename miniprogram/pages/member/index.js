const api = require('../../services/api');
const track = require('../../utils/track');

const PLANS = [
  {
    key: 'monthly',
    title: '月度会员',
    price: 9.9, unit: '月',
    desc: '基础版，每天可解锁更多穿搭',
    benefits: ['无限次穿搭生成', '去广告', '优先体验新功能'],
  },
  {
    key: 'yearly',
    title: '年度会员',
    price: 88, unit: '年',
    desc: '相当于 7.3 折，最划算',
    benefits: ['月度会员所有权益', '专属年度风格报告', '生日穿搭定制'],
  },
  {
    key: 'premium',
    title: '高级月度会员',
    price: 19.9, unit: '月',
    desc: '高需求人群，更专业的服务',
    benefits: ['真人穿搭师 1 次/月咨询', 'AI 虚拟试衣（V1.2）', '商品同款查重'],
  },
];

Page({
  data: { plans: PLANS, selected: 'monthly', member: {} },

  async onShow() {
    track.pageView('member');
    try {
      const m = await api.member.status();
      this.setData({
        member: {
          ...m,
          expiresAtLabel: m.expiresAt ? new Date(m.expiresAt).toLocaleDateString() : '',
        },
      });
    } catch (e) {}
  },

  onSelect(e) {
    this.setData({ selected: e.currentTarget.dataset.key });
  },

  async onSubscribe() {
    try {
      const r = await api.member.subscribe({ plan: this.data.selected });
      track.track('member_subscribe', { plan: r.plan, price: r.amount });
      wx.showToast({ title: `${r.label} 已生效`, icon: 'success' });
      this.setData({
        member: {
          ...r,
          isActive: true,
          expiresAtLabel: new Date(r.expiresAt).toLocaleDateString(),
        },
      });
    } catch (err) {
      wx.showToast({ title: err.message, icon: 'none' });
    }
  },
});
