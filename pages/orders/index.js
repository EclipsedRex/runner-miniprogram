import { fetchMyTasks } from '../../services/task/fetchMyTasks';
import { isLoggedIn } from '../../utils/auth';

Page({
  data: {
    isLogin: false,
    roleTabs: [
      { key: 'published', label: '我发布的' },
      { key: 'taken', label: '我接的' },
    ],
    statusTabs: [
      { key: 'all', label: '全部' },
      { key: 'active', label: '进行中' },
      { key: 'waiting', label: '待确认' },
      { key: 'finished', label: '已完成' },
      { key: 'cancelled', label: '已取消' },
    ],
    role: 'published',
    status: 'all',
    taskList: [],
    loadStatus: 0,
  },

  onShow() {
    this.getTabBar().init();

    const logged = isLoggedIn();
    this.setData({ isLogin: logged });
    if (!logged) {
      this.setData({ taskList: [], loadStatus: 0 });
      return;
    }

    const role = wx.getStorageSync('orders_role');
    if (role && role !== this.data.role) {
      this.setData({ role });
      wx.removeStorageSync('orders_role');
    }
    this.load();
  },

  load() {
    if (!isLoggedIn()) return;
    this.setData({ loadStatus: 1 });
    fetchMyTasks({ role: this.data.role, status: this.data.status })
      .then((list) => {
        this.setData({ taskList: list, loadStatus: list.length ? 0 : 2 });
      })
      .catch(() => {
        this.setData({ taskList: [], loadStatus: 3 });
      });
  },

  onLogin() {
    const sheet = this.selectComponent('#login-sheet');
    if (sheet) sheet.open();
  },

  onLoginSuccess() {
    this.onShow();
  },

  onRoleTap(e) {
    const { key } = e.currentTarget.dataset;
    if (key === this.data.role) return;
    this.setData({ role: key });
    this.load();
  },

  onStatusTap(e) {
    const { key } = e.currentTarget.dataset;
    if (key === this.data.status) return;
    this.setData({ status: key });
    this.load();
  },

  onRetry() {
    this.load();
  },

  onTaskClick(e) {
    wx.navigateTo({ url: `/pages/task/detail/index?id=${e.detail.id}` });
  },
});
