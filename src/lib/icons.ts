export type InlineIconName =
  | 'none'
  | 'cog'
  | 'wrench'
  | 'wind'
  | 'disc'
  | 'bolt'
  | 'flame'
  | 'gauge'
  | 'compass'
  | 'layers'
  | 'cpu'
  | 'cube'
  | 'rocket'
  | 'atom'
  | 'doc'
  | 'pen'
  | 'book'
  | 'code'
  | 'globe'
  | 'spark'
  | 'photo'
  | 'link'
  | 'arrow'
  | 'mail'
  | 'linkedin';

export const INLINE_ICON_PATHS: Record<Exclude<InlineIconName, 'none'>, string> = {
  cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.2M12 19.3v2.2M4.7 4.7l1.6 1.6M17.7 17.7l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.7 19.3l1.6-1.6M17.7 6.3l1.6-1.6"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2-2 2.6-2.6Z"/>',
  wind: '<path d="M3 8h11a2.5 2.5 0 1 0-2.5-2.5M3 12h15a2.5 2.5 0 1 1-2.5 2.5M3 16h8a2 2 0 1 1-2 2"/>',
  disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v3M21 12h-3M12 21v-3M3 12h3"/>',
  bolt: '<path d="M13 2 4.5 13H12l-1 9 8.5-11H12l1-9Z"/>',
  flame: '<path d="M12 2.5c2.5 3.4 6 6.2 6 10.5a6 6 0 1 1-12 0c0-2.3 1.1-4.5 2.5-6.2.2 1.6 1.1 2.7 2.2 3.1-.3-2.5.4-5 1.3-7.4Z"/>',
  gauge: '<path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="m12 13 3.5-4.5"/><circle cx="12" cy="13.5" r="1.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4 5.4-2.2Z"/>',
  layers: '<path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5"/>',
  cpu: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M12 12 4 7.5M12 12l8-4.5M12 12v9"/>',
  rocket: '<path d="M5 19c1.5-1.5 2-3.5 2-3.5l1.5 1.5s-2 .5-3.5 2Z"/><path d="M14.5 9.5 14.5 9.51"/><path d="M9 15 5.5 13.5l3-3L12 10c2.2-3 5.5-5.5 8.5-6-0.5 3-3 6.3-6 8.5l-.5 3.5-3 3L9 15Z"/>',
  atom: '<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(35 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-35 12 12)"/>',
  doc: '<path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v4h4M9 12h6M9 16h4"/>',
  pen: '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  spark: '<path d="M12 3 14 10l7 2-7 2-2 7-2-7-7-2 7-2 2-7Z"/>',
  photo: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-4.5-4.5L7 20"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.7 5.2"/><path d="M14 11a5 5 0 0 0-7.07 0L4.8 13.12a5 5 0 0 0 7.07 7.07l1.42-1.42"/>',
  arrow: '<path d="M7 17L17 7M9 7h8v8"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5M12 13a2.5 2.5 0 0 1 5 0v3"/>'
};

export interface IconColorOption {
  id: string;
  label: string;
  hex: string;
}

export const CURATED_ICON_COLORS: IconColorOption[] = [
  { id: 'ink', label: 'Ink', hex: '#111111' },
  { id: 'cobalt', label: 'Cobalt', hex: '#1d4ed8' },
  { id: 'cerulean', label: 'Cerulean', hex: '#0369a1' },
  { id: 'teal', label: 'Teal', hex: '#0f766e' },
  { id: 'forest', label: 'Forest', hex: '#15803d' },
  { id: 'brass', label: 'Brass', hex: '#b45309' },
  { id: 'terracotta', label: 'Terracotta', hex: '#c2410c' },
  { id: 'crimson', label: 'Crimson', hex: '#9f1239' },
  { id: 'indigo', label: 'Indigo', hex: '#4338ca' },
  { id: 'slate', label: 'Slate', hex: '#52525b' }
];

export const ENTRY_PICKER_ICONS: Exclude<InlineIconName, 'none'>[] = [
  'doc',
  'pen',
  'book',
  'spark',
  'cog',
  'wrench',
  'wind',
  'disc',
  'bolt',
  'flame',
  'gauge',
  'compass',
  'layers',
  'cpu',
  'cube',
  'rocket',
  'atom',
  'code',
  'globe',
  'photo'
];

export const DEFAULT_ICON_COLOR: Record<Exclude<InlineIconName, 'none'>, string> = {
  cog: '#b45309',
  wrench: '#b45309',
  wind: '#0369a1',
  disc: '#9f1239',
  bolt: '#b45309',
  flame: '#c2410c',
  gauge: '#0369a1',
  compass: '#1d4ed8',
  layers: '#52525b',
  cpu: '#0f766e',
  cube: '#4338ca',
  rocket: '#1d4ed8',
  atom: '#0369a1',
  doc: '#15803d',
  pen: '#4338ca',
  book: '#9f1239',
  code: '#0f766e',
  globe: '#1d4ed8',
  spark: '#b45309',
  photo: '#0369a1',
  link: '#1d4ed8',
  arrow: '#1d4ed8',
  mail: '#c2410c',
  linkedin: '#0a66c2'
};

export function sanitizeIconName(raw: unknown, fallback: Exclude<InlineIconName, 'none'> = 'doc'): Exclude<InlineIconName, 'none'> {
  if (typeof raw === 'string' && raw in INLINE_ICON_PATHS) {
    return raw as Exclude<InlineIconName, 'none'>;
  }
  return fallback;
}

export function sanitizeHexColor(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toLowerCase() : undefined;
}
