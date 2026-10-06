import type { Campaign } from '@/types/domain';
import { z } from 'zod';
import { platformIds } from '@/features/catalog';
import { createContent } from '@/features/content';
import { evaluate } from '@/features/evaluation';
import type { PlatformId } from '@/types/domain';
const ids = z.enum(['douyin', 'kuaishou', 'wechat', 'weibo', 'bilibili', 'taobao']);
const content = z.object({
  platform: ids,
  title: z.string(),
  body: z.string(),
  hook: z.string(),
  cta: z.string(),
  tags: z.array(z.string()),
  shots: z.array(
    z.object({ time: z.string(), visual: z.string(), voice: z.string(), camera: z.string() }),
  ),
  imagePrompt: z.string(),
  audience: z.string(),
  angle: z.string(),
  style: z.string(),
  proof: z.string(),
});
const campaignSchema = z.object({
  id: z.string(),
  product: z.object({
    id: z.string(),
    name: z.string(),
    origin: z.string(),
    summary: z.string(),
    scene: z.string(),
    accent: z.string(),
    facts: z.array(z.string()),
  }),
  brief: z.string(),
  platforms: z.array(ids).min(1),
  contents: z.record(content),
  evaluations: z.record(z.unknown()),
  revisions: z.record(
    z.array(
      z.object({
        before: content,
        after: content,
        beforeScore: z.number(),
        afterScore: z.number(),
        reason: z.string(),
        at: z.string(),
      }),
    ),
  ),
  events: z.array(
    z.object({
      stage: z.enum(['understand', 'plan', 'adapt', 'generate', 'evaluate', 'reflect', 'optimize']),
      status: z.enum(['running', 'completed', 'error']),
      detail: z.string(),
      at: z.string(),
    }),
  ),
  mode: z.enum(['demo', 'live', 'mixed']),
  createdAt: z.string(),
  reviewed: z.boolean(),
});
const STORAGE_KEY = 'qilu-drafts-v2';
const LEGACY_KEY = 'qilu-drafts-v1';
// Only this compatibility boundary knows retired platform identifiers.
// The v1 storage is left intact so original edits can be exported as an archive.
const legacyIds: Record<string, PlatformId> = { xiaohongshu: 'weibo', commerce: 'taobao' };
export function normalizeDraft(input: unknown): Campaign | undefined {
  const raw = input as Campaign;
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.platforms)) return;
  const mapped = [
    ...new Set(raw.platforms.map((p) => legacyIds[p] || p).filter((p) => platformIds.includes(p))),
  ];
  if (!mapped.length || !raw.product) return;
  const next = {
    ...raw,
    platforms: mapped,
    contents: {} as Campaign['contents'],
    evaluations: {} as Campaign['evaluations'],
    revisions: {} as Campaign['revisions'],
  };
  try {
    for (const id of mapped) {
      const parsed = content.safeParse(raw.contents?.[id]);
      next.contents[id] = parsed.success ? parsed.data : createContent(raw.product, id, true);
      next.evaluations[id] = evaluate(next.contents[id]!);
      next.revisions[id] = raw.revisions?.[id] || [];
    }
    const parsed = campaignSchema.safeParse(next);
    return parsed.success ? next : undefined;
  } catch {
    return;
  }
}
const EMPTY: Campaign[] = [];
let cache: Campaign[] = EMPTY;
let hydrated = false;
const listeners = new Set<() => void>();
export function subscribeDrafts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function readServerDrafts() {
  return EMPTY;
}
export function readDrafts() {
  if (!hydrated && typeof window !== 'undefined') {
    hydrated = true;
    try {
      const data = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY) || '[]',
      );
      if (Array.isArray(data))
        cache = data
          .map(normalizeDraft)
          .filter((item): item is Campaign => !!item)
          .slice(0, 25);
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}
export function writeDraft(campaign: Campaign) {
  cache = [campaign, ...readDrafts().filter((c) => c.id !== campaign.id)].slice(0, 25);
  let persisted = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    persisted = false;
  }
  listeners.forEach((listener) => listener());
  return persisted;
}
export function exportLegacyDrafts() {
  try {
    return localStorage.getItem(LEGACY_KEY);
  } catch {
    return null;
  }
}
export function removeDrafts() {
  cache = [];
  try {
    localStorage.setItem(STORAGE_KEY, '[]');
  } catch {
    /* Memory still clears. */
  }
  listeners.forEach((listener) => listener());
}
