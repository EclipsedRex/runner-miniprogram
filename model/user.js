/**
 * 用户数据源（mock）
 * 当前登录用户固定为 ME，其他用户为平台种子用户。
 * 登录后昵称、头像等资料以登录态中的 user 为准。
 */
import { getUser } from '../utils/auth';

export const ME = {
  id: 'me',
  nickname: '我',
  avatar: '',
  phone: '13800138000',
  credit: 98,
  intro: '认真跑腿，使命必达',
};

export const USERS = [
  { id: 'u1', nickname: '李同学', avatar: '', phone: '13800000001', credit: 100, intro: '在校大学生，顺路接单' },
  { id: 'u2', nickname: '王先生', avatar: '', phone: '13800000002', credit: 96, intro: '熟悉周边路线' },
  { id: 'u3', nickname: '赵女士', avatar: '', phone: '13800000003', credit: 99, intro: '细心可靠' },
  { id: 'u4', nickname: '陈同学', avatar: '', phone: '13800000004', credit: 95, intro: '时间灵活' },
];

/** 当前用户的完整资料（基础资料 + 登录后修改的头像昵称） */
export function getMe() {
  const authUser = getUser();
  if (!authUser) return { ...ME };
  return {
    ...ME,
    ...authUser,
    id: authUser.id || ME.id,
    nickname: authUser.nickname || ME.nickname,
  };
}

/** 根据 id 查找用户，找不到返回 null */
export function findUser(id) {
  if (!id) return null;
  const authUser = getUser();
  if (authUser && authUser.id === id) return getMe();
  if (id === ME.id) return getMe();
  return USERS.find((u) => u.id === id) || null;
}

/** 获取用户昵称首字，用于文本头像 */
export function avatarText(user) {
  if (!user) return '';
  return (user.nickname || '?').charAt(0);
}

/** 头像背景色，根据 id 稳定取色 */
const AVATAR_COLORS = ['#FA550F', '#0052D9', '#00A870', '#ED7B2F', '#7C4DFF', '#009688'];
export function avatarColor(id) {
  if (!id) return '#cccccc';
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}
