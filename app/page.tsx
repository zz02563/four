export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">智能报修小助手</h1>
      <p className="mt-2 text-sm text-slate-500">
        框架已建立：页面结构与配置就绪；示例数据仅作占位，尚未接入共享数据库与 AI 服务。
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[380px_1fr]">
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-6">
          <h2 className="text-sm font-semibold text-slate-700">表单区（A 负责）</h2>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            预留：测试姓名、办公区、设备、故障描述与必填提醒。
          </p>
        </section>

        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-6">
          <h2 className="text-sm font-semibold text-slate-700">列表与详情区（A 负责）</h2>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            预留：报修列表、状态筛选、详情页状态操作、AI 排查建议展示。
          </p>
        </section>
      </div>

      <p className="mt-6 text-xs text-slate-400">
        数据与登录由 B 接入；当前页面不读写任何共享数据。
      </p>
    </main>
  )
}
