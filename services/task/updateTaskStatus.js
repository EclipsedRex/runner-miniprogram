import { delay } from '../_utils/delay';
import { getTaskById, setStatus } from '../../model/store';
import { assertLoggedIn } from '../../utils/auth';

/** 接单者标记「已取件」：待取件 -> 配送中 */
export function pickupTask(id) {
  return delay(300).then(() => {
    const session = assertLoggedIn();
    const task = getTaskById(id);
    if (!task || task.takerId !== session.user.id || task.status !== 'accepted') {
      throw new Error('当前状态不可取件');
    }
    return setStatus(id, 'delivering', { pickupTime: Date.now() });
  });
}

/** 接单者标记「已送达」：配送中 -> 待确认 */
export function deliverTask(id) {
  return delay(300).then(() => {
    const session = assertLoggedIn();
    const task = getTaskById(id);
    if (!task || task.takerId !== session.user.id || task.status !== 'delivering') {
      throw new Error('当前状态不可标记送达');
    }
    return setStatus(id, 'waiting', { deliverTime: Date.now() });
  });
}
