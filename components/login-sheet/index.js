import { getAuth, getUser, isLoggedIn } from '../../utils/auth';
import { login, updateProfile } from '../../services/user/auth';
import { persistTempFile, removeSavedFile } from '../../utils/file';

function firstChar(name) {
  return (name || '微').charAt(0);
}

Component({
  options: {
    addGlobalClass: true,
  },

  data: {
    visible: false,
    /** login 登录流程 | edit 编辑资料 */
    mode: 'login',
    /** login 授权登录 | profile 完善头像昵称 */
    step: 'login',
    agreed: false,
    loading: false,
    error: '',
    nickname: '',
    avatar: '',
    avatarText: '微',
  },

  methods: {
    /**
     * 打开弹窗
     * @param {Object} [options]
     * @param {string} [options.mode] login | edit
     */
    open(options = {}) {
      const logged = isLoggedIn();
      const session = logged ? getAuth() : null;
      const user = session ? session.user : null;
      const nickname = (user && user.nickname) || '';
      const wantEdit = options.mode === 'edit';

      this._finished = false;
      this._avatarTask = null;
      this.setData({
        visible: true,
        mode: wantEdit && logged ? 'edit' : 'login',
        step: logged ? 'profile' : 'login',
        agreed: false,
        loading: false,
        error: '',
        nickname,
        avatar: (user && user.avatar) || '',
        avatarText: firstChar(nickname),
      });
    },

    close() {
      this.setData({ visible: false, loading: false, error: '' });
      this.triggerEvent('close');
    },

    /** 关闭弹窗：登录已完成时视为流程成功，避免页面登录态不同步 */
    dismiss() {
      if (this.data.loading || this._finished) return;
      if (this.data.mode === 'login' && isLoggedIn()) {
        this.finish(getUser());
        return;
      }
      this.close();
    },

    finish(user) {
      this._finished = true;
      this.setData({ visible: false, loading: false, error: '' });
      this.triggerEvent('success', { user: user || getUser() });
    },

    onVisibleChange(e) {
      if (!e.detail.visible) this.dismiss();
    },

    onCloseTap() {
      this.dismiss();
    },

    onAgreeTap() {
      this.setData({ agreed: !this.data.agreed });
    },

    /** 微信一键登录 */
    onLoginTap() {
      if (this.data.loading) return;
      if (!this.data.agreed) {
        wx.showToast({ title: '请先阅读并同意协议', icon: 'none' });
        return;
      }
      this.setData({ loading: true, error: '' });

      login()
        .then((session) => {
          if (!this.data.visible) return;
          const user = session.user || {};
          this.setData({
            loading: false,
            step: 'profile',
            nickname: user.nickname || '',
            avatar: user.avatar || '',
            avatarText: firstChar(user.nickname),
          });
          this.triggerEvent('login', { user });
          if (user.profileCompleted) this.finish(user);
        })
        .catch((err) => {
          this.setData({
            loading: false,
            error: (err && err.message) || '登录失败，请重试',
          });
        });
    },

    /** 选择微信头像 */
    onChooseAvatar(e) {
      const avatarUrl = e.detail && e.detail.avatarUrl;
      if (!avatarUrl) return;
      const oldAvatar = this.data.avatar;
      this.setData({ avatar: avatarUrl });

      this._avatarTask = persistTempFile(avatarUrl).then((saved) => {
        // 期间用户可能又选了一次，避免旧回调覆盖
        if (this.data.avatar !== avatarUrl) return saved;
        this.setData({ avatar: saved });
        if (oldAvatar && oldAvatar !== saved) removeSavedFile(oldAvatar);
        return saved;
      });
    },

    onNicknameInput(e) {
      const nickname = e.detail.value || '';
      this.setData({ nickname, avatarText: firstChar(nickname.trim()) });
    },

    onNicknameBlur(e) {
      const nickname = String((e.detail && e.detail.value) || this.data.nickname || '').trim();
      this.setData({ nickname, avatarText: firstChar(nickname) });
    },

    /** 保存头像昵称 */
    onSaveProfile() {
      if (this.data.loading) return;
      const nickname = String(this.data.nickname || '').trim();
      if (!nickname) {
        wx.showToast({ title: '请输入昵称', icon: 'none' });
        return;
      }
      this.setData({ loading: true, error: '' });

      // 等待头像持久化完成，避免把临时路径写进登录态
      Promise.resolve(this._avatarTask || this.data.avatar)
        .then((avatar) => updateProfile({ nickname, avatar }))
        .then((user) => {
          this.finish(user);
          wx.showToast({
            title: this.data.mode === 'edit' ? '资料已更新' : '登录成功',
            icon: 'success',
          });
        })
        .catch((err) => {
          this.setData({
            loading: false,
            error: (err && err.message) || '保存失败，请重试',
          });
        });
    },

    /** 暂不设置：仍写入默认昵称，避免每次登录都打扰 */
    onSkipProfile() {
      if (this.data.loading) return;
      const session = getAuth();
      if (!session) {
        this.close();
        return;
      }
      const user = session.user;
      if (user.profileCompleted) {
        this.finish(user);
        return;
      }
      this.setData({ loading: true, error: '' });
      Promise.resolve(this._avatarTask || this.data.avatar)
        .then((avatar) =>
          updateProfile({
            nickname: String(this.data.nickname || user.nickname || '跑腿用户').trim(),
            avatar,
          }),
        )
        .then((next) => this.finish(next))
        .catch(() => {
          this.setData({ loading: false });
          this.finish(user);
        });
    },

    onViewAgreement(e) {
      const { type } = e.currentTarget.dataset;
      wx.navigateTo({
        url: `/pages/agreement/index?type=${type === 'privacy' ? 'privacy' : 'user'}`,
      });
    },
  },
});
