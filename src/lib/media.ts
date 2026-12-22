import type { CollectionEntry } from 'astro:content';

type ProjectData = CollectionEntry<'projects'>['data'];
export interface Project {
  id: string;
  standalone: boolean;
  data: Omit<ProjectData, 'title'> & { title: Record<'it' | 'en', string> };
}
export type MediaGroup = Project['data']['sections'][number];
export type MediaItem = MediaGroup['media'][number];

const base = import.meta.env.PUBLIC_MEDIA_BASE_URL || 'https://pub-3cab3fea0b714bd2af7025223b2b6fa2.r2.dev';
const origin = new URL(base);
if (origin.protocol !== 'https:' || origin.username || origin.password) {
  throw new Error('PUBLIC_MEDIA_BASE_URL must be a public HTTPS URL');
}
export const videoUrl = (key: string) => new URL('/' + key, origin).href;

export function widths(width: number, max: number) {
  const largest = Math.min(width, max);
  return [...[320, 480, 640, 800, 960, 1280, 1600].filter((w) => w < largest), largest];
}
