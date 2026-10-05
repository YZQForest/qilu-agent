import { z } from 'zod';
const schema = z.object({
  key: z.string().min(1).max(500),
  model: z.string().min(1).max(100),
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'system', 'assistant']),
        content: z.union([z.string().max(50000), z.array(z.unknown())]),
      }),
    )
    .min(1)
    .max(8),
});
export async function POST(request: Request) {
  // Fixed upstream prevents using the proxy to reach arbitrary internal services.
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin)
    return Response.json({ error: '请求来源不匹配' }, { status: 403 });
  if (Number(request.headers.get('content-length') || 0) > 5_000_000)
    return Response.json({ error: '素材过大' }, { status: 413 });
  try {
    const raw = await request.text();
    if (raw.length > 5_000_000) return Response.json({ error: '素材过大' }, { status: 413 });
    const parsed = schema.safeParse(JSON.parse(raw));
    if (!parsed.success) return Response.json({ error: '请求格式无效' }, { status: 400 });
    const { key, model, messages } = parsed.data;
    const upstream = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages, stream: false, max_tokens: 6000 }),
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(60000)]),
    });
    if (!upstream.ok)
      return Response.json(
        { error: '模型服务请求失败' },
        {
          status: [401, 403, 429].includes(upstream.status) ? upstream.status : 502,
          headers: { 'Cache-Control': 'no-store' },
        },
      );
    const data = await upstream.json();
    return Response.json(data, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return Response.json(
      { error: error instanceof SyntaxError ? '无效 JSON' : '请求未完成，请检查网络或稍后重试' },
      {
        status: error instanceof SyntaxError ? 400 : 502,
        headers: { 'Cache-Control': 'no-store' },
      },
    );
  }
}
