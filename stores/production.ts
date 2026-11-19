import type { Dossier } from '@/features/production';
const key = 'qilu.production.v1';
export function loadProduction(): Dossier[] {
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  const value: unknown = JSON.parse(raw);
  if (!Array.isArray(value)) throw new Error('历史记录无法读取。');
  return value as Dossier[];
}
export function writeProduction(dossier: Dossier, previous?: Dossier) {
  const list = loadProduction();
  const saved = list.find((item) => item.id === dossier.id);
  if (previous && JSON.stringify(previous) !== JSON.stringify(saved)) {
    throw new Error('这份任务已在另一窗口修改，请刷新后继续。');
  }
  const next = saved
    ? list.map((item) => (item.id === dossier.id ? dossier : item))
    : [dossier, ...list];
  localStorage.setItem(key, JSON.stringify(next));
  return next;
}
