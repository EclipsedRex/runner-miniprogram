import { seedTasks } from './task';
import { TASK_STATUS } from '../config/index';

const STORAGE_KEY = 'errand_task_store_v1';

let cache = null;

/** 从本地存储加载任务，首次运行时写入种子数据 */
function load() {
  if (cache) return cache;
  let raw = null;
  try {
    raw = wx.getStorageSync(STORAGE_KEY);
  } catch (e) {
    raw = null;
  }
  if (raw && Array.isArray(raw) && raw.length) {
    cache = raw;
  } else {
    cache = seedTasks();
    persist();
  }
  return cache;
}

function persist() {
  try {
    wx.setStorageSync(STORAGE_KEY, cache);
  } catch (e) {
    /* 存储失败不阻塞业务 */
  }
}

/** 获取全部任务（返回浅拷贝数组） */
export function getAllTasks() {
  return load().slice();
}

/** 按 id 获取任务 */
export function getTaskById(id) {
  return load().find((t) => t.id === id) || null;
}

/** 新增任务（插入到最前） */
export function addTask(task) {
  load().unshift(task);
  persist();
  return task;
}

/** 更新任务部分字段 */
export function updateTask(id, patch) {
  const list = load();
  const idx = list.findIndex((t) => t.id === id);
  if (idx < 0) return null;
  list[idx] = { ...list[idx], ...patch };
  persist();
  return list[idx];
}

/** 更新任务状态并追加时间线节点 */
export function setStatus(id, status, extra = {}) {
  const task = getTaskById(id);
  if (!task) return null;
  const label = (TASK_STATUS[status] || {}).label || status;
  const timeline = [...(task.timeline || []), { label, time: Date.now() }];
  return updateTask(id, { ...extra, status, timeline });
}

/** 重置演示数据 */
export function resetStore() {
  cache = seedTasks();
  persist();
  return cache.slice();
}
