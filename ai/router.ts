import type { CapabilityRequest, CapabilityResult, ModelConnection } from '@/types/domain';
import { capabilities } from '@/features/catalog';
import { chatAdapter, imageAdapter } from './providers/adapters';
export async function routeCapability(
  request: CapabilityRequest,
  connections: ModelConnection[],
  fallback: () => string,
): Promise<CapabilityResult> {
  const candidates = connections
    .filter((c) => c.verified && c.capabilities.includes(request.capability))
    .sort((a, b) => a.priority - b.priority);
  const failures: string[] = [];
  for (const connection of candidates) {
    try {
      if (request.capability === 'VIDEO_GENERATION') continue;
      return await (request.capability === 'IMAGE_GENERATION' ? imageAdapter : chatAdapter).execute(
        connection,
        request,
      );
    } catch (error) {
      if (request.signal?.aborted) throw error;
      failures.push(`${connection.name}：${error instanceof Error ? error.message : '连接失败'}`);
    }
  }
  return {
    text: fallback(),
    source: 'fallback',
    provider: '本地示例引擎',
    reason: failures.length
      ? failures.join('；')
      : `尚未连接${capabilities.find((c) => c.id === request.capability)?.name || '所需'}能力，已提供可编辑的示例或完整创作方案。`,
  };
}
