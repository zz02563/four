export type RepairStatus = 'pending' | 'processing' | 'done'

export interface Repair {
  id: string
  reporter: string
  area: string
  device: string
  description: string
  status: RepairStatus
  createdAt: string
  group: string
  suggestions: string[]
  demo?: boolean
}

export interface RepairInput {
  reporter: string
  area: string
  device: string
  description: string
}

export const AREAS = ['总部A座', '总部B座', '研发中心', '客服中心', '仓储区']

export const STATUS_META: Record<RepairStatus, { label: string; className: string; dot: string }> = {
  pending: { label: '待处理', className: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
  processing: { label: '处理中', className: 'bg-sky-50 text-sky-700 ring-sky-200', dot: 'bg-sky-500' },
  done: { label: '已完成', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
}

export const STATUS_FLOW: RepairStatus[] = ['pending', 'processing', 'done']

export function nextStatus(status: RepairStatus): RepairStatus | null {
  const idx = STATUS_FLOW.indexOf(status)
  return idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null
}

export function formatTime(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
