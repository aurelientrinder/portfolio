import { INLINE_ICON_PATHS } from './icons';
import type { SpellLang } from './spell-worker';

export type SpellSettingLang = SpellLang | 'off';

interface WordOccurrence {
  tokenIndex: number;
  word: string;
  normalizedKey: string;
  occurrenceKey: string;
  node: Text;
  start: number;
  end: number;
}

interface RenderedHit {
  occ: WordOccurrence;
  rects: Array<{ left: number; top: number; right: number; bottom: number; width: number; height: number }>;
}

export interface SpellCheckerOptions {
  surface: HTMLElement;
  stage: HTMLElement;
  overlay: HTMLElement;
  popover: HTMLElement;
  onContentMutated: () => void;
  onStateChange?: (state: {
    lang: SpellSettingLang;
    loading: boolean;
    flaggedCount: number;
    customWords: Record<SpellLang, string[]>;
  }) => void;
}

export interface SpellCheckerController {
  getLanguage(): SpellSettingLang;
  setLanguage(lang: SpellSettingLang): void;
  getCustomWords(lang: SpellLang): string[];
  addCustomWord(lang: SpellLang, word: string): void;
  removeCustomWord(lang: SpellLang, word: string): void;
  clearCustomWords(lang: SpellLang): void;
  resetSessionIgnores(): void;
  scheduleCheck(opts?: { immediate?: boolean; skipActiveWord?: boolean }): void;
  reposition(): void;
  hidePopover(): void;
  clearOverlay(): void;
  destroy(): void;
}

const LS_SPELL_LANG_KEY = 'portfolio_writer_spell_lang_v1';
const LS_SPELL_DICT_KEY = 'portfolio_writer_spell_dict_v1';

// Matches Latin/French accented alphabetic words including internal apostrophes and hyphens
const WORD_RE = /[\p{L}]+(?:['’\-][\p{L}]+)*/gu;
const URL_LIKE_RE = /^(?:https?:\/\/|www\.|mailto:)/i;

const escapeHtml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const normalizeWordKey = (w: string) =>
  w.replace(/[\u2018\u2019\u02BC]/g, "'").trim().toLowerCase();

function readSavedLang(): SpellSettingLang {
  try {
    const raw = localStorage.getItem(LS_SPELL_LANG_KEY);
    if (raw === 'en' || raw === 'fr' || raw === 'off') return raw;
  } catch {
    // ignore
  }
  return 'en';
}

function readSavedDict(): Record<SpellLang, string[]> {
  try {
    const raw = localStorage.getItem(LS_SPELL_DICT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        en: Array.isArray(parsed?.en) ? parsed.en.filter((x: unknown) => typeof x === 'string' && x.trim()) : [],
        fr: Array.isArray(parsed?.fr) ? parsed.fr.filter((x: unknown) => typeof x === 'string' && x.trim()) : []
      };
    }
  } catch {
    // ignore
  }
  return { en: [], fr: [] };
}

function writeSavedDict(dict: Record<SpellLang, string[]>) {
  try {
    localStorage.setItem(LS_SPELL_DICT_KEY, JSON.stringify(dict));
  } catch {
    // ignore
  }
}

function isInsideSkippedElement(node: Node, root: HTMLElement): boolean {
  let cur: HTMLElement | null = node.parentElement;
  while (cur && cur !== root) {
    const tag = cur.tagName;
    if (
      tag === 'CODE' ||
      tag === 'PRE' ||
      tag === 'SCRIPT' ||
      tag === 'STYLE' ||
      tag === 'SVG' ||
      tag === 'FIGURE' ||
      cur.classList.contains('ilink-ext') ||
      cur.classList.contains('inline-fig-tools') ||
      cur.getAttribute('contenteditable') === 'false'
    ) {
      return true;
    }
    cur = cur.parentElement;
  }
  return false;
}

function getCaretPositionInSurface(surface: HTMLElement): { node: Text; offset: number } | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
  const range = sel.getRangeAt(0);
  if (!surface.contains(range.startContainer)) return null;
  if (range.startContainer.nodeType !== Node.TEXT_NODE) return null;
  return { node: range.startContainer as Text, offset: range.startOffset };
}

export function createSpellChecker(options: SpellCheckerOptions): SpellCheckerController {
  const { surface, stage, overlay, popover, onContentMutated, onStateChange } = options;

  let activeLang: SpellSettingLang = readSavedLang();
  let customDict: Record<SpellLang, string[]> = readSavedDict();
  const sessionIgnoredAll = new Set<string>();
  const sessionIgnoredOnce = new Set<string>();

  let worker: Worker | null = null;
  let workerReady: Record<SpellLang, boolean> = { en: false, fr: false };
  let isLoading = false;
  let checkSeq = 0;
  let suggestSeq = 0;
  let checkTimer: number | null = null;

  let lastOccurrences: WordOccurrence[] = [];
  let lastMisspelledSet = new Set<string>();
  let renderedHits: RenderedHit[] = [];
  let activeHit: RenderedHit | null = null;

  const emitState = () => {
    onStateChange?.({
      lang: activeLang,
      loading: isLoading,
      flaggedCount: renderedHits.length,
      customWords: {
        en: [...customDict.en],
        fr: [...customDict.fr]
      }
    });
  };

  const ensureWorker = (): Worker | null => {
    if (worker) return worker;
    if (typeof Worker === 'undefined') return null;
    try {
      worker = new Worker(new URL('./spell-worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = handleWorkerMessage;
      worker.onerror = () => {
        isLoading = false;
        emitState();
      };
      // Sync custom words for both languages immediately
      worker.postMessage({ type: 'setCustomWords', lang: 'en', words: customDict.en });
      worker.postMessage({ type: 'setCustomWords', lang: 'fr', words: customDict.fr });
      return worker;
    } catch {
      return null;
    }
  };

  const clearOverlay = () => {
    overlay.innerHTML = '';
    renderedHits = [];
  };

  const hidePopover = () => {
    activeHit = null;
    popover.hidden = true;
    popover.innerHTML = '';
    overlay.querySelectorAll('.spell-line.active').forEach((el) => el.classList.remove('active'));
  };

  const collectOccurrences = (skipActiveWord: boolean): WordOccurrence[] => {
    const out: WordOccurrence[] = [];
    const caret = skipActiveWord ? getCaretPositionInSurface(surface) : null;
    const perWordCounter = new Map<string, number>();
    let tokenIndex = 0;

    const walker = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT);
    let node: Text | null;

    while ((node = walker.nextNode() as Text | null)) {
      const text = node.textContent || '';
      if (!text.trim() || isInsideSkippedElement(node, surface)) continue;

      WORD_RE.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = WORD_RE.exec(text)) !== null) {
        const raw = match[0];
        const start = match.index;
        const end = start + raw.length;
        const idx = tokenIndex++;

        // Skip URL-like or email-like fragments
        const beforeChar = start > 0 ? text[start - 1] : '';
        const afterChar = end < text.length ? text[end] : '';
        if (beforeChar === '@' || afterChar === '@' || beforeChar === '/' || URL_LIKE_RE.test(raw)) {
          continue;
        }
        // Skip words attached to digits like TIM09 or M6
        if (/\d/.test(beforeChar) || /\d/.test(afterChar)) {
          continue;
        }

        // Skip the word actively being typed so red lines don't flash mid-word
        if (caret && caret.node === node && caret.offset >= start && caret.offset <= end) {
          continue;
        }

        const key = normalizeWordKey(raw);
        const count = perWordCounter.get(key) || 0;
        perWordCounter.set(key, count + 1);
        const occurrenceKey = `${key}#${count}`;

        if (sessionIgnoredAll.has(key) || sessionIgnoredOnce.has(occurrenceKey)) {
          continue;
        }

        out.push({
          tokenIndex: idx,
          word: raw,
          normalizedKey: key,
          occurrenceKey,
          node,
          start,
          end
        });
      }
    }

    return out;
  };

  const renderUnderlines = () => {
    if (activeLang === 'off' || surface.hidden) {
      clearOverlay();
      return;
    }

    const stageRect = stage.getBoundingClientRect();
    const hits: RenderedHit[] = [];

    interface LineSegment {
      left: number;
      right: number;
      bottom: number;
      tokenIndex: number;
      occurrenceKey: string;
      isActive: boolean;
    }

    const rawSegments: LineSegment[] = [];

    for (const occ of lastOccurrences) {
      if (!lastMisspelledSet.has(occ.word)) continue;
      if (!occ.node.isConnected) continue;
      const currentText = occ.node.textContent || '';
      if (currentText.slice(occ.start, occ.end) !== occ.word) continue;

      const range = document.createRange();
      range.setStart(occ.node, occ.start);
      range.setEnd(occ.node, occ.end);
      const clientRects = Array.from(range.getClientRects()).filter((r) => r.width > 0.5 && r.height > 0.5);
      if (clientRects.length === 0) continue;

      const relRects = clientRects.map((r) => ({
        left: r.left - stageRect.left,
        top: r.top - stageRect.top,
        right: r.right - stageRect.left,
        bottom: r.bottom - stageRect.top,
        width: r.width,
        height: r.height
      }));

      const isActive = Boolean(activeHit && activeHit.occ.occurrenceKey === occ.occurrenceKey);
      hits.push({ occ, rects: relRects });

      for (const r of relRects) {
        rawSegments.push({
          left: r.left,
          right: r.right,
          bottom: r.bottom,
          tokenIndex: occ.tokenIndex,
          occurrenceKey: occ.occurrenceKey,
          isActive
        });
      }
    }

    renderedHits = hits;

    // Merge consecutive flagged words on the same visual line into one clean straight red line
    const merged: LineSegment[] = [];
    for (const seg of rawSegments) {
      const prev = merged[merged.length - 1];
      if (
        prev &&
        !prev.isActive &&
        !seg.isActive &&
        seg.tokenIndex === prev.tokenIndex + 1 &&
        Math.abs(seg.bottom - prev.bottom) < 5 &&
        seg.left - prev.right >= -2 &&
        seg.left - prev.right <= 18
      ) {
        prev.right = Math.max(prev.right, seg.right);
        prev.tokenIndex = seg.tokenIndex;
      } else {
        merged.push({ ...seg });
      }
    }

    const frag = document.createDocumentFragment();
    for (const seg of merged) {
      const line = document.createElement('span');
      line.className = seg.isActive ? 'spell-line active' : 'spell-line';
      const left = Math.round(seg.left * 10) / 10;
      const width = Math.max(4, Math.round((seg.right - seg.left) * 10) / 10);
      const top = Math.round((seg.bottom - 1.5) * 10) / 10;
      line.style.left = `${left}px`;
      line.style.top = `${top}px`;
      line.style.width = `${width}px`;
      frag.appendChild(line);
    }

    overlay.innerHTML = '';
    overlay.appendChild(frag);
    emitState();
  };

  const runCheck = (skipActiveWord = true) => {
    if (activeLang === 'off' || surface.hidden) {
      clearOverlay();
      emitState();
      return;
    }

    const w = ensureWorker();
    if (!w) return;

    const occurrences = collectOccurrences(skipActiveWord);
    lastOccurrences = occurrences;

    if (occurrences.length === 0) {
      lastMisspelledSet = new Set();
      clearOverlay();
      emitState();
      return;
    }

    const uniqueWords = Array.from(new Set(occurrences.map((o) => o.word)));
    const seq = ++checkSeq;
    if (!workerReady[activeLang]) {
      isLoading = true;
      emitState();
    }
    w.postMessage({
      type: 'check',
      id: seq,
      lang: activeLang,
      words: uniqueWords
    });
  };

  const scheduleCheck = (opts: { immediate?: boolean; skipActiveWord?: boolean } = {}) => {
    const { immediate = false, skipActiveWord = true } = opts;
    if (checkTimer !== null) {
      window.clearTimeout(checkTimer);
      checkTimer = null;
    }
    if (activeLang === 'off') {
      clearOverlay();
      emitState();
      return;
    }
    if (immediate) {
      runCheck(skipActiveWord);
    } else {
      checkTimer = window.setTimeout(() => {
        checkTimer = null;
        runCheck(skipActiveWord);
      }, 240);
    }
  };

  const applyReplacement = (hit: RenderedHit, replacement: string) => {
    const { node, start, end, word } = hit.occ;
    if (!node.isConnected) {
      hidePopover();
      scheduleCheck({ immediate: true, skipActiveWord: false });
      return;
    }
    const text = node.textContent || '';
    if (text.slice(start, end) !== word) {
      hidePopover();
      scheduleCheck({ immediate: true, skipActiveWord: false });
      return;
    }

    surface.focus();
    const sel = window.getSelection();
    if (sel) {
      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, end);
      sel.removeAllRanges();
      sel.addRange(range);
      const ok = document.execCommand('insertText', false, replacement);
      if (!ok) {
        node.textContent = text.slice(0, start) + replacement + text.slice(end);
        const after = document.createRange();
        after.setStart(node, start + replacement.length);
        after.collapse(true);
        sel.removeAllRanges();
        sel.addRange(after);
      }
    }

    hidePopover();
    onContentMutated();
    scheduleCheck({ immediate: true, skipActiveWord: false });
  };

  const positionPopover = (hit: RenderedHit) => {
    const anchor = hit.rects[0];
    if (!anchor) return;
    const stageWidth = stage.clientWidth || 720;
    const popWidth = popover.offsetWidth || 230;
    const left = Math.max(0, Math.min(anchor.left, stageWidth - popWidth));
    const top = anchor.bottom + 7;
    popover.style.left = `${Math.round(left)}px`;
    popover.style.top = `${Math.round(top)}px`;
  };

  const renderPopoverContents = (
    hit: RenderedHit,
    data: {
      loading?: boolean;
      suggestions?: string[];
      otherLang?: SpellLang;
      validInOtherLang?: boolean;
    }
  ) => {
    const lang = activeLang;
    if (lang === 'off') {
      hidePopover();
      return;
    }

    const otherLabel = data.otherLang === 'fr' ? 'French' : 'English';
    const currentLangLabel = lang === 'fr' ? 'French' : 'English';
    const wordOccurrences = renderedHits.filter(
      (h) => h.occ.normalizedKey === hit.occ.normalizedKey
    ).length;

    let suggestionsHtml = '';
    if (data.loading) {
      suggestionsHtml = `<p class="spell-pop-muted">Checking…</p>`;
    } else if (data.suggestions && data.suggestions.length > 0) {
      suggestionsHtml = `
        <div class="spell-pop-suggestions">
          ${data.suggestions
            .map(
              (sug) =>
                `<button type="button" class="spell-sug-btn" data-spell-replace="${escapeHtml(sug)}">${escapeHtml(sug)}</button>`
            )
            .join('')}
        </div>
      `;
    } else {
      suggestionsHtml = `<p class="spell-pop-muted">No spelling suggestions</p>`;
    }

    const langHintHtml = data.validInOtherLang
      ? `
        <div class="spell-pop-lang-hint">
          <span class="spell-pop-muted">${otherLabel} word</span>
          <button type="button" class="spell-act-btn" data-spell-action="switch-lang" data-target-lang="${data.otherLang}" data-icon="globe">
            <svg class="spell-act-icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${INLINE_ICON_PATHS.globe}</svg>
            <span>Switch to ${otherLabel}</span>
          </button>
        </div>
      `
      : '';

    popover.innerHTML = `
      <div class="spell-pop-head">
        <span class="spell-pop-word">${escapeHtml(hit.occ.word)}</span>
        <span class="spell-pop-lang-tag">${currentLangLabel}</span>
      </div>
      ${suggestionsHtml}
      ${langHintHtml}
      <div class="spell-pop-actions">
        <button type="button" class="spell-act-btn" data-spell-action="add" data-icon="book">
          <svg class="spell-act-icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${INLINE_ICON_PATHS.book}</svg>
          <span>Add to dictionary</span>
        </button>
        <div class="spell-pop-ignore-row">
          <button type="button" class="spell-act-btn muted" data-spell-action="ignore-once">
            <span>Ignore</span>
          </button>
          ${
            wordOccurrences > 1
              ? `<span class="spell-dot" aria-hidden="true">·</span>
                 <button type="button" class="spell-act-btn muted" data-spell-action="ignore-all">
                   <span>Ignore all (${wordOccurrences})</span>
                 </button>`
              : ''
          }
        </div>
      </div>
    `;

    popover.hidden = false;
    positionPopover(hit);

    popover.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => e.preventDefault());
    });

    popover.querySelectorAll<HTMLButtonElement>('[data-spell-replace]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const replacement = btn.dataset.spellReplace;
        if (replacement) applyReplacement(hit, replacement);
      });
    });

    popover.querySelector<HTMLButtonElement>('[data-spell-action="add"]')?.addEventListener('click', () => {
      addCustomWord(lang, hit.occ.word);
      hidePopover();
    });

    popover.querySelector<HTMLButtonElement>('[data-spell-action="ignore-once"]')?.addEventListener('click', () => {
      sessionIgnoredOnce.add(hit.occ.occurrenceKey);
      hidePopover();
      scheduleCheck({ immediate: true, skipActiveWord: false });
    });

    popover.querySelector<HTMLButtonElement>('[data-spell-action="ignore-all"]')?.addEventListener('click', () => {
      sessionIgnoredAll.add(hit.occ.normalizedKey);
      hidePopover();
      scheduleCheck({ immediate: true, skipActiveWord: false });
    });

    popover.querySelector<HTMLButtonElement>('[data-spell-action="switch-lang"]')?.addEventListener('click', (e) => {
      const target = (e.currentTarget as HTMLButtonElement).dataset.targetLang as SpellLang | undefined;
      if (target === 'en' || target === 'fr') {
        hidePopover();
        setLanguage(target);
      }
    });
  };

  const openPopoverForHit = (hit: RenderedHit) => {
    if (activeLang === 'off') return;
    activeHit = hit;
    renderUnderlines();
    renderPopoverContents(hit, { loading: true });

    const w = ensureWorker();
    if (!w) return;
    const seq = ++suggestSeq;
    w.postMessage({
      type: 'suggest',
      id: seq,
      lang: activeLang,
      word: hit.occ.word
    });
  };

  const handleWorkerMessage = (event: MessageEvent) => {
    const msg = event.data;
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'ready') {
      const lang: SpellLang = msg.lang === 'fr' ? 'fr' : 'en';
      workerReady[lang] = true;
      if (activeLang === lang) {
        isLoading = false;
        emitState();
      }
      return;
    }

    if (msg.type === 'checked') {
      if (msg.id !== checkSeq || msg.lang !== activeLang) return;
      workerReady[msg.lang as SpellLang] = true;
      isLoading = false;
      lastMisspelledSet = new Set(Array.isArray(msg.misspelled) ? msg.misspelled : []);
      renderUnderlines();
      return;
    }

    if (msg.type === 'suggestions') {
      if (msg.id !== suggestSeq || !activeHit || msg.word !== activeHit.occ.word) return;
      renderPopoverContents(activeHit, {
        loading: false,
        suggestions: Array.isArray(msg.suggestions) ? msg.suggestions : [],
        otherLang: msg.otherLang === 'fr' ? 'fr' : 'en',
        validInOtherLang: Boolean(msg.validInOtherLang)
      });
    }
  };

  const findHitAtPointOrCaret = (clientX: number, clientY: number): RenderedHit | null => {
    const stageRect = stage.getBoundingClientRect();
    const relX = clientX - stageRect.left;
    const relY = clientY - stageRect.top;

    // 1. Direct pointer hit on any flagged word rect (including 4px vertical tolerance for clicking the underline itself)
    for (const hit of renderedHits) {
      for (const r of hit.rects) {
        if (relX >= r.left - 2 && relX <= r.right + 2 && relY >= r.top - 2 && relY <= r.bottom + 5) {
          return hit;
        }
      }
    }

    // 2. Fallback to caret offset inside the word
    const caret = getCaretPositionInSurface(surface);
    if (caret) {
      for (const hit of renderedHits) {
        if (hit.occ.node === caret.node && caret.offset >= hit.occ.start && caret.offset <= hit.occ.end) {
          return hit;
        }
      }
    }

    return null;
  };

  const onSurfaceMouseUp = (e: MouseEvent) => {
    if (e.button !== 0 || activeLang === 'off' || renderedHits.length === 0) return;

    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) {
      hidePopover();
      return;
    }

    const hit = findHitAtPointOrCaret(e.clientX, e.clientY);
    if (hit) {
      openPopoverForHit(hit);
    } else if (!popover.hidden) {
      hidePopover();
    }
  };

  const onSurfaceKeyDown = (e: KeyboardEvent) => {
    if (!popover.hidden) {
      if (e.key === 'Escape') {
        e.preventDefault();
        hidePopover();
        return;
      }
      if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        hidePopover();
      }
    }
  };

  const onDocumentMouseDown = (e: MouseEvent) => {
    if (popover.hidden) return;
    const target = e.target as Node | null;
    if (target && (popover.contains(target) || surface.contains(target))) return;
    hidePopover();
  };

  const setLanguage = (lang: SpellSettingLang) => {
    activeLang = lang;
    try {
      localStorage.setItem(LS_SPELL_LANG_KEY, lang);
    } catch {
      // ignore
    }
    hidePopover();
    sessionIgnoredOnce.clear();
    if (lang === 'off') {
      isLoading = false;
      clearOverlay();
      emitState();
      return;
    }
    const w = ensureWorker();
    if (w && !workerReady[lang]) {
      isLoading = true;
      emitState();
      w.postMessage({ type: 'load', lang });
    }
    scheduleCheck({ immediate: true, skipActiveWord: false });
  };

  const syncCustomWordsToWorker = (lang: SpellLang) => {
    const w = ensureWorker();
    w?.postMessage({ type: 'setCustomWords', lang, words: customDict[lang] });
  };

  const addCustomWord = (lang: SpellLang, word: string) => {
    const clean = word.replace(/[\u2018\u2019\u02BC]/g, "'").trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    if (!customDict[lang].some((w) => w.toLowerCase() === lower)) {
      customDict[lang] = [...customDict[lang], clean].sort((a, b) => a.localeCompare(b));
      writeSavedDict(customDict);
      syncCustomWordsToWorker(lang);
    }
    emitState();
    scheduleCheck({ immediate: true, skipActiveWord: false });
  };

  const removeCustomWord = (lang: SpellLang, word: string) => {
    const lower = word.toLowerCase();
    customDict[lang] = customDict[lang].filter((w) => w.toLowerCase() !== lower);
    writeSavedDict(customDict);
    syncCustomWordsToWorker(lang);
    emitState();
    scheduleCheck({ immediate: true, skipActiveWord: false });
  };

  const clearCustomWords = (lang: SpellLang) => {
    customDict[lang] = [];
    writeSavedDict(customDict);
    syncCustomWordsToWorker(lang);
    emitState();
    scheduleCheck({ immediate: true, skipActiveWord: false });
  };

  const resetSessionIgnores = () => {
    sessionIgnoredAll.clear();
    sessionIgnoredOnce.clear();
    hidePopover();
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          if (renderedHits.length > 0) {
            renderUnderlines();
            if (activeHit && !popover.hidden) positionPopover(activeHit);
          }
        })
      : null;
  resizeObserver?.observe(surface);

  const onWindowResize = () => {
    if (renderedHits.length > 0) {
      renderUnderlines();
      if (activeHit && !popover.hidden) positionPopover(activeHit);
    }
  };

  surface.addEventListener('mouseup', onSurfaceMouseUp);
  surface.addEventListener('keydown', onSurfaceKeyDown);
  document.addEventListener('mousedown', onDocumentMouseDown);
  window.addEventListener('resize', onWindowResize);

  // Kick off initial dictionary load quietly in worker
  if (activeLang !== 'off') {
    const w = ensureWorker();
    if (w) {
      isLoading = true;
      w.postMessage({ type: 'load', lang: activeLang });
    }
  }
  emitState();

  return {
    getLanguage: () => activeLang,
    setLanguage,
    getCustomWords: (lang) => [...customDict[lang]],
    addCustomWord,
    removeCustomWord,
    clearCustomWords,
    resetSessionIgnores,
    scheduleCheck,
    reposition: () => {
      renderUnderlines();
      if (activeHit && !popover.hidden) positionPopover(activeHit);
    },
    hidePopover,
    clearOverlay,
    destroy: () => {
      hidePopover();
      clearOverlay();
      if (checkTimer !== null) window.clearTimeout(checkTimer);
      resizeObserver?.disconnect();
      surface.removeEventListener('mouseup', onSurfaceMouseUp);
      surface.removeEventListener('keydown', onSurfaceKeyDown);
      document.removeEventListener('mousedown', onDocumentMouseDown);
      window.removeEventListener('resize', onWindowResize);
      worker?.terminate();
      worker = null;
    }
  };
}
