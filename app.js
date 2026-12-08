import updateManager from './common/updateManager';
import { restore } from './utils/auth';
import { onUnauthorized } from './utils/request';

App({
  globalData: {
    /** 当前登录态，页面可通过 getApp().globalData.auth 快速读取 */
    auth: null,
  },

  onLaunch: function () {
    // 启动时恢复本地登录态，过期会自动清除
    this.globalData.auth = restore();

    // 接口返回 401 时统一提示
    onUnauthorized(() => {
      wx.showToast({ title: '登录已过期，请重新登录', icon: 'none' });
    });
  },

  onShow: function () {
    updateManager();
  },
});
