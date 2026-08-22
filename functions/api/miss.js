/**
 * Cloudflare Pages Functions — /api/miss
 *
 * POST /api/miss  空振りカウントを加算する
 * GET  /api/miss  指定自治体の空振り記録を取得する
 *
 * KV バインディング名: MISS_KV
 * KV キー形式: miss:{municipality_code}:{frequency}:{physical}:{career}
 * KV 値形式: { count: number, last: string (ISO 8601) }
 */

const VALID = {
  municipality_code: ['13105', '13107', '13112'],
  frequency: ['週1回', '週2〜3回', '月に数回', '不定期'],
  physical: ['平気', '軽作業', '座り仕事'],
  career: ['事務', '専門・技術', '販売・接客', '製造・技能', 'その他'],
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

/** POST /api/miss */
async function handlePost(context) {
  let body
  try {
    body = await context.request.json()
  } catch {
    return json({ error: 'municipality_code, frequency, physical, career は必須です' }, 400)
  }

  const { municipality_code, frequency, physical, career } = body ?? {}

  if (!municipality_code || !frequency || !physical || !career) {
    return json({ error: 'municipality_code, frequency, physical, career は必須です' }, 400)
  }

  if (
    !VALID.municipality_code.includes(municipality_code) ||
    !VALID.frequency.includes(frequency) ||
    !VALID.physical.includes(physical) ||
    !VALID.career.includes(career)
  ) {
    return json({ error: 'municipality_code, frequency, physical, career は必須です' }, 400)
  }

  try {
    const kv = context.env.MISS_KV
    const key = `miss:${municipality_code}:${frequency}:${physical}:${career}`
    const existing = await kv.get(key, { type: 'json' })
    const count = (existing?.count ?? 0) + 1
    await kv.put(key, JSON.stringify({ count, last: new Date().toISOString() }))
    return json({ count })
  } catch {
    return json({ error: 'Internal server error' }, 500)
  }
}

/** GET /api/miss?municipality_code=13105 */
async function handleGet(context) {
  const url = new URL(context.request.url)
  const municipality_code = url.searchParams.get('municipality_code')

  if (!municipality_code) {
    return json({ error: 'municipality_code は必須です' }, 400)
  }

  if (!VALID.municipality_code.includes(municipality_code)) {
    return json({ error: 'municipality_code は必須です' }, 400)
  }

  try {
    const kv = context.env.MISS_KV
    const prefix = `miss:${municipality_code}:`
    const list = await kv.list({ prefix })

    const records = await Promise.all(
      list.keys.map(async ({ name }) => {
        // キー形式: miss:{code}:{frequency}:{physical}:{career}
        const parts = name.split(':')
        // parts[0]=miss, parts[1]=code, parts[2]=frequency, parts[3]=physical, parts[4]=career
        const value = await kv.get(name, { type: 'json' })
        return {
          frequency: parts[2],
          physical: parts[3],
          career: parts[4],
          count: value?.count ?? 0,
          last: value?.last ?? null,
        }
      })
    )

    records.sort((a, b) => b.count - a.count)

    return json({ municipality_code, records })
  } catch {
    return json({ error: 'Internal server error' }, 500)
  }
}

export async function onRequest(context) {
  const method = context.request.method
  if (method === 'POST') return handlePost(context)
  if (method === 'GET') return handleGet(context)
  return json({ error: 'Method not allowed' }, 405)
}
