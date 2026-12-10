'use client'

// app/register/page.tsx
// 负责人：B
// 作用：自助注册入口。填写姓名、邮箱、密码后创建 Supabase 账号，
//       触发器会自动在 profiles 建档并归入“第四组”，与现有同组数据互通。
// 注意：注册只在浏览器端发起；真实数据读写仍走服务端 /api 路由。

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabaseBrowser } from '@/lib/supabase/client'

export default function RegisterPage() {
  const router = useRouter()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')

  function validate(): string {
    const name = displayName.trim()
    const mail = email.trim()
    if (name.length < 2) return '请填写至少 2 个字的姓名'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return '邮箱格式不正确'
    if (password.length < 8) return '密码至少 8 位'
    if (password !== confirmPassword) return '两次输入的密码不一致'
    return ''
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const err = validate()
    if (err) {
      setMessage(err)
      setNotice('')
      return
    }

    setBusy(true)
    setMessage('')
    setNotice('')

    const supabase = supabaseBrowser()
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { display_name: displayName.trim() },
      },
    })
    setBusy(false)

    if (error) {
      const msg = error.message.toLowerCase()
      if (msg.includes('already registered') || msg.includes('email_already_exists')) {
        setMessage('该邮箱已注册，请直接登录')
      } else if (msg.includes('password')) {
        setMessage(`密码不合要求：${error.message}`)
      } else {
        setMessage(`注册失败：${error.message}`)
      }
      return
    }

    // 项目若开启了“邮箱确认”，注册后不会直接产生会话，需要去邮箱点链接确认后再登录。
    if (data.session) {
      router.push('/')
      return
    }
    setNotice('注册成功。若项目要求邮箱确认，请先到邮箱点击确认链接，再返回登录页登录。')
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-medium text-blue-600">办公设备报修</p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">注册新账号</h1>
        <p className="mt-1 text-sm text-slate-500">注册后自动归入本组（第四组），与组内成员共享报修记录。</p>

        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">姓名</span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="例如：张三"
              autoComplete="name"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-blue-500"
            />
          </label>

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
            <span className="text-sm font-medium text-slate-700">密码（至少 8 位）</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-blue-500"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">确认密码</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-blue-500"
            />
          </label>

          {message && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 ring-1 ring-red-200">{message}</p>
          )}
          {notice && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700 ring-1 ring-emerald-200">{notice}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            {busy ? '正在注册…' : '注册'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-400">
          已有账号？
          <Link href="/login" className="text-blue-600 hover:underline">
            去登录
          </Link>
        </p>
      </div>
    </main>
  )
}
