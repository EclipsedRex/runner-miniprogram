import { delay } from '../_utils/delay';
import { getTaskById, setStatus, updateTask } from '../../model/store';
import { assertLoggedIn } from '../../utils/auth';

/**
 * 取消任务：
 * - 发布者在「待接单」状态可取消发布；
 * - 接单者在「待取件」状态可取消接单，任务退回待接单。
 */
export function cancelTask(id) {
  return delay(300).then(() => {
    const session = assertLoggedIn();
    const uid = session.user.id;
    const task = getTaskById(id);
    if (!task) throw new Error('任务不存在');
    if (task.publisherId === uid) {
      if (task.status !== 'pending') throw new Error('仅待接单状态可取消发布');
      return setStatus(id, 'cancelled');
    }
    if (task.takerId === uid) {
      if (task.status !== 'accepted') throw new Error('仅待取件状态可取消接单');
      const timeline = [...(task.timeline || []), { label: '接单者取消', time: Date.now() }];
      return updateTask(id, { status: 'pending', takerId: null, acceptTime: null, timeline });
    }
    throw new Error('无权操作该任务');
  });
}
