import type { Campaign } from '@/types/domain';
import { z } from 'zod';
const ids = z.enum(['xiaohongshu', 'douyin', 'wechat', 'commerce']);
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
      const data = JSON.parse(localStorage.getItem('qilu-drafts-v1') || '[]');
      if (Array.isArray(data)) {
        cache = data
          .filter((item) => {
            const parsed = campaignSchema.safeParse(item);
            return parsed.success && parsed.data.platforms.every((p) => parsed.data.contents[p]);
          })
          .slice(0, 25) as Campaign[];
      }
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
    localStorage.setItem('qilu-drafts-v1', JSON.stringify(cache));
  } catch {
    persisted = false;
  }
  listeners.forEach((listener) => listener());
  return persisted;
}
export function removeDrafts() {
  cache = [];
  try {
    localStorage.removeItem('qilu-drafts-v1');
  } catch {
    /* Still clear this page's in-memory drafts. */
  }
  listeners.forEach((listener) => listener());
}
