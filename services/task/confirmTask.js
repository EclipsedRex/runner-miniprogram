import { delay } from '../_utils/delay';
import { getTaskById, setStatus } from '../../model/store';
import { assertLoggedIn } from '../../utils/auth';

/** 发布者确认完成（可附带评分）：待确认 -> 已完成 */
export function confirmTask(id, rating = 0) {
  return delay(300).then(() => {
    const session = assertLoggedIn();
    const task = getTaskById(id);
    if (!task || task.publisherId !== session.user.id || task.status !== 'waiting') {
      throw new Error('当前状态不可确认完成');
    }
    return setStatus(id, 'finished', { rating: Number(rating) || 0, finishTime: Date.now() });
  });
}
