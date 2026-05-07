/**
 * 全局配置：本地开发请把后端启动起来后修改此处的 baseUrl。
 */
module.exports = {
  baseUrl: 'http://localhost:3000/api/v1',
  staticBase: 'http://localhost:3000/static',
  appName: '搭搭AI',
  scenes: [
    { key: 'commute', label: '上班通勤', emoji: '👔' },
    { key: 'date', label: '约会浪漫', emoji: '💕' },
    { key: 'casual', label: '休闲日常', emoji: '☕️' },
    { key: 'sport', label: '运动出汗', emoji: '🏃‍♀️' },
    { key: 'business', label: '商务会面', emoji: '💼' },
    { key: 'other', label: '其他场景', emoji: '✨' },
  ],
  bodyTypes: [
    { key: '梨形', desc: '臀部丰满' },
    { key: '苹果形', desc: '腰腹丰满' },
    { key: '沙漏形', desc: '腰线明显' },
    { key: 'H形', desc: '直筒匀称' },
    { key: '倒三角', desc: '肩宽臀窄' },
  ],
  privacy: {
    photoUsage: '仅用于 AI 分析身材特征，生成个性化穿搭',
    photoStorage: '加密存储，30 天后自动删除',
    photoBoundary: '不会用于训练 AI 模型 / 分享给第三方 / 广告推荐',
  },
};
