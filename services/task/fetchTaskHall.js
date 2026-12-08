import { delay } from '../_utils/delay';
import { getAllTasks } from '../../model/store';
import { decorateTask } from '../../model/task';
import { findUser } from '../../model/user';
import { getUser, isLoggedIn } from '../../utils/auth';

function withPublisher(task) {
  return { ...decorateTask(task), publisher: findUser(task.publisherId) };
}

/**
 * 任务大厅：返回待接单任务，供接单者浏览抢单。
 * 未登录时展示全部待接单任务；登录后过滤掉自己发布的任务。
 * @param {Object} params
 * @param {string} params.type 类型筛选：all | pickup | delivery | errand
 * @param {string} params.keyword 关键词
 */
export function fetchTaskHall({ type = 'all', keyword = '' } = {}) {
  return delay(200).then(() => {
    const uid = isLoggedIn() ? getUser().id : '';
    let list = getAllTasks().filter(
      (t) => t.status === 'pending' && (!uid || t.publisherId !== uid),
    );
    if (type && type !== 'all') {
      list = list.filter((t) => t.type === type);
    }
    if (keyword) {
      list = list.filter((t) => `${t.title}${t.description}`.indexOf(keyword) > -1);
    }
    return list.map(withPublisher);
  });
}
