export const config = {
  /** 是否使用 mock 代替 api 返回（当前作用于登录模块） */
  useMock: true,
  /**
   * 真实后端接口地址（useMock 为 false 时生效）。
   * 例如：https://api.your-domain.com
   * 开发阶段可用 http://localhost:3000，并在开发者工具中勾选「不校验合法域名」。
   */
  apiBaseUrl: 'http://localhost:3000',
  /** 登录态本地兜底有效期（毫秒），后端返回 expireAt 时以后端为准 */
  authExpire: 7 * 24 * 60 * 60 * 1000,
};

/** 登录态本地存储 key */
export const AUTH_STORAGE_KEY = 'errand_auth_v1';
/** mock 模式下模拟的 openid 存储 key */
export const MOCK_OPENID_KEY = 'errand_mock_openid_v1';
/** mock 模式下保存的头像昵称，用于退出后重新登录时恢复 */
export const MOCK_PROFILE_KEY = 'errand_mock_profile_v1';

export const cdnBase = '';

/** 跑腿任务类型 */
export const TASK_TYPES = [
  { key: 'pickup', label: '代取', desc: '代取快递、外卖、文件等', icon: 'undertake-delivery', color: '#0052D9' },
  { key: 'delivery', label: '代送', desc: '代送物品、文件到指定地点', icon: 'send', color: '#00A870' },
  { key: 'errand', label: '代办', desc: '代办事务、排队、买药等', icon: 'task', color: '#ED7B2F' },
];

/** 任务状态 */
export const TASK_STATUS = {
  pending: { label: '待接单', color: '#ED7B2F' },
  accepted: { label: '待取件', color: '#0052D9' },
  delivering: { label: '配送中', color: '#0052D9' },
  waiting: { label: '待确认', color: '#00A870' },
  finished: { label: '已完成', color: '#999999' },
  cancelled: { label: '已取消', color: '#BBBBBB' },
};

/** 状态流转顺序（用于时间线展示） */
export const STATUS_FLOW = ['pending', 'accepted', 'delivering', 'waiting', 'finished'];

/** 物品重量选项 */
export const WEIGHT_OPTIONS = ['1kg 以内', '1-5kg', '5-10kg', '10kg 以上'];

/** 期望送达时间选项 */
export const EXPECT_TIME_OPTIONS = ['尽快送达', '1 小时内', '2 小时内', '半天内', '今天内'];

/** 赏金快捷选项（元） */
export const REWARD_PRESETS = [5, 8, 10, 15, 20];
