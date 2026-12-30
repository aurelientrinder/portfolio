import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_ICON_COLOR, sanitizeFillColor, sanitizeHexColor, sanitizeIconName, type InlineIconName } from './icons';
import { sanitizePostHtml, sanitizeSlug } from './writing';

export interface ProjectEntry {
  slug: string;
  title: string;
  description: string;
  fullDescription: string;
  content?: string;
  image: string | string[] | null;
  tags: string[];
  demo: string | null;
  github: string | null;
  icon: Exclude<InlineIconName, 'none'>;
  iconColor: string;
  iconFill?: string;
  inProgress: boolean;
}

const PROJECTS_FILE = path.resolve(process.cwd(), 'src/content/projects.json');
const FALLBACK_ICONS: Exclude<InlineIconName, 'none'>[] = ['cog', 'wrench', 'wind', 'disc'];

export function getAllProjects(): ProjectEntry[] {
  if (!fs.existsSync(PROJECTS_FILE)) return [];
  try {
    const raw = fs.readFileSync(PROJECTS_FILE, 'utf8');
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];

    return list.map((item: Record<string, unknown>, idx: number) => {
      const title = String(item.title || 'Untitled Project').trim();
      const slug = sanitizeSlug(String(item.slug || title)) || `project-${idx + 1}`;
      const fallbackIcon = FALLBACK_ICONS[idx % FALLBACK_ICONS.length];
      const icon = sanitizeIconName(item.icon, fallbackIcon);
      const iconColor = sanitizeHexColor(item.iconColor) || DEFAULT_ICON_COLOR[icon];
      const iconFill = sanitizeFillColor(item.iconFill);
      const rawImage = item.image;
      const image: string | string[] | null = Array.isArray(rawImage)
        ? rawImage.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
        : typeof rawImage === 'string' && rawImage.trim().length > 0
          ? rawImage.trim()
          : null;
      const fullDescription = String(item.fullDescription || '').trim();
      const content = typeof item.content === 'string' && item.content.trim()
        ? sanitizePostHtml(item.content.trim())
        : undefined;
      const demo = typeof item.demo === 'string' && item.demo.trim() ? item.demo.trim() : null;
      const github = typeof item.github === 'string' && item.github.trim() ? item.github.trim() : null;
      const hasImages = Array.isArray(image) ? image.length > 0 : Boolean(image);
      const inProgress = typeof item.inProgress === 'boolean'
        ? item.inProgress
        : !fullDescription && !content && !hasImages && !demo && !github;

      return {
        slug,
        title,
        description: String(item.description || '').trim(),
        fullDescription,
        content,
        image,
        tags: Array.isArray(item.tags) ? item.tags.filter((t): t is string => typeof t === 'string') : [],
        demo,
        github,
        icon,
        iconColor,
        ...(iconFill ? { iconFill } : {}),
        inProgress
      };
    });
  } catch {
    return [];
  }
}
