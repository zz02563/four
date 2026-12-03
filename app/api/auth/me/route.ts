// app/api/auth/me/route.ts
// 负责人：B
// 作用：给页面顶部显示“当前登录账号”。未登录返回 user: null（不是错误）。

import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/supabase/server'

export async function GET() {
  const { supabase, user } = await getCurrentUser()
  if (!user) return NextResponse.json({ user: null })

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, group_code')
    .eq('id', user.id)
    .maybeSingle()

  return NextResponse.json({
    user: {
      email: user.email ?? '',
      displayName: profile?.display_name ?? user.email ?? '测试账号',
      group: profile?.group_code ?? '',
    },
  })
}
