'use client'

// components/SuggestionPanel.tsx
// 页面由 A 负责，B 在 b-ai 只替换“生成按钮”背后的数据来源：
// 原来用本地模拟结果，现在调用 POST /api/repairs/:id/advice（真实生成并保存）。
// 布局、文案层次与交互设计保持 A 的版本。

import { useEffect, useState } from 'react'
import { generateSuggestions } from '@/lib/store'
import type { Repair } from '@/lib/types'

export default function SuggestionPanel({ repair, onChanged }: { repair: Repair; onChanged: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [localAdvice, setLocalAdvice] = useState<string[]>(repair.suggestions ?? [])
  const [unsaved, setUnsaved] = useState(false)

  const suggestions = localAdvice

  useEffect(() => {
    setLocalAdvice(repair.suggestions ?? [])
    setUnsaved(false)
  }, [repair.suggestions])

  async function generate() {
    if (loading) return
    setError('')
    setUnsaved(false)
    setLoading(true)
    try {
      const result = await generateSuggestions(repair.id)
      setLocalAdvice(result.advice)
      if (!result.saved) {
        setUnsaved(true)
      } else {
        onChanged()
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('正在生成')) {
        setError('正在生成，请稍候；生成过程中请勿重复点击。')
      } else if (err instanceof Error && err.message.includes('未登录')) {
        setError('未登录或登录已过期，无法生成建议。')
      } else {
        setError('暂时无法获取建议，可稍后重试；原报修内容和已有建议不受影响。')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-800">排查建议</p>
          <p className="mt-0.5 text-xs text-slate-500">根据本单的设备与故障描述生成三条建议，仅供参考</p>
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
          {loading ? '正在生成…' : suggestions.length > 0 ? '重新查看建议' : '获取排查建议'}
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
            <li
              key={index}
              className="flex gap-2 rounded-lg bg-white px-3 py-2.5 text-xs leading-5 text-slate-600 ring-1 ring-slate-200"
            >
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-semibold text-blue-700">
                {index + 1}
              </span>
              {text}
            </li>
          ))}
        </ol>
      )}

      {unsaved && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800 ring-1 ring-amber-200">
          建议已生成，但没有保存成功；刷新后这些建议会消失，请稍后重试。
        </p>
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
