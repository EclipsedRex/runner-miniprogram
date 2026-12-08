#!/usr/bin/env node
/**
 * GitHub API 助手
 *
 * 用法：
 *   node scripts/github-api.js GET /repos/EclipsedRex/runner-miniprogram
 *   node scripts/github-api.js POST /repos/EclipsedRex/runner-miniprogram/issues --data '{"title":"..."}'
 *
 * token 从 %USERPROFILE%\.config\runner-github\token 读取，也可用 GITHUB_TOKEN 环境变量覆盖。
 * 脚本不会输出 token。
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

function readToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  const file = path.join(os.homedir(), '.config', 'runner-github', 'token');
  try {
    return fs.readFileSync(file, 'utf8').trim();
  } catch (e) {
    throw new Error(`未找到 GitHub token：${file}\n请先完成持久凭证配置。`);
  }
}

function parseArgs(argv) {
  const args = { method: 'GET', endpoint: '', data: null };
  let index = 0;
  if (argv[0] && /^(GET|POST|PUT|PATCH|DELETE)$/i.test(argv[0])) {
    args.method = argv[0].toUpperCase();
    index = 1;
  }
  args.endpoint = argv[index] || '';
  for (index += 1; index < argv.length; index += 1) {
    if (argv[index] === '--data' || argv[index] === '-d') {
      args.data = argv[index + 1];
      index += 1;
    }
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.endpoint) {
    console.error('用法：node scripts/github-api.js <GET|POST|PUT|PATCH|DELETE> <endpoint> [--data JSON]');
    process.exit(1);
  }
  const url = args.endpoint.startsWith('http')
    ? args.endpoint
    : `https://api.github.com${args.endpoint.startsWith('/') ? '' : '/'}${args.endpoint}`;

  const headers = {
    Authorization: `Bearer ${readToken()}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'runner-github-api',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  let body;
  if (args.data) {
    headers['Content-Type'] = 'application/json';
    body = args.data;
  }

  const res = await fetch(url, { method: args.method, headers, body });
  const text = await res.text();
  let output = text;
  try {
    output = JSON.stringify(JSON.parse(text), null, 2);
  } catch (e) {
    /* 非 JSON 原样输出 */
  }
  console.log(output || `{} (HTTP ${res.status})`);
  if (!res.ok) process.exit(1);
}

main().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
