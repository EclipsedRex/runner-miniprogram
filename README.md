<p align="center">
  <a href="https://tdesign.tencent.com/" target="_blank">
    <img alt="TDesign Logo" width="200" src="https://tdesign.gtimg.com/site/TDesign.png">
  </a>
</p>

# 跑腿小程序

基于 [TDesign 微信小程序组件库](https://github.com/Tencent/tdesign-miniprogram) 与原生小程序技术栈实现的跑腿任务小程序，支持代取、代送、代办任务的发布、接单与履约流程。

## :link: 仓库地址

| 端 | 仓库 |
| --- | --- |
| 小程序前端 | <https://github.com/EclipsedRex/runner-miniprogram> |
| 登录后端 | <https://github.com/EclipsedRex/runner-server> |

前后端分仓维护：本仓库只包含小程序前端，登录示例后端在 `runner-server` 仓库。

> 本机已配置**全局** GitHub 持久凭证：`EclipsedRex` 名下的仓库在任何项目文件夹直接 `git push` 即可，无需再次登录；GitHub API 可用 `node scripts/github-api.js`。详见 [docs/github-setup.md](docs/github-setup.md)。

## :sparkles: 功能

- **任务大厅**：按任务类型筛选，展示待接单任务
- **发布任务**：填写地址、联系人、赏金、时效等信息，支持地图选点
- **我的订单**：以发布者 / 接单者两种视角查看任务，按状态筛选
- **任务详情**：完整任务进度时间线，接单、取件、送达、确认完成与评价
- **个人中心**：信用分、任务统计、演示数据重置
- **微信授权登录**：登录 / 完善头像昵称 / 编辑资料 / 退出登录，见下文

## :key: 微信授权登录

项目已内置完整的微信授权登录能力，开箱即用：

- 个人中心、订单页登录入口；发布任务、接单、取消、确认、拨打电话前统一登录校验
- 官方现行头像昵称授权方案（`chooseAvatar` + `input type="nickname"`），未使用已废弃的 `getUserProfile`
- 登录态本地持久化、7 天过期、自动恢复；支持编辑头像昵称、退出登录
- 登录前必须勾选《用户服务协议》《隐私政策》，并提供独立协议页面
- 默认 **mock 模式**：无需后端、无需 AppSecret 即可完整演示
- 配套**零依赖 Node 示例后端**（独立仓库）：修改 `config/index.js` 中 `useMock = false` 即可切换真实微信登录

详细接入步骤、接口契约与测试清单见 **[docs/wechat-login.md](docs/wechat-login.md)**。

## :open_file_folder: 目录结构

```
|-- app.js / app.json / app.wxss
|-- pages
|   |-- home              任务大厅
|   |-- publish           发布任务
|   |-- orders            我的订单
|   |-- profile           个人中心
|   |-- task/detail       任务详情（分包）
|   |-- agreement         用户协议 / 隐私政策
|-- components
|   |-- login-sheet       登录授权弹窗
|   |-- task-card         任务卡片
|   |-- load-more         列表加载状态
|   |-- loading-content   加载中
|   |-- webp-image        WebP 图片
|-- services              业务请求层（登录、任务）
|-- model                 mock 数据与本地数据仓库
|-- utils                 登录态、请求、文件、工具函数
|-- config                全局配置（useMock、接口地址、任务枚举）
|-- docs                  登录接入文档
```

> 登录示例后端在独立仓库 [runner-server](https://github.com/EclipsedRex/runner-server)，不包含在本仓库中。

## :hammer: 运行

1. `npm install`
2. 微信开发者工具导入项目根目录
3. 开发者工具菜单「工具 → 构建 npm」
4. 编译运行

最低基础库版本 `^2.21.2`（`chooseAvatar` / `nickname` 输入所需），项目当前使用 3.13.0+。

## :computer: 启动示例登录后端（可选）

后端代码在独立仓库，先克隆：

```bash
git clone https://github.com/EclipsedRex/runner-server.git
cd runner-server
npm start
```

```bash
# 默认开发模式，无需 AppID / AppSecret
# 真实微信登录（PowerShell）：
$env:APPID='wx...'; $env:APPSECRET='...'; npm start
```

然后将 `config/index.js` 的 `useMock` 改为 `false`，`apiBaseUrl` 指向该服务。开发者工具需勾选「不校验合法域名」。详见 [runner-server 仓库](https://github.com/EclipsedRex/runner-server)。

## :memo: 数据说明

- 默认 `config.useMock = true`，任务数据保存在本地 Storage，首次运行写入演示种子数据
- 登录 mock 模式同样本地运行，仅调用 `wx.login` 获取 code，不会上传任何信息
- `useMock = false` 当前只切换登录接口；接入真实任务 API 时，在 `services/task/` 中替换 fetch 函数即可，页面层无需改动

## :art: 代码风格

- ESLint + Prettier
- 2 空格缩进、单引号、ES Module

## :page_with_curl: 开源协议

TDesign 遵循 [MIT 协议](https://github.com/Tencent/tdesign-miniprogram/LICENSE)。
