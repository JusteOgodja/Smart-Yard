import type { Frame, ReplayEvent } from '../contract.ts';
export type ObservedEvent = ReplayEvent & { index: number; time: number };
export function rememberFrame(history: ObservedEvent[], frame: Frame): ObservedEvent[] {
  const remaining = history.filter(event => event.index !== frame.index);
  return [...remaining, ...frame.events.map(event => ({...event, index: frame.index, time: frame.time_s}))]
    .sort((a, b) => a.index - b.index);
}
export function trackColor(id: string): string {
  const colors = ['#65d4da', '#f6c36d', '#c5b5ff', '#84e4a7'];
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return colors[hash % colors.length];
}
