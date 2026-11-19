import { readFile } from 'node:fs/promises';
import { z } from 'zod';

const maxBody = 4_500_000;
const model = 'deepseek-flash';
const text = z.string().trim().min(1).max(45_000);
const vision = z.tuple([
  z.object({ type: z.literal('text'), text }).strict(),
  z
    .object({
      type: z.literal('image_url'),
      image_url: z
        .object({
          url: z
            .string()
            .max(4_200_000)
            .regex(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
          detail: z.literal('low'),
        })
        .strict(),
    })
    .strict(),
]);
const schema = z
  .object({
    messages: z.tuple([
      z.object({ role: z.literal('system'), content: text }).strict(),
      z.object({ role: z.literal('user'), content: z.union([text, vision]) }).strict(),
    ]),
  })
  .strict();
let inFlight = 0;
const recent: number[] = [];

const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let count = 0;
  let body = '';
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) return body + decoder.decode();
      count += chunk.value.byteLength;
      if (count > maxBody) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin)
    return reply({ error: '请求来源不匹配' }, 403);
  if (Number(request.headers.get('content-length') || 0) > maxBody)
    return reply({ error: '素材过大' }, 413);
  let parsed: ReturnType<typeof schema.safeParse>;
  try {
    const raw = await readBody(request);
    if (raw === null) return reply({ error: '素材过大' }, 413);
    parsed = schema.safeParse(JSON.parse(raw));
  } catch {
    return reply({ error: '请求格式无效' }, 400);
  }
  if (!parsed.success) return reply({ error: '请求格式无效' }, 400);

  const folder = process.env.CREDENTIALS_DIRECTORY;
  const key = folder
    ? await readFile(folder + '/deepseek-api-key', 'utf8').then(
        (value) => value.trim(),
        () => '',
      )
    : '';
  if (!key) return reply({ error: '创作服务暂不可用' }, 503);
  const now = Date.now();
  while (recent.length && recent[0] <= now - 86_400_000) recent.shift();
  if (
    inFlight >= 6 ||
    recent.length >= 500 ||
    recent.filter((at) => at > now - 300_000).length >= 90
  )
    return reply({ error: '创作请求较多，请稍后重试' }, 429);
  const { messages } = parsed.data;
  inFlight++;
  recent.push(now);
  try {
    const upstream = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        thinking: { type: 'enabled' },
        reasoning_effort: 'low',
        stream: false,
        max_tokens: Array.isArray(messages[1].content) ? 1400 : 3600,
      }),
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(40_000)]),
    });
    if (!upstream.ok) {
      void upstream.body?.cancel().catch(() => {});
      return reply({ error: '创作服务暂不可用，请稍后重试' }, upstream.status === 429 ? 429 : 502);
    }
    const data = (await upstream.json()) as {
      choices?: Array<{ finish_reason?: string; message?: { content?: unknown } }>;
    };
    const choice = data.choices?.[0];
    const content = choice?.message?.content;
    if (typeof content !== 'string' || !content.trim() || choice?.finish_reason === 'length')
      return reply({ error: '未收到完整初稿，请稍后重试' }, 502);
    // Never forward upstream metadata, reasoning or credentials to a visitor.
    return reply({ choices: [{ message: { content } }] });
  } catch {
    return reply({ error: '创作服务暂不可用，请稍后重试' }, 502);
  } finally {
    inFlight--;
  }
}
