import fs from 'node:fs';
import path from 'node:path';
import { sanitizeFillColor, sanitizeHexColor, sanitizeIconName, type InlineIconName } from './icons';

export interface WritingPost {
  slug: string;
  title: string;
  date: string;
  summary: string;
  status: 'published' | 'draft';
  content: string;
  icon?: Exclude<InlineIconName, 'none'>;
  iconColor?: string;
  iconFill?: string;
  updatedAt: string;
}

const WRITING_DIR = path.resolve(process.cwd(), 'src/data/writing');

export function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Strip dangerous tags/attributes while preserving our clean rich-text allowlist.
 */
export function sanitizePostHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<(iframe|object|embed|form|input|textarea|select|button)[\s\S]*?>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(iframe|object|embed|input)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
}

export function getAllPosts(options: { includeDrafts?: boolean } = {}): WritingPost[] {
  const { includeDrafts = false } = options;
  if (!fs.existsSync(WRITING_DIR)) return [];

  const files = fs.readdirSync(WRITING_DIR).filter((file) => file.endsWith('.json'));
  const posts: WritingPost[] = [];

  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(WRITING_DIR, file), 'utf8');
      const parsed = JSON.parse(raw) as Partial<WritingPost>;
      const slug = sanitizeSlug(parsed.slug || file.replace(/\.json$/, ''));
      if (!slug) continue;

      const post: WritingPost = {
        slug,
        title: (parsed.title || 'Untitled').trim(),
        date: parsed.date || new Date().toISOString().slice(0, 10),
        summary: (parsed.summary || '').trim(),
        status: parsed.status === 'draft' ? 'draft' : 'published',
        content: sanitizePostHtml(parsed.content || ''),
        icon: sanitizeIconName(parsed.icon, 'doc'),
        iconColor: sanitizeHexColor(parsed.iconColor),
        ...(sanitizeFillColor(parsed.iconFill) ? { iconFill: sanitizeFillColor(parsed.iconFill) } : {}),
        updatedAt: parsed.updatedAt || new Date().toISOString()
      };

      if (includeDrafts || post.status === 'published') {
        posts.push(post);
      }
    } catch {
      // Skip malformed JSON files gracefully
    }
  }

  return posts.sort((a, b) => {
    const dateCmp = b.date.localeCompare(a.date);
    if (dateCmp !== 0) return dateCmp;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export function getPostBySlug(slug: string, options: { includeDrafts?: boolean } = {}): WritingPost | undefined {
  const safe = sanitizeSlug(slug);
  return getAllPosts(options).find((post) => post.slug === safe);
}

export function estimateReadingTime(html: string): { words: number; minutes: number; label: string } {
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = text ? text.split(' ').length : 0;
  const minutes = Math.max(1, Math.round(words / 220));
  return {
    words,
    minutes,
    label: `${minutes} min read`
  };
}
