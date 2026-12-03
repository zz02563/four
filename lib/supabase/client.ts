'use client'

// lib/supabase/client.ts
// 负责人：B
// 作用：浏览器端只用于登录、退出这类身份操作。
// 这里只能出现可公开的 anon key；数据读写都走 /api 路由，由服务端校验身份。

import { createBrowserClient } from '@supabase/ssr'

export function supabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
