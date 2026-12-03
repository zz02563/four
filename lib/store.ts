/**
 * 演示数据层（A 的临时实现）
 * ---------------------------------------------------------
 * 这里只用于 A 在没有接上 B 的 Supabase 之前，验证页面显示与交互。
 * 数据存在浏览器 localStorage，只对本机本浏览器可见，**不是共享数据库**。
 *
 * 与 B 的接口约定（B 接真实数据时只需替换本文件的内部实现，函数签名不变）：
 *   listRepairs(): Repair[]
 *   getRepair(id: string): Repair | null
 *   createRepair(input: RepairInput): Repair
 *   updateStatus(id: string, status: RepairStatus): Repair | null
 *   saveSuggestions(id: string, suggestions: string[]): Repair | null
 */
import type { Repair, RepairInput, RepairStatus } from './types'

const KEY = 'smart-repair-demo-v1'
const EVENT = 'smart-repair-demo-change'
const GROUP = '第四组'

function seed(): Repair[] {
  return [
    {
      id: 'BX-20261201-001',
      reporter: '张三',
      area: '总部A座',
      device: '打印机',
      description: '发送打印任务后没有反应，打印队列一直显示等待。',
      status: 'processing',
      createdAt: '2026-12-01T09:24:00+08:00',
      group: GROUP,
      suggestions: [],
      demo: true,
    },
    {
      id: 'BX-20261201-002',
      reporter: '李四',
      area: '客服中心',
      device: '办公电脑',
      description: '开机后屏幕闪烁，接投影仪时无信号。',
      status: 'pending',
      createdAt: '2026-12-01T14:05:00+08:00',
      group: GROUP,
      suggestions: [],
      demo: true,
    },
  ]
}

function read(): Repair[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) {
      const data = seed()
      window.localStorage.setItem(KEY, JSON.stringify(data))
      return data
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Repair[]) : []
  } catch {
    return []
  }
}

function write(data: Repair[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(KEY, JSON.stringify(data))
  window.dispatchEvent(new Event(EVENT))
}

export function listRepairs(): Repair[] {
  return read().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

export function getRepair(id: string): Repair | null {
  return read().find((item) => item.id === id) ?? null
}

export function createRepair(input: RepairInput): Repair {
  const data = read()
  const now = new Date()
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`
  const seq = String(data.length + 1).padStart(3, '0')
  const repair: Repair = {
    id: `BX-${datePart}-${seq}`,
    reporter: input.reporter.trim(),
    area: input.area,
    device: input.device.trim(),
    description: input.description.trim(),
    status: 'pending',
    createdAt: now.toISOString(),
    group: GROUP,
    suggestions: [],
  }
  write([repair, ...data])
  return repair
}

export function updateStatus(id: string, status: RepairStatus): Repair | null {
  const data = read()
  const target = data.find((item) => item.id === id)
  if (!target) return null
  target.status = status
  write(data)
  return target
}

export function saveSuggestions(id: string, suggestions: string[]): Repair | null {
  const data = read()
  const target = data.find((item) => item.id === id)
  if (!target) return null
  target.suggestions = suggestions
  write(data)
  return target
}

export function subscribe(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener(EVENT, listener)
  return () => window.removeEventListener(EVENT, listener)
}
