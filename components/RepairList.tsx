'use client'

import Link from 'next/link'
import StatusBadge from './StatusBadge'
import { formatTime, type Repair } from '@/lib/types'

export default function RepairList({ repairs, filterLabel }: { repairs: Repair[]; filterLabel: string }) {
  if (repairs.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-slate-600">{filterLabel}暂无报修记录</p>
        <p className="mt-1 text-xs text-slate-400">换一个筛选项，或在左侧提交一条新报修</p>
      </div>
    )
  }

  return (
    <ul className="space-y-3">
      {repairs.map((item) => (
        <li key={item.id}>
          <Link
            href={`/repairs/${encodeURIComponent(item.id)}`}
            className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-300 hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">{item.device}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{item.description}</p>
              </div>
              <StatusBadge status={item.status} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
              <span className="font-mono">{item.id}</span>
              <span>{item.area}</span>
              <span>{item.reporter}</span>
              <span>{formatTime(item.createdAt)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
