import { fetchTaskHall } from '../../services/task/fetchTaskHall';
import { TASK_TYPES } from '../../config/index';

Page({
  data: {
    typeList: [{ key: 'all', label: '全部' }, ...TASK_TYPES.map((t) => ({ key: t.key, label: t.label }))],
    activeType: 'all',
    taskList: [],
    loadStatus: 0,
  },

  onLoad() {
    this.init();
  },

  onShow() {
    this.getTabBar().init();
    this.loadHall();
  },

  onPullDownRefresh() {
    this.init();
  },

  init() {
    wx.stopPullDownRefresh();
    this.loadHall();
  },

  loadHall() {
    this.setData({ loadStatus: 1 });
    fetchTaskHall({ type: this.data.activeType })
      .then((list) => {
        this.setData({ taskList: list, loadStatus: list.length ? 0 : 2 });
      })
      .catch(() => {
        this.setData({ taskList: [], loadStatus: 3 });
      });
  },

  onTypeTap(e) {
    const { key } = e.currentTarget.dataset;
    if (key === this.data.activeType) return;
    this.setData({ activeType: key });
    this.loadHall();
  },

  onRetry() {
    this.loadHall();
  },

  onTaskClick(e) {
    wx.navigateTo({ url: `/pages/task/detail/index?id=${e.detail.id}` });
  },
});
