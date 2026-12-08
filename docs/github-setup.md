# GitHub 持久推送配置

本机已配置**全局** GitHub 持久凭证：只要是 `https://github.com/EclipsedRex/` 名下的仓库，
在任何项目文件夹里直接 `git push` 即可，**不再需要浏览器登录或设备授权**。

## 配置位置

| 内容 | 路径 |
| --- | --- |
| 长期 token | `C:\Users\16528\.config\runner-github\token` |
| Git 认证头 | `C:\Users\16528\.config\runner-github\github.inc` |
| 全局 Git 配置 | `C:\Users\16528\.gitconfig`（include 上面的 `github.inc`） |
| 全局 API 助手 | `C:\Users\16528\.config\runner-github\github-api.js` |
| 前端仓库 | `C:\Users\16528\Desktop\ruanjiangongcheng\runner` |
| 后端仓库 | `C:\Users\16528\Desktop\ruanjiangongcheng\runner\server` |

全局配置只对 `https://github.com/EclipsedRex/` 生效：

```text
[http "https://github.com/EclipsedRex/"]
    extraHeader = AUTHORIZATION: basic <token>
```

其他账号或组织名下的仓库不会自动携带这个 token，不会互相干扰。
同时全局设置了 `http.sslBackend = openssl`，避免当前环境下 Git 使用 Schannel 时报 TLS 错误。

## 日常使用

```powershell
# 前端
cd C:\Users\16528\Desktop\ruanjiangongcheng\runner
git add .
git commit -m "修改说明"
git push

# 后端
cd C:\Users\16528\Desktop\ruanjiangongcheng\runner\server
git add .
git commit -m "修改说明"
git push
```

不需要输入用户名、密码或验证码。

## 在其他项目文件夹使用

只要仓库的远程地址是 `https://github.com/EclipsedRex/...`，不需要任何额外配置：

```powershell
cd D:\your-other-project
git remote -v                 # 确认 remote 是 https://github.com/EclipsedRex/...
git push
```

新项目直接 `git clone` 或 `git init` + `git remote add origin https://github.com/EclipsedRex/xxx.git` 即可。

## GitHub API

任意目录都可以调用用户级助手：

```powershell
# 查看当前账号
node "$env:USERPROFILE\.config\runner-github\github-api.js" GET /user

# 查看仓库
node "$env:USERPROFILE\.config\runner-github\github-api.js" GET /repos/EclipsedRex/runner-miniprogram

# 创建 issue（示例）
node "$env:USERPROFILE\.config\runner-github\github-api.js" POST /repos/EclipsedRex/runner-miniprogram/issues --data '{\"title\":\"测试\"}'
```

项目内也保留了一份 [scripts/github-api.js](../scripts/github-api.js)，两者功能相同。脚本不会打印 token。

## Token 信息

- 账号：`EclipsedRex`
- 类型：GitHub CLI OAuth token（设备授权）
- 权限：`public_repo`、`read:org`
- 有效期：不过期（直到手动撤销）
- 作用范围：**公开仓库**，不能访问私有仓库

撤销授权：<https://github.com/settings/applications> → GitHub CLI → Revoke。

撤销或 token 失效后，`git push` 会返回 401，需要重新配置一次。

## 安全注意事项

- token 位于当前 Windows 用户目录，已限制为仅当前用户可读写；不要发给别人
- 不要分享 `%USERPROFILE%\.config\runner-github` 目录，里面包含 token
- 如果更换电脑或重装系统，需要重新做一次授权配置
- 当前 token 只用于公开仓库；如果以后要操作私有仓库，需要重新授权并扩大权限
- 全局配置只匹配 `EclipsedRex` 名下的 HTTPS 仓库；如果 remote 使用 SSH 或其他账号，不会自动认证
