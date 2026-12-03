'use client'

import { useState } from 'react'
import { saveSuggestions } from '@/lib/store'
import type { Repair } from '@/lib/types'

function mockSuggestions(repair: Repair): string[] {
  const device = repair.device || '设备'
  return [
    `先检查${device}的电源与连接线是否松动，确认指示灯是否正常，并尝试断电 10 秒后重新上电。`,
    `确认${device}当前的任务队列或报错提示，记录提示原文；若队列有堆积，先清理未完成任务再重试一次。`,
    `若以上步骤无效，请不要自行拆机，把报修编号 ${repair.id} 和报错原文补充到报修记录，等待专业维修人员处理。`,
  ]
}

export default function SuggestionPanel({ repair, onChanged }: { repair: Repair; onChanged: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const suggestions = repair.suggestions ?? []

  async function generate() {
    if (loading) return
    setError('')
    setLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1200))
      const result = mockSuggestions(repair)
      const saved = await saveSuggestions(repair.id, result)
      if (!saved) throw new Error('save failed')
      onChanged()
    } catch {
      setError('暂时无法获取建议，可稍后重试；原报修内容和已有建议不受影响。')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-800">排查建议</p>
          <p className="mt-0.5 text-xs text-slate-500">
            根据本单的设备与故障描述生成三条建议，仅供参考
            <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-700">
              当前为模拟结果
            </span>
          </p>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            loading
              ? 'cursor-not-allowed bg-slate-200 text-slate-500'
              : 'bg-slate-900 text-white hover:bg-slate-800'
          }`}
        >
          {loading ? '正在生成…' : suggestions.length > 0 ? '重新生成建议' : '获取排查建议'}
        </button>
      </div>

      {loading && (
        <p className="mt-3 rounded-lg bg-white px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-200">
          正在生成，请稍候；生成过程中请勿重复点击。
        </p>
      )}

      {error && (
        <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs leading-5 text-red-700 ring-1 ring-red-200">
          {error}
          <button onClick={generate} className="ml-2 font-semibold underline">
            重试
          </button>
        </div>
      )}

      {!loading && suggestions.length > 0 && (
        <ol className="mt-3 space-y-2">
          {suggestions.map((text, index) => (
            <li key={index} className="flex gap-2 rounded-lg bg-white px-3 py-2.5 text-xs leading-5 text-slate-600 ring-1 ring-slate-200">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-semibold text-blue-700">
                {index + 1}
              </span>
              {text}
            </li>
          ))}
        </ol>
      )}

      {!loading && suggestions.length === 0 && !error && (
        <p className="mt-3 text-xs text-slate-400">还没有建议，点击“获取排查建议”生成。</p>
      )}

      <p className="mt-3 text-[11px] leading-5 text-slate-400">
        建议只作参考，不指导带电拆机等危险操作；需要专业维修时请联系维修人员。
      </p>
    </div>
  )
}
