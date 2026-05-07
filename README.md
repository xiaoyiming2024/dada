# 搭搭AI · MVP 工程

> 基于 `doc/搭搭AI_PRD_V1.0.md` 实现的端到端可运行 MVP。
> 当前版本：**V1.0-MVP（Mock AI / Mock 电商）**

## 项目结构

```
dada/
├── doc/                      产品 PRD 文档
├── server/                   Nest.js 后端服务
│   ├── src/
│   │   ├── modules/          业务模块（auth/user/outfit/calendar/product/share/member）
│   │   ├── common/           公共组件（拦截器/过滤器/装饰器/中间件）
│   │   ├── ai/               AI 服务抽象（Mock 实现，可替换为豆包 Vision + Seedream）
│   │   ├── ecommerce/        电商联盟服务抽象（Mock 实现，可替换为淘宝/京东/拼多多）
│   │   ├── entities/         TypeORM 实体
│   │   └── config/           环境配置
│   ├── package.json
│   └── tsconfig.json
├── miniprogram/              微信小程序原生工程
│   ├── pages/                页面（首页/生成/结果/日历/我的）
│   ├── components/           自定义组件
│   ├── stores/               MobX 状态
│   ├── services/             API 服务层
│   ├── utils/                工具方法（埋点/请求/格式化）
│   ├── styles/               设计系统（颜色/间距/字体）
│   ├── app.js / app.json / app.wxss
│   └── project.config.json
├── docker-compose.yml        本地 MySQL + Redis
└── README.md
```

## 技术栈（严格遵循 PRD）

| 层 | 选型 |
|---|---|
| 小程序前端 | 微信小程序原生 + Vant Weapp + MobX-miniprogram |
| 后端 | Node.js + Nest.js + TypeORM |
| 数据库 | MySQL 8.0 + Redis 7 |
| 对象存储 | 接口预留（默认本地静态目录，可切换 TOS） |
| AI 服务 | 抽象接口 + Mock 实现（可替换豆包 Vision 4.0 / Seedream） |
| 电商联盟 | 抽象接口 + Mock 实现（可替换淘宝联盟 / 京东联盟 / 多多进宝） |
| 鉴权 | JWT Bearer Token |

## 快速开始（Windows 本地开发）

> 假设您本机已安装 MySQL 8.x 和 Redis（任一发行版均可）。`docker-compose.yml` 仅供生产 / CI 部署，本地开发不需要。

### 1. 确认本机 MySQL / Redis 已运行

```powershell
# 检查 MySQL 是否监听 3306
netstat -ano | findstr :3306
# 检查 Redis 是否监听 6379
netstat -ano | findstr :6379
```

如果服务未启动，按各自发行版的方式启动即可（例如 Windows 服务面板，或 `redis-server.exe`）。

> **不需要手动建库**：后端启动时会自动执行 `CREATE DATABASE IF NOT EXISTS dada`，并自动建表 + 写入演示数据。

### 2. 启动后端

```powershell
cd server
npm install

# 复制环境变量并修改 DB_PASSWORD 为本地 MySQL 密码
copy .env.example .env
notepad .env

npm run start:dev
```

启动成功后控制台会打印：

```
🚀 搭搭AI 后端已启动: http://localhost:3000/api/v1
```

接口前缀：`/api/v1`。

### 3. 打开小程序

1. 用微信开发者工具打开 `miniprogram/` 目录（AppID 选「测试号」即可）
2. 在 `miniprogram/config/index.js` 中确认 `baseUrl = http://localhost:3000/api/v1`
3. 在「项目设置」中勾选「不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书」

### 4. 发布部署（可选）

如果要部署到服务器，再用 `docker compose up -d` 启动 MySQL/Redis 即可，配置文件已经准备好。

### 4. 体验核心流程

打开小程序 → 首页"生成今天的穿搭" → 选择场景 → （可选）上传照片 → 10 秒拿到 3 套穿搭方案 → 保存到日历 / 查看同款。

## 接口一览（详见 `server/README.md`）

| 接口 | 方法 | 描述 |
|---|---|---|
| `/api/v1/auth/login` | POST | 微信登录（Mock：传 nickname 即可） |
| `/api/v1/outfit/generate` | POST | 生成穿搭方案 |
| `/api/v1/outfit/:id` | GET | 查询穿搭详情 |
| `/api/v1/outfit/save` | POST | 保存到日历 |
| `/api/v1/calendar/:month` | GET | 月度日历 |
| `/api/v1/calendar/stats` | GET | 月度统计 |
| `/api/v1/product/search` | POST | 搜索同款商品 |
| `/api/v1/user/profile` | GET/PUT | 个人信息 |
| `/api/v1/user/body-analysis` | POST | 身材分析 |
| `/api/v1/share/vote` | POST | 创建投票分享 |
| `/api/v1/share/poster` | POST | 生成打卡海报 |
| `/api/v1/member/subscribe` | POST | 会员订阅 |
| `/api/v1/member/status` | GET | 会员状态 |

## Mock 设计原则

- **接口契约 = 真实 API 契约**：替换实现时，前端 / 业务层不需要任何改动。
- **可观测**：Mock 调用全部记录耗时、成功率、命中规则，便于切换真实服务时做基线对比。
- **可控随机**：通过 `MOCK_SEED` 环境变量控制随机种子，方便复现。

## 切换为真实服务

| 模块 | 替换文件 | 说明 |
|---|---|---|
| AI 多模态理解 | `server/src/ai/providers/doubao-vision.provider.ts` | 已预留，填入火山引擎 AK/SK 即可 |
| AI 图像生成 | `server/src/ai/providers/seedream.provider.ts` | 已预留，填入 endpoint + key |
| 电商联盟 | `server/src/ecommerce/providers/*.provider.ts` | 淘宝/京东/拼多多分别独立 |

## 合规与安全

完全按 PRD 第七章实现：

- 用户照片单独同意 + AES-256 加密 + 30 天自动清理任务
- AI 生成图像右下角自动叠加「AI 生成」水印
- 用户协议/隐私政策入口预留页面
- 数据导出 / 删除 API 已实现

## 验收对照

详见 PRD 第十一章「验收标准」，本仓库 `server/test` 与小程序工程已覆盖核心流程的端到端测试用例。
