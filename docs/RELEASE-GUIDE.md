# 下载站发布指南

一句话：**写 CHANGELOG → 构建 → 校验 → `release` → 完事**。

## 0. 先写更新说明（必做）

发版前在项目根目录 `CHANGELOG.md` 顶部加一节（最新在上），标题写成 `## vX.Y.Z — YYYY-MM-DD`，下面按「新增 / 修复 / 调整 / 移除」分组写 bullet。脚本要求这一节存在，否则拒绝发版。

这一节会被脚本同时用于三处：

- GitHub Release 正文
- 官网「更新日志」弹窗对应版本条目
- README「最近更新」块（`<!-- LATEST_RELEASE:START/END -->` 之间自动重写）

## 1. 构建新版本安装包

在项目根目录（`BOSS-Recruitment`）：

```bash
# macOS（arm64）
mv .env .env.hidden-build && npx electron-builder --mac && mv .env.hidden-build .env

# Windows x64（在 Windows 上直接打；构建时临时移走 .env）
mv .env .env.hidden-build && npx electron-builder --win --publish never && mv .env.hidden-build .env
```

产物在 `release/` 下，命名形如：

- 上传到 GitHub 时统一改名为：`BOSS.<版本>-universal.dmg` / `BOSS.<版本>-universal-mac.zip` / `BOSS.<版本>-win64.exe`（GitHub 会剥离中文资产名）

**安全红线：公开产物不得包含 `.env`**（构建时 mv 走、构建后 mv 回来；zip 可用 `unzip -l | grep .env` 复核，release.sh 也会自动扫描 zip）。

macOS 资产的云端构建/冒烟：`.github/workflows/macos.yml`（workflow_dispatch 或推 `v*` tag 触发），产物在 Actions 的 artifact 里；下载后重命名为 `BOSS.<版本>-universal.dmg` / `-universal-mac.zip` 再发布。

构建 Electron 相关注意：

- 本机 shell 若被注入 `ELECTRON_RUN_AS_NODE=1`，跑 electron 前必须 unset。
- mac 包重建后 ad-hoc 签名会失效（报 "code has no resources but signature indicates they must be present"），修复：`codesign --force --deep -s - <app路径>`。
- Windows 构建需要 wine（rcedit），本机已装 Rosetta 2 + wine。

## 2. 一键发布

```bash
cd download-site/gh-pages
# Windows / macOS 都可以（release.sh 只是 release.js 的包装）
node release.js 1.5.3 \
  --dmg "../../release/BOSS.1.5.3-universal.dmg" \
  --zip "../../release/BOSS.1.5.3-universal-mac.zip" \
  --exe "../../release/BOSS.1.5.3-win64.exe" \
  --suffix "一句话亮点（显示在徽章与 version.json 的 notes）"
```

脚本自动完成：zip 的 .env 安全扫描 → 建/复用 Release（正文=CHANGELOG 该节）→ 上传资产（自动改名，同名旧资产先删）→ Range 抽验 → index.html（徽章 / 下载区版本行 / 链接 / 资产名 / 大小 / 更新日志条目 / 版权年份）→ README（最近更新块 / 链接 / 最新版本行）→ CHANGELOG.md 同步 → version.json / sitemap.xml → commit/push → 45 秒后线上验证。

只改页面版本号不发资产：`node release.js 1.5.3 --suffix "..."`；不做上传与推送：加 `--site-only --no-push`。

凭据读取顺序：环境变量 `GITHUB_TOKEN` → `~/.dsh/github.json` 的 token → `git credential fill`。

发版不再删除旧 Release——历史版本的更新说明要留在 GitHub 上。

## 3. GitHub 资产命名规则（坑）

GitHub 剥离资产名中的中文字符：`BOSS智能筛选-1.0.0-arm64.dmg` 会变成 `BOSS.-1.0.0-arm64.dmg`。release.sh 已统一用 `BOSS.<版本>...` 作为上传名，页面链接与之一致，无需手工处理。

## 4. 验证清单

发布后逐项确认：

- [ ] `https://qscf6-live.github.io/` 显示新版本号（脚本末步自动查）
- [ ] 每个平台按钮真实可点、无「待上传」灰卡
- [ ] 大文件断点续传可用：`curl -s -o /dev/null -w "%{http_code}" -L -r 0-1023 <下载链接>` 应返回 206 或 302
- [ ] **Safari 里开一遍页面**（见下节，历史 bug 只在 Safari 复现）

## 5. Safari 渲染教训（v1.3.1）

v1.2 曾因两个装饰性光晕 div（`.orb`，radial-gradient 背景 + transform 动画）触发 **WebKit 合成层缺陷**：元素存在即导致整页正文渲染空白（Chrome 完全正常，自动化审计全部失灵，只有用户 Safari 可见）。

给后续改版面的规矩：

1. 每次改版必须在 Safari 实机开一遍（用户日常浏览器就是 Safari 18.x）。
2. 纯装饰层（背景光晕/浮层 div）谨慎引入；必要时用 `@supports` 或直接避免「全屏大渐变 + transform 动画」组合。
3. 自动化审计（headless Chrome CDP）验证不了 WebKit 特有 bug，只作回归参考。
