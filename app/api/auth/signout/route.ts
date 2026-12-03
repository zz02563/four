// app/api/auth/signout/route.ts
// 负责人：B
// 作用：退出登录并清除服务端登录 cookie；验收“退出后不能读写”用这个入口。

import { NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const supabase = await createSupabaseServer()
  await supabase.auth.signOut()
  return NextResponse.redirect(new URL('/login', req.url), { status: 303 })
}
