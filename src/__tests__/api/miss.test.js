import { describe, it, expect, beforeEach, vi } from 'vitest'
import { onRequest } from '../../../functions/api/miss.js'

// --- KV モックファクトリ ---

function makeKV(initialData = {}) {
  const store = { ...initialData }
  return {
    get: vi.fn(async (key, opts) => {
      const raw = store[key]
      if (raw === undefined) return null
      if (opts?.type === 'json') return JSON.parse(raw)
      return raw
    }),
    put: vi.fn(async (key, value) => {
      store[key] = value
    }),
    list: vi.fn(async ({ prefix } = {}) => {
      const keys = Object.keys(store)
        .filter((k) => (prefix ? k.startsWith(prefix) : true))
        .map((name) => ({ name }))
      return { keys }
    }),
    _store: store,
  }
}

// --- コンテキストヘルパー ---

function makeContext({ method = 'GET', url = 'http://localhost/api/miss', body, kv } = {}) {
  const request = new Request(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  return { request, env: { MISS_KV: kv ?? makeKV() } }
}

// ---

describe('POST /api/miss', () => {
  const VALID_BODY = {
    municipality_code: '13105',
    frequency: '週2〜3回',
    physical: '座り仕事',
    career: '事務',
  }
  const KEY = 'miss:13105:週2〜3回:座り仕事:事務'

  it('TC-A-01: 必須フィールドがすべてあれば 200 を返す', async () => {
    const ctx = makeContext({ method: 'POST', body: VALID_BODY })
    const res = await onRequest(ctx)
    expect(res.status).toBe(200)
  })

  it('TC-A-02: レスポンスに count が含まれる', async () => {
    const ctx = makeContext({ method: 'POST', body: VALID_BODY })
    const res = await onRequest(ctx)
    const data = await res.json()
    expect(typeof data.count).toBe('number')
    expect(data.count).toBeGreaterThanOrEqual(1)
  })

  it('TC-A-03: 初回は count が 1 になる', async () => {
    const kv = makeKV()
    const ctx = makeContext({ method: 'POST', body: VALID_BODY, kv })
    const res = await onRequest(ctx)
    const data = await res.json()
    expect(data.count).toBe(1)
  })

  it('TC-A-04: 既存の count があれば +1 して返す', async () => {
    const kv = makeKV({ [KEY]: JSON.stringify({ count: 11, last: '2026-08-01T00:00:00Z' }) })
    const ctx = makeContext({ method: 'POST', body: VALID_BODY, kv })
    const res = await onRequest(ctx)
    const data = await res.json()
    expect(data.count).toBe(12)
  })

  it('TC-A-05: KV に更新値が書き込まれる', async () => {
    const kv = makeKV({ [KEY]: JSON.stringify({ count: 5, last: '2026-08-01T00:00:00Z' }) })
    const ctx = makeContext({ method: 'POST', body: VALID_BODY, kv })
    await onRequest(ctx)
    expect(kv.put).toHaveBeenCalledTimes(1)
    const putArg = JSON.parse(kv.put.mock.calls[0][1])
    expect(putArg.count).toBe(6)
    expect(putArg.last).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })

  it('TC-A-06: municipality_code が欠けていると 400 を返す', async () => {
    const body = { frequency: '週2〜3回', physical: '座り仕事', career: '事務' }
    const ctx = makeContext({ method: 'POST', body })
    const res = await onRequest(ctx)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBeTruthy()
  })

  it('TC-A-07: frequency が欠けていると 400 を返す', async () => {
    const body = { municipality_code: '13105', physical: '座り仕事', career: '事務' }
    const ctx = makeContext({ method: 'POST', body })
    const res = await onRequest(ctx)
    expect(res.status).toBe(400)
  })

  it('TC-A-08: 不正な municipality_code は 400 を返す', async () => {
    const body = { ...VALID_BODY, municipality_code: '99999' }
    const ctx = makeContext({ method: 'POST', body })
    const res = await onRequest(ctx)
    expect(res.status).toBe(400)
  })

  it('TC-A-09: 不正な frequency は 400 を返す', async () => {
    const body = { ...VALID_BODY, frequency: '毎日' }
    const ctx = makeContext({ method: 'POST', body })
    const res = await onRequest(ctx)
    expect(res.status).toBe(400)
  })

  it('TC-A-10: リクエストボディが JSON でないと 400 を返す', async () => {
    const request = new Request('http://localhost/api/miss', {
      method: 'POST',
      body: 'not-json',
    })
    const ctx = { request, env: { MISS_KV: makeKV() } }
    const res = await onRequest(ctx)
    expect(res.status).toBe(400)
  })
})

describe('GET /api/miss', () => {
  const RECORDS = {
    'miss:13105:週2〜3回:座り仕事:事務': JSON.stringify({ count: 47, last: '2026-08-22T09:00:00Z' }),
    'miss:13105:週2〜3回:座り仕事:専門・技術': JSON.stringify({ count: 31, last: '2026-08-21T14:30:00Z' }),
    'miss:13107:週1回:平気:事務': JSON.stringify({ count: 5, last: '2026-08-20T10:00:00Z' }),
  }

  it('TC-A-11: municipality_code がなければ 400 を返す', async () => {
    const ctx = makeContext({ method: 'GET', url: 'http://localhost/api/miss' })
    const res = await onRequest(ctx)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBeTruthy()
  })

  it('TC-A-12: 不正な municipality_code は 400 を返す', async () => {
    const ctx = makeContext({ method: 'GET', url: 'http://localhost/api/miss?municipality_code=00000' })
    const res = await onRequest(ctx)
    expect(res.status).toBe(400)
  })

  it('TC-A-13: 正常リクエストで 200 と records を返す', async () => {
    const kv = makeKV(RECORDS)
    const ctx = makeContext({ method: 'GET', url: 'http://localhost/api/miss?municipality_code=13105', kv })
    const res = await onRequest(ctx)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.municipality_code).toBe('13105')
    expect(Array.isArray(data.records)).toBe(true)
  })

  it('TC-A-14: 指定自治体のレコードだけが返る', async () => {
    const kv = makeKV(RECORDS)
    const ctx = makeContext({ method: 'GET', url: 'http://localhost/api/miss?municipality_code=13105', kv })
    const res = await onRequest(ctx)
    const data = await res.json()
    expect(data.records).toHaveLength(2)
  })

  it('TC-A-15: records が count 降順で返る', async () => {
    const kv = makeKV(RECORDS)
    const ctx = makeContext({ method: 'GET', url: 'http://localhost/api/miss?municipality_code=13105', kv })
    const res = await onRequest(ctx)
    const { records } = await res.json()
    expect(records[0].count).toBeGreaterThanOrEqual(records[1].count)
    expect(records[0].count).toBe(47)
    expect(records[1].count).toBe(31)
  })

  it('TC-A-16: records の各要素に frequency / physical / career / count / last が含まれる', async () => {
    const kv = makeKV(RECORDS)
    const ctx = makeContext({ method: 'GET', url: 'http://localhost/api/miss?municipality_code=13105', kv })
    const res = await onRequest(ctx)
    const { records } = await res.json()
    for (const r of records) {
      expect(r).toHaveProperty('frequency')
      expect(r).toHaveProperty('physical')
      expect(r).toHaveProperty('career')
      expect(r).toHaveProperty('count')
      expect(r).toHaveProperty('last')
    }
  })

  it('TC-A-17: 対象自治体のレコードが0件のとき records が空配列で返る', async () => {
    const kv = makeKV({ 'miss:13107:週1回:平気:事務': JSON.stringify({ count: 1, last: '2026-08-20T00:00:00Z' }) })
    const ctx = makeContext({ method: 'GET', url: 'http://localhost/api/miss?municipality_code=13105', kv })
    const res = await onRequest(ctx)
    const data = await res.json()
    expect(data.records).toEqual([])
  })
})

describe('onRequest — その他のメソッド', () => {
  it('TC-A-18: DELETE は 405 を返す', async () => {
    const ctx = makeContext({ method: 'DELETE' })
    const res = await onRequest(ctx)
    expect(res.status).toBe(405)
  })
})
