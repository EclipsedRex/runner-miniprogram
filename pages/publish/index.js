import { publishTask } from '../../services/task/publishTask';
import { TASK_TYPES, WEIGHT_OPTIONS, EXPECT_TIME_OPTIONS, REWARD_PRESETS } from '../../config/index';
import { getUser, isLoggedIn } from '../../utils/auth';

function isPhone(p) {
  return /^1[3-9]\d{9}$/.test(p);
}

Page({
  data: {
    isLogin: false,
    types: TASK_TYPES,
    typeIndex: 0,
    expectOptions: EXPECT_TIME_OPTIONS,
    expectIndex: 0,
    weightOptions: WEIGHT_OPTIONS,
    weightIndex: 0,
    rewardPresets: REWARD_PRESETS,
    reward: '',
    form: {
      title: '',
      description: '',
      from: { name: '', detail: '', latitude: 0, longitude: 0 },
      to: { name: '', detail: '', latitude: 0, longitude: 0 },
      contactName: '',
      contactPhone: '',
    },
    submitting: false,
  },

  onShow() {
    this.getTabBar().init();
    const logged = isLoggedIn();
    this.setData({ isLogin: logged });
    if (logged) this.prefillContact();
  },

  /** 登录后自动填充联系人，减少重复输入 */
  prefillContact() {
    const user = getUser();
    if (!user) return;
    const patch = {};
    if (!this.data.form.contactName && user.nickname && user.nickname !== '微信用户') {
      patch['form.contactName'] = user.nickname;
    }
    if (!this.data.form.contactPhone && user.phone) {
      patch['form.contactPhone'] = user.phone;
    }
    if (Object.keys(patch).length) this.setData(patch);
  },

  onOpenLogin() {
    const sheet = this.selectComponent('#login-sheet');
    if (sheet) sheet.open();
  },

  onLoginSuccess() {
    this.setData({ isLogin: true });
    this.prefillContact();
    // 用户是点了「发布」被拦下来登录的，登录后自动继续发布
    if (this._pendingSubmit) {
      this._pendingSubmit = false;
      this.onSubmit();
    }
  },

  /** 用户放弃登录，清除待发布标记 */
  onLoginClose() {
    this._pendingSubmit = false;
  },

  onTypeTap(e) {
    this.setData({ typeIndex: Number(e.currentTarget.dataset.index) });
  },

  onExpectTap(e) {
    this.setData({ expectIndex: Number(e.currentTarget.dataset.index) });
  },

  onWeightTap(e) {
    this.setData({ weightIndex: Number(e.currentTarget.dataset.index) });
  },

  onRewardPreset(e) {
    this.setData({ reward: String(e.currentTarget.dataset.value) });
  },

  onFieldInput(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({ [`form.${field}`]: e.detail.value });
  },

  onAddressInput(e) {
    const { field, sub } = e.currentTarget.dataset;
    this.setData({ [`form.${field}.${sub}`]: e.detail.value });
  },

  onRewardInput(e) {
    this.setData({ reward: e.detail.value });
  },

  onChooseLocation(e) {
    const { field } = e.currentTarget.dataset;
    wx.chooseLocation({
      success: (res) => {
        this.setData({
          [`form.${field}.name`]: res.name || res.address || '',
          [`form.${field}.detail`]: res.address || '',
          [`form.${field}.latitude`]: res.latitude,
          [`form.${field}.longitude`]: res.longitude,
        });
      },
    });
  },

  onSubmit() {
    if (this.data.submitting) return;

    if (!isLoggedIn()) {
      this._pendingSubmit = true;
      this.onOpenLogin();
      return;
    }

    const { form, types, typeIndex, expectOptions, expectIndex, weightOptions, weightIndex, reward } = this.data;
    const title = (form.title || '').trim();
    const phone = (form.contactPhone || '').trim();
    const rewardNum = Number(reward);

    if (!title) return this.toast('请填写任务标题');
    if (!form.from.name.trim() && !form.from.detail.trim()) return this.toast('请填写取件地址');
    if (!form.to.name.trim() && !form.to.detail.trim()) return this.toast('请填写送达地址');
    if (!isPhone(phone)) return this.toast('请填写正确的联系电话');
    if (!rewardNum || rewardNum <= 0) return this.toast('请填写有效的赏金金额');

    this.setData({ submitting: true });
    publishTask({
      type: types[typeIndex].key,
      title,
      description: (form.description || '').trim(),
      reward: rewardNum,
      weight: weightOptions[weightIndex],
      expectTime: expectOptions[expectIndex],
      from: { ...form.from, name: form.from.name.trim() || form.from.detail.trim() },
      to: { ...form.to, name: form.to.name.trim() || form.to.detail.trim() },
      contactName: (form.contactName || '').trim() || '我',
      contactPhone: phone,
    })
      .then((task) => {
        this.setData({ submitting: false });
        wx.showToast({ title: '发布成功', icon: 'success' });
        wx.navigateTo({ url: `/pages/task/detail/index?id=${task.id}` });
      })
      .catch((err) => {
        this.setData({ submitting: false });
        this.toast(err.message || '发布失败');
      });
  },

  toast(title) {
    wx.showToast({ title, icon: 'none' });
  },
});
