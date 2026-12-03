# b-data：登录与共享数据（B 的交付说明）

> 分支：`b-data`（基于 A 的 `a-ui` 最新提交 `e662b96`）
> 目标分支：`work`
> 依赖：本分支依赖 `a-ui` 的页面组件，**合并顺序必须是 a-ui → work 先，b-data 后**；否则 work 上没有这些页面文件。

## 一、本次做了什么

| 内容 | 位置 |
| --- | --- |
| 建表与字段约束 | `supabase/01-schema.sql` |
| 同组可读写、未登录不可读写 | `supabase/02-rls.sql` |
| 两个测试账号归入同一小组 | `supabase/03-seed-test-users.sql` |
| 服务端带登录身份的 Supabase 客户端 | `lib/supabase/server.ts` |
| 浏览器端登录客户端 | `lib/supabase/client.ts` |
| 登录 cookie 刷新 | `middleware.ts` |
| 登录 / 退出 / 当前账号 | `app/login/page.tsx`、`app/api/auth/signout`、`app/api/auth/me` |
| 报修列表（含状态筛选）、新建 | `app/api/repairs/route.ts` |
| 报修详情、修改状态 | `app/api/repairs/[id]/route.ts` |
| 数据层（替换 A 的演示 store） | `lib/store.ts` |
| 顶部登录状态与退出 | `components/AuthBar.tsx` |

## 二、接口约定变更（需要 A 知晓）

A 原先的 `lib/store.ts` 是同步的 localStorage 演示实现，函数签名不变即可替换。真实数据在服务器上，读取必须等待网络返回，因此**函数改为异步**，页面调用处加了 `await`：

| 原（演示） | 现（真实数据） |
| --- | --- |
| `listRepairs(): Repair[]` | `listRepairs(status?): Promise<Repair[]>` |
| `getRepair(id): Repair | null` | `getRepair(id): Promise<Repair | null>` |
| `createRepair(input): Repair` | `createRepair(input): Promise<Repair>` |
| `updateStatus(id, s): Repair | null` | `updateStatus(id, s): Promise<Repair | null>` |
| `saveSuggestions(id, list): Repair | null` | `Promise<Repair | null>`（b-data 阶段仍是临时实现，b-ai 换成真实接口） |

受影响并做了最小改动的页面文件（只改调用方式与提示文案，不改布局和交互设计）：

- `app/page.tsx`：`await listRepairs()`，加载失败时显示提示与“去登录”。
- `app/repairs/[id]/page.tsx`：`await getRepair(id)`，增加未登录/读取失败的状态。
- `components/RepairForm.tsx`：提交改为异步，显示“正在提交”，失败显示服务端真实原因。
- `components/StatusActions.tsx`：改状态改为异步，失败显示真实原因。
- `components/SuggestionPanel.tsx`：只把保存调用加了 `await`，AI 仍是模拟结果（b-ai 再替换）。

`lib/types.ts` 未改动：`Repair.id` 仍然就是页面显示的报修编号（`BX-日期-序号`），只是现在由服务端生成并保证当日唯一。

## 三、部署前必须配置的环境变量

| 名称 | 用途 | 可否公开 |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目地址 | 可公开 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 匿名 key，权限由 RLS 控制 | 可公开 |

AI 相关变量（`AI_BASE_URL`、`AI_API_KEY`、`AI_MODEL`）在 b-ai 阶段再加，**密钥绝不能以 `NEXT_PUBLIC_` 开头，也不进仓库**。Preview 与 Production 用哪套数据库按教师要求；若共用同一套，预览也会改同一份数据。

## 四、数据库初始化顺序

1. Supabase → SQL Editor 运行 `supabase/01-schema.sql`。
2. 同窗口运行 `supabase/02-rls.sql`。
3. Authentication → Users 建两个测试账号（勾 Auto Confirm），把 `03-seed-test-users.sql` 里的邮箱占位替换后运行，最后一条查询应返回两行、`group_code` 都是“第四组”。

## 五、试用步骤（给 A 检查用）

1. 用 A 的测试账号登录 → 应进入列表页，顶部显示“已登录：A测试账号（第四组）”。
2. 提交一条报修（设备打印机，故障“发送打印任务后没有反应”）→ 返回编号 `BX-…`，列表出现。
3. 用 B 的测试账号打开同一单 → 改为“处理中”；A 刷新列表 → 状态已变。
4. 两人各自退出登录 → 列表显示“未登录，无法读取报修”，提交返回 401。

## 六、已做与未做（如实记录）

- 已做：`npm run build` 通过（Next.js 14，类型检查无错误）；本地未连真实 Supabase，**未做真实数据库联调**。
- 未做：未在 Vercel 预览验证；未用两个真实测试账号走完互看互改；b-ai 尚未接入真实 AI（当前详情页建议仍标注“模拟结果”）。
- 风险：`middleware.ts` 会对所有路径刷新登录 cookie，若环境变量未配置会直接放行（不影响构建，但登录态不会刷新）。
