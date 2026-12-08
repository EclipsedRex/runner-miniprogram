import { delay } from '../_utils/delay';
import { getTaskById, setStatus } from '../../model/store';
import { assertLoggedIn } from '../../utils/auth';

/** 接单：接单者抢单 */
export function acceptTask(id) {
  return delay(300).then(() => {
    const session = assertLoggedIn();
    const uid = session.user.id;
    const task = getTaskById(id);
    if (!task) throw new Error('任务不存在');
    if (task.status !== 'pending') throw new Error('该任务已被接单');
    if (task.publisherId === uid) throw new Error('不能接自己发布的任务');
    return setStatus(id, 'accepted', { takerId: uid, acceptTime: Date.now() });
  });
}
