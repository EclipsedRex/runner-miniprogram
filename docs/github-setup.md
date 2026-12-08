# GitHub 持久推送配置

本机已配置 GitHub 持久凭证，项目内直接 `git push` 即可，**不再需要浏览器登录或设备授权**。

## 配置位置

| 内容 | 路径 |
| --- | --- |
| 长期 token | `C:\Users\16528\.config\runner-github\token` |
| Git 认证头 | `C:\Users\16528\.config\runner-github\github.inc` |
| 前端仓库 | `C:\Users\16528\Desktop\ruanjiangongcheng\runner` |
| 后端仓库 | `C:\Users\16528\Desktop\ruanjiangongcheng\runner\server` |

两个仓库的 `.git/config` 都通过 `include.path` 引用了 `github.inc`，因此推送时会自动带上
`Authorization` 请求头，不会写入项目文件，也不会出现在提交记录里。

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

## GitHub API

仓库内提供了 `scripts/github-api.js`，读取本机 token 调用 GitHub API：

```powershell
# 查看仓库
node scripts/github-api.js GET /repos/EclipsedRex/runner-miniprogram

# 创建 issue（示例）
node scripts/github-api.js POST /repos/EclipsedRex/runner-miniprogram/issues --data '{\"title\":\"测试\"}'

# 查看当前账号
node scripts/github-api.js GET /user
```

脚本不会打印 token。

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
- 不要把 `.git` 目录打包给他人，`.git/config` 包含认证配置引用
- 如果更换电脑或重装系统，需要重新做一次授权配置
- 当前 token 只用于公开仓库；如果以后要操作私有仓库，需要重新授权并扩大权限
