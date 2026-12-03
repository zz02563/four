'use client'

import { STATUS_META, type RepairStatus } from '@/lib/types'

const OPTIONS: Array<{ value: 'all' | RepairStatus; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: STATUS_META.pending.label },
  { value: 'processing', label: STATUS_META.processing.label },
  { value: 'done', label: STATUS_META.done.label },
]

export default function StatusFilter({
  value,
  counts,
  onChange,
}: {
  value: 'all' | RepairStatus
  counts: Record<'all' | RepairStatus, number>
  onChange: (next: 'all' | RepairStatus) => void
}) {
  return (
    <div role="tablist" aria-label="按状态筛选" className="flex flex-wrap gap-2">
      {OPTIONS.map((option) => {
        const active = value === option.value
        return (
          <button
            key={option.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              active
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {option.label}
            <span className={`ml-1.5 ${active ? 'text-blue-100' : 'text-slate-400'}`}>{counts[option.value]}</span>
          </button>
        )
      })}
    </div>
  )
}
