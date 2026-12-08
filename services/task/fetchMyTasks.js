import { delay } from '../_utils/delay';
import { getAllTasks } from '../../model/store';
import { decorateTask } from '../../model/task';
import { findUser } from '../../model/user';
import { getUser, isLoggedIn } from '../../utils/auth';

function decorate(t) {
  return {
    ...decorateTask(t),
    publisher: findUser(t.publisherId),
    taker: t.takerId ? findUser(t.takerId) : null,
  };
}

const ACTIVE_STATUS = ['pending', 'accepted', 'delivering'];

/**
 * 获取我的任务。
 * @param {Object} params
 * @param {string} params.role published 我发布的 | taken 我接的
 * @param {string} params.status all | active | pending | accepted | delivering | waiting | finished | cancelled
 */
export function fetchMyTasks({ role = 'published', status = 'all' } = {}) {
  return delay(200).then(() => {
    if (!isLoggedIn()) return [];
    const uid = getUser().id;
    let list = getAllTasks().filter((t) =>
      role === 'taken' ? t.takerId === uid : t.publisherId === uid,
    );
    if (status === 'active') {
      list = list.filter((t) => ACTIVE_STATUS.indexOf(t.status) > -1);
    } else if (status !== 'all') {
      list = list.filter((t) => t.status === status);
    }
    list.sort((a, b) => b.createTime - a.createTime);
    return list.map(decorate);
  });
}
