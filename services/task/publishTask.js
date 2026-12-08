import { delay } from '../_utils/delay';
import { generateTaskId } from '../../model/task';
import { addTask } from '../../model/store';
import { assertLoggedIn } from '../../utils/auth';

/**
 * 发布跑腿任务。
 * @param {Object} payload 任务表单数据
 */
export function publishTask(payload) {
  return delay(300).then(() => {
    const session = assertLoggedIn();
    const now = Date.now();
    const task = {
      id: generateTaskId(),
      type: payload.type,
      title: payload.title,
      description: payload.description || '',
      reward: Number(payload.reward) || 0,
      weight: payload.weight || '1kg 以内',
      expectTime: payload.expectTime || '尽快送达',
      from: payload.from || {},
      to: payload.to || {},
      contactName: payload.contactName || '',
      contactPhone: payload.contactPhone || '',
      images: [],
      status: 'pending',
      publisherId: session.user.id,
      takerId: null,
      createTime: now,
      timeline: [{ label: '任务发布', time: now }],
    };
    addTask(task);
    return task;
  });
}
