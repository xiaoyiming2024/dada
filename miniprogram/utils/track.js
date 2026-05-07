/**
 * 埋点工具（PRD 第九章数据埋点清单）。
 * MVP 阶段只把事件打到 console + 本地缓冲；后续接入数据平台只改 flush()。
 */
const BUFFER_KEY = 'dada_track_buffer';

function track(event, params = {}) {
  const payload = {
    event,
    params,
    ts: Date.now(),
  };
  console.log('[埋点]', event, params);
  try {
    const list = wx.getStorageSync(BUFFER_KEY) || [];
    list.push(payload);
    if (list.length > 200) list.shift();
    wx.setStorageSync(BUFFER_KEY, list);
  } catch (e) {}
}

function pageView(pageName, source) {
  track('page_view', { page_name: pageName, source: source || '' });
}

module.exports = { track, pageView };
