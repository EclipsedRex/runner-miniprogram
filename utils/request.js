/**
 * 统一网络请求封装
 *
 * - 自动拼接 config.apiBaseUrl
 * - 自动携带 Authorization: Bearer <token>
 * - 统一处理 HTTP 状态码、业务 code 与 401 登录失效
 */
import { config } from '../config/index';
import { clearAuth, getToken } from './auth';

/** 登录失效（401）时的回调，由页面注册后统一提示 */
let unauthorizedHandler = null;

export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
}

function resolveUrl(url) {
  if (/^https?:\/\//.test(url)) return url;
  const base = String(config.apiBaseUrl || '').replace(/\/+$/, '');
  return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
}

function buildError(message, extra = {}) {
  const err = new Error(message);
  Object.keys(extra).forEach((key) => {
    err[key] = extra[key];
  });
  return err;
}

function handleUnauthorized() {
  clearAuth();
  if (typeof unauthorizedHandler === 'function') {
    unauthorizedHandler();
  }
}

/**
 * @param {Object} options
 * @param {string} options.url 接口路径或完整地址
 * @param {string} [options.method]
 * @param {Object} [options.data]
 * @param {Object} [options.header]
 * @param {boolean} [options.auth] 是否携带登录态，默认 true
 * @param {number} [options.timeout]
 * @returns {Promise<any>} 已解包的业务 data
 */
export function request({
  url,
  method = 'GET',
  data,
  header = {},
  auth = true,
  timeout = 10000,
} = {}) {
  const token = auth ? getToken() : '';
  const finalHeader = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...header,
  };

  return new Promise((resolve, reject) => {
    wx.request({
      url: resolveUrl(url),
      method,
      data,
      header: finalHeader,
      timeout,
      success(res) {
        const body = res.data;
        if (res.statusCode === 401) {
          handleUnauthorized();
          reject(buildError('登录已过期，请重新登录', { statusCode: 401, code: 'NOT_LOGIN' }));
          return;
        }
        if (res.statusCode < 200 || res.statusCode >= 300) {
          const message =
            (body && (body.message || body.msg || body.error)) ||
            `请求失败（${res.statusCode}）`;
          reject(buildError(message, { statusCode: res.statusCode, body }));
          return;
        }
        // 约定后端返回 { code: 0, message: '', data: {} }
        if (body && typeof body === 'object' && !Array.isArray(body) && 'code' in body) {
          if (Number(body.code) === 0 || Number(body.code) === 200) {
            resolve(body.data === undefined ? body : body.data);
          } else {
            reject(buildError(body.message || body.msg || '请求失败', { code: body.code, body }));
          }
          return;
        }
        resolve(body);
      },
      fail(err) {
        const msg = (err && err.errMsg) || '';
        const message =
          msg.indexOf('timeout') > -1
            ? '请求超时，请稍后重试'
            : msg.indexOf('domain list') > -1
              ? '请求域名未配置，请在小程序后台添加合法域名'
              : '网络异常，请检查网络后重试';
        reject(buildError(message, { code: 'NETWORK_ERROR', raw: err }));
      },
    });
  });
}
