export type InlineIconName =
  | 'none'
  // Mechanical Engineering
  | 'cog'
  | 'gear-pair'
  | 'wrench'
  | 'nut'
  | 'bolt-hex'
  | 'bearing'
  | 'piston'
  | 'spring'
  | 'caliper'
  | 'micrometer'
  | 'disc'
  | 'pulley'
  | 'cam'
  | 'valve'
  | 'mill'
  | 'lathe'
  | 'beam'
  | 'truss'
  | 'chassis'
  | 'chain'
  | 'gauge'
  | 'anvil'
  // Aerospace & Propulsion
  | 'rocket'
  | 'nozzle'
  | 'airfoil'
  | 'turbine'
  | 'propeller'
  | 'jet'
  | 'glider'
  | 'capsule'
  | 'satellite'
  | 'orbit'
  | 'dish'
  | 'planet'
  | 'telescope'
  | 'radar'
  | 'altimeter'
  | 'parachute'
  | 'wind'
  | 'flame'
  // General Engineering, Science & Writing
  | 'doc'
  | 'pen'
  | 'book'
  | 'compass'
  | 'ruler'
  | 'blueprint'
  | 'cube'
  | 'layers'
  | 'cpu'
  | 'bolt'
  | 'battery'
  | 'atom'
  | 'code'
  | 'globe'
  | 'spark'
  | 'photo'
  // Utility links
  | 'link'
  | 'arrow'
  | 'mail'
  | 'linkedin';

export type EntryIconName = Exclude<InlineIconName, 'none' | 'link' | 'arrow' | 'mail' | 'linkedin'>;
export type IconCategory = 'mechanical' | 'aerospace' | 'general';

const F = 'fill="var(--icon-fill, none)"';
const H = 'fill="var(--bg, #ffffff)"';

export const INLINE_ICON_PATHS: Record<Exclude<InlineIconName, 'none'>, string> = {
  // ── Mechanical Engineering (22) ────────────────────────────────────────────
  cog: `<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" ${F}/><circle cx="12" cy="12" r="3" ${H}/>`,
  'gear-pair': `<circle cx="9.2" cy="14.5" r="4.6" ${F}/><circle cx="9.2" cy="14.5" r="1.8" ${H}/><path d="M9.2 7.8v2.1M9.2 19.1v2.1M2.5 14.5h2.1M13.8 14.5h1.8M4.5 9.8l1.5 1.5M12.4 17.7l1.5 1.5M4.5 19.2l1.5-1.5"/><circle cx="16.8" cy="7.5" r="3.1" ${F}/><circle cx="16.8" cy="7.5" r="1.1" ${H}/><path d="M16.8 2.8v1.6M16.8 10.6v1.6M12.2 7.5h1.5M19.9 7.5h1.6"/>`,
  wrench: `<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2-2 2.6-2.6Z" ${F}/>`,
  nut: `<polygon points="12,2.5 20,7.2 20,16.8 12,21.5 4,16.8 4,7.2" ${F}/><circle cx="12" cy="12" r="3.8" ${H}/>`,
  'bolt-hex': `<polygon points="6.5,3 17.5,3 19.5,6.5 17.5,10 6.5,10 4.5,6.5" ${F}/><rect x="9" y="10" width="6" height="11" rx="1" ${F}/><path d="M9 13.2h6M9 16.2h6M9 19h6"/>`,
  bearing: `<circle cx="12" cy="12" r="9.2" ${F}/><circle cx="12" cy="12" r="6.4" ${H}/><circle cx="12" cy="12" r="3.4" ${F}/><circle cx="12" cy="12" r="1.5" ${H}/><circle cx="12" cy="7.1" r="1" ${F}/><circle cx="16.2" cy="9.6" r="1" ${F}/><circle cx="16.2" cy="14.4" r="1" ${F}/><circle cx="12" cy="16.9" r="1" ${F}/><circle cx="7.8" cy="14.4" r="1" ${F}/><circle cx="7.8" cy="9.6" r="1" ${F}/>`,
  piston: `<rect x="5" y="3" width="14" height="9" rx="1.5" ${F}/><path d="M5 6.2h14M5 8.8h14"/><circle cx="12" cy="10.4" r="1.4" ${H}/><path d="M10.5 12l-.8 7.5h4.6l-.8-7.5" ${F}/><circle cx="12" cy="19.2" r="2.1" ${H}/>`,
  spring: `<path d="M5 4h14M5 20h14"/><path d="M7.5 4l9 2.7-9 2.7 9 2.7-9 2.7 9 2.7L7.5 20"/>`,
  caliper: `<rect x="3" y="6" width="18" height="3.2" rx="0.6" ${F}/><path d="M3 9.2v8.8l3-2.5V9.2Z" ${F}/><path d="M10.5 9.2v8.8l3-2.5V9.2Z" ${F}/><path d="M10.5 6V3.5l2.2 1.2V6M7 6v1.4M15.5 6v1.6M18 6v1.4"/>`,
  micrometer: `<path d="M9 5.5a6.5 6.5 0 1 0 0 13h2v-2.8H9a3.7 3.7 0 1 1 0-7.4h1.5V5.5H9Z" ${F}/><rect x="13" y="5" width="7.5" height="3.8" rx="0.8" ${F}/><path d="M9 7h4M16.5 5v3.8M18.5 5v3.8"/>`,
  disc: `<circle cx="12" cy="12" r="9" ${F}/><circle cx="12" cy="12" r="2.8" ${H}/><path d="M12 3v3M21 12h-3M12 21v-3M3 12h3"/>`,
  pulley: `<path d="M7.5 9.5 17 4.7M8.8 18.8 18.5 10.6"/><circle cx="8" cy="14.2" r="4.8" ${F}/><circle cx="8" cy="14.2" r="1.7" ${H}/><circle cx="17.5" cy="7.6" r="3" ${F}/><circle cx="17.5" cy="7.6" r="1" ${H}/>`,
  cam: `<path d="M12 4c2.8 0 4.5 3.6 5.2 6.8a5.4 5.4 0 1 1-10.4 0C7.5 7.6 9.2 4 12 4Z" ${F}/><circle cx="12" cy="13.5" r="2" ${H}/><path d="M12 2v2M9.5 2h5"/>`,
  valve: `<polygon points="4,10 12,14.5 4,19" ${F}/><polygon points="20,10 12,14.5 20,19" ${F}/><path d="M4 9v11M20 9v11M12 14.5V6M8 6h8"/>`,
  mill: `<rect x="8.5" y="2.5" width="7" height="5.5" rx="0.8" ${F}/><path d="M8.5 8h7v10.5L12 21.5l-3.5-3V8Z" ${F}/><path d="M8.5 11.2 15.5 9M8.5 15.2 15.5 13M8.5 18.5l7-2.2"/>`,
  lathe: `<rect x="3" y="6" width="5.5" height="12" rx="1" ${F}/><path d="M8.5 8.5h6.5v7H8.5Z" ${F}/><path d="M15 10h4.5v4H15Z" ${F}/><path d="M3 10h5.5M3 14h5.5M14.5 18.5l3-3 3.5 3.5"/>`,
  beam: `<path d="M4.5 3.5h15v3.2h-5.6v10.6h5.6v3.2h-15v-3.2h5.6V6.7H4.5V3.5Z" ${F}/>`,
  truss: `<polygon points="3,17 9,7 15,17 21,7 21,17 3,17" ${F}/><path d="M3 7h18M9 7v10M15 7v10M3 7l6 10M15 17l6-10"/>`,
  chassis: `<path d="M3.5 14.5 6 10h9.5l4.5 2.8v2.7h-1.8a2.5 2.5 0 0 0-4.9 0H9.7a2.5 2.5 0 0 0-4.9 0H3.5v-1Z" ${F}/><circle cx="7.2" cy="16" r="2.2" ${H}/><circle cx="15.8" cy="16" r="2.2" ${H}/>`,
  chain: `<path d="M8.2 7.5a4.5 4.5 0 1 0 0 9c2.2 0 3.2-1.2 3.8-1.2s1.6 1.2 3.8 1.2a4.5 4.5 0 1 0 0-9c-2.2 0-3.2 1.2-3.8 1.2s-1.6-1.2-3.8-1.2Z" ${F}/><circle cx="8.2" cy="12" r="1.7" ${H}/><circle cx="15.8" cy="12" r="1.7" ${H}/>`,
  gauge: `<path d="M3.5 17.5a8.5 8.5 0 1 1 17 0Z" ${F}/><path d="m12 14.2 3.6-4.7"/><circle cx="12" cy="14.5" r="1.5" ${H}/>`,
  anvil: `<path d="M3 8.5h15.5c2 0 2.5 1.8 2.5 1.8l-3.5 2.2v3h1.5v3H6.5v-3H8v-2.6C5 12.6 3 10.7 3 8.5Z" ${F}/>`,

  // ── Aerospace & Propulsion (18) ────────────────────────────────────────────
  rocket: `<path d="M9 15 5.5 13.5l3-3L12 10c2.2-3 5.5-5.5 8.5-6-0.5 3-3 6.3-6 8.5l-.5 3.5-3 3L9 15Z" ${F}/><path d="M5 19c1.5-1.5 2-3.5 2-3.5l1.5 1.5s-2 .5-3.5 2Z" ${F}/><circle cx="14.5" cy="9.5" r="1.4" ${H}/>`,
  nozzle: `<path d="M7.5 3h9v3.5l-2.3 3 4.3 7.5H5.5l4.3-7.5-2.3-3V3Z" ${F}/><path d="M12 17v4.5M9.5 19.5 12 21.5l2.5-2"/>`,
  airfoil: `<path d="M3.5 13.2c0-2.6 3.5-4.7 8.2-4.2 3.7.4 7 2.2 8.8 3.6-4 .6-8.4 1.8-12.5 2-2.6.1-4.5-.3-4.5-1.4Z" ${F}/><path d="M3 6.2c4.5-1.5 10.5-1.2 17.5 1.4M3.5 18.5c5.5.4 11-.2 16.5-1.5"/>`,
  turbine: `<circle cx="12" cy="12" r="9" ${F}/><circle cx="12" cy="12" r="2.2" ${H}/><path d="M12 9.8C11.8 6.8 14 4.2 16 3.8M14 11C16.8 10.2 19.8 11.4 20.6 13.5M13.3 13.8C15 16.2 14.5 19.4 12.6 20.8M10.4 13.6C7.8 15.2 4.8 14.5 3.6 12.4M10.1 10.8C8.6 8.3 9.2 5.1 11.2 3.5"/>`,
  propeller: `<path d="M12 9.5C10.5 6 10.5 3 12 3s1.5 3 0 6.5Z" ${F}/><path d="M14.2 13.2c3.5 1.2 6.2 2.8 5.4 4.1-.8 1.3-3.5-.3-6.6-2.8Z" ${F}/><path d="M9.8 13.2c-3.5 1.2-6.2 2.8-5.4 4.1.8 1.3 3.5-.3 6.6-2.8Z" ${F}/><circle cx="12" cy="12" r="2.3" ${H}/>`,
  jet: `<path d="M12 2.5 14 9l7 5.5v2l-7-2v4l2.5 2v1.5L12 20.5 7.5 22v-1.5l2.5-2v-4l-7 2v-2L10 9l2-6.5Z" ${F}/>`,
  glider: `<path d="M12 4.5 13.2 9l8.3 2v1.7l-8.3-.7v5.5l3 1.8v1.2L12 19.4l-4.2 1.1v-1.2l3-1.8V12l-8.3.7V11l8.3-2L12 4.5Z" ${F}/>`,
  capsule: `<path d="M9.5 4h5l4.8 11.2c.3.8-.2 1.8-1.1 2-4.1.9-8.3.9-12.4 0-.9-.2-1.4-1.2-1.1-2L9.5 4Z" ${F}/><circle cx="12" cy="10.8" r="2" ${H}/><path d="M5.5 19.6c4.3 1.2 8.7 1.2 13 0"/>`,
  satellite: `<rect x="9.2" y="9.2" width="5.6" height="5.6" rx="1" ${F}/><rect x="2.5" y="9.8" width="4.8" height="4.4" rx="0.5" ${F}/><rect x="16.7" y="9.8" width="4.8" height="4.4" rx="0.5" ${F}/><path d="M7.3 12h1.9M14.8 12h1.9M12 14.8v2.7M9.5 18.5a3.5 3.5 0 0 0 5 0"/>`,
  orbit: `<circle cx="12" cy="12" r="4.2" ${F}/><ellipse cx="12" cy="12" rx="9.8" ry="4" transform="rotate(-28 12 12)"/><circle cx="18.6" cy="7.5" r="1.6" ${F}/>`,
  dish: `<path d="M6.2 6.2a8.2 8.2 0 0 0 11.6 11.6L6.2 6.2Z" ${F}/><path d="m12 12 4.8-4.8"/><circle cx="17.4" cy="6.6" r="1.2" ${F}/><path d="M8.5 16.5 6 21h9.5l-2.3-3.5M14.5 3.5a6.5 6.5 0 0 1 6 6"/>`,
  planet: `<circle cx="12" cy="12" r="5.6" ${F}/><path d="M2.6 15.2c-1-1.9 2.7-4.8 8.3-6.5 5.6-1.7 10.6-1.6 11.4.2.9 1.9-2.8 4.9-8.4 6.6-5.5 1.7-10.5 1.5-11.3-.3Z"/>`,
  telescope: `<path d="M4.2 12.2 17.5 5.5l2.5 5-13.3 6.7-2.5-5Z" ${F}/><path d="m11.5 13.5-3 7.5M11.5 13.5l3 7.5M11.5 13.5v7.5"/>`,
  radar: `<circle cx="12" cy="12" r="9" ${F}/><circle cx="12" cy="12" r="5.2" ${H}/><path d="M12 12 18.2 6.2M12 3v18M3 12h18"/><circle cx="15.8" cy="8.5" r="1.2" ${F}/>`,
  altimeter: `<circle cx="12" cy="12" r="9" ${F}/><path d="M3.5 12h17M8 9h8M9.5 15h5"/><path d="M9.5 12l2.5 2 2.5-2" ${H}/>`,
  parachute: `<path d="M4 11a8 8 0 0 1 16 0H4Z" ${F}/><path d="m4 11 8 7.5M8.8 11 12 18.5M15.2 11 12 18.5M20 11l-8 7.5"/><rect x="10.2" y="18.5" width="3.6" height="2.8" rx="0.6" ${F}/>`,
  wind: `<path d="M3 8h11a2.5 2.5 0 1 0-2.5-2.5M3 12h15a2.5 2.5 0 1 1-2.5 2.5M3 16h8a2 2 0 1 1-2 2"/>`,
  flame: `<path d="M12 2.5c2.5 3.4 6 6.2 6 10.5a6 6 0 1 1-12 0c0-2.3 1.1-4.5 2.5-6.2.2 1.6 1.1 2.7 2.2 3.1-.3-2.5.4-5 1.3-7.4Z" ${F}/>`,

  // ── Engineering, Science & Writing (16) ────────────────────────────────────
  doc: `<path d="M6 3h8l4 4v14H6V3Z" ${F}/><path d="M14 3v4h4M9 12h6M9 16h4"/>`,
  pen: `<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" ${F}/>`,
  book: `<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" ${F}/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>`,
  compass: `<circle cx="12" cy="12" r="9" ${F}/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4 5.4-2.2Z" ${H}/>`,
  ruler: `<path d="M16.2 3.3 20.7 7.8 7.8 20.7 3.3 16.2 16.2 3.3Z" ${F}/><path d="m13.5 6 2 2M10.8 8.7l1.5 1.5M8.1 11.4l2 2M5.5 14l1.5 1.5"/>`,
  blueprint: `<rect x="3.5" y="4.5" width="17" height="15" rx="1.5" ${F}/><path d="M7.5 15.5V8.5h5.5v4h3.5v3H7.5Z" ${H}/><path d="M7.5 12h5.5M10.5 8.5v7"/>`,
  cube: `<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" ${F}/><path d="M12 12 4 7.5M12 12l8-4.5M12 12v9"/>`,
  layers: `<path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" ${F}/><path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5"/>`,
  cpu: `<rect x="7" y="7" width="10" height="10" rx="1.5" ${F}/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>`,
  bolt: `<path d="M13 2 4.5 13H12l-1 9 8.5-11H12l1-9Z" ${F}/>`,
  battery: `<rect x="3" y="7" width="16.5" height="10" rx="1.8" ${F}/><path d="M21 10.2v3.6M7.2 10v4M11 10v4"/>`,
  atom: `<ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(35 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="2" ${F}/>`,
  code: `<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>`,
  globe: `<circle cx="12" cy="12" r="9" ${F}/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>`,
  spark: `<path d="M12 3 14 10l7 2-7 2-2 7-2-7-7-2 7-2 2-7Z" ${F}/>`,
  photo: `<rect x="3" y="4" width="18" height="16" rx="2" ${F}/><circle cx="8.5" cy="9.5" r="1.5" ${H}/><path d="m21 15-4.5-4.5L7 20"/>`,

  // ── Utility Inline Links ───────────────────────────────────────────────────
  link: `<path d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.7 5.2"/><path d="M14 11a5 5 0 0 0-7.07 0L4.8 13.12a5 5 0 0 0 7.07 7.07l1.42-1.42"/>`,
  arrow: `<path d="M7 17L17 7M9 7h8v8"/>`,
  mail: `<rect x="3" y="5" width="18" height="14" rx="2" ${F}/><path d="m3 7 9 6 9-6"/>`,
  linkedin: `<rect x="3" y="3" width="18" height="18" rx="3" ${F}/><path d="M8 11v5M8 8v.01M12 16v-5M12 13a2.5 2.5 0 0 1 5 0v3"/>`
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

// Curated fill palette: soft architectural tints + solid accents
export const CURATED_FILL_COLORS: IconColorOption[] = [
  // Soft duotone tints
  { id: 'tint-slate', label: 'Mist', hex: '#e4e4e7' },
  { id: 'tint-sky', label: 'Sky', hex: '#dbeafe' },
  { id: 'tint-teal', label: 'Mint', hex: '#ccfbf1' },
  { id: 'tint-sage', label: 'Sage', hex: '#dcfce7' },
  { id: 'tint-sand', label: 'Sand', hex: '#fef3c7' },
  { id: 'tint-peach', label: 'Peach', hex: '#ffedd5' },
  { id: 'tint-rose', label: 'Rose', hex: '#ffe4e6' },
  { id: 'tint-indigo', label: 'Lavender', hex: '#e0e7ff' },
  // Bold solid fills
  { id: 'solid-ink', label: 'Ink', hex: '#111111' },
  { id: 'solid-cobalt', label: 'Cobalt', hex: '#1d4ed8' },
  { id: 'solid-cerulean', label: 'Cerulean', hex: '#0369a1' },
  { id: 'solid-teal', label: 'Teal', hex: '#0f766e' },
  { id: 'solid-forest', label: 'Forest', hex: '#15803d' },
  { id: 'solid-brass', label: 'Brass', hex: '#b45309' },
  { id: 'solid-terracotta', label: 'Terracotta', hex: '#c2410c' },
  { id: 'solid-crimson', label: 'Crimson', hex: '#9f1239' },
  { id: 'solid-indigo', label: 'Indigo', hex: '#4338ca' },
  { id: 'solid-slate', label: 'Slate', hex: '#52525b' }
];

export interface EntryIconMeta {
  name: EntryIconName;
  label: string;
  category: IconCategory;
}

export const ENTRY_PICKER_ICON_META: EntryIconMeta[] = [
  // Mechanical Engineering (22)
  { name: 'cog', label: 'Spur gear', category: 'mechanical' },
  { name: 'gear-pair', label: 'Gear train', category: 'mechanical' },
  { name: 'wrench', label: 'Wrench', category: 'mechanical' },
  { name: 'nut', label: 'Hex nut', category: 'mechanical' },
  { name: 'bolt-hex', label: 'Hex bolt', category: 'mechanical' },
  { name: 'bearing', label: 'Ball bearing', category: 'mechanical' },
  { name: 'piston', label: 'Piston & rod', category: 'mechanical' },
  { name: 'spring', label: 'Coil spring', category: 'mechanical' },
  { name: 'caliper', label: 'Vernier caliper', category: 'mechanical' },
  { name: 'micrometer', label: 'Micrometer', category: 'mechanical' },
  { name: 'disc', label: 'Brake rotor', category: 'mechanical' },
  { name: 'pulley', label: 'Belt & pulley', category: 'mechanical' },
  { name: 'cam', label: 'Cam & follower', category: 'mechanical' },
  { name: 'valve', label: 'Valve', category: 'mechanical' },
  { name: 'mill', label: 'End mill', category: 'mechanical' },
  { name: 'lathe', label: 'Lathe turning', category: 'mechanical' },
  { name: 'beam', label: 'I-beam', category: 'mechanical' },
  { name: 'truss', label: 'Truss / FEM', category: 'mechanical' },
  { name: 'chassis', label: 'Vehicle chassis', category: 'mechanical' },
  { name: 'chain', label: 'Drive chain', category: 'mechanical' },
  { name: 'gauge', label: 'Pressure gauge', category: 'mechanical' },
  { name: 'anvil', label: 'Fabrication', category: 'mechanical' },
  // Aerospace & Propulsion (18)
  { name: 'rocket', label: 'Rocket', category: 'aerospace' },
  { name: 'nozzle', label: 'Rocket nozzle', category: 'aerospace' },
  { name: 'airfoil', label: 'Airfoil / wing', category: 'aerospace' },
  { name: 'turbine', label: 'Turbofan', category: 'aerospace' },
  { name: 'propeller', label: 'Propeller', category: 'aerospace' },
  { name: 'jet', label: 'Delta jet', category: 'aerospace' },
  { name: 'glider', label: 'Glider', category: 'aerospace' },
  { name: 'capsule', label: 'Space capsule', category: 'aerospace' },
  { name: 'satellite', label: 'Satellite', category: 'aerospace' },
  { name: 'orbit', label: 'Orbit', category: 'aerospace' },
  { name: 'dish', label: 'Telemetry dish', category: 'aerospace' },
  { name: 'planet', label: 'Ringed planet', category: 'aerospace' },
  { name: 'telescope', label: 'Telescope', category: 'aerospace' },
  { name: 'radar', label: 'Radar', category: 'aerospace' },
  { name: 'altimeter', label: 'Horizon / HUD', category: 'aerospace' },
  { name: 'parachute', label: 'Parachute', category: 'aerospace' },
  { name: 'wind', label: 'Airflow / CFD', category: 'aerospace' },
  { name: 'flame', label: 'Combustion', category: 'aerospace' },
  // General Engineering, Science & Writing (16)
  { name: 'doc', label: 'Note', category: 'general' },
  { name: 'pen', label: 'Pen', category: 'general' },
  { name: 'book', label: 'Notebook', category: 'general' },
  { name: 'compass', label: 'Compass', category: 'general' },
  { name: 'ruler', label: 'Scale ruler', category: 'general' },
  { name: 'blueprint', label: 'Blueprint', category: 'general' },
  { name: 'cube', label: '3D CAD', category: 'general' },
  { name: 'layers', label: 'Composites', category: 'general' },
  { name: 'cpu', label: 'Avionics / MCU', category: 'general' },
  { name: 'bolt', label: 'Electric power', category: 'general' },
  { name: 'battery', label: 'Battery pack', category: 'general' },
  { name: 'atom', label: 'Physics', category: 'general' },
  { name: 'code', label: 'Firmware / code', category: 'general' },
  { name: 'globe', label: 'Web', category: 'general' },
  { name: 'spark', label: 'Highlight', category: 'general' },
  { name: 'photo', label: 'Photo', category: 'general' }
];

export const ENTRY_PICKER_ICONS: EntryIconName[] = ENTRY_PICKER_ICON_META.map((m) => m.name);

export const DEFAULT_ICON_COLOR: Record<Exclude<InlineIconName, 'none'>, string> = {
  // Mechanical
  cog: '#b45309',
  'gear-pair': '#b45309',
  wrench: '#b45309',
  nut: '#52525b',
  'bolt-hex': '#52525b',
  bearing: '#0369a1',
  piston: '#c2410c',
  spring: '#0f766e',
  caliper: '#1d4ed8',
  micrometer: '#4338ca',
  disc: '#9f1239',
  pulley: '#b45309',
  cam: '#9f1239',
  valve: '#0f766e',
  mill: '#52525b',
  lathe: '#b45309',
  beam: '#52525b',
  truss: '#1d4ed8',
  chassis: '#c2410c',
  chain: '#b45309',
  gauge: '#0369a1',
  anvil: '#111111',
  // Aerospace
  rocket: '#1d4ed8',
  nozzle: '#c2410c',
  airfoil: '#0369a1',
  turbine: '#0f766e',
  propeller: '#0369a1',
  jet: '#1d4ed8',
  glider: '#0369a1',
  capsule: '#4338ca',
  satellite: '#1d4ed8',
  orbit: '#4338ca',
  dish: '#0f766e',
  planet: '#9f1239',
  telescope: '#4338ca',
  radar: '#15803d',
  altimeter: '#0369a1',
  parachute: '#c2410c',
  wind: '#0369a1',
  flame: '#c2410c',
  // General
  doc: '#15803d',
  pen: '#4338ca',
  book: '#9f1239',
  compass: '#1d4ed8',
  ruler: '#b45309',
  blueprint: '#1d4ed8',
  cube: '#4338ca',
  layers: '#52525b',
  cpu: '#0f766e',
  bolt: '#b45309',
  battery: '#15803d',
  atom: '#0369a1',
  code: '#0f766e',
  globe: '#1d4ed8',
  spark: '#b45309',
  photo: '#0369a1',
  // Utility
  link: '#1d4ed8',
  arrow: '#1d4ed8',
  mail: '#c2410c',
  linkedin: '#0a66c2'
};

export const DARK_ICON_COLOR_MAP: Record<string, string> = {
  '#111111': '#ededed',
  '#1d4ed8': '#60a5fa',
  '#2563eb': '#60a5fa',
  '#0a66c2': '#4da3ff',
  '#0369a1': '#38bdf8',
  '#0f766e': '#2dd4bf',
  '#0e7490': '#22d3ee',
  '#15803d': '#4ade80',
  '#b45309': '#f59e0b',
  '#a16207': '#facc15',
  '#c2410c': '#fb923c',
  '#9f1239': '#fb7185',
  '#4338ca': '#818cf8',
  '#52525b': '#a1a1aa'
};

export const DARK_ICON_FILL_MAP: Record<string, string> = {
  '#e4e4e7': '#27272a',
  '#dbeafe': '#172a4a',
  '#ccfbf1': '#123330',
  '#dcfce7': '#133422',
  '#fef3c7': '#3b2e12',
  '#ffedd5': '#3b2111',
  '#ffe4e6': '#3b1521',
  '#e0e7ff': '#1e214a',
  '#111111': '#ededed',
  '#1d4ed8': '#3b82f6',
  '#0369a1': '#0ea5e9',
  '#0f766e': '#14b8a6',
  '#15803d': '#22c55e',
  '#b45309': '#d97706',
  '#c2410c': '#ea580c',
  '#9f1239': '#e11d48',
  '#4338ca': '#6366f1',
  '#52525b': '#71717a'
};

// Curated primary stroke hex -> matching soft pastel tint fill hex
export const DEFAULT_COLOR_FILL: Record<string, string> = {
  '#111111': '#e4e4e7',
  '#52525b': '#e4e4e7',
  '#1d4ed8': '#dbeafe',
  '#2563eb': '#dbeafe',
  '#0a66c2': '#dbeafe',
  '#0369a1': '#dbeafe',
  '#0e7490': '#ccfbf1',
  '#0f766e': '#ccfbf1',
  '#15803d': '#dcfce7',
  '#b45309': '#fef3c7',
  '#a16207': '#fef3c7',
  '#c2410c': '#ffedd5',
  '#9f1239': '#ffe4e6',
  '#4338ca': '#e0e7ff'
};

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().toLowerCase();
  if (!/^#[0-9a-f]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(1, 3), 16),
    parseInt(clean.slice(3, 5), 16),
    parseInt(clean.slice(5, 7), 16)
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toByte = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

export function getDarkIconColor(hex: string): string {
  const key = hex.trim().toLowerCase();
  if (key in DARK_ICON_COLOR_MAP) return DARK_ICON_COLOR_MAP[key];
  const rgb = parseHexRgb(key);
  if (!rgb) return hex;
  const [r, g, b] = rgb;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum >= 0.42) return key;
  // Blend low-luminance custom strokes toward crisp light gray so they stay legible on #111111
  const mix = Math.min(0.68, (0.5 - lum) * 1.35);
  return rgbToHex(r + (237 - r) * mix, g + (237 - g) * mix, b + (237 - b) * mix);
}

export function getDarkIconFill(hex: string | undefined): string {
  if (!hex || hex === 'none' || hex === 'transparent') return 'none';
  const key = hex.trim().toLowerCase();
  if (key in DARK_ICON_FILL_MAP) return DARK_ICON_FILL_MAP[key];
  const rgb = parseHexRgb(key);
  if (!rgb) return hex;
  const [r, g, b] = rgb;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum <= 0.72) return key;
  // Convert bright custom pastel tints into deep muted dark-surface tints
  return rgbToHex(17 + (r - 17) * 0.24, 17 + (g - 17) * 0.24, 17 + (b - 17) * 0.24);
}

/**
 * Returns a soft pastel fill tint matching the given primary stroke hex color.
 * Uses the curated architectural tint palette for known colors and blends a
 * gentle 16% tint on white for arbitrary custom picker colors.
 */
export function getMatchingTintForColor(hex?: string): string {
  const clean = sanitizeHexColor(hex);
  if (!clean) return '#e4e4e7';
  const curated = DEFAULT_COLOR_FILL[clean];
  if (curated) return curated;
  const rgb = parseHexRgb(clean);
  if (!rgb) return '#e4e4e7';
  const [r, g, b] = rgb;
  return rgbToHex(255 * 0.84 + r * 0.16, 255 * 0.84 + g * 0.16, 255 * 0.84 + b * 0.16);
}

export const DEFAULT_ICON_FILL: Record<Exclude<InlineIconName, 'none'>, string> = Object.fromEntries(
  Object.entries(DEFAULT_ICON_COLOR).map(([name, color]) => [name, getMatchingTintForColor(color)])
) as Record<Exclude<InlineIconName, 'none'>, string>;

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

export function sanitizeFillColor(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return undefined;
  if (trimmed === 'none' || trimmed === 'transparent') return 'none';
  return /^#[0-9a-f]{6}$/.test(trimmed) ? trimmed : undefined;
}
