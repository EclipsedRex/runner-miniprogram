/**
 * 登录态管理（内存 + 本地存储）
 *
 * 全局单例：所有页面、服务共享同一份登录态。
 * 数据结构：
 * {
 *   token: string,
 *   openid: string,
 *   expireAt: number,   // 时间戳（毫秒）
 *   loginTime: number,
 *   user: {
 *     id, nickname, avatar, phone, credit, intro, profileCompleted
 *   }
 * }
 */
import { AUTH_STORAGE_KEY, config } from '../config/index';

let state;

/** 同步到 app.globalData，方便页面直接读取 */
function syncGlobal() {
  try {
    const app = getApp();
    if (app && app.globalData) app.globalData.auth = state || null;
  } catch (e) {
    /* App 尚未创建时忽略 */
  }
}

function readStorage() {
  try {
    return wx.getStorageSync(AUTH_STORAGE_KEY) || null;
  } catch (e) {
    return null;
  }
}

function writeStorage(session) {
  try {
    if (session) {
      wx.setStorageSync(AUTH_STORAGE_KEY, session);
    } else {
      wx.removeStorageSync(AUTH_STORAGE_KEY);
    }
  } catch (e) {
    /* 存储失败不阻塞业务 */
  }
}

/** 校验并补全会话结构，过期返回 null */
function normalizeSession(raw) {
  if (!raw || !raw.token || !raw.user) return null;
  const expireAt = Number(raw.expireAt) || Date.now() + config.authExpire;
  if (expireAt <= Date.now()) return null;
  return {
    token: raw.token,
    openid: raw.openid || '',
    expireAt,
    loginTime: Number(raw.loginTime) || Date.now(),
    user: {
      ...raw.user,
      id: raw.user.id || '',
      nickname: raw.user.nickname || '微信用户',
      avatar: raw.user.avatar || '',
      phone: raw.user.phone || '',
      credit: Number(raw.user.credit) || 0,
      intro: raw.user.intro || '',
      profileCompleted: raw.user.profileCompleted === true,
    },
  };
}

/** 启动时从本地恢复登录态 */
export function restore() {
  const session = normalizeSession(readStorage());
  state = session;
  if (readStorage() && !session) writeStorage(null);
  syncGlobal();
  return state;
}

/** 获取当前会话（过期自动清理） */
export function getAuth() {
  if (state === undefined) restore();
  if (state && state.expireAt <= Date.now()) {
    state = null;
    writeStorage(null);
    syncGlobal();
  }
  return state || null;
}

export function isLoggedIn() {
  return !!getAuth();
}

export function getToken() {
  const session = getAuth();
  return session ? session.token : '';
}

export function getUser() {
  const session = getAuth();
  return session ? session.user : null;
}

export function getUserId() {
  const user = getUser();
  return user ? user.id : '';
}

export function getAuthHeader() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** 保存新的登录态 */
export function setAuth(session) {
  const normalized = normalizeSession(session);
  state = normalized;
  writeStorage(normalized);
  syncGlobal();
  return normalized;
}

/** 更新当前用户资料（昵称、头像等） */
export function updateUser(patch) {
  const session = getAuth();
  if (!session) return null;
  session.user = { ...session.user, ...patch };
  state = session;
  writeStorage(session);
  syncGlobal();
  return session.user;
}

/** 退出登录：清空内存与本地缓存 */
export function clearAuth() {
  state = null;
  writeStorage(null);
  syncGlobal();
}

/**
 * 断言已登录，未登录抛错。
 * 供 service 层做兜底校验，避免绕过页面直接调用。
 */
export function assertLoggedIn() {
  const session = getAuth();
  if (!session) {
    const err = new Error('请先登录');
    err.code = 'NOT_LOGIN';
    throw err;
  }
  return session;
}
