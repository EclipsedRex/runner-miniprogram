import { delay } from '../_utils/delay';
import { getAllTasks } from '../../model/store';
import { getMe } from '../../model/user';
import { assertLoggedIn } from '../../utils/auth';

/** 获取个人中心数据：基本信息 + 发布/接单/完成统计 */
export function fetchProfile() {
  return delay(150).then(() => {
    const session = assertLoggedIn();
    const me = getMe();
    const uid = session.user.id;
    const tasks = getAllTasks();
    const publishedCount = tasks.filter((t) => t.publisherId === uid).length;
    const acceptedCount = tasks.filter((t) => t.takerId === uid).length;
    const finishedCount = tasks.filter(
      (t) => (t.publisherId === uid || t.takerId === uid) && t.status === 'finished',
    ).length;
    return { ...me, publishedCount, acceptedCount, finishedCount };
  });
}
