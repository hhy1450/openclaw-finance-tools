# OpenClaw Finance Tools Plugin

AI Agent 工具插件，为 OpenClaw 多模态 AI 网关提供金融数据查询能力。

## 技术栈

- **TypeScript** (ESM) — 插件开发语言
- **OpenClaw Plugin SDK** — LLM Agent Function Calling 工具注册
- **@sinclair/typebox** — 工具参数 JSON Schema 定义
- **CoinGecko API** — 加密货币实时行情（免费，无需 API Key）
- **open.er-api.com** — 外汇汇率查询（免费，无需 API Key）

## 包含的 Agent 工具

### 1. `exchange_rate` — 汇率查询

查询任意两种法币之间的最新汇率（支持 160+ 货币）。

```
输入: from=USD, to=CNY
输出: 1 USD = 7.2500 CNY, 最后更新时间: ...
```

### 2. `crypto_price` — 加密货币价格

查询任意加密货币的实时价格及 24 小时涨跌幅。

```
输入: coin_id=bitcoin, vs_currency=usd
输出: BITCOIN price: 67,234.50 USD (24h: +2.35%), 最后更新时间: ...
```

## 安装和使用

```bash
# 安装依赖
npm install

# 在 OpenClaw 中安装此插件
openclaw plugins install ./path/to/openclaw-tools-plugin

# 验证插件已加载
openclaw plugins list
```

## 项目结构

```
├── index.ts              # 插件入口，注册 Agent Tools
├── openclaw.plugin.json  # 插件 manifest（声明工具列表）
├── package.json          # npm 包配置 + OpenClaw 插件元数据
└── tsconfig.json         # TypeScript 配置
```

## 简历参考

> **OpenClaw AI Agent 金融工具插件** | TypeScript, OpenClaw Plugin SDK
> - 为开源多渠道 AI 网关 OpenClaw 开发 Agent 工具插件，实现 LLM Function Calling 机制
> - 集成 CoinGecko 与 open.er-api 等免费公开 API，为 AI Agent 提供实时金融数据查询能力
> - 使用 TypeBox 进行工具参数 Schema 校验，确保 LLM 调用参数的类型安全
> - 遵循 OpenClaw Plugin SDK 规范，实现工具注册、错误处理、结果格式化等完整流程
