const api = require('../../services/api');
const { authStore } = require('../../stores/auth');
const track = require('../../utils/track');

Page({
  data: {
    year: 0,
    month: 0,
    cells: [],
    stats: {},
  },

  onShow() {
    track.pageView('calendar');
    if (!this.data.year) {
      const d = new Date();
      this.setData({ year: d.getFullYear(), month: d.getMonth() + 1 });
    }
    this.refresh();
  },

  async refresh() {
    await authStore.ensureLogin();
    const ym = `${this.data.year}-${String(this.data.month).padStart(2, '0')}`;
    try {
      const [monthData, stats] = await Promise.all([
        api.calendar.month(ym),
        api.calendar.stats(ym),
      ]);
      this.buildCells(monthData);
      this.setData({
        stats: {
          ...stats,
          frequencyPercent: Math.round((stats.frequency || 0) * 100),
          itemReuseRatePercent: Math.round((stats.itemReuseRate || 0) * 100),
        },
      });
    } catch (err) {
      wx.showToast({ title: err.message, icon: 'none' });
    }
  },

  buildCells(monthData) {
    const map = {};
    monthData.forEach((m) => (map[m.date] = m));
    const first = new Date(this.data.year, this.data.month - 1, 1);
    const lastDay = new Date(this.data.year, this.data.month, 0).getDate();
    let weekDay = first.getDay(); // 0 = Sunday
    const leading = (weekDay + 6) % 7; // 周一为第一列

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    const cells = [];
    for (let i = 0; i < leading; i++) cells.push({ key: 'lead' + i, empty: true });
    for (let d = 1; d <= lastDay; d++) {
      const ym = `${this.data.year}-${String(this.data.month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const found = map[ym];
      cells.push({
        key: ym,
        day: d,
        empty: false,
        outfitId: found?.outfitId,
        cover: found?.cover,
        isToday: ym === todayStr,
      });
    }
    this.setData({ cells });
  },

  onCell(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) {
      wx.switchTab({ url: '/pages/home/index' });
      return;
    }
    wx.navigateTo({ url: `/pages/result/index?id=${id}` });
  },

  onPrevMonth() {
    let { year, month } = this.data;
    month--;
    if (month < 1) { month = 12; year--; }
    this.setData({ year, month });
    this.refresh();
  },

  onNextMonth() {
    let { year, month } = this.data;
    month++;
    if (month > 12) { month = 1; year++; }
    this.setData({ year, month });
    this.refresh();
  },

  onToday() {
    const d = new Date();
    this.setData({ year: d.getFullYear(), month: d.getMonth() + 1 });
    this.refresh();
  },
});
