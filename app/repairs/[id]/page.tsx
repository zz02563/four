'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import StatusActions from '@/components/StatusActions'
import SuggestionPanel from '@/components/SuggestionPanel'
import { getRepair } from '@/lib/store'
import { formatTime, type Repair } from '@/lib/types'

export default function RepairDetailPage() {
  const params = useParams<{ id: string }>()
  const id = decodeURIComponent(Array.isArray(params.id) ? params.id[0] : params.id ?? '')
  const [repair, setRepair] = useState<Repair | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try {
      setRepair(await getRepair(id))
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : '读取详情失败')
    } finally {
      setLoaded(true)
    }
  }, [id])

  useEffect(() => {
    void refresh()
  }, [refresh])

  if (error) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-base font-semibold text-slate-800">{error}</p>
        {error.includes('未登录') ? (
          <Link href="/login" className="mt-6 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            去登录
          </Link>
        ) : (
          <button
            onClick={() => void refresh()}
            className="mt-6 inline-block rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
          >
            重试
          </button>
        )}
      </main>
    )
  }

  if (loaded && !repair) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-base font-semibold text-slate-800">没有找到这条报修</p>
        <p className="mt-2 text-sm text-slate-500">可能编号不正确，或这条报修已被删除。</p>
        <Link href="/" className="mt-6 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
          返回列表
        </Link>
      </main>
    )
  }

  if (!repair) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 text-center text-sm text-slate-400 sm:px-6">加载中…</main>
    )
  }

  const fields: Array<[string, string]> = [
    ['报修编号', repair.id],
    ['报修人', repair.reporter],
    ['办公区', repair.area],
    ['设备', repair.device],
    ['提交时间', formatTime(repair.createdAt)],
    ['所属小组', repair.group],
  ]

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:py-10">
      <Link href="/" className="text-xs font-medium text-blue-600 hover:underline">
        ← 返回报修列表
      </Link>

      <div className="mt-4 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-xs font-medium text-blue-600">报修详情</p>
          <h1 className="mt-1 text-xl font-bold text-slate-900">{repair.device}</h1>
        </div>

        <StatusActions repair={repair} onChanged={refresh} />

        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
          {fields.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 text-sm sm:block">
              <dt className="text-slate-500">{label}</dt>
              <dd className={`text-slate-800 ${label === '报修编号' ? 'font-mono text-xs sm:text-sm' : ''}`}>{value}</dd>
            </div>
          ))}
        </dl>

        <div className="border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-500">故障描述</p>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-800">{repair.description}</p>
        </div>

        <SuggestionPanel repair={repair} onChanged={refresh} />
      </div>

      <p className="mt-4 text-center text-[11px] text-slate-400">
        页面由 A 负责，数据与 AI 服务由 B 接入；本单数据保存在本组共享数据库中。
      </p>
    </main>
  )
}
