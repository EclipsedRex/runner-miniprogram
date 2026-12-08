import { fetchTaskDetail } from '../../../services/task/fetchTaskDetail';
import { acceptTask } from '../../../services/task/acceptTask';
import { cancelTask } from '../../../services/task/cancelTask';
import { pickupTask, deliverTask } from '../../../services/task/updateTaskStatus';
import { confirmTask } from '../../../services/task/confirmTask';
import { avatarText, avatarColor } from '../../../model/user';
import { isLoggedIn } from '../../../utils/auth';
import { ensureLogin } from '../../../utils/authGuard';

/** 打码手机号，保留前 3 后 4 位 */
function maskPhone(phone) {
  if (!phone) return '';
  const s = String(phone);
  return s.length >= 7 ? s.replace(/^(\d{3})\d+(\d{4})$/, '$1****$2') : s;
}

Page({
  data: {
    id: '',
    isLogin: false,
    task: null,
    loading: true,
    notFound: false,
    showRate: false,
    rating: 5,
    publisherText: '',
    publisherColor: '#cccccc',
    takerText: '',
    takerColor: '#cccccc',
    contactPhoneText: '',
    canCallContact: false,
  },

  onLoad(query) {
    this.setData({ id: query.id || '', isLogin: isLoggedIn() });
    this.load();
  },

  onShow() {
    // 从登录弹窗、其他页面返回时，若登录态变化则重新加载角色
    if (!this._didShow) {
      this._didShow = true;
      return;
    }
    const logged = isLoggedIn();
    if (logged !== this.data.isLogin) {
      this.setData({ isLogin: logged });
      this.load();
    }
  },

  /** 操作前登录校验，未登录自动唤起登录弹窗 */
  guard() {
    return ensureLogin(this);
  },

  onLoginSuccess() {
    this.setData({ isLogin: true });
    this.load();
  },

  load() {
    this.setData({ loading: true, notFound: false });
    fetchTaskDetail(this.data.id)
      .then((task) => {
        // 发布者/接单者可看真实电话，未接单的旁观者打码且不可拨打
        const canCallContact = task.role !== 'viewer';
        const patch = {
          task,
          loading: false,
          publisherText: avatarText(task.publisher),
          publisherColor: avatarColor(task.publisher && task.publisher.id),
          takerText: task.taker ? avatarText(task.taker) : '',
          takerColor: task.taker ? avatarColor(task.taker.id) : '#cccccc',
          contactPhoneText: canCallContact ? task.contactPhone : maskPhone(task.contactPhone),
          canCallContact,
        };
        this.setData(patch);
      })
      .catch(() => {
        this.setData({ loading: false, notFound: true });
      });
  },

  onAccept() {
    if (!this.guard()) return;
    acceptTask(this.data.id)
      .then(() => {
        wx.showToast({ title: '接单成功', icon: 'success' });
        this.load();
      })
      .catch((err) => this.toast(err.message));
  },

  onPickup() {
    if (!this.guard()) return;
    pickupTask(this.data.id)
      .then(() => {
        wx.showToast({ title: '已标记取件', icon: 'success' });
        this.load();
      })
      .catch((err) => this.toast(err.message));
  },

  onDeliver() {
    if (!this.guard()) return;
    deliverTask(this.data.id)
      .then(() => {
        wx.showToast({ title: '已标记送达', icon: 'success' });
        this.load();
      })
      .catch((err) => this.toast(err.message));
  },

  onCancel() {
    if (!this.guard()) return;
    const isPublisher = this.data.task.role === 'publisher';
    wx.showModal({
      title: isPublisher ? '取消发布' : '取消接单',
      content: isPublisher ? '确定取消该任务吗？' : '确定取消接单吗？任务将退回待接单。',
      confirmColor: '#FA550F',
      success: (res) => {
        if (!res.confirm) return;
        cancelTask(this.data.id)
          .then(() => {
            wx.showToast({ title: '已取消', icon: 'success' });
            this.load();
          })
          .catch((err) => this.toast(err.message));
      },
    });
  },

  onConfirmOpen() {
    if (!this.guard()) return;
    this.setData({ showRate: true, rating: 5 });
  },

  onRateChange(e) {
    this.setData({ rating: e.detail.value });
  },

  onRatePopupChange(e) {
    this.setData({ showRate: e.detail.visible });
  },

  onRateConfirm() {
    this.setData({ showRate: false });
    confirmTask(this.data.id, this.data.rating)
      .then(() => {
        wx.showToast({ title: '已完成', icon: 'success' });
        this.load();
      })
      .catch((err) => this.toast(err.message));
  },

  onCall(e) {
    if (!this.guard()) return;
    const { phone } = e.currentTarget.dataset;
    if (!phone) return;
    wx.makePhoneCall({ phoneNumber: phone });
  },

  onBack() {
    wx.navigateBack();
  },

  toast(title) {
    wx.showToast({ title, icon: 'none' });
  },
});
