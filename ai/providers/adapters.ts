import type { CapabilityRequest, CapabilityResult, ModelConnection } from '@/types/domain';
export interface ProviderAdapter {
  execute(connection: ModelConnection, request: CapabilityRequest): Promise<CapabilityResult>;
}
export const chatAdapter: ProviderAdapter = {
  async execute(connection, request) {
    const abort = AbortSignal.any([
      request.signal ?? new AbortController().signal,
      AbortSignal.timeout(connection.timeout),
    ]);
    const managed = connection.adapter === 'managed';
    const endpoint = managed
      ? '/api/model'
      : connection.baseUrl.replace(/\/$/, '') + '/chat/completions';
    const messages = [
      {
        role: 'system',
        content:
          request.system ||
          '你是齐鲁农传智能体。只使用用户提供的事实，不虚构认证、产地、销量或功效。',
      },
      {
        role: 'user',
        content: request.image
          ? [
              { type: 'text', text: request.prompt },
              {
                type: 'image_url',
                image_url: { url: request.image, ...(managed ? { detail: 'low' } : {}) },
              },
            ]
          : request.prompt,
      },
    ];
    const response = await fetch(endpoint, {
      method: 'POST',
      signal: abort,
      headers: {
        'Content-Type': 'application/json',
        ...(managed ? {} : { Authorization: `Bearer ${connection.key}` }),
      },
      body: JSON.stringify(
        managed ? { messages } : { model: connection.model, messages, stream: false },
      ),
    });
    if (!response.ok) {
      if (managed) throw new Error('创作服务暂不可用，请稍后重试');
      const errors: Record<number, string> = {
        401: 'API Key 无效，请重新连接',
        403: '服务无权限，请检查账户权限',
        429: '服务限流或额度不足',
        502: '上游模型暂时不可用',
      };
      throw new Error(
        errors[response.status] || `连接失败（${response.status}），请检查模型与服务地址`,
      );
    }
    const result = (await response.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const text = result.choices?.[0]?.message?.content;
    if (typeof text !== 'string' || !text.trim()) throw new Error('模型未返回有效内容');
    return { text, provider: connection.name, source: 'live' };
  },
};
export const imageAdapter: ProviderAdapter = {
  async execute(connection, request) {
    const response = await fetch(connection.baseUrl.replace(/\/$/, '') + '/images/generations', {
      method: 'POST',
      signal: AbortSignal.any([
        request.signal ?? new AbortController().signal,
        AbortSignal.timeout(connection.timeout),
      ]),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${connection.key}` },
      body: JSON.stringify({
        model: connection.model,
        prompt: request.prompt,
        n: 1,
        response_format: 'b64_json',
      }),
    });
    if (!response.ok) throw new Error(`图片服务请求失败（${response.status}）`);
    const result = (await response.json()) as { data?: Array<{ b64_json?: string; url?: string }> };
    const item = result.data?.[0];
    const image = item?.b64_json ? `data:image/png;base64,${item.b64_json}` : item?.url;
    if (
      typeof image !== 'string' ||
      !/^data:image\/(png|jpeg|webp);base64,|^https:\/\//.test(image)
    )
      throw new Error('图片服务未返回有效图片');
    return { text: request.prompt, image, provider: connection.name, source: 'live' };
  },
};
