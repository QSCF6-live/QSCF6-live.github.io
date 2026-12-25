#!/usr/bin/env node
/**
 * 跨平台发布脚本（Windows / macOS 通用，无第三方依赖）
 *
 *   node release.js <X.Y.Z> [--dmg 文件] [--zip 文件] [--exe 文件]
 *                   [--suffix "一句话亮点"] [--changelog 路径]
 *                   [--site-only] [--no-push] [--no-verify]
 *
 * 更新说明的唯一来源是仓库根目录的 CHANGELOG.md：
 *   - GitHub Release 的正文 = CHANGELOG 里该版本那一节全文
 *   - 官网「更新日志」弹窗 = 同一节的条目
 *   - README「最近更新」markers 块 = 同一节降一级标题的渲染
 *   - version.json 的 notes = --suffix
 *
 * 凭据读取顺序：环境变量 GITHUB_TOKEN → ~/.dsh/github.json → git credential fill
 */
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');

const DIR = __dirname;
const SITE = 'https://qscf6-live.github.io/';
const REPO = 'QSCF6-live/QSCF6-live.github.io';
const MAIN_BRANCH = 'main';

function fail(msg) {
  console.error('✗ ' + msg);
  process.exit(1);
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
function todayShanghai() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}
function escRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 公开 zip 资产不得夹带 .env（凭据文件）；.env.example 允许
function checkZipNoEnv(zipPath) {
  const r = spawnSync('unzip', ['-Z1', zipPath], { encoding: 'utf8', timeout: 60000 });
  if (r.status !== 0 || !r.stdout) {
    if (process.platform === 'win32') {
      // Windows 上遇到没有 unzip 的环境：用 Python 读 zip 目录兜底
      const py = spawnSync('python', ['-c',
        'import sys,zipfile;print("\\n".join(zipfile.ZipFile(sys.argv[1]).namelist()))', zipPath], { encoding: 'utf8', timeout: 60000 });
      if (py.status !== 0 || !py.stdout) fail('无法读取 zip 目录以检查 .env: ' + zipPath);
      return checkEnvLines(py.stdout.split(/\r?\n/), zipPath);
    }
    fail('无法读取 zip 目录以检查 .env: ' + zipPath);
  }
  return checkEnvLines(r.stdout.split(/\r?\n/), zipPath);
}
function checkEnvLines(names, zipPath) {
  const bad = names.filter((n) => /(^|\/)\.env$/.test(n));
  if (bad.length) fail('安全红线：' + path.basename(zipPath) + ' 里夹带了 ' + bad.join(', ') + '（公开产物不得包含 .env）');
  console.log('✓ 安全扫描通过：' + path.basename(zipPath) + ' 不含 .env');
}

// ---------------------------------------------------------------- args
const argv = process.argv.slice(2);
const opts = { ver: '', dmg: '', zip: '', exe: '', ocrExt: '', suffix: '', changelog: '', siteOnly: false, noPush: false, noVerify: false };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const next = () => {
    if (i + 1 >= argv.length) fail('参数 ' + a + ' 后面缺少值');
    return argv[++i];
  };
  switch (a) {
    case '--dmg': opts.dmg = next(); break;
    case '--zip': opts.zip = next(); break;
    case '--exe': opts.exe = next(); break;
    case '--ocr-ext': opts.ocrExt = next(); break;
    case '--suffix': opts.suffix = next(); break;
    case '--changelog': opts.changelog = next(); break;
    case '--site-only':
    case '--skip-upload': opts.siteOnly = true; break;
    case '--no-push': opts.noPush = true; break;
    case '--no-verify': opts.noVerify = true; break;
    case '-h':
    case '--help':
      console.log('用法: node release.js <X.Y.Z> [--dmg 文件] [--zip 文件] [--exe 文件] [--ocr-ext 文件] [--suffix "一句话亮点"] [--changelog 路径] [--site-only] [--no-push] [--no-verify]');
      process.exit(0);
      break;
    default:
      if (a.startsWith('-')) fail('未知参数: ' + a);
      if (!opts.ver) opts.ver = a;
      else fail('多余的位置参数: ' + a);
  }
}
const VER = opts.ver.replace(/^v/, '');
if (!/^\d+\.\d+\.\d+$/.test(VER)) fail('版本号形如 1.2.3，例如: node release.js 1.5.3');
const VER_RE = escRe(VER);
const SUFFIX = opts.suffix || '';

// 只要提供了资产文件就必须真实存在
const assetFiles = {};
for (const k of ['dmg', 'zip', 'exe', 'ocrExt']) {
  if (opts[k]) {
    const p = path.resolve(opts[k]);
    if (!fs.existsSync(p)) fail('找不到资产文件 (' + k + '): ' + p);
    assetFiles[k] = { path: p, name: '' };
  }
}
assetFiles.dmg && (assetFiles.dmg.name = 'BOSS.' + VER + '-universal.dmg');
assetFiles.zip && (assetFiles.zip.name = 'BOSS.' + VER + '-universal-mac.zip');
assetFiles.exe && (assetFiles.exe.name = 'BOSS.' + VER + '-win64.exe');
assetFiles.ocrExt && (assetFiles.ocrExt.name = path.basename(assetFiles.ocrExt.path));

// ---------------------------------------------------------------- changelog
function findChangelog() {
  if (opts.changelog) {
    const p = path.resolve(opts.changelog);
    if (!fs.existsSync(p)) fail('找不到 CHANGELOG: ' + p);
    return p;
  }
  const cands = [path.join(DIR, 'CHANGELOG.md'), path.join(DIR, '..', '..', 'CHANGELOG.md')];
  for (const p of cands) if (fs.existsSync(p)) return p;
  fail('找不到 CHANGELOG.md（可用 --changelog 指定）');
}
const CL_PATH = findChangelog();
const CL_FULL = fs.readFileSync(CL_PATH, 'utf8').replace(/\r\n/g, '\n');
const CL_HEAD_RE = new RegExp('^## v' + VER_RE + '\\b');
const clLines = CL_FULL.split('\n');
let clStart = clLines.findIndex((l) => CL_HEAD_RE.test(l));
if (clStart < 0) fail('CHANGELOG.md 里没有 v' + VER + ' 这一节——先写更新说明再发版（节标题形如 "## v' + VER + ' — 2026-12-19"）');
let clEnd = clLines.length;
for (let i = clStart + 1; i < clLines.length; i++) {
  if (/^## /.test(clLines[i])) { clEnd = i; break; }
}
const CL_SECTION = clLines.slice(clStart, clEnd).join('\n').trim();
if (!CL_SECTION) fail('CHANGELOG v' + VER + ' 一节是空的');

// 解析条目：分组标题（### xxx）与 bullet（- xxx）
const items = [];
let group = '';
for (const raw of clLines.slice(clStart + 1, clEnd)) {
  const l = raw.trim();
  const g = /^###?\s+(.+)$/.exec(l);
  if (g) {
    // 仅把真正的分组标题（新增/修复/调整/移除…）当分组
    group = g[1].replace(/\*\*/g, '').trim();
    continue;
  }
  const b = /^[-*]\s+(.+)$/.exec(l);
  if (b) items.push({ group, text: b[1].trim() });
}
function inlineMd(s) {
  return escHtml(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}
function demote(section) {
  // 只把 2/3 级标题各降一级（单次扫描，避免把刚加上的 # 再降一次）
  return section.replace(/^(#{2,3}) /gm, (m, hashes, offset, str) => '#' + hashes + ' ');
}

// ---------------------------------------------------------------- token + api
function resolveToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  const f = path.join(os.homedir(), '.dsh', 'github.json');
  if (fs.existsSync(f)) {
    try {
      const j = JSON.parse(fs.readFileSync(f, 'utf8'));
      if (j.token) return String(j.token).trim();
    } catch (_) { /* ignore */ }
  }
  const r = spawnSync('git', ['credential', 'fill'], {
    input: 'protocol=https\nhost=github.com\n\n',
    encoding: 'utf8',
    timeout: 20000,
  });
  const m = /^password=(.+)$/m.exec((r && r.stdout) || '');
  if (m && m[1].trim()) return m[1].trim();
  fail('找不到 GitHub token。请设置环境变量 GITHUB_TOKEN，或写入 ~/.dsh/github.json 的 token，或先 git 登录 GitHub。');
}

let TOKEN = '';
async function api(method, url, { json, raw, headers } = {}) {
  const h = Object.assign({
    Authorization: 'Bearer ' + TOKEN,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'boss-release',
    'X-GitHub-Api-Version': '2022-11-28',
  }, headers || {});
  const init = { method, headers: h };
  if (json !== undefined) {
    h['Content-Type'] = 'application/json';
    init.body = JSON.stringify(json);
  }
  if (raw !== undefined) init.body = raw;
  // 网络抖动重试（fetch failed / 超时 / 5xx）；4xx 不重试
  let res = null, text = '', lastErr = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const sig = raw !== undefined ? AbortSignal.timeout(15 * 60 * 1000) : AbortSignal.timeout(60 * 1000);
      res = await fetch(url, Object.assign({}, init, { signal: sig }));
      text = await res.text();
      if (res.status >= 500 && attempt < 4) {
        lastErr = new Error('HTTP ' + res.status);
        console.log('  · 上传/请求临时失败（' + res.status + '），' + (attempt * 3) + 's 后重试…');
        await sleep(attempt * 3000);
        continue;
      }
      break;
    } catch (e) {
      lastErr = e;
      if (attempt >= 4) break;
      console.log('  · 网络失败（' + String((e && e.message) || e).slice(0, 80) + '），' + (attempt * 3) + 's 后重试…');
      await sleep(attempt * 3000);
    }
  }
  if (!res) throw new Error('GitHub API ' + method + ' 请求失败: ' + String((lastErr && lastErr.message) || lastErr).slice(0, 200));
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  if (res.status >= 400) {
    const err = new Error('GitHub API ' + method + ' ' + url + ' → ' + res.status + ': ' + String(typeof data === 'string' ? data : JSON.stringify(data)).slice(0, 600));
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function formatSizeMB(bytes) {
  return Math.round(bytes / 1024 / 1024) + ' MB';
}
function maskToken(s) {
  return TOKEN ? s.split(TOKEN).join('***') : s;
}
function git(args, { allowFail = false } = {}) {
  const r = spawnSync('git', ['-C', DIR, ...args], { encoding: 'utf8', timeout: 180000 });
  const out = maskToken(((r.stdout || '') + (r.stderr || '')).trim());
  if (r.status !== 0 && !allowFail) fail('git ' + args[0] + ' 失败: ' + out.slice(0, 800));
  return { ok: r.status === 0, out, stderr: maskToken((r.stderr || '').trim()) };
}

// ---------------------------------------------------------------- release assets
async function ensureRelease() {
  const tag = 'v' + VER;
  const title = 'v' + VER + (SUFFIX ? ' · ' + SUFFIX : '');
  let rel = null;
  try {
    rel = await api('GET', 'https://api.github.com/repos/' + REPO + '/releases/tags/' + tag);
  } catch (e) {
    if (e.status !== 404) throw e;
  }
  if (!rel) {
    rel = await api('POST', 'https://api.github.com/repos/' + REPO + '/releases', {
      json: { tag_name: tag, target_commitish: MAIN_BRANCH, name: title, body: CL_SECTION, draft: false, prerelease: false },
    });
    console.log('✓ 新建 Release ' + tag + ' (' + rel.html_url + ')');
  } else {
    rel = await api('PATCH', 'https://api.github.com/repos/' + REPO + '/releases/' + rel.id, {
      json: { name: title, body: CL_SECTION },
    });
    console.log('✓ 复用并更新 Release 说明 ' + tag);
  }
  return rel;
}

async function uploadAsset(rel, file) {
  const buf = fs.readFileSync(file.path);
  const listAssets = () => api('GET', 'https://api.github.com/repos/' + REPO + '/releases/' + rel.id + '/assets?per_page=100');
  let existing = await listAssets();
  for (const a of existing || []) {
    if (a.name === file.name) {
      if (a.size === buf.length) {
        console.log('✓ 资产已在远端且大小一致，跳过上传：' + file.name + ' (' + formatSizeMB(buf.length) + ')');
        return a;
      }
      await api('DELETE', 'https://api.github.com/repos/' + REPO + '/releases/assets/' + a.id);
      console.log('  · 删除同名旧资产 ' + a.name);
    }
  }
  const url = 'https://uploads.github.com/repos/' + REPO + '/releases/' + rel.id + '/assets?name=' + encodeURIComponent(file.name);
  let asset = null;
  for (let attempt = 1; attempt <= 4 && !asset; attempt++) {
    const t0 = Date.now();
    try {
      asset = await api('POST', url, { raw: buf, headers: { 'Content-Type': 'application/octet-stream' } });
    } catch (e) {
      // 上传响应丢了但服务端其实收下了：查一次资产列表，大小一致就算成功
      try {
        const now = await listAssets();
        const hit = (now || []).find((a) => a.name === file.name && a.size === buf.length);
        if (hit) { asset = hit; break; }
      } catch (_) { /* ignore */ }
      if (attempt >= 4) throw e;
      console.log('  · 上传被中断（' + String((e && e.message) || e).slice(0, 80) + '），' + (attempt * 4) + 's 后重试…');
      await sleep(attempt * 4000);
    }
    if (asset) {
      const secs = Math.round((Date.now() - t0) / 100) / 10;
      console.log('✓ 上传 ' + file.name + ' (' + formatSizeMB(buf.length) + ', ' + secs + 's) → ' + asset.browser_download_url);
    }
  }
  if (!asset) fail('资产上传失败: ' + file.name);
  // 抽验：Range 0-1023 应返回 206/302（重定向由 fetch 跟随后应是 206 或 200）
  let ok = false, code = 0;
  for (let i = 0; i < 3 && !ok; i++) {
    try {
      const res = await fetch(asset.browser_download_url, { headers: { Range: 'bytes=0-1023' }, redirect: 'follow', signal: AbortSignal.timeout(30000) });
      code = res.status;
      ok = (res.status === 206 || res.status === 200 || res.status === 302);
    } catch (_) { await sleep(2000); }
  }
  if (!ok) fail('资产可下载性抽验失败: ' + file.name + ' HTTP ' + code);
  console.log('  · 抽验通过 HTTP ' + code);
  return asset;
}

// ---------------------------------------------------------------- site files
const HTML_PAGES = ['index.html','demo.html','features.html','download.html','notice.html','faq.html','changelog.html'];
function patchIndex(relInfo) {
  const suffixHtml = escHtml(SUFFIX);
  const li = items.map((it) => {
    const text = inlineMd(it.text);
    return '<li>' + (it.group ? '<strong>' + escHtml(it.group) + '</strong>：' : '') + text + '</li>';
  }).join('');
  const entry = '    <h3><span class="version">v' + VER + '</span>' + suffixHtml + '</h3>\n    <ul>' + li + '</ul>\n';
  const changed = [];

  // 1) HTML 页面：版本号、徽章、下载区版本行、版权行；更新日志写到 changelog.html
  for (const name of HTML_PAGES) {
    const p = path.join(DIR, name);
    if (!fs.existsSync(p)) continue;
    let html = fs.readFileSync(p, 'utf8');
    const before = html;
    html = html.replace(/releases\/download\/v[\d.]+/g, 'releases/download/v' + VER);
    html = html.replace(/releases\/tag\/v[\d.]+/g, 'releases/tag/v' + VER);
    html = html.replace(/BOSS\.\d+\.\d+\.\d+/g, 'BOSS.' + VER);
    html = html.replace(/(<span class="badge"><i><\/i>v)\d+\.\d+\.\d+ · [^<]*(<\/span>)/,
      (m, a, b) => a + VER + ' · ' + suffixHtml + b);
    html = html.replace(/(<div class="dl-ver">v)\d+\.\d+\.\d+ · [^<]*(<\/div>)/,
      (m, a, b) => a + VER + ' · ' + suffixHtml + b);
    html = html.replace(/(© \d{4} BOSS智能筛选 · v)[\d.]+/, (m, a) => a + VER);
    if (name === 'changelog.html') {
      if (!html.includes('<span class="version">v' + VER + '</span>')) {
        const first = /([ \t]*)<h3><span class="version">v/.exec(html);
        if (!first) fail('changelog.html 里找不到更新日志第一条');
        const at = first.index;
        html = html.slice(0, at) + entry + html.slice(at);
        console.log('✓ 更新日志新增 v' + VER + ' 条目 (' + items.length + ' 条)');
      } else {
        console.log('· 更新日志里已有 v' + VER + '，跳过');
      }
    }
    if (html !== before) {
      fs.writeFileSync(p, html);
      changed.push(name);
    }
  }

  // 2) 共享下载脚本：版本号、Release 地址、安装包大小
  const jsp = path.join(DIR, 'assets/site.js');
  if (fs.existsSync(jsp)) {
    let js = fs.readFileSync(jsp, 'utf8');
    const before = js;
    js = js.replace(/releases\/download\/v[\d.]+/g, 'releases/download/v' + VER);
    js = js.replace(/releases\/tag\/v[\d.]+/g, 'releases/tag/v' + VER);
    js = js.replace(/BOSS\.\d+\.\d+\.\d+/g, 'BOSS.' + VER);
    if (assetFiles.dmg) {
      const bytes = fs.statSync(assetFiles.dmg.path).size;
      const re = new RegExp('(href:REL\\+\'/BOSS\\.' + VER_RE + '-universal\\.dmg\'[^\\n]*?sz:\')[^\']*\'');
      if (!re.test(js)) fail('assets/site.js 里找不到 dmg 的 sz 字段');
      js = js.replace(re, '$1' + formatSizeMB(bytes) + '\'');
    }
    if (assetFiles.zip) {
      const bytes = fs.statSync(assetFiles.zip.path).size;
      const re = new RegExp('(href:REL\\+\'/BOSS\\.' + VER_RE + '-universal-mac\\.zip\'[^\\n]*?sz:\')[^\']*\'');
      if (!re.test(js)) fail('assets/site.js 里找不到 zip 的 sz 字段');
      js = js.replace(re, '$1' + formatSizeMB(bytes) + '\'');
    }
    if (assetFiles.exe) {
      const bytes = fs.statSync(assetFiles.exe.path).size;
      const re = new RegExp('(href:REL\\+\'/BOSS\\.' + VER_RE + '-win64\\.exe\'[^\\n]*?sz:\')[^\']*\'');
      if (!re.test(js)) fail('assets/site.js 里找不到 exe 的 sz 字段');
      js = js.replace(re, '$1' + formatSizeMB(bytes) + '\'');
    }
    if (assetFiles.ocrExt) {
      const bytes = fs.statSync(assetFiles.ocrExt.path).size;
      const re = /(href:REL\+'\/BOSS-OCR-Extension-[\d.]+-win64\.exe'[^\n]*?sz:')[^']*'/;
      if (re.test(js)) js = js.replace(re, '$1' + formatSizeMB(bytes) + "'");
    }
    if (js !== before) {
      fs.writeFileSync(jsp, js);
      changed.push('assets/site.js');
    }
  }

  if (changed.length) console.log('✓ 官网文件已更新：' + changed.join('、'));
  else console.log('· 官网文件无变化（可能已是 v' + VER + '）');
}

function renderMarkers(readme) {
  const re = /(<!-- LATEST_RELEASE:START -->\n?)([\s\S]*?)(\n?<!-- LATEST_RELEASE:END -->)/;
  if (!re.test(readme)) fail('README.md 缺少 LATEST_RELEASE markers');
  const body = '\n' + demote(CL_SECTION) + '\n';
  return readme.replace(re, (m, a, b, c) => a.replace(/\n?$/, '\n') + demote(CL_SECTION) + '\n' + c.replace(/^\n?/, ''));
}

function patchReadme() {
  const p = path.join(DIR, 'README.md');
  let md = fs.readFileSync(p, 'utf8');
  const before = md;
  md = renderMarkers(md);
  md = md.replace(/releases\/download\/v[\d.]+/g, 'releases/download/v' + VER);
  md = md.replace(/BOSS\.\d+\.\d+\.\d+/g, 'BOSS.' + VER);
  md = md.replace(/最新版本：\*\*v[\d.]+[^*]*\*\*/, '最新版本：**v' + VER + (SUFFIX ? ' ' + SUFFIX : '') + '**');
  if (md === before) { console.log('· README 无变化'); return; }
  fs.writeFileSync(p, md);
  console.log('✓ README.md 已更新（最近更新块 / 下载链接 / 最新版本行）');
}

function patchVersionJson() {
  const p = path.join(DIR, 'version.json');
  fs.writeFileSync(p, JSON.stringify({
    version: VER,
    notes: SUFFIX,
    url: SITE,
    releasedAt: todayShanghai(),
  }, null, 2) + '\n');
  console.log('✓ version.json → ' + VER);
}

function patchSitemap() {
  const p = path.join(DIR, 'sitemap.xml');
  if (!fs.existsSync(p)) return;
  let x = fs.readFileSync(p, 'utf8');
  const before = x;
  x = x.replace(/<lastmod>[\d-]+<\/lastmod>/g, '<lastmod>' + todayShanghai() + '</lastmod>');
  if (x !== before) { fs.writeFileSync(p, x); console.log('✓ sitemap.xml lastmod 已更新'); }
}

function syncChangelog() {
  const dst = path.join(DIR, 'CHANGELOG.md');
  if (path.resolve(CL_PATH).toLowerCase() === path.resolve(dst).toLowerCase()) return;
  fs.copyFileSync(CL_PATH, dst);
  console.log('✓ CHANGELOG.md 已同步到站点目录');
}

// ---------------------------------------------------------------- main
(async () => {
  console.log('发布 v' + VER + (SUFFIX ? ' · ' + SUFFIX : '') + '  [' + DIR + ']');
  console.log('CHANGELOG: ' + CL_PATH + '（' + items.length + ' 条更新）');

  TOKEN = resolveToken();

  // 0) 公开 zip 资产安全扫描
  if (assetFiles.zip) checkZipNoEnv(assetFiles.zip.path);

  // 1) GitHub Release + 资产
  if (!opts.siteOnly) {
    if (!assetFiles.dmg && !assetFiles.zip && !assetFiles.exe && !assetFiles.ocrExt) {
      console.log('· 未提供任何资产文件，只建/更新 Release 说明');
    }
    const rel = await ensureRelease();
    for (const k of ['dmg', 'zip', 'exe', 'ocrExt']) {
      if (assetFiles[k]) await uploadAsset(rel, assetFiles[k]);
    }
  }

  // 2) 站点数据文件
  syncChangelog();
  patchIndex();
  patchReadme();
  patchVersionJson();
  patchSitemap();

  // 3) commit + push
  if (opts.noPush) {
    console.log('· --no-push：已改文件，未提交/推送');
  } else {
    git(['add', '-A']);
    const st = git(['status', '--porcelain']);
    if (!st.out) {
      console.log('· 没有需要提交的改动');
    } else {
      git(['-c', 'user.name=BOSS Release', '-c', 'user.email=release@local', 'commit', '-m',
        '发布 v' + VER + (SUFFIX ? ' · ' + SUFFIX : '') + '：更新说明与下载页']);
      console.log('✓ git commit: ' + GitCommitSummary(st.out));
      const basic = Buffer.from('x-access-token:' + TOKEN).toString('base64');
      const proxy = process.env.BOSS_PROXY || 'http://127.0.0.1:7897';
      const pushTries = [
        ['直连', ['push', 'origin', MAIN_BRANCH]],
        ['token 认证', ['-c', 'http.https://github.com/.extraheader=AUTHORIZATION: basic ' + basic, 'push', 'origin', MAIN_BRANCH]],
        ['token + 本地代理', ['-c', 'http.proxy=' + proxy, '-c', 'http.https://github.com/.extraheader=AUTHORIZATION: basic ' + basic, 'push', 'origin', MAIN_BRANCH]],
      ];
      let pushedOk = false;
      for (let i = 0; i < pushTries.length && !pushedOk; i++) {
        const r = git(pushTries[i][1], { allowFail: true });
        if (r.ok) {
          pushedOk = true;
          console.log('✓ 已推送 ' + MAIN_BRANCH + ' → ' + REPO + (i ? '（' + pushTries[i][0] + '）' : ''));
        } else if (i < pushTries.length - 1) {
          console.log('· ' + pushTries[i][0] + ' push 失败，换下一种方式重试…');
        }
      }
      if (!pushedOk) fail('git push 失败（直连 / token / 代理均未成功，请检查网络后重跑）');
    }
  }

  // 4) 线上验证
  if (!opts.noVerify && !opts.noPush) {
    console.log('等待 GitHub Pages 部署（45s）…');
    await sleep(45000);
    for (let i = 0; i < 6; i++) {
      try {
        const res = await fetch(SITE + '?v=' + Date.now());
        const text = await res.text();
        if (text.includes('v' + VER)) {
          console.log('✓ 线上页面已显示 v' + VER + '：' + SITE);
          return;
        }
        if (i === 5) fail('线上页面尚未显示 v' + VER + '（可能还在部署，稍后刷新再看）');
      } catch (e) {
        if (i === 5) fail('访问线上页面失败: ' + e.message);
      }
      await sleep(10000);
    }
  }
  console.log('完成。');
})().catch((e) => {
  console.error('✗ ' + maskToken(e.message || String(e)));
  process.exit(1);
});

function GitCommitSummary(porcelain) {
  return porcelain.split('\n').filter(Boolean).map((l) => l.slice(3)).join(', ');
}