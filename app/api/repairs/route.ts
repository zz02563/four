// app/api/repairs/route.ts
// 负责人：B
// GET  /api/repairs?status=all|pending|processing|done   列表（同组可见）
// POST /api/repairs                                      新建报修
// 未登录返回 401；必填缺失返回 400，不生成空单。

import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/supabase/server'

const STATUS_LIST = ['pending', 'processing', 'done'] as const

export async function GET(req: Request) {
  const { supabase, user } = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录，无法读取报修' }, { status: 401 })

  const status = new URL(req.url).searchParams.get('status') ?? 'all'
  if (status !== 'all' && !STATUS_LIST.includes(status as (typeof STATUS_LIST)[number])) {
    return NextResponse.json({ error: '状态筛选值不合法' }, { status: 400 })
  }

  let query = supabase
    .from('repairs')
    .select('id, reporter_name, office_area, device, fault_desc, status, created_at, updated_at, group_code, ai_advice')
    .order('created_at', { ascending: false })

  if (status !== 'all') query = query.eq('status', status)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: '读取报修失败：' + error.message }, { status: 500 })

  return NextResponse.json({ items: data ?? [] })
}

export async function POST(req: Request) {
  const { supabase, user } = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录，无法提交报修' }, { status: 401 })

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: '提交内容不是合法 JSON' }, { status: 400 })
  }

  const reporter = str(body.reporter)
  const area = str(body.area)
  const device = str(body.device)
  const description = str(body.description)

  const missing: string[] = []
  if (!reporter) missing.push('报修人姓名')
  if (!area) missing.push('办公区')
  if (!device) missing.push('设备名称')
  if (!description) missing.push('故障描述')

  if (missing.length > 0) {
    return NextResponse.json({ error: `请填写：${missing.join('、')}`, fields: missing }, { status: 400 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('group_code')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile?.group_code) {
    return NextResponse.json({ error: '当前账号没有小组档案，请检查 public.profiles' }, { status: 403 })
  }

  // 编号：BX-年月日-当天下一个序号；唯一键冲突时重试一次
  const prefix = makePrefix()
  const { count } = await supabase
    .from('repairs')
    .select('id', { count: 'exact', head: true })
    .like('id', `${prefix}-%`)

  const nextId = `${prefix}-${String((count ?? 0) + 1).padStart(3, '0')}`

  const { data, error } = await supabase
    .from('repairs')
    .insert({
      id: nextId,
      reporter_name: reporter,
      office_area: area,
      device,
      fault_desc: description,
      status: 'pending',
      group_code: profile.group_code,
      created_by: user.id,
    })
    .select('id')
    .single()

  if (error) {
    // 23505 = 唯一键冲突：两个人同时提交时同一序号被占用
    if (error.code === '23505') {
      return NextResponse.json({ error: '编号冲突，请重新提交一次' }, { status: 409 })
    }
    return NextResponse.json({ error: '保存报修失败：' + error.message }, { status: 500 })
  }

  return NextResponse.json({ item: data }, { status: 201 })
}

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

function makePrefix() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `BX-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
}
