'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import AuthBar from '@/components/AuthBar'
import RepairForm from '@/components/RepairForm'
import RepairList from '@/components/RepairList'
import StatusFilter from '@/components/StatusFilter'
import { listRepairs } from '@/lib/store'
import { STATUS_META, type Repair, type RepairStatus } from '@/lib/types'

type Filter = 'all' | RepairStatus

export default function HomePage() {
  const [repairs, setRepairs] = useState<Repair[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try {
      setRepairs(await listRepairs())
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : '读取报修失败，请稍后重试')
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const counts = useMemo(() => {
    const base: Record<Filter, number> = { all: repairs.length, pending: 0, processing: 0, done: 0 }
    repairs.forEach((item) => {
      base[item.status] += 1
    })
    return base
  }, [repairs])

  const visible = useMemo(
    () => (filter === 'all' ? repairs : repairs.filter((item) => item.status === filter)),
    [repairs, filter],
  )

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-blue-600">办公设备报修</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">智能报修小助手</h1>
          <p className="mt-1 text-sm text-slate-500">提交设备故障，跟踪处理进度，查看排查建议。</p>
        </div>
        <div className="flex items-center gap-2">
          <AuthBar />
        </div>
      </header>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
          {error.includes('未登录') && (
            <>
              {' '}
              <a href="/login" className="font-semibold underline">
                去登录
              </a>
            </>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-800">提交新报修</h2>
          <RepairForm />
        </section>

        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-800">报修列表</h2>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">刷新后筛选默认回到“全部”</span>
              <button
                onClick={() => setFilter('all')}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-600 transition hover:bg-slate-50"
              >
                重置
              </button>
            </div>
          </div>
          <StatusFilter value={filter} counts={counts} onChange={setFilter} />
          <div className="mt-4">
            <RepairList repairs={visible} filterLabel={filter === 'all' ? '全部' : STATUS_META[filter].label} />
          </div>
        </section>
      </div>

      <footer className="mt-8 text-center text-xs text-slate-400">
        A负责页面与上线 · B负责数据与AI · 数据保存在本组共享数据库中，同组两名账号可见
      </footer>
    </main>
  )
}
