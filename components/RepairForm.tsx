'use client'

import { useState } from 'react'
import { AREAS, type RepairInput } from '@/lib/types'
import { createRepair } from '@/lib/store'

type Errors = Partial<Record<keyof RepairInput, string>>

const EMPTY: RepairInput = { reporter: '', area: '', device: '', description: '' }

export default function RepairForm() {
  const [form, setForm] = useState<RepairInput>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [notice, setNotice] = useState('')

  function update<K extends keyof RepairInput>(key: K, value: RepairInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
    setNotice('')
  }

  function validate(): boolean {
    const next: Errors = {}
    if (!form.reporter.trim()) next.reporter = '请填写报修人姓名'
    if (!form.area) next.area = '请选择办公区'
    if (!form.device.trim()) next.device = '请填写设备名称'
    if (!form.description.trim()) next.description = '请描述故障现象，便于安排处理'
    else if (form.description.trim().length < 5) next.description = '故障描述太短，请至少写 5 个字'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    const created = createRepair(form)
    setForm(EMPTY)
    setErrors({})
    setNotice(`已提交，报修编号 ${created.id}。当前为演示数据，仅保存在本浏览器。`)
  }

  const fieldClass = (key: keyof RepairInput) =>
    `mt-1.5 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-800 outline-none transition ${
      errors[key]
        ? 'border-red-400 focus:border-red-400'
        : 'border-slate-200 focus:border-blue-500'
    }`

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div>
        <label className="text-sm font-medium text-slate-700" htmlFor="reporter">
          报修人姓名 <span className="text-red-500">*</span>
        </label>
        <input
          id="reporter"
          value={form.reporter}
          onChange={(e) => update('reporter', e.target.value)}
          placeholder="填写测试姓名"
          className={fieldClass('reporter')}
        />
        {errors.reporter && <p className="mt-1 text-xs text-red-600">{errors.reporter}</p>}
      </div>

      <div>
        <label className="text-sm font-medium text-slate-700" htmlFor="area">
          办公区 <span className="text-red-500">*</span>
        </label>
        <select
          id="area"
          value={form.area}
          onChange={(e) => update('area', e.target.value)}
          className={fieldClass('area')}
        >
          <option value="">请选择办公区</option>
          {AREAS.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
        {errors.area && <p className="mt-1 text-xs text-red-600">{errors.area}</p>}
      </div>

      <div>
        <label className="text-sm font-medium text-slate-700" htmlFor="device">
          设备名称 <span className="text-red-500">*</span>
        </label>
        <input
          id="device"
          value={form.device}
          onChange={(e) => update('device', e.target.value)}
          placeholder="例如：打印机、办公电脑、投影仪"
          className={fieldClass('device')}
        />
        {errors.device && <p className="mt-1 text-xs text-red-600">{errors.device}</p>}
      </div>

      <div>
        <label className="text-sm font-medium text-slate-700" htmlFor="description">
          故障描述 <span className="text-red-500">*</span>
        </label>
        <textarea
          id="description"
          rows={4}
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          placeholder="例如：发送打印任务后没有反应，面板提示缺纸"
          className={`${fieldClass('description')} resize-none`}
        />
        {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
      </div>

      <button
        type="submit"
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 active:bg-blue-800"
      >
        提交报修
      </button>

      {notice && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs leading-5 text-emerald-700 ring-1 ring-emerald-200">
          {notice}
        </p>
      )}
    </form>
  )
}
