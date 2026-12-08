/**
 * 微信授权登录服务
 *
 * mock 模式：调用 wx.login 拿到 code 后，在本地生成稳定的模拟 openid 与 token，
 *            无需后端即可完整走通「登录 → 完善头像昵称 → 持久化」流程。
 * 真实模式：wx.login 拿 code → 调用后端 /auth/login 换取 token 与用户信息。
 *
 * 后端只需用 code 调微信 jscode2session 获取 openid，切勿把 AppSecret 放在小程序端。
 */
import { config, MOCK_OPENID_KEY, MOCK_PROFILE_KEY } from '../../config/index';
import { delay } from '../_utils/delay';
import { request } from '../../utils/request';
import {
  clearAuth,
  getAuth,
  getAuthHeader,
  isLoggedIn,
  setAuth,
  updateUser,
} from '../../utils/auth';
import { ME } from '../../model/user';

/** 调用 wx.login 获取临时登录凭证 code */
function wxLogin() {
  return new Promise((resolve, reject) => {
    wx.login({
      success(res) {
        if (res.code) {
          resolve(res.code);
        } else {
          reject(new Error('微信登录失败，请稍后重试'));
        }
      },
      fail() {
        reject(new Error('微信登录失败，请检查网络后重试'));
      },
    });
  });
}

/* ------------------------------ mock 模式 ------------------------------ */

/** 生成并持久化一个稳定的模拟 openid，保证同设备多次登录是同一个用户 */
function getMockOpenid() {
  try {
    let openid = wx.getStorageSync(MOCK_OPENID_KEY);
    if (!openid) {
      openid = `mock_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      wx.setStorageSync(MOCK_OPENID_KEY, openid);
    }
    return openid;
  } catch (e) {
    return 'mock_default';
  }
}

function readMockProfile() {
  try {
    return wx.getStorageSync(MOCK_PROFILE_KEY) || null;
  } catch (e) {
    return null;
  }
}

function saveMockProfile(user) {
  try {
    wx.setStorageSync(MOCK_PROFILE_KEY, user);
  } catch (e) {
    /* 忽略 */
  }
}

function defaultUser(openid) {
  const suffix = openid ? openid.slice(-4).toUpperCase() : '';
  return {
    id: ME.id,
    nickname: suffix ? `跑腿用户${suffix}` : ME.nickname,
    avatar: '',
    phone: ME.phone,
    credit: ME.credit,
    intro: ME.intro,
    profileCompleted: false,
    openid,
  };
}

function mockLogin() {
  // mock 模式即使 wx.login 失败也允许继续，保证离线也能演示登录流程
  return wxLogin()
    .catch(() => `mock_code_${Date.now()}`)
    .then((code) =>
      delay(450).then(() => {
        const openid = getMockOpenid();
        const profile = readMockProfile();
        const user = { ...defaultUser(openid), ...(profile || {}) };
        const session = {
          token: `mock_${openid}_${Date.now()}`,
          openid,
          user,
          expireAt: Date.now() + config.authExpire,
          loginTime: Date.now(),
          mock: true,
          mockCode: code,
        };
        return setAuth(session);
      }),
    );
}

/* ------------------------------ 真实模式 ------------------------------ */

function normalizeUser(user) {
  const u = user || {};
  return {
    id: u.id || u.userId || u.openid || '',
    nickname: u.nickname || u.nickName || '微信用户',
    avatar: u.avatar || u.avatarUrl || '',
    phone: u.phone || '',
    credit: Number(u.credit) || 100,
    intro: u.intro || '',
    profileCompleted: u.profileCompleted !== false,
  };
}

function realLogin() {
  return wxLogin().then((code) =>
    request({
      url: '/auth/login',
      method: 'POST',
      data: { code },
      auth: false,
    }).then((data) => {
      if (!data || !data.token) {
        throw new Error('登录失败：服务端未返回 token');
      }
      const session = {
        token: data.token,
        openid: data.openid || '',
        user: normalizeUser(data.user),
        expireAt: Number(data.expireAt) || Date.now() + config.authExpire,
        loginTime: Date.now(),
      };
      return setAuth(session);
    }),
  );
}

/* ------------------------------ 对外方法 ------------------------------ */

/**
 * 微信登录
 * @returns {Promise<Object>} 登录态 session
 */
export function login() {
  return config.useMock ? mockLogin() : realLogin();
}

/**
 * 上传头像到后端，返回可访问的图片 URL。
 * 仅在真实模式下调用。
 */
function uploadAvatar(filePath) {
  return new Promise((resolve, reject) => {
    const base = String(config.apiBaseUrl || '').replace(/\/+$/, '');
    wx.uploadFile({
      url: `${base}/auth/avatar`,
      filePath,
      name: 'file',
      header: getAuthHeader(),
      success(res) {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error('头像上传失败，请重试'));
          return;
        }
        try {
          const body = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
          if (body && Number(body.code) !== 0) {
            reject(new Error(body.message || '头像上传失败'));
            return;
          }
          const url = body && (body.url || (body.data && body.data.url));
          if (!url) {
            reject(new Error('头像上传失败，请重试'));
            return;
          }
          resolve(url);
        } catch (e) {
          reject(new Error('头像上传失败，请重试'));
        }
      },
      fail() {
        reject(new Error('头像上传失败，请检查网络'));
      },
    });
  });
}

/**
 * 更新头像昵称。登录、修改资料共用。
 * @param {Object} payload
 * @param {string} payload.nickname
 * @param {string} [payload.avatar] 本地临时路径 / 已保存文件路径 / 网络 URL
 * @returns {Promise<Object>} 更新后的 user
 */
export function updateProfile({ nickname, avatar } = {}) {
  const name = String(nickname || '').trim();
  if (!name) return Promise.reject(new Error('请填写昵称'));
  if (name.length > 20) return Promise.reject(new Error('昵称最多 20 个字符'));

  if (!isLoggedIn()) return Promise.reject(new Error('请先登录'));

  if (config.useMock) {
    return delay(300).then(() => {
      const user = updateUser({
        nickname: name,
        avatar: avatar || '',
        profileCompleted: true,
      });
      saveMockProfile(user);
      return user;
    });
  }

  const current = getAuth().user || {};
  const needUpload = avatar && !/^https?:\/\//.test(avatar);
  const avatarTask = needUpload
    ? uploadAvatar(avatar)
    : Promise.resolve(avatar || current.avatar || '');

  return avatarTask.then((avatarUrl) =>
    request({
      url: '/auth/profile',
      method: 'POST',
      data: { nickname: name, avatar: avatarUrl },
    }).then((data) => {
      const user = updateUser({
        nickname: name,
        avatar: avatarUrl,
        ...((data && data.user) || {}),
        profileCompleted: true,
      });
      return user;
    }),
  );
}

/**
 * 退出登录
 * @returns {Promise<void>}
 */
export function logout() {
  const done = () => {
    clearAuth();
  };
  if (config.useMock) {
    return delay(150).then(done);
  }
  return request({
    url: '/auth/logout',
    method: 'POST',
    timeout: 3000,
  })
    .catch(() => {})
    .then(done);
}
