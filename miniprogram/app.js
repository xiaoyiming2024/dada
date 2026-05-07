const { authStore } = require('./stores/auth');
const config = require('./config/index');

App({
  globalData: {
    version: '1.0.0-mvp',
    config,
  },

  onLaunch() {
    this.bootstrap();
  },

  async bootstrap() {
    try {
      await authStore.ensureLogin();
      console.log('[搭搭AI] 登录态就绪', authStore.user?.nickname);
    } catch (err) {
      console.error('[搭搭AI] 启动登录失败', err);
    }
  },
});
