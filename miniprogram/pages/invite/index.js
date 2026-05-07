const track = require('../../utils/track');

Page({
  onShareAppMessage() {
    track.track('share_invite', {});
    return {
      title: '我在用搭搭AI，10 秒搞定每日穿搭，一起来体验',
      path: '/pages/home/index',
      imageUrl: 'https://picsum.photos/seed/invite/600/400',
    };
  },
});
