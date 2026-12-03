/**
 * 数据层（B 的实现）—— 替换 A 的演示版 store，函数名保持一致，但改为异步。
 * ---------------------------------------------------------
 * 为什么改成异步：真实数据在 Supabase 服务器上，必须等请求返回，
 * 不能像 localStorage 那样同步读取。页面调用处相应加了 await（见 PR 说明）。
 *
 * 约定变更（已写入 docs/b-data.md 并通知 A）：
 *   listRepairs(status?) : Promise<Repair[]>
 *   getRepair(id)        : Promise<Repair | null>
 *   createRepair(input)  : Promise<Repair>
 *   updateStatus(id, s)  : Promise<Repair | null>
 *   generateSuggestions(id)  : Promise<{advice, saved, cached}>  // b-ai 接入真实 AI
 *
 * 所有请求都带登录 cookie，未登录时接口返回 401，页面据此提示“请先登录”。
 */
import type { Repair, RepairInput, RepairStatus } from './types'

type Row = {
  id: string
  reporter_name: string
  office_area: string
  device: string
  fault_desc: string
  status: RepairStatus
  created_at: string
  group_code: string
  ai_advice: string[] | null
}

function toRepair(row: Row): Repair {
  return {
    id: row.id,
    reporter: row.reporter_name,
    area: row.office_area,
    device: row.device,
    description: row.fault_desc,
    status: row.status,
    createdAt: row.created_at,
    group: row.group_code,
    suggestions: Array.isArray(row.ai_advice) ? row.ai_advice : [],
  }
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    cache: 'no-store',
  })

  let data: any = null
  try {
    data = await res.json()
  } catch {
    // 空响应体
  }

  if (!res.ok) {
    throw new ApiError(res.status, data?.error ?? `请求失败（${res.status}）`)
  }
  return data as T
}

export async function listRepairs(status: 'all' | RepairStatus = 'all'): Promise<Repair[]> {
  const data = await request<{ items: Row[] }>(`/api/repairs?status=${status}`)
  return data.items.map(toRepair)
}

export async function getRepair(id: string): Promise<Repair | null> {
  try {
    const data = await request<{ item: Row }>(`/api/repairs/${encodeURIComponent(id)}`)
    return toRepair(data.item)
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null
    throw e
  }
}

export async function createRepair(input: RepairInput): Promise<Repair> {
  const data = await request<{ item: { id: string } }>('/api/repairs', {
    method: 'POST',
    body: JSON.stringify({
      reporter: input.reporter,
      area: input.area,
      device: input.device,
      description: input.description,
    }),
  })

  // 新建接口只回编号；其余字段以本地输入为准，避免多一次往返
  return {
    id: data.item.id,
    reporter: input.reporter.trim(),
    area: input.area,
    device: input.device.trim(),
    description: input.description.trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
    group: '第四组',
    suggestions: [],
  }
}

export async function updateStatus(id: string, status: RepairStatus): Promise<Repair | null> {
  try {
    const data = await request<{ item: { id: string; status: RepairStatus; updated_at: string } }>(
      `/api/repairs/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
    )
    return await getRepair(data.item.id)
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null
    throw e
  }
}

export type AdviceResult = {
  advice: string[]
  saved: boolean
  cached?: boolean
}

/**
 * 生成排查建议（真实 AI 服务）。
 * 特殊处理 500 + ADVICE_SAVE_FAILED：建议已生成但没保存，调用方要据此提示“未保存成功”。
 */
export async function generateSuggestions(id: string): Promise<AdviceResult> {
  const res = await fetch(`/api/repairs/${encodeURIComponent(id)}/advice`, { method: 'POST' })
  let data: any = null
  try {
    data = await res.json()
  } catch {
    // 空响应
  }

  if (res.ok) {
    return { advice: data.advice as string[], saved: true, cached: Boolean(data.cached) }
  }

  if (res.status === 500 && data?.code === 'ADVICE_SAVE_FAILED' && Array.isArray(data.advice)) {
    return { advice: data.advice as string[], saved: false }
  }

  throw new ApiError(res.status, data?.error ?? `生成建议失败（${res.status}）`)
}

/** 页面顶部登录状态用；未登录返回 null */
export async function getSessionUser(): Promise<{ email: string; displayName: string } | null> {
  try {
    const data = await request<{ user: { email: string; displayName: string } | null }>('/api/auth/me')
    return data.user
  } catch {
    return null
  }
}

/** 保留订阅接口：真实数据没有跨标签页本地事件，这里改为空实现，避免页面改导入 */
export function subscribe(_listener: () => void): () => void {
  return () => {}
}
