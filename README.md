# 智能报修小助手

两人协作练习项目：A 负责页面与上线，B 负责数据与 AI。

## 当前状态

这是 **A 的页面模块（a-ui 阶段）**：

- 已完成：报修表单与必填提醒、报修列表、报修详情、状态切换、状态筛选、排查建议的按钮/等待/展示/重试、移动端适配。
- 未完成：真实登录与共享数据库、真实 AI 调用与建议入库（B 负责）。
- 当前数据：`lib/store.ts` 使用浏览器 localStorage 的**演示数据**，只在本机本浏览器可见，**不是共享数据库**；建议为**模拟结果**。

## 本地运行

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 构建检查
```

## 目录

```
app/
  layout.tsx            全局布局与样式入口
  page.tsx              首页：提交表单 + 状态筛选 + 报修列表
  repairs/[id]/page.tsx 报修详情：字段、状态推进、排查建议
components/
  RepairForm.tsx        表单与必填校验
  RepairList.tsx        列表（含空态）
  StatusFilter.tsx      状态筛选
  StatusActions.tsx     状态推进按钮
  SuggestionPanel.tsx   建议按钮、等待、三条建议、失败重试
  StatusBadge.tsx       状态标签
lib/
  types.ts              字段、状态与公共格式化
  store.ts              ⚠️ 临时数据层，B 接入 Supabase 时替换内部实现
docs/
  team-plan.md          分工卡（模块边界、公共文件、接口约定、进度）
  a-ui-pr.md            a-ui 的 PR 正文草稿
  test-record.md        共享验收记录（待实做填写）
```

## 页面与数据的分界

页面只调用 `lib/store.ts` 的五个函数。

B 在 `b-data` 分支接入真实数据后发现：数据在服务器上，读取必须等待网络返回，因此这五个函数**由同步改为异步**（返回 Promise），页面调用处相应加了 `await`；布局与交互设计未改。变更明细见 `docs/b-data.md` 第二节。

```
listRepairs(status?) / getRepair(id) / createRepair(input) / updateStatus(id, status) / saveSuggestions(id, list)
```

## 分支与交付流程

- `main` 正式交付路线；`work` 共同试运行路线；个人分支从最新 `work` 开始。
- 个人 PR 目标为 `work`；最后才发布 `work → main`。
- A 的成果由 B 检查，B 的成果由 A 检查，检查通过后由 PR 作者合并。

## 部署到 Vercel

1. 在 Vercel 导入本仓库，生产分支保持 `main`。
2. 首次导入若 `main` 只有 README 导致构建失败，属正常现象，改用个人分支的预览验证，不视为上线。
3. B 接入 Supabase / AI 后，密钥只填在 Vercel 的环境变量（服务端），不要用 `NEXT_PUBLIC_` 前缀，也不要写进仓库。

## 已知限制

- 状态推进是单向的，暂不支持回退。
- 演示数据只存在当前浏览器，清空浏览器数据会丢失。
- 未接登录，权限相关验证需 B 的模块合入后进行。
