import { delay } from '../_utils/delay';
import { getTaskById } from '../../model/store';
import { decorateTask } from '../../model/task';
import { findUser } from '../../model/user';
import { getUser, isLoggedIn } from '../../utils/auth';

/**
 * 获取任务详情，附带发布者/接单者信息与当前用户角色。
 * 未登录时一律视为旁观者。
 * @returns role: publisher 发布者 | taker 接单者 | viewer 旁观者
 */
export function fetchTaskDetail(id) {
  return delay(200).then(() => {
    const task = getTaskById(id);
    if (!task) {
      return Promise.reject(new Error('任务不存在或已被删除'));
    }
    const uid = isLoggedIn() ? getUser().id : '';
    let role = 'viewer';
    if (uid && task.publisherId === uid) {
      role = 'publisher';
    } else if (uid && task.takerId === uid) {
      role = 'taker';
    }
    return {
      ...decorateTask(task),
      publisher: findUser(task.publisherId),
      taker: task.takerId ? findUser(task.takerId) : null,
      role,
    };
  });
}
