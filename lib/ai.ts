// lib/ai.ts
// 负责人：B
// 作用：只在服务端调用 AI 服务，为一条报修生成三条排查建议。
// 安全：密钥只读服务端环境变量 AI_API_KEY（不能以 NEXT_PUBLIC_ 开头）；
//       日志不写密钥、完整返回体和用户个人信息；提示词禁止带电拆机等危险操作。

type AdviceResult =
  | { ok: true; advice: string[] }
  | { ok: false; reason: 'config' | 'upstream' | 'bad-shape'; detail?: string }

const SYSTEM_PROMPT = `你是一名面向普通办公人员的设备维护助手。
根据用户给出的“设备”和“故障描述”，给出三条中文排查建议。
要求：
1. 三条建议具体、通俗、按顺序可执行，每条不超过 60 字；
2. 只做安全检查：断电、查线缆、查纸张、重启、清理缓存、登记报修等；
3. 严禁指导带电拆机、拆电池、接触裸露电路、自行更换内部零件等危险操作；
4. 涉及电源、内部结构或需要专业工具时，明确写“请断电报修，交由专业人员处理”；
5. 不要编造品牌型号、保修政策或价格；
6. 只输出 JSON，格式为 {"advice":["建议一","建议二","建议三"]}，不要输出其他文字。`

export async function generateAdvice(device: string, faultDesc: string): Promise<AdviceResult> {
  const baseUrl = process.env.AI_BASE_URL
  const apiKey = process.env.AI_API_KEY
  const model = process.env.AI_MODEL

  if (!baseUrl || !apiKey || !model) {
    return { ok: false, reason: 'config', detail: 'AI 环境变量未配置完整' }
  }

  let res: Response
  try {
    res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 400,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `设备：${device}\n故障描述：${faultDesc}\n请给出三条排查建议。` },
        ],
        // 火山方舟等支持“深度思考”的模型：关掉思考链，否则一次生成要 40 秒以上，
        // 会撞上 Vercel 函数超时。模型不支持该字段时把 AI_DISABLE_THINKING 置 0 即可。
        ...(process.env.AI_DISABLE_THINKING === '1'
          ? { thinking: { type: 'disabled' as const } }
          : {}),
      }),
      signal: AbortSignal.timeout(25_000),
    })
  } catch {
    return { ok: false, reason: 'upstream', detail: '请求超时或网络异常' }
  }

  if (!res.ok) return { ok: false, reason: 'upstream', detail: `AI 服务返回 ${res.status}` }

  let text = ''
  try {
    const data = await res.json()
    text = data?.choices?.[0]?.message?.content ?? ''
  } catch {
    return { ok: false, reason: 'upstream', detail: 'AI 返回内容无法解析' }
  }

  const advice = parseAdvice(text)
  if (!advice) return { ok: false, reason: 'bad-shape', detail: '建议条数或格式异常' }
  return { ok: true, advice }
}

/** 宽松解析：优先 JSON，失败按行切分；最终必须正好三条 */
function parseAdvice(raw: string): string[] | null {
  let list: unknown = null

  const match = raw.match(/\{[\s\S]*\}/)
  if (match) {
    try {
      const obj = JSON.parse(match[0])
      if (Array.isArray(obj?.advice)) list = obj.advice
    } catch {
      // 走按行解析
    }
  }

  if (!Array.isArray(list)) {
    list = raw
      .split('\n')
      .map((line) => line.replace(/^[\s\-*•]+/, '').replace(/^\d+[.、)）]\s*/, '').trim())
      .filter((line) => line.length > 0)
  }

  const cleaned = (list as unknown[])
    .filter((x): x is string => typeof x === 'string')
    .map((x) => x.trim())
    .filter((x) => x.length > 0)
    .slice(0, 3)

  return cleaned.length === 3 ? cleaned : null
}
