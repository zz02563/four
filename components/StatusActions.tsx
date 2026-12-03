'use client'

import { useEffect, useState } from 'react'
import { getRepair, updateStatus } from '@/lib/store'
import StatusBadge from './StatusBadge'
import { nextStatus, STATUS_META, type Repair } from '@/lib/types'

export default function StatusActions({ repair, onChanged }: { repair: Repair; onChanged: () => void }) {
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setMessage(null)
  }, [repair.status])

  async function advance() {
    const next = nextStatus(repair.status)
    if (!next || busy) return
    setBusy(true)
    setMessage(null)
    try {
      const updated = await updateStatus(repair.id, next)
      if (!updated) throw new Error('这条报修已不存在或无权修改')
      setMessage({ type: 'ok', text: `状态已更新为“${STATUS_META[next].label}”，同组另一位账号刷新即可看到` })
      onChanged()
    } catch (err) {
      const text = err instanceof Error ? err.message : '状态更新失败，请刷新后重试'
      setMessage({ type: 'error', text: text.includes('未登录') ? '未登录，无法修改状态' : text })
    } finally {
      setBusy(false)
    }
  }

  const next = nextStatus(repair.status)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs text-slate-500">当前状态</span>
        <StatusBadge status={repair.status} />
        {next ? (
          <button
            onClick={advance}
            disabled={busy}
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            标记为{STATUS_META[next].label}
          </button>
        ) : (
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-500">已是最终状态</span>
        )}
      </div>
      {message && (
        <p
          className={`rounded-lg px-3 py-2 text-xs ${
            message.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
              : 'bg-red-50 text-red-700 ring-1 ring-red-200'
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  )
}
