import nspell from 'nspell';

export type SpellLang = 'en' | 'fr';

interface NSpellInstance {
  correct(word: string): boolean;
  suggest(word: string): string[];
  add(word: string): NSpellInstance;
}

const spellers: Partial<Record<SpellLang, NSpellInstance>> = {};
const inflight: Partial<Record<SpellLang, Promise<NSpellInstance>>> = {};

// Common British-English & engineering vocabulary accepted automatically in EN mode
const EN_BUILT_IN_EXTRAS = [
  'aluminium',
  'analyse',
  'analysed',
  'analysing',
  'behaviour',
  'behaviours',
  'bellmouth',
  'catalogue',
  'centre',
  'centred',
  'centres',
  'colour',
  'colours',
  'coloured',
  'defence',
  'favour',
  'favourite',
  'fibre',
  'fibres',
  'grey',
  'labour',
  'licence',
  'litre',
  'litres',
  'metre',
  'metres',
  'millimetre',
  'millimetres',
  'modelling',
  'modelled',
  'neighbour',
  'optimise',
  'optimised',
  'optimising',
  'organise',
  'organised',
  'programme',
  'programmes',
  'simscale',
  'solidworks',
  'timupsinsa',
  'github',
  'vercel',
  'astro',
  'typescript',
  'javascript',
  'markdown',
  'workflow',
  'workflows',
  'tooltip',
  'popover',
  'lightbox',
  'autosave',
  'auto-save',
  'localhost',
  'frontend',
  'backend',
  'microcontroller',
  'aerodynamics',
  'aero',
  'drivetrain',
  'powertrain',
  'machinability',
  'chamfer',
  'chamfers',
  'fillet',
  'fillets',
  'tolerancing',
  'subassembly',
  'subassemblies',
  'fastener',
  'fasteners',
  'solenoid',
  'anodised',
  'anodized',
  'prepreg',
  'delamination',
  'laminate',
  'laminates',
  'thermoplastic',
  'cad',
  'cam',
  'cae',
  'fem',
  'fea',
  'cfd',
  'cnc',
  'pcb',
  'pid',
  'pwm',
  'rpm',
  'imu',
  'lidar'
];

const FR_BUILT_IN_EXTRAS = [
  'timupsinsa',
  'simscale',
  'solidworks',
  'github',
  'vercel',
  'astro',
  'cao',
  'fao',
  'mef',
  'cfd',
  'cnc',
  'pcb',
  'pid',
  'pwm',
  'tr/min'
];

let customWordsByLang: Record<SpellLang, Set<string>> = {
  en: new Set(),
  fr: new Set()
};

const FR_ELISION_RE = /^(?:jusqu|lorsqu|puisqu|quoiqu|presqu|qu|[cdjlmnst])['’](.+)$/i;

const normalizeApostrophe = (w: string) => w.replace(/[\u2018\u2019\u02BC]/g, "'");

async function loadSpeller(lang: SpellLang): Promise<NSpellInstance> {
  if (spellers[lang]) return spellers[lang]!;
  if (inflight[lang]) return inflight[lang]!;

  inflight[lang] = (async () => {
    const [affRes, dicRes] = await Promise.all([
      fetch(`/dictionaries/${lang}.aff`),
      fetch(`/dictionaries/${lang}.dic`)
    ]);
    if (!affRes.ok || !dicRes.ok) {
      throw new Error(`Could not load ${lang} dictionary`);
    }
    const [aff, dic] = await Promise.all([affRes.text(), dicRes.text()]);
    const factory = (nspell as unknown as { default?: typeof nspell }).default || nspell;
    const instance = factory(aff, dic) as unknown as NSpellInstance;

    const extras = lang === 'en' ? EN_BUILT_IN_EXTRAS : FR_BUILT_IN_EXTRAS;
    for (const extra of extras) instance.add(extra);

    spellers[lang] = instance;
    return instance;
  })();

  try {
    return await inflight[lang]!;
  } finally {
    delete inflight[lang];
  }
}

function isCustomWord(lang: SpellLang, word: string): boolean {
  const set = customWordsByLang[lang];
  return set.has(word) || set.has(word.toLowerCase());
}

function checkSingleToken(spell: NSpellInstance, lang: SpellLang, raw: string): boolean {
  const word = normalizeApostrophe(raw.trim());
  if (!word || word.length <= 1) return true;
  if (/\d/.test(word)) return true;
  // Ignore all-caps acronyms (2-6 letters) like FEM, CFD, CAD, CNC, TIMX
  if (/^[A-ZÀ-ÖØ-Þ]{2,6}$/.test(word)) return true;

  if (isCustomWord(lang, word)) return true;
  if (spell.correct(word)) return true;

  // Lowercase check for capitalized words at sentence start
  const lower = word.toLowerCase();
  if (lower !== word && spell.correct(lower)) return true;

  // English possessives: Clarke's, team's, students'
  if (lang === 'en') {
    if (/'s$/i.test(word)) {
      const stem = word.slice(0, -2);
      if (stem.length > 1 && (isCustomWord(lang, stem) || spell.correct(stem) || spell.correct(stem.toLowerCase()))) {
        return true;
      }
    }
    if (/s'$/i.test(word)) {
      const stem = word.slice(0, -1);
      if (stem.length > 1 && (isCustomWord(lang, stem) || spell.correct(stem) || spell.correct(stem.toLowerCase()))) {
        return true;
      }
    }
  }

  // French apostrophe elisions: l'équipe, d'un, qu'il, c'est, jusqu'à
  if (lang === 'fr') {
    const elision = word.match(FR_ELISION_RE);
    if (elision && elision[1]) {
      const inner = elision[1];
      if (
        inner.length <= 1 ||
        isCustomWord(lang, inner) ||
        spell.correct(inner) ||
        spell.correct(inner.toLowerCase())
      ) {
        return true;
      }
    }
  }

  // Hyphenated compounds: short-term, peut-être, ethanol-powered
  if (word.includes('-')) {
    const parts = word.split('-').filter(Boolean);
    if (parts.length > 1 && parts.every((part) => checkSingleToken(spell, lang, part))) {
      return true;
    }
  }

  return false;
}

function matchCasing(source: string, replacement: string): string {
  if (!source || !replacement) return replacement;
  if (source === source.toUpperCase() && source.length > 1) {
    return replacement.toUpperCase();
  }
  if (source[0] === source[0].toUpperCase() && source[0] !== source[0].toLowerCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function getTranspositionMatches(spell: NSpellInstance, word: string): string[] {
  const hits: string[] = [];
  const lower = word.toLowerCase();
  for (let i = 0; i < lower.length - 1; i++) {
    if (lower[i] === lower[i + 1]) continue;
    const swapped = lower.slice(0, i) + lower[i + 1] + lower[i] + lower.slice(i + 2);
    if (spell.correct(swapped) && !hits.includes(swapped)) {
      hits.push(swapped);
    }
  }
  return hits;
}

function buildSuggestions(spell: NSpellInstance, lang: SpellLang, rawWord: string): string[] {
  const normalized = normalizeApostrophe(rawWord.trim());
  let prefix = '';
  let core = normalized;

  if (lang === 'fr') {
    const elision = normalized.match(/^((?:jusqu|lorsqu|puisqu|quoiqu|presqu|qu|[cdjlmnst])['’])(.+)$/i);
    if (elision) {
      prefix = elision[1];
      core = elision[2];
    }
  }

  const transposed = getTranspositionMatches(spell, core);
  const rawSuggestions = spell.suggest(core) || [];
  const seen = new Set<string>();
  const merged: string[] = [];

  for (const cand of [...transposed, ...rawSuggestions]) {
    const cased = prefix ? `${prefix}${matchCasing(core, cand)}` : matchCasing(rawWord, cand);
    const key = cased.toLowerCase();
    if (!seen.has(key) && key !== rawWord.toLowerCase()) {
      seen.add(key);
      merged.push(cased);
    }
    if (merged.length >= 5) break;
  }

  return merged;
}

self.onmessage = async (event: MessageEvent) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;

  try {
    if (msg.type === 'setCustomWords') {
      const lang: SpellLang = msg.lang === 'fr' ? 'fr' : 'en';
      const words: string[] = Array.isArray(msg.words) ? msg.words : [];
      customWordsByLang[lang] = new Set(words.map((w) => normalizeApostrophe(String(w).trim())).filter(Boolean));
      return;
    }

    if (msg.type === 'load') {
      const lang: SpellLang = msg.lang === 'fr' ? 'fr' : 'en';
      await loadSpeller(lang);
      self.postMessage({ type: 'ready', lang });
      return;
    }

    if (msg.type === 'check') {
      const lang: SpellLang = msg.lang === 'fr' ? 'fr' : 'en';
      const words: string[] = Array.isArray(msg.words) ? msg.words : [];
      const spell = await loadSpeller(lang);
      const misspelled: string[] = [];
      for (const word of words) {
        if (!checkSingleToken(spell, lang, word)) {
          misspelled.push(word);
        }
      }
      self.postMessage({ type: 'checked', id: msg.id, lang, misspelled });
      return;
    }

    if (msg.type === 'suggest') {
      const lang: SpellLang = msg.lang === 'fr' ? 'fr' : 'en';
      const otherLang: SpellLang = lang === 'en' ? 'fr' : 'en';
      const word = String(msg.word || '');
      const spell = await loadSpeller(lang);
      const suggestions = buildSuggestions(spell, lang, word);

      // Check whether the flagged word is valid in the other language (EN <-> FR)
      let validInOtherLang = false;
      try {
        const otherSpell = await loadSpeller(otherLang);
        validInOtherLang = checkSingleToken(otherSpell, otherLang, word);
      } catch {
        validInOtherLang = false;
      }

      self.postMessage({
        type: 'suggestions',
        id: msg.id,
        lang,
        otherLang,
        word,
        suggestions,
        validInOtherLang
      });
    }
  } catch (err) {
    self.postMessage({
      type: 'error',
      id: msg.id,
      message: err instanceof Error ? err.message : 'Spellcheck worker error'
    });
  }
};
