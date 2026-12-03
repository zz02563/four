// lib/supabase/server.ts
// 负责人：B
// 作用：在服务端（API 路由 / middleware）以“当前登录用户”的身份访问 Supabase。
// 只用 anon key + 用户登录 cookie，权限由 RLS 判断；绝不在服务端使用 service_role key。

import { cookies } from 'next/headers'
import { createServerClient, type CookieOptions } from '@supabase/ssr'

export async function createSupabaseServer() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          } catch {
            // Server Component 中不能写 cookie；由 middleware 负责刷新
          }
        },
      },
    },
  )
}

/** 当前登录用户；未登录返回 null，调用方负责返回 401 */
export async function getCurrentUser() {
  const supabase = await createSupabaseServer()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return { supabase, user: null }
  return { supabase, user: data.user }
}
