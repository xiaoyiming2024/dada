const api = require('../../services/api');
const { authStore } = require('../../stores/auth');

Page({
  data: { version: '1.0.0-mvp' },

  onProfile() {
    wx.showActionSheet({
      itemList: ['修改昵称', '修改身材类型'],
      success: (res) => {
        if (res.tapIndex === 0) {
          this.editNickname();
        } else if (res.tapIndex === 1) {
          this.editBodyType();
        }
      },
    });
  },

  editNickname() {
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入昵称',
      success: async (r) => {
        if (r.confirm && r.content) {
          try {
            await api.user.updateProfile({ nickname: r.content });
            wx.showToast({ title: '已更新', icon: 'success' });
          } catch (e) {
            wx.showToast({ title: e.message, icon: 'none' });
          }
        }
      },
    });
  },

  editBodyType() {
    const list = ['梨形', '苹果形', '沙漏形', 'H形', '倒三角'];
    wx.showActionSheet({
      itemList: list,
      success: async (res) => {
        try {
          await api.user.updateProfile({ bodyType: list[res.tapIndex] });
          wx.showToast({ title: '已更新', icon: 'success' });
        } catch (e) {
          wx.showToast({ title: e.message, icon: 'none' });
        }
      },
    });
  },

  onClearCache() {
    wx.clearStorageSync();
    wx.showToast({ title: '缓存已清除', icon: 'success' });
  },

  async onExportData() {
    try {
      const data = await api.user.profile();
      wx.setClipboardData({
        data: JSON.stringify(data, null, 2),
        success: () => wx.showToast({ title: '数据已复制到剪贴板', icon: 'success' }),
      });
    } catch (e) {
      wx.showToast({ title: e.message, icon: 'none' });
    }
  },

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '退出后将清除本地登录态',
      success: (r) => {
        if (r.confirm) {
          authStore.logout();
          wx.reLaunch({ url: '/pages/home/index' });
        }
      },
    });
  },
});
