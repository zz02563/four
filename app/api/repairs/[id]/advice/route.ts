// app/api/repairs/[id]/advice/route.ts
// 负责人：B
// POST /api/repairs/:id/advice  生成三条排查建议并保存到该报修
// 约定见 docs/ai-agreement.md：
//   - 必须登录，且只能操作本组、自己有权查看的报修（不存在与无权统一 404）
//   - 只在用户点击时调用；同一用户对同一报修 5 秒冷却，防连续点击重复消耗
//   - 已有建议直接复用，不再消耗额度
//   - 失败可区分：503 服务不可用 / 502 条数异常 / 500 已生成但保存失败

import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/supabase/server'
import { generateAdvice } from '@/lib/ai'

// AI 生成可能需要几秒，显式声明函数最长执行时间（Vercel 默认 10s 会掐断）
export const maxDuration = 30

const cooldown = new Map<string, number>()
const COOLDOWN_MS = 5_000

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const { supabase, user } = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录，无法获取建议' }, { status: 401 })

  const id = decodeURIComponent(params.id)

  const { data: repair, error: readError } = await supabase
    .from('repairs')
    .select('id, device, fault_desc, ai_advice, ai_advice_at')
    .eq('id', id)
    .maybeSingle()

  if (readError) return NextResponse.json({ error: '读取报修失败：' + readError.message }, { status: 500 })
  if (!repair) return NextResponse.json({ error: '报修不存在或无权访问' }, { status: 404 })

  // 已有三条建议：直接返回，不重复调用
  if (Array.isArray(repair.ai_advice) && repair.ai_advice.length === 3) {
    return NextResponse.json({
      advice: repair.ai_advice,
      saved: true,
      cached: true,
      generated_at: repair.ai_advice_at,
    })
  }

  const key = `${user.id}:${id}`
  const now = Date.now()
  if (now - (cooldown.get(key) ?? 0) < COOLDOWN_MS) {
    return NextResponse.json({ error: '正在生成，请稍候再试' }, { status: 429 })
  }
  cooldown.set(key, now)

  const result = await generateAdvice(repair.device, repair.fault_desc)

  if (!result.ok) {
    if (result.reason === 'bad-shape') {
      return NextResponse.json({ error: '暂无法获取建议：返回条数异常，请稍后重试' }, { status: 502 })
    }
    // 具体原因只进服务端日志，对外统一表述
    console.error('[advice] AI 调用失败', { reason: result.reason, detail: result.detail, repair: id })
    return NextResponse.json({ error: '暂时无法获取建议，请稍后重试' }, { status: 503 })
  }

  const { error: saveError } = await supabase
    .from('repairs')
    .update({ ai_advice: result.advice, ai_advice_at: new Date().toISOString() })
    .eq('id', id)

  if (saveError) {
    console.error('[advice] 保存失败', { repair: id, message: saveError.message })
    return NextResponse.json(
      {
        error: '建议已生成，但没有保存成功，刷新后会丢失。请稍后重试。',
        code: 'ADVICE_SAVE_FAILED',
        advice: result.advice,
        saved: false,
      },
      { status: 500 },
    )
  }

  return NextResponse.json({
    advice: result.advice,
    saved: true,
    cached: false,
    generated_at: new Date().toISOString(),
  })
}
