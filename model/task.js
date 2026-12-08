import dayjs from 'dayjs';
import { TASK_TYPES, TASK_STATUS, STATUS_FLOW } from '../config/index';

function pad(n) {
  return n < 10 ? `0${n}` : `${n}`;
}

/** 生成任务编号 */
export function generateTaskId() {
  const d = new Date();
  const rand = Math.floor(Math.random() * 90 + 10);
  return `E${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(
    d.getMinutes(),
  )}${pad(d.getSeconds())}${rand}`;
}

/** 分钟前的时间戳 */
function ago(minutes) {
  return Date.now() - minutes * 60 * 1000;
}

/** 根据状态生成时间线 */
function genTimeline(status, createTime) {
  const order = STATUS_FLOW.indexOf(status);
  const steps = ['任务发布', '已接单', '已取件', '已送达', '已完成'];
  const timeline = [];
  for (let i = 0; i <= order && i < steps.length; i++) {
    timeline.push({ label: steps[i], time: createTime + i * 10 * 60 * 1000 });
  }
  return timeline;
}

/** 生成一条种子任务 */
function makeTask(overrides) {
  const { status = 'pending', createTime = ago(30) } = overrides;
  return {
    id: overrides.id || generateTaskId(),
    type: overrides.type || 'pickup',
    title: overrides.title || '',
    description: overrides.description || '',
    reward: overrides.reward || 5,
    weight: overrides.weight || '1kg 以内',
    expectTime: overrides.expectTime || '尽快送达',
    from: overrides.from || { name: '', detail: '', latitude: 0, longitude: 0 },
    to: overrides.to || { name: '', detail: '', latitude: 0, longitude: 0 },
    contactName: overrides.contactName || '',
    contactPhone: overrides.contactPhone || '',
    images: overrides.images || [],
    status,
    publisherId: overrides.publisherId || 'u1',
    takerId: overrides.takerId || null,
    createTime,
    timeline: overrides.timeline || genTimeline(status, createTime),
  };
}

/**
 * 种子任务数据，覆盖两种角色视角与主要状态，便于演示完整跑腿流程。
 * 当前用户（me）既可接别人发布的任务，也可发布自己的任务。
 */
export function seedTasks() {
  return [
    makeTask({
      id: 'E001',
      type: 'pickup',
      title: '帮取一个顺丰快递',
      description: '在菜鸟驿站，取件码 8-3-6621，麻烦送到宿舍楼下。',
      reward: 5,
      weight: '1kg 以内',
      expectTime: '1 小时内',
      from: { name: '菜鸟驿站（东门）', detail: '东门商业街菜鸟驿站', latitude: 30.51, longitude: 114.4 },
      to: { name: '3 号宿舍楼', detail: '学生公寓 3 号楼一楼大厅', latitude: 30.52, longitude: 114.41 },
      contactName: '李同学',
      contactPhone: '13800000001',
      publisherId: 'u1',
      takerId: null,
      status: 'pending',
      createTime: ago(12),
    }),
    makeTask({
      id: 'E002',
      type: 'delivery',
      title: '代送一份文件到科技园',
      description: '文件已装好，在 A 座前台，送到科技园 B 区 2 栋前台即可。',
      reward: 8,
      weight: '1kg 以内',
      expectTime: '2 小时内',
      from: { name: '创业大厦 A 座', detail: 'A 座前台', latitude: 30.53, longitude: 114.42 },
      to: { name: '科技园 B 区', detail: 'B 区 2 栋前台', latitude: 30.55, longitude: 114.44 },
      contactName: '王先生',
      contactPhone: '13800000002',
      publisherId: 'u2',
      takerId: null,
      status: 'pending',
      createTime: ago(25),
    }),
    makeTask({
      id: 'E003',
      type: 'errand',
      title: '帮忙买两杯咖啡',
      description: '楼下的瑞幸，一杯美式、一杯拿铁，送到 12 楼。',
      reward: 10,
      weight: '1kg 以内',
      expectTime: '尽快送达',
      from: { name: '瑞幸咖啡（楼下店）', detail: '一楼大堂瑞幸咖啡', latitude: 30.5, longitude: 114.39 },
      to: { name: '写字楼 12 层', detail: '12 层 1206 室', latitude: 30.5, longitude: 114.39 },
      contactName: '赵女士',
      contactPhone: '13800000003',
      publisherId: 'u3',
      takerId: null,
      status: 'pending',
      createTime: ago(8),
    }),
    makeTask({
      id: 'E004',
      type: 'pickup',
      title: '代取京东快递',
      description: '京东站点自提，短信取件码已发给接单者。',
      reward: 6,
      weight: '1-5kg',
      expectTime: '半天内',
      from: { name: '京东站点（南门）', detail: '南门京东快递站点', latitude: 30.49, longitude: 114.4 },
      to: { name: '7 栋 2 单元', detail: '7 栋 2 单元 502', latitude: 30.51, longitude: 114.42 },
      contactName: '李同学',
      contactPhone: '13800000001',
      publisherId: 'u1',
      takerId: 'me',
      status: 'accepted',
      createTime: ago(60),
    }),
    makeTask({
      id: 'E005',
      type: 'delivery',
      title: '代送药品到小区',
      description: '从药店取药送到阳光小区，注意轻拿轻放。',
      reward: 12,
      weight: '1kg 以内',
      expectTime: '1 小时内',
      from: { name: '老百姓大药房', detail: '解放大道店', latitude: 30.52, longitude: 114.43 },
      to: { name: '阳光小区 3 栋', detail: '3 栋 1 单元 302', latitude: 30.54, longitude: 114.45 },
      contactName: '王先生',
      contactPhone: '13800000002',
      publisherId: 'u2',
      takerId: 'me',
      status: 'delivering',
      createTime: ago(90),
    }),
    makeTask({
      id: 'E006',
      type: 'pickup',
      title: '代取外卖',
      description: '美团外卖，已放到楼下外卖柜，取餐码 4521。',
      reward: 5,
      weight: '1kg 以内',
      expectTime: '尽快送达',
      from: { name: '楼下外卖柜', detail: '东门 12 号外卖柜', latitude: 30.51, longitude: 114.4 },
      to: { name: '行政楼 6 层', detail: '行政楼 6 层前台', latitude: 30.515, longitude: 114.405 },
      contactName: '我',
      contactPhone: '13800138000',
      publisherId: 'me',
      takerId: 'u3',
      status: 'waiting',
      createTime: ago(50),
    }),
    makeTask({
      id: 'E007',
      type: 'errand',
      title: '代办打印材料',
      description: '帮忙到文印店打印 20 页材料并装订。',
      reward: 8,
      weight: '1kg 以内',
      expectTime: '半天内',
      from: { name: '校园文印店', detail: '图书馆旁文印店', latitude: 30.508, longitude: 114.398 },
      to: { name: '教学楼 B 座', detail: 'B 座 305 教室', latitude: 30.512, longitude: 114.402 },
      contactName: '我',
      contactPhone: '13800138000',
      publisherId: 'me',
      takerId: 'u1',
      status: 'finished',
      createTime: ago(60 * 24),
    }),
  ];
}

/** 给任务补充展示用字段 */
export function decorateTask(task) {
  if (!task) return task;
  const typeInfo = TASK_TYPES.find((t) => t.key === task.type) || {};
  const statusInfo = TASK_STATUS[task.status] || {};
  const reward = Number(task.reward) || 0;
  const timeline = (task.timeline || []).map((s) => ({
    ...s,
    timeText: dayjs(s.time).format('MM-DD HH:mm'),
  }));
  return {
    ...task,
    typeLabel: typeInfo.label || task.type,
    typeColor: typeInfo.color || '#999999',
    typeIcon: typeInfo.icon || 'task',
    statusLabel: statusInfo.label || task.status,
    statusColor: statusInfo.color || '#999999',
    rewardText: Number.isInteger(reward) ? `${reward}` : reward.toFixed(2),
    createTimeText: dayjs(task.createTime).format('MM-DD HH:mm'),
    timeline,
  };
}
