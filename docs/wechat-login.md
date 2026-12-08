# 微信授权登录接入说明

本项目已内置完整的微信授权登录：**无需后端即可直接体验**（mock 模式），也支持**一键切换到真实微信登录**（Node 示例后端已附带）。

---

## 一、实现效果

- 个人中心、订单页未登录时展示登录入口，不会白屏
- 点击「微信一键登录」→ `wx.login` 获取 code → 换取登录态
- 首次登录引导**授权微信头像 + 昵称**（使用官方现行方案 `chooseAvatar` + `input type="nickname"`）
- 登录态本地持久化，7 天有效，重启小程序自动恢复
- 发布任务、接单、取消、确认完成、拨打电话等操作前统一校验登录
- 支持编辑头像昵称、退出登录
- 登录前必须勾选《用户服务协议》《隐私政策》
- 头像同步展示在任务大厅、任务详情、订单列表

---

## 二、快速体验（mock 模式，默认）

无需任何配置，直接用微信开发者工具打开项目：

1. 编译运行，进入「我的」或「订单」页，点击登录入口
2. 勾选协议 → 点击绿色「微信一键登录」
3. 选择微信头像、填写昵称 → 保存并进入
4. 返回首页可以发布任务、接单；「我的」页可以编辑资料、退出登录

mock 模式下：

- `wx.login` 仍会真实调用，但 code 不发给后端
- 首次登录会在本地生成一个稳定的模拟 `openid`，同一台设备重复登录是同一个人
- 头像保存到小程序本地文件目录（`wx.getFileSystemManager().saveFile`），重启不丢失
- 所有任务数据仍然在本地存储中，与原有演示数据完全兼容

> 想重新体验首次登录：微信开发者工具「清缓存 → 清除全部缓存」，或在「我的」页退出登录。

---

## 三、登录流程

```
用户点击登录
  └─ 勾选协议
      └─ wx.login() → code
          ├─ mock 模式：本地生成 openid + token + 用户信息（delay 模拟网络）
          └─ 真实模式：POST /auth/login { code }
                └─ 后端 jscode2session → openid / session_key
                    └─ 后端签发 token，返回 { token, expireAt, user }
      └─ 用户授权头像昵称（chooseAvatar / nickname input）
          └─ POST /auth/profile { nickname, avatar }（真实模式）
              └─ 写入本地登录态 → 通知页面刷新
```

关键点：

- **AppSecret 绝不能放在小程序代码里**，只能放在后端换 `openid`
- `session_key` 只留在服务端，不下发给小程序
- 登录态使用自有 token（`Authorization: Bearer <token>`），不直接暴露 `openid` 作为凭证
- 头像昵称采用官方推荐方案，不使用已废弃的 `wx.getUserProfile` / `wx.getUserInfo`

---

## 四、代码结构

| 文件 | 作用 |
| --- | --- |
| `config/index.js` | `useMock`、`apiBaseUrl`、登录有效期、存储 key |
| `utils/auth.js` | 登录态单例：恢复、读取、更新、退出、过期清理 |
| `utils/request.js` | 统一请求封装：拼接域名、携带 token、处理 401 与业务 code |
| `utils/authGuard.js` | 页面级登录守卫 `ensureLogin(this)` |
| `utils/file.js` | 头像临时文件持久化与清理 |
| `services/user/auth.js` | 登录、更新资料、退出、头像上传 |
| `services/user/fetchProfile.js` | 个人中心数据（登录后） |
| `components/login-sheet/*` | 登录授权弹窗（登录 + 完善资料 + 编辑资料） |
| `pages/agreement/*` | 用户服务协议 / 隐私政策 |
| [runner-server](https://github.com/EclipsedRex/runner-server) | 独立仓库：零依赖 Node 示例后端 |

页面接入方式：

```js
// 1. wxml 中放登录弹窗（全局组件，已注册在 app.json）
<login-sheet id="login-sheet" bind:success="onLoginSuccess" />

// 2. js 中操作前校验
import { ensureLogin } from '../../utils/authGuard';

onAccept() {
  if (!ensureLogin(this)) return; // 未登录会自动弹出登录框
  // ...业务逻辑
}
```

---

## 五、切换到真实微信登录

### 1. 修改配置

编辑 `config/index.js`：

```js
export const config = {
  useMock: false,
  apiBaseUrl: 'http://localhost:3000', // 换成你的后端地址
  authExpire: 7 * 24 * 60 * 60 * 1000,
};
```

> 当前 `useMock` 只控制登录模块。任务数据仍来自本地 mock，接入真实任务接口时在 `services/task/` 中替换 fetch 实现即可，页面层不需要改。

### 2. 启动示例后端（可选，本地联调）

后端代码在独立仓库 [runner-server](https://github.com/EclipsedRex/runner-server)，零依赖：

```bash
git clone https://github.com/EclipsedRex/runner-server.git
cd runner-server

# 无 AppSecret 时用假登录，先跑通前后端链路
npm start
```

Windows PowerShell：

```powershell
$env:DEV_FAKE_LOGIN='1'; npm start
```

真实微信登录：

```bash
# PowerShell
$env:APPID='wx你的AppID'; $env:APPSECRET='你的AppSecret'; npm start
```

如果使用自己的后端，按下一节的接口契约实现即可。

### 3. 开发者工具设置

「详情 → 本地设置」勾选：

- 不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书

真机调试时，`apiBaseUrl` 必须是已备案的 **HTTPS 域名**，并在小程序后台「开发管理 → 开发设置 → 服务器域名」中配置为 request 合法域名。`localhost` 只能在本机开发者工具中使用。

### 4. 接口契约

所有响应统一为：

```json
{ "code": 0, "message": "ok", "data": {} }
```

`code !== 0` 会被前端当作失败，`401` 会清除本地登录态。

#### POST /auth/login

请求：

```json
{ "code": "wx.login 返回的 code" }
```

响应 `data`：

```json
{
  "token": "服务端签发的登录令牌",
  "expireAt": 1796651236705,
  "openid": "oXXXX",
  "user": {
    "id": "u_123",
    "nickname": "跑腿用户B973",
    "avatar": "",
    "phone": "",
    "credit": 100,
    "intro": "",
    "profileCompleted": false
  }
}
```

后端逻辑：

1. 用 `code` 调 `https://api.weixin.qq.com/sns/jscode2session`
2. 拿到 `openid`、`session_key`（`session_key` 不下发）
3. 按 `openid` 查询或创建用户
4. 生成 token（建议随机 32 字节以上），服务端保存 token → userId + 过期时间
5. 返回 token 与用户信息

#### GET /auth/profile

请求头：`Authorization: Bearer <token>`

响应：`{ "user": { ... } }`

#### POST /auth/profile

请求头：`Authorization: Bearer <token>`

请求：

```json
{ "nickname": "张三", "avatar": "https://cdn.example.com/avatar/xxx.png" }
```

响应：`{ "user": { ... } }`

#### POST /auth/avatar

`multipart/form-data`，字段名 `file`，请求头带 token。

响应：`{ "url": "https://cdn.example.com/avatar/xxx.png" }`

前端在真实模式下会先把本地头像上传到这里，再把返回的 URL 提交给 `/auth/profile`。

#### POST /auth/logout

请求头带 token，服务端删除该 token。前端无论成功失败都会清除本地登录态。

### 5. 数据表建议

```sql
CREATE TABLE users (
  id            VARCHAR(32)  PRIMARY KEY,
  openid        VARCHAR(64)  NOT NULL UNIQUE,
  nickname      VARCHAR(32)  NOT NULL DEFAULT '',
  avatar        VARCHAR(512) NOT NULL DEFAULT '',
  phone         VARCHAR(20)  NOT NULL DEFAULT '',
  credit        INT          NOT NULL DEFAULT 100,
  intro         VARCHAR(255) NOT NULL DEFAULT '',
  profile_completed TINYINT  NOT NULL DEFAULT 0,
  created_at    BIGINT       NOT NULL,
  updated_at    BIGINT       NOT NULL
);
```

登录令牌建议存 Redis：`auth:token:<token>` → `userId`，并设置 TTL。

---

## 六、微信平台注意事项

1. **`wx.getUserProfile` 已不再返回真实头像昵称**，本项目使用官方现行方案：
   - `<button open-type="chooseAvatar">` 选择头像
   - `<input type="nickname">` 填写昵称
   - 最低基础库要求 2.21.2，本项目 `libVersion` 为 3.13.0，满足要求
2. **手机号快速验证**（`getPhoneNumber`）需要小程序完成企业主体认证，且按次付费，不属于基础登录能力，本项目未接入；发布任务时仍由用户手动填写联系电话。
3. **隐私保护指引**：在小程序后台「设置 → 服务内容声明 → 用户隐私保护指引」中勾选需要收集的信息（头像、昵称、位置等）。`chooseLocation` 已在 `app.json` 中声明 `requiredPrivateInfos`。
4. **AppSecret 泄露风险**：只能配置在服务端环境变量中，不要写入小程序代码、不要提交到仓库。
5. **code 有效期**：5 分钟且只能使用一次，后端换取失败应返回明确错误，前端提示重新登录。
6. **登录态安全**：token 建议设置 7 天过期并支持续期；敏感接口必须服务端校验 token，不能只依赖前端隐藏按钮。

---

## 七、测试清单

- [ ] 未登录访问「我的」显示登录卡片
- [ ] 未登录访问「订单」显示登录提示
- [ ] 未登录点击「发布任务」弹出登录框，登录后自动继续发布
- [ ] 未登录点击任务详情「立即接单」弹出登录框
- [ ] 首次登录出现头像昵称完善页，可保存或跳过
- [ ] 头像昵称保存后，个人中心、任务卡片、任务详情同步显示
- [ ] 重启小程序后登录态仍有效
- [ ] 「编辑头像昵称」可以修改并即时生效
- [ ] 退出登录后回到未登录状态，任务操作重新要求登录
- [ ] 真实模式下把 token 改成非法值，接口返回 401 后前端回到未登录状态

---

## 八、常见问题

**Q：登录后昵称还是「跑腿用户XXXX」，没有拿到微信昵称？**

A：微信不再允许静默获取昵称，必须用户在 `input type="nickname"` 中确认选择。这是平台限制，不是实现问题。

**Q：开发者工具里选择头像没反应？**

A：确认基础库版本 ≥ 2.21.2，并在真机或新版开发者工具中测试；`chooseAvatar` 在部分老版本模拟器中不可用。

**Q：真实模式报「请求域名未配置」？**

A：到小程序后台配置 request 合法域名，或开发阶段勾选「不校验合法域名」。真机不能用 `localhost`。

**Q：mock 模式的数据会上传吗？**

A：不会。mock 模式完全本地运行，不会发起任何登录网络请求（`wx.login` 除外）。

**Q：上线前还要做什么？**

A：接入真实任务接口、把 token 校验做到服务端、补充用户隐私保护指引、配置 HTTPS 域名、对昵称做内容安全检测（`msgSecCheck`）。
