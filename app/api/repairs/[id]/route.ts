// app/api/repairs/[id]/route.ts
// 负责人：B
// GET   /api/repairs/:id   详情（含已保存的 AI 建议）
// PATCH /api/repairs/:id   修改状态
// 不存在与无权访问统一返回 404，不泄露“这条记录是否存在”。

import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/supabase/server'

const STATUS_LIST = ['pending', 'processing', 'done'] as const

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const { supabase, user } = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录，无法查看报修' }, { status: 401 })

  const id = decodeURIComponent(params.id)
  const { data, error } = await supabase
    .from('repairs')
    .select('id, reporter_name, office_area, device, fault_desc, status, created_at, updated_at, group_code, ai_advice')
    .eq('id', id)
    .maybeSingle()

  if (error) return NextResponse.json({ error: '读取详情失败：' + error.message }, { status: 500 })
  if (!data) return NextResponse.json({ error: '报修不存在或无权查看' }, { status: 404 })

  return NextResponse.json({ item: data })
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { supabase, user } = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录，无法修改状态' }, { status: 401 })

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: '提交内容不是合法 JSON' }, { status: 400 })
  }

  const status = typeof body.status === 'string' ? body.status.trim() : ''
  if (!STATUS_LIST.includes(status as (typeof STATUS_LIST)[number])) {
    return NextResponse.json({ error: '状态只能是 pending、processing、done' }, { status: 400 })
  }

  const id = decodeURIComponent(params.id)
  const { data, error } = await supabase
    .from('repairs')
    .update({ status })
    .eq('id', id)
    .select('id, status, updated_at')
    .maybeSingle()

  if (error) return NextResponse.json({ error: '更新状态失败：' + error.message }, { status: 500 })
  if (!data) return NextResponse.json({ error: '报修不存在或无权修改' }, { status: 404 })

  return NextResponse.json({ item: data })
}
