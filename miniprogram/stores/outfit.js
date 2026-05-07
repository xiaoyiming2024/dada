const { observable, action } = require('mobx-miniprogram');

const outfitStore = observable({
  current: null, // 最近一次生成结果
  draft: {
    scene: 'commute',
    photoUrl: '',
    bodyType: '',
  },

  setCurrent: action(function (o) {
    this.current = o;
  }),
  setDraft: action(function (patch) {
    this.draft = Object.assign({}, this.draft, patch);
  }),
  resetDraft: action(function () {
    this.draft = { scene: 'commute', photoUrl: '', bodyType: '' };
  }),
});

module.exports = { outfitStore };
