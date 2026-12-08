import { fetchProfile } from '../../services/user/fetchProfile';
import { logout } from '../../services/user/auth';
import { resetStore } from '../../model/store';
import { avatarText, avatarColor } from '../../model/user';
import { getUser, isLoggedIn } from '../../utils/auth';

/** 手机号打码，保留前 3 后 4 位 */
function maskPhone(phone) {
  if (!phone) return '';
  const s = String(phone);
  return s.length >= 7 ? s.replace(/^(\d{3})\d+(\d{4})$/, '$1****$2') : s;
}

Page({
  data: {
    isLogin: false,
    profile: null,
    avatarUrl: '',
    avatarText: '',
    avatarColor: '#FA550F',
  },

  onShow() {
    this.getTabBar().init();
    this.refresh();
  },

  /** 同步登录态并拉取资料 */
  refresh() {
    const logged = isLoggedIn();
    if (!logged) {
      this.setData({
        isLogin: false,
        profile: null,
        avatarUrl: '',
        avatarText: '',
        avatarColor: '#FA550F',
      });
      return;
    }

    const user = getUser() || {};
    this.setData({
      isLogin: true,
      avatarUrl: user.avatar || '',
      avatarText: avatarText(user),
      avatarColor: avatarColor(user.id),
    });
    this.load();
  },

  load() {
    fetchProfile()
      .then((profile) => {
        this.setData({
          profile: {
            ...profile,
            phoneText: maskPhone(profile.phone) || '微信用户',
          },
          avatarUrl: profile.avatar || '',
          avatarText: avatarText(profile),
          avatarColor: avatarColor(profile.id),
        });
      })
      .catch(() => {
        // 登录态失效时回到未登录状态；网络异常时保留基础资料
        if (!isLoggedIn()) {
          this.setData({ isLogin: false, profile: null });
          return;
        }
        const user = getUser() || {};
        this.setData({
          isLogin: true,
          profile: {
            ...user,
            publishedCount: 0,
            acceptedCount: 0,
            finishedCount: 0,
            phoneText: maskPhone(user.phone) || '微信用户',
          },
        });
        wx.showToast({ title: '资料加载失败，请稍后重试', icon: 'none' });
      });
  },

  onOpenLogin() {
    const sheet = this.selectComponent('#login-sheet');
    if (sheet) sheet.open();
  },

  onEditProfile() {
    const sheet = this.selectComponent('#login-sheet');
    if (sheet) sheet.open({ mode: 'edit' });
  },

  onLoginSuccess() {
    this.refresh();
  },

  onGoOrders(e) {
    if (!isLoggedIn()) {
      this.onOpenLogin();
      return;
    }
    const { role } = e.currentTarget.dataset;
    wx.setStorageSync('orders_role', role || 'published');
    wx.switchTab({ url: '/pages/orders/index' });
  },

  onAbout() {
    wx.showModal({
      title: '关于',
      content:
        '跑腿小程序用户端，支持以发布者或接单者身份使用，可发布、承接代取/代送/代办任务。登录后可同步你的任务与信用分。',
      showCancel: false,
    });
  },

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '退出后需重新授权登录，确定继续？',
      confirmColor: '#FA550F',
      success: (res) => {
        if (!res.confirm) return;
        logout().then(() => {
          this.setData({
            isLogin: false,
            profile: null,
            avatarUrl: '',
            avatarText: '',
            avatarColor: '#FA550F',
          });
          wx.showToast({ title: '已退出登录', icon: 'success' });
        });
      },
    });
  },

  onReset() {
    wx.showModal({
      title: '重置演示数据',
      content: '将清空当前任务数据并恢复为初始演示数据，确定继续？',
      confirmColor: '#FA550F',
      success: (res) => {
        if (res.confirm) {
          resetStore();
          this.refresh();
          wx.showToast({ title: '已重置', icon: 'success' });
        }
      },
    });
  },
});
