/**
 * 页面级登录守卫
 *
 * 用法：
 *   if (!ensureLogin(this)) return;
 *
 * 页面需要在 wxml 中放置 <login-sheet id="login-sheet" />，
 * 未登录时会自动唤起登录弹窗。
 */
import { isLoggedIn } from './auth';

export function ensureLogin(page, options = {}) {
  if (isLoggedIn()) return true;

  const sheet = page && page.selectComponent ? page.selectComponent('#login-sheet') : null;
  if (sheet && typeof sheet.open === 'function') {
    sheet.open({ mode: 'login', scene: options.scene || '' });
  } else {
    wx.showToast({
      title: options.title || '请先登录',
      icon: 'none',
    });
  }
  return false;
}
