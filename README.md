# 狼人杀（Express + Socket.IO 单服务全量包）

- **同一 Node 服务** 托管前端（`public/`）+ 后端（Socket.IO）。
- 已加入 **女巫、守卫、猎人、预言家** 等扩展角色的完整流程（发牌/夜晚行动/白天投票/胜负）。
- 已包含：`package.json`（含 `engines`）、`.nvmrc`。

> 说明：本仓库未附带 `package-lock.json`。在 Render 构建时，若使用 `npm ci` 会因缺少锁文件失败（见官方说明）；请先用 **方案 A** 生成并提交锁文件，或临时采用 **方案 B**。参考下文。  
> （Render 关于 Node 版本与 WebSocket 支持的官方说明也见下文链接）

## 本地运行
```bash
npm install
npm start
# 打开 http://localhost:3000
```

## 部署到 Render（两种方式）
### 方案 A（推荐，可重复构建）
1. 本地生成锁文件：
   ```bash
   npm install
   git add package-lock.json && git commit -m "chore: add lockfile"
   git push
   ```
2. Render 服务设置：
   - **Build Command**: `npm ci`  ← 有锁文件才可用  
   - **Start Command**: `node server.js`

> `npm ci` 需要已有的 `package-lock.json`，否则会直接报错退出；这是 npm 官方的“干净安装”约束，适合 CI/CD。  
> 参考：npm `ci` 文档与对比说明。  

### 方案 B（权宜，先跑起来）
- Render 服务设置：
  - **Build Command**: `npm install`
  - **Start Command**: `node server.js`

> 该方案不依赖锁文件，但不同时间构建可能解析到不同依赖版本，重现性略差。

## 其他建议
- **固定 Node 版本**：项目已附 `.nvmrc`（`20.12.2`）并在 `package.json#engines.node` 指定 `>=20.12 <21`；Render 也支持通过 `.nvmrc`/`.node-version`/`NODE_VERSION`/`engines` 指定 Node 版本，避免平台默认版本变化带来不兼容。  
- **WebSocket/Socket.IO**：Render Web Service 原生支持 WebSockets，公网应使用 **HTTPS/WSS**（Socket.IO 会自动协商）。

## 参考
- npm `ci`（clean install）官方文档与差异：
  - https://docs.npmjs.com/cli/v10/commands/npm-ci  
  - https://stackoverflow.com/questions/52499617/what-is-the-difference-between-npm-install-and-npm-ci  
- Render 指定 Node 版本：
  - https://render.com/docs/node-version
- Render 的 WebSockets 支持：
  - https://render.com/docs/websocket

## 规则（默认变体）
- 夜晚顺序：**守卫 → 狼人 → 女巫（解/毒）→ 预言家查验**。
- 守卫不可连续两晚守同一人；守护仅**抵消狼人刀**（不抵消毒药）。
- 女巫：全局仅 **1 解药 + 1 毒药**；
- 猎人：被票或夜间死亡时，可在 **15s** 内“开枪”带走一人。
- 白天投票：最高票出局；**平票无人出局**。
- 胜负：**狼人全灭→好人胜**；**狼人数量≥好人数量→狼人胜**。

## 目录结构
```
werewolf-socketio-express-full/
├─ server.js
├─ package.json
├─ .nvmrc
├─ public/
│  ├─ index.html
│  ├─ styles.css
│  └─ client.js
└─ README.md
```
