# BOSS智能筛选 · MCP Server

给外部 AI 宿主（Claude Desktop、Cursor、DSH 等支持 MCP 的客户端）用的**只读** MCP Server。
零依赖：MCP 的 stdio 传输就是「一行一条 JSON-RPC 2.0 消息」，用 Node 标准库实现。

## 启动

```bash
cd /Users/who/Desktop/BOSS-Recruitment
npm run mcp          # = node dist/mcp-server.js
```

进程通过 **stdio** 说话：stdin 收 JSON-RPC，stdout 回 JSON-RPC。所有 `console.log` 已被改写到 stderr，
不会污染协议。数据目录沿用 `BOSS_DATA_DIR`（不设 = 项目根；安装版 = `~/Library/Application Support/boss-recruitment-automation`（macOS）/ `%APPDATA%\boss-recruitment-automation`（Windows））。

## 接入宿主（Claude Desktop 示例）

**macOS**：`~/Library/Application Support/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "boss-recruitment": {
      "command": "node",
      "args": ["/Users/<你的用户名>/Desktop/BOSS-Recruitment/dist/mcp-server.js"],
      "env": {
        "BOSS_DATA_DIR": "/Users/<你的用户名>/Desktop/BOSS-Recruitment"
      }
    }
  }
}
```

**Windows**：`%APPDATA%\Claude\claude_desktop_config.json`（在资源管理器地址栏输入 `%APPDATA%` 回车，再进 `Claude` 文件夹）

```json
{
  "mcpServers": {
    "boss-recruitment": {
      "command": "node",
      "args": ["C:\\Users\\<你的用户名>\\Desktop\\BOSS-Recruitment\\dist\\mcp-server.js"],
      "env": {
        "BOSS_DATA_DIR": "C:\\Users\\<你的用户名>\\Desktop\\BOSS-Recruitment"
      }
    }
  }
}
```

> JSON 里 Windows 路径要写双反斜杠（`\\`）；也可以直接写正斜杠 `C:/Users/.../dist/mcp-server.js`。
> `node` 不在 PATH 里时把 `command` 换成 Node 的完整路径（如 `C:\Program Files\nodejs\node.exe`）。
> 需要 Node.js ≥18。Windows 上同样支持这两个工具（纯 stdio、无 shell 调用、无 macOS 专属 API）。

DSH / 其它客户端：填同一组 command / args 即可（stdio 传输，无端口、无鉴权）。
改完配置后重启宿主。

## 两个工具（都是只读）

### `search_candidates`

在本机筛选台账（`results/ledger/runs/*.jsonl`）里检索候选人。**不访问网络、不写任何数据。**

| 参数 | 类型 | 说明 |
|---|---|---|
| `query` | string | 姓名 / 结论 / 优点 / 不足 关键词（包含匹配，不区分大小写） |
| `job` | string | 岗位名关键词（包含匹配） |
| `decision` | `pass` / `fail` / `review` / `unknown` | 判定筛选 |
| `minScore` / `maxScore` | number | 岗位匹配分区间（0–100） |
| `days` | number | 只看最近 N 天（按记录时间） |
| `sort` | `time`（默认）/ `score` | 时间新→旧 / 匹配分高→低 |
| `limit` | number | 1–50，默认 10 |

返回 JSON 文本：`{ ok, total, shown, items: [{ runId, jobTitle, seq, name, decision, outcome, matchScore, scoreDerived, scoreBasis, conclusion, pros, cons, criteria, ts, review }] }`。

### `evaluate_resume`

用某个岗位的筛选判据给一段简历打分（和批量筛选同一套系统提示词 / 同一判据）。
**只评估**：不写台账、不发招呼。需要本机已配置判断通道（AI 密钥），会消耗 AI 额度（记录在「用量」里，用途 `evaluate`）。

| 参数 | 必填 | 说明 |
|---|---|---|
| `jobName` | ✓ | 岗位名（必须存在于岗位配置，如 `GEO运营（AI搜索优化·成都）`） |
| `resumeText` | ✓ | 简历全文（20–20000 字） |
| `cardInfo` | | 候选人卡片信息（可选） |

返回 JSON 文本：`{ ok, jobName, pass, decision, matchScore, scoreDerived, scoreBasis, conclusion, pros, cons, criteria, gate, note }`。

## 协议细节

- `initialize` → `{ protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'boss-recruitment-mcp', version } }`
- `tools/list` → 两个工具的 JSON Schema
- `tools/call` → `{ content: [{ type: 'text', text: <JSON> }], isError?: true }`
- 参数校验失败 / 未知岗位 / 未知工具 → `isError: true`（不会崩溃，后续请求照常处理）
- `ping` / `notifications/*` 正常处理
- 未知方法 → JSON-RPC error `-32601`；非法 JSON → `-32700`

## 自测

```bash
npm run test:mcp                  # 24 项：握手 / tools / 检索过滤 / 非法输入 / 只读 / stdout 干净
node scripts/test-mcp-evaluate.js # 9 项：mock OpenAI 端点跑通 evaluate_resume
```

两个测试都用临时数据目录，不碰真实台账、不花真实 AI 额度。

## 边界

- 只读：没有「发送招呼 / 改判 / 删记录」之类的写工具。要写操作请回到程序界面（且高风险动作仍会弹确认）。
- `search_candidates` 读的是本机台账（含候选人姓名与结论）——只在你自己机器上跑，不要把 stdio 暴露到网络。
- `evaluate_resume` 会把简历文本发给你配置的 AI 通道（与批量筛选相同），请不要把不确定合规的简历喂给第三方通道。
