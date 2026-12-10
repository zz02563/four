'use client'

// components/AuthBar.tsx
// 负责人：B
// 作用：页面顶部显示当前登录账号与退出入口；未登录时给出登录链接。

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getSessionUser } from '@/lib/store'

type User = { email: string; displayName: string; group?: string }

export default function AuthBar() {
  const [user, setUser] = useState<User | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let alive = true
    getSessionUser()
      .then((u) => {
        if (alive) setUser(u)
      })
      .finally(() => {
        if (alive) setLoaded(true)
      })
    return () => {
      alive = false
    }
  }, [])

  if (!loaded) {
    return <span className="text-xs text-slate-400">检查登录状态…</span>
  }

  if (!user) {
    return (
      <span className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
        >
          登录
        </Link>
        <Link
          href="/register"
          className="rounded-full border border-blue-200 px-3.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
        >
          注册
        </Link>
      </span>
    )
  }

  return (
    <span className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
      已登录：{user.displayName}
      {user.group ? `（${user.group}）` : ''}
      <Link href="/login" className="text-emerald-600 underline">
        切换
      </Link>
      <form action="/api/auth/signout" method="post">
        <button type="submit" className="text-emerald-600 underline">
          退出
        </button>
      </form>
    </span>
  )
}
