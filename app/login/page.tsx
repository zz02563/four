'use client'

// app/login/page.tsx
// 负责人：B
// 作用：登录入口；登录后回到报修列表。旁边提供“去注册”入口。

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabaseBrowser } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setMessage('请填写邮箱和密码')
      return
    }

    setBusy(true)
    setMessage('')
    const supabase = supabaseBrowser()
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)

    if (error) {
      setMessage(error.message === 'Invalid login credentials' ? '邮箱或密码不正确' : `登录失败：${error.message}`)
      return
    }
    router.push('/')
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-medium text-blue-600">办公设备报修</p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">智能报修小助手</h1>
        <p className="mt-1 text-sm text-slate-500">未登录无法查看或提交报修；没有账号可先注册。</p>

        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">邮箱</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="a-test@example.com"
              autoComplete="username"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-blue-500"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">密码</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-blue-500"
            />
          </label>

          {message && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 ring-1 ring-red-200">{message}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            {busy ? '正在登录…' : '登录'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-400">
          没有账号？
          <Link href="/register" className="text-blue-600 hover:underline">
            注册新账号
          </Link>
          <span className="mx-2 text-slate-300">·</span>
          <Link href="/" className="text-blue-600 hover:underline">
            返回报修列表
          </Link>
        </p>
      </div>
    </main>
  )
}
