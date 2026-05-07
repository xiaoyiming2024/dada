# 搭搭AI 后端服务

> Nest.js + MySQL + Redis，按 PRD 第六/七章实现。

## 快速启动（本地 MySQL / Redis）

```powershell
# 1. 确认本机 MySQL（3306）、Redis（6379）已运行
netstat -ano | findstr :3306
netstat -ano | findstr :6379

# 2. 安装依赖
npm install

# 3. 复制环境变量并修改 DB_PASSWORD 为你的 MySQL 密码
copy .env.example .env
notepad .env

# 4. 启动开发模式（首次启动会自动建库 + 建表 + 写入演示数据）
npm run start:dev
```

启动后接口前缀：`http://localhost:3000/api/v1`

> 不需要提前手动 `CREATE DATABASE`，应用启动时会自动执行。

## 关键环境变量

| 变量 | 说明 | 默认值 |
|---|---|---|
| `DB_HOST` / `DB_PORT` / `DB_USER` | 本地 MySQL 连接 | 127.0.0.1 / 3306 / root |
| `DB_PASSWORD` | **必填**，本地 MySQL 密码 | — |
| `DB_NAME` | 数据库名（自动创建） | dada |
| `DB_SYNC` | TypeORM 自动建表 | true（生产请改 false） |
| `REDIS_HOST` / `REDIS_PORT` | 本地 Redis 连接 | 127.0.0.1 / 6379 |
| `REDIS_PASSWORD` | Redis 密码（无则留空） | — |
| `JWT_SECRET` | JWT 签名密钥 | dada-ai-jwt-secret-change-me |
| `PUBLIC_BASE_URL` | 上传文件公开访问前缀 | http://localhost:3000 |

## API 一览

> 除 `/auth/login` 外所有接口需 `Authorization: Bearer <token>`。

### 1. 鉴权

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/v1/auth/login` | POST | 微信登录（Mock）。Body: `{code?, nickname?, avatar?}` |

### 2. 用户

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/v1/user/profile` | GET | 个人资料 |
| `/api/v1/user/profile` | PUT | 更新资料 |
| `/api/v1/user/body-analysis` | POST | 身材分析（Body: `{photoUrl?, height?, weight?, bodyType?}`） |

### 3. 穿搭

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/v1/outfit/generate` | POST | 生成穿搭（限流：60s 内 10 次） |
| `/api/v1/outfit/recent` | GET | 最近生成历史 |
| `/api/v1/outfit/:id` | GET | 穿搭详情 |
| `/api/v1/outfit/save` | POST | 保存到日历 |
| `/api/v1/outfit/save/:id` | DELETE | 取消日历保存 |
| `/api/v1/outfit/favorite/:id` | POST | 收藏/取消收藏 |
| `/api/v1/outfit/favorite/list` | GET | 收藏列表 |

### 4. 日历

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/v1/calendar/:month` | GET | 月历（如 `2026-05`） |
| `/api/v1/calendar/stats?month=YYYY-MM` | GET | 月度统计 |

### 5. 同款商品

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/v1/product/search` | POST | Body: `{keyword, color?, limit?}` |

### 6. 分享

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/v1/share/vote` | POST | 创建好友投票分享 |
| `/api/v1/share/poster` | POST | 生成打卡海报 |
| `/api/v1/share/vote/cast` | POST | 好友投票（无需鉴权） |

### 7. 会员

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/v1/member/subscribe` | POST | Body: `{plan: monthly | yearly | premium}` |
| `/api/v1/member/status` | GET | 会员状态 |
| `/api/v1/member/cancel` | POST | 取消订阅 |

### 8. 文件上传

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/v1/upload/photo` | POST | multipart/form-data，字段 `file` |

## 接入真实 AI / 电商

只需替换 Provider 即可：

- `src/ai/providers/` 下新增 `doubao-vision.provider.ts`、`seedream.provider.ts`，实现对应接口；
- 在 `src/ai/ai.module.ts` 中将 `useFactory` 切到真实 Provider；
- 同理替换 `src/ecommerce/providers/` 下的 Mock 为真实联盟 API。

## 合规要求落地

| 要求 | 实现 |
|---|---|
| 照片 30 天自动删除 | `SeedService.cleanupExpiredPhotos`（每日 3 点） |
| AI 内容标注水印 | 图像生成时在 URL 中携带 `ai=` 参数；前端右下角叠加水印 |
| 数据导出/删除 | `/user/profile` GET/PUT + 物理删除（建议 V1.1 单独接口） |
| 限流防刷 | Redis + `@RateLimit` 装饰器 |

## 单元测试

```powershell
npm run test
```
