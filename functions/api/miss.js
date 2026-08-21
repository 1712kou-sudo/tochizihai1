// functions/api/miss.js
// Cloudflare Pages Functions - 空振り記録 API
// KVキー形式: miss:{municipality_code}:{frequency}:{physical}:{career}
// KV値形式:   { "count": 48, "last": "2026-08-23T10:12:00Z" }

export async function onRequest(context) {
  const { request, env } = context
  const method = request.method

  if (method === 'POST') {
    return handlePost(request, env)
  } else if (method === 'GET') {
    return handleGet(request, env)
  }

  return new Response('Method Not Allowed', { status: 405 })
}

async function handlePost(request, env) {
  // TODO: Issue #23 で完全実装
  return new Response(JSON.stringify({ message: 'Not implemented yet' }), {
    status: 501,
    headers: { 'Content-Type': 'application/json' },
  })
}

async function handleGet(request, env) {
  // TODO: Issue #23 で完全実装
  return new Response(JSON.stringify({ message: 'Not implemented yet' }), {
    status: 501,
    headers: { 'Content-Type': 'application/json' },
  })
}
