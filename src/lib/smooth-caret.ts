/**
 * Word-style smooth sliding caret controller.
 * Renders a crisp ink caret that smoothly glides horizontally as you type
 * (and on short vertical moves) while snapping cleanly on large jumps and
 * deferring to native selection highlighting whenever text is selected.
 */

export interface SmoothCaretController {
  sync(opts?: { instant?: boolean }): void;
  hide(): void;
  destroy(): void;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isCoarsePointer = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(pointer: coarse)').matches;

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function measureContentEditableCaret(
  surface: HTMLElement
): { left: number; top: number; height: number } | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
  const range = sel.getRangeAt(0);
  if (!surface.contains(range.startContainer)) return null;

  // 1. Direct collapsed range client rects
  const rects = range.getClientRects();
  if (rects.length > 0) {
    const r = rects[rects.length - 1];
    if (r.height > 0) {
      return { left: r.left, top: r.top, height: r.height };
    }
  }

  const container = range.startContainer;
  const offset = range.startOffset;

  // 2. Text node fallback (character immediately before or after caret, or adjacent inline elements)
  if (container.nodeType === Node.TEXT_NODE) {
    const text = container.textContent || '';
    if (offset > 0 && text.length > 0) {
      const probe = document.createRange();
      probe.setStart(container, Math.max(0, offset - 1));
      probe.setEnd(container, Math.min(text.length, offset));
      const pRects = probe.getClientRects();
      const r = pRects[pRects.length - 1];
      if (r && r.height > 0) {
        return { left: r.right, top: r.top, height: r.height };
      }
    }
    if (text.length > 0) {
      const probe = document.createRange();
      probe.setStart(container, 0);
      probe.setEnd(container, 1);
      const r = probe.getClientRects()[0];
      if (r && r.height > 0) {
        return { left: r.left, top: r.top, height: r.height };
      }
    }

    // Zero-width or empty text anchor adjacent to an inline element (e.g. inline link)
    if (offset > 0 || text.length === 0 || text === '\u200B') {
      const prev = container.previousSibling;
      if (prev && prev.nodeType === Node.ELEMENT_NODE) {
        const prevEl = prev as HTMLElement;
        if (prevEl.tagName !== 'FIGURE' && prevEl.tagName !== 'HR' && prevEl.tagName !== 'BR') {
          const prevRect = prevEl.getBoundingClientRect();
          if (prevRect.height > 0 && prevRect.width > 0) {
            return { left: prevRect.right, top: prevRect.top, height: prevRect.height };
          }
        }
      }
    }
    if (offset === 0) {
      const next = container.nextSibling;
      if (next && next.nodeType === Node.ELEMENT_NODE) {
        const nextEl = next as HTMLElement;
        if (nextEl.tagName !== 'FIGURE' && nextEl.tagName !== 'HR' && nextEl.tagName !== 'BR') {
          const nextRect = nextEl.getBoundingClientRect();
          if (nextRect.height > 0 && nextRect.width > 0) {
            return { left: nextRect.left, top: nextRect.top, height: nextRect.height };
          }
        }
      }
    }
  }

  // 3. Element container fallback (empty paragraph, <br>, right after inline element, or empty surface)
  const el =
    container.nodeType === Node.ELEMENT_NODE
      ? (container as HTMLElement)
      : container.parentElement;

  if (el) {
    if (container.nodeType === Node.ELEMENT_NODE) {
      const childAt = el.childNodes[offset];
      if (childAt && childAt.nodeType === Node.ELEMENT_NODE) {
        const childRect = (childAt as HTMLElement).getBoundingClientRect();
        if (childRect.height > 0) {
          return { left: childRect.left, top: childRect.top, height: childRect.height };
        }
      } else if (childAt && childAt.nodeType === Node.TEXT_NODE && (childAt.textContent || '').length > 0) {
        const probe = document.createRange();
        probe.setStart(childAt, 0);
        probe.setEnd(childAt, 1);
        const r = probe.getClientRects()[0];
        if (r && r.height > 0) {
          return { left: r.left, top: r.top, height: r.height };
        }
      }

      if (offset > 0) {
        const prev = el.childNodes[offset - 1];
        if (prev && prev.nodeType === Node.ELEMENT_NODE) {
          const prevEl = prev as HTMLElement;
          if (prevEl.tagName !== 'FIGURE' && prevEl.tagName !== 'HR') {
            const prevRect = prevEl.getBoundingClientRect();
            if (prevRect.height > 0 && prevRect.width > 0) {
              return { left: prevRect.right, top: prevRect.top, height: prevRect.height };
            }
          }
        }
      }
    }

    const style = window.getComputedStyle(el);
    const elRect = el.getBoundingClientRect();
    const padLeft = parseFloat(style.paddingLeft) || 0;
    const padTop = parseFloat(style.paddingTop) || 0;
    const fontSize = parseFloat(style.fontSize) || 19;
    const lineHeight = parseFloat(style.lineHeight);
    const height = Number.isFinite(lineHeight) ? Math.min(lineHeight, fontSize * 1.35) : fontSize * 1.24;
    const topOffset = Number.isFinite(lineHeight) ? Math.max(0, (lineHeight - height) / 2) : 0;

    return {
      left: elRect.left + padLeft,
      top: elRect.top + padTop + topOffset,
      height
    };
  }

  return null;
}

export function attachContentEditableSmoothCaret(
  surface: HTMLElement,
  stage: HTMLElement,
  caretEl: HTMLElement
): SmoothCaretController {
  if (prefersReducedMotion() || isCoarsePointer()) {
    caretEl.hidden = true;
    return { sync: () => {}, hide: () => {}, destroy: () => {} };
  }

  let visible = false;
  let composing = false;
  let lastX = 0;
  let lastY = 0;
  let idleTimer: number | null = null;
  let rafId: number | null = null;

  const setNativeCaretHidden = (hidden: boolean) => {
    surface.classList.toggle('smooth-caret-active', hidden);
  };

  const hide = () => {
    visible = false;
    caretEl.classList.remove('visible', 'is-moving');
    setNativeCaretHidden(false);
    if (idleTimer !== null) {
      window.clearTimeout(idleTimer);
      idleTimer = null;
    }
  };

  const positionNow = (instant = false) => {
    if (composing || document.activeElement !== surface || surface.hidden) {
      hide();
      return;
    }

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) {
      hide();
      return;
    }

    const rect = measureContentEditableCaret(surface);
    if (!rect) {
      hide();
      return;
    }

    const stageRect = stage.getBoundingClientRect();
    const caretHeight = clamp(Math.round(rect.height * 0.94), 17, 42);
    const x = Math.round((rect.left - stageRect.left) * 10) / 10;
    const y = Math.round((rect.top - stageRect.top + (rect.height - caretHeight) / 2) * 10) / 10;

    const dy = Math.abs(y - lastY);
    const shouldSnap = instant || !visible || dy > 96;

    setNativeCaretHidden(true);

    if (shouldSnap) {
      caretEl.classList.add('no-glide');
    } else {
      caretEl.classList.remove('no-glide');
    }

    caretEl.style.height = `${caretHeight}px`;
    caretEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    if (shouldSnap) {
      // Force layout flush so the next keystroke glides cleanly from this snapped coordinate
      void caretEl.offsetWidth;
      caretEl.classList.remove('no-glide');
    }

    const moved = Math.abs(x - lastX) > 0.4 || Math.abs(y - lastY) > 0.4;
    lastX = x;
    lastY = y;
    visible = true;
    caretEl.classList.add('visible');

    if (moved || !instant) {
      caretEl.classList.add('is-moving');
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        caretEl.classList.remove('is-moving');
      }, 480);
    }
  };

  const scheduleSync = (instant = false) => {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      positionNow(instant);
    });
  };

  const onFocus = () => scheduleSync(true);
  const onBlur = () => hide();
  const onInput = () => scheduleSync(false);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) {
      scheduleSync(false);
      return;
    }
    scheduleSync(false);
  };
  const onKeyUp = () => scheduleSync(false);
  const onMouseUp = () => scheduleSync(false);
  const onSelectionChange = () => {
    if (document.activeElement === surface) {
      scheduleSync(false);
    }
  };
  const onCompositionStart = () => {
    composing = true;
    hide();
  };
  const onCompositionEnd = () => {
    composing = false;
    scheduleSync(true);
  };
  const onResize = () => {
    if (visible) scheduleSync(true);
  };

  surface.addEventListener('focus', onFocus);
  surface.addEventListener('blur', onBlur);
  surface.addEventListener('input', onInput);
  surface.addEventListener('keydown', onKeyDown);
  surface.addEventListener('keyup', onKeyUp);
  surface.addEventListener('mouseup', onMouseUp);
  surface.addEventListener('compositionstart', onCompositionStart);
  surface.addEventListener('compositionend', onCompositionEnd);
  document.addEventListener('selectionchange', onSelectionChange);
  window.addEventListener('resize', onResize);

  return {
    sync: (opts) => scheduleSync(Boolean(opts?.instant)),
    hide,
    destroy: () => {
      hide();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      surface.removeEventListener('focus', onFocus);
      surface.removeEventListener('blur', onBlur);
      surface.removeEventListener('input', onInput);
      surface.removeEventListener('keydown', onKeyDown);
      surface.removeEventListener('keyup', onKeyUp);
      surface.removeEventListener('mouseup', onMouseUp);
      surface.removeEventListener('compositionstart', onCompositionStart);
      surface.removeEventListener('compositionend', onCompositionEnd);
      document.removeEventListener('selectionchange', onSelectionChange);
      window.removeEventListener('resize', onResize);
    }
  };
}

/**
 * Attaches the same Word-style smooth sliding caret to a text <input> or
 * auto-wrapping <textarea> (used for the document Title and Summary fields).
 */
export function attachInputSmoothCaret(
  input: HTMLInputElement | HTMLTextAreaElement,
  wrapper: HTMLElement,
  caretEl: HTMLElement
): SmoothCaretController {
  if (prefersReducedMotion() || isCoarsePointer()) {
    caretEl.hidden = true;
    return { sync: () => {}, hide: () => {}, destroy: () => {} };
  }

  const isTextarea = input.tagName === 'TEXTAREA';
  const mirror = document.createElement(isTextarea ? 'div' : 'span');
  mirror.setAttribute('aria-hidden', 'true');
  mirror.style.position = 'fixed';
  mirror.style.top = '-9999px';
  mirror.style.left = '-9999px';
  mirror.style.visibility = 'hidden';
  mirror.style.pointerEvents = 'none';
  if (isTextarea) {
    mirror.style.whiteSpace = 'pre-wrap';
    mirror.style.overflowWrap = 'break-word';
    mirror.style.wordBreak = 'normal';
    mirror.style.boxSizing = 'border-box';
  } else {
    mirror.style.whiteSpace = 'pre';
  }
  document.body.appendChild(mirror);

  let visible = false;
  let composing = false;
  let lastX = 0;
  let lastY = 0;
  let idleTimer: number | null = null;
  let rafId: number | null = null;

  const hide = () => {
    visible = false;
    caretEl.classList.remove('visible', 'is-moving');
    input.classList.remove('smooth-caret-active');
    if (idleTimer !== null) {
      window.clearTimeout(idleTimer);
      idleTimer = null;
    }
  };

  const syncMirrorStyle = () => {
    const cs = window.getComputedStyle(input);
    mirror.style.fontFamily = cs.fontFamily;
    mirror.style.fontSize = cs.fontSize;
    mirror.style.fontWeight = cs.fontWeight;
    mirror.style.fontStyle = cs.fontStyle;
    mirror.style.lineHeight = cs.lineHeight;
    mirror.style.letterSpacing = cs.letterSpacing;
    mirror.style.textTransform = cs.textTransform;
    mirror.style.fontVariantNumeric = cs.fontVariantNumeric;
    if (isTextarea) {
      mirror.style.width = `${input.clientWidth}px`;
      mirror.style.paddingTop = cs.paddingTop;
      mirror.style.paddingRight = cs.paddingRight;
      mirror.style.paddingBottom = cs.paddingBottom;
      mirror.style.paddingLeft = cs.paddingLeft;
      mirror.style.borderTopWidth = cs.borderTopWidth;
      mirror.style.borderRightWidth = cs.borderRightWidth;
      mirror.style.borderBottomWidth = cs.borderBottomWidth;
      mirror.style.borderLeftWidth = cs.borderLeftWidth;
      mirror.style.borderStyle = cs.borderStyle;
      mirror.style.overflowWrap = cs.overflowWrap;
      mirror.style.wordBreak = cs.wordBreak;
      mirror.style.tabSize = cs.tabSize;
    }
    return cs;
  };

  const measureTextareaCaret = (
    start: number,
    cs: CSSStyleDeclaration,
    inputRect: DOMRect,
    wrapRect: DOMRect
  ): { x: number; y: number; height: number } | null => {
    const val = input.value;
    mirror.textContent = `${val}\u200b`;
    const textNode = mirror.firstChild;
    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return null;

    const mirrorRect = mirror.getBoundingClientRect();
    const fontSize = parseFloat(cs.fontSize) || 19;
    const clampedStart = clamp(start, 0, val.length);

    const range = document.createRange();
    range.setStart(textNode, clampedStart);
    range.collapse(true);

    let r: DOMRect | undefined;
    const collapsedRects = range.getClientRects();
    if (collapsedRects.length > 0 && collapsedRects[collapsedRects.length - 1].height > 0) {
      r = collapsedRects[collapsedRects.length - 1];
    }

    if (!r) {
      const probe = document.createRange();
      probe.setStart(textNode, clampedStart);
      probe.setEnd(textNode, clampedStart + 1);
      const pRects = probe.getClientRects();
      if (pRects.length > 0 && pRects[0].height > 0) {
        r = pRects[0];
      }
    }

    if (!r) return null;

    const caretHeight = clamp(Math.round(Math.min(r.height, fontSize * 1.32) * 0.96), 16, 36);
    const relX = r.left - mirrorRect.left - input.scrollLeft;
    const relY = r.top - mirrorRect.top - input.scrollTop + (r.height - caretHeight) / 2;

    const x = Math.round((inputRect.left - wrapRect.left + relX) * 10) / 10;
    const y = Math.round((inputRect.top - wrapRect.top + relY) * 10) / 10;
    return { x, y, height: caretHeight };
  };

  const positionNow = (instant = false) => {
    if (composing || document.activeElement !== input) {
      hide();
      return;
    }
    const start = input.selectionStart;
    const end = input.selectionEnd;
    if (start === null || end === null || start !== end) {
      hide();
      return;
    }

    const cs = syncMirrorStyle();
    const inputRect = input.getBoundingClientRect();
    const wrapRect = wrapper.getBoundingClientRect();

    let x: number;
    let y: number;
    let caretHeight: number;

    if (isTextarea) {
      const measured = measureTextareaCaret(start, cs, inputRect, wrapRect);
      if (!measured) {
        hide();
        return;
      }
      x = measured.x;
      y = measured.y;
      caretHeight = measured.height;
    } else {
      const before = input.value.slice(0, start);
      mirror.textContent = before;
      const textWidth = mirror.getBoundingClientRect().width;
      const padLeft = parseFloat(cs.paddingLeft) || 0;
      const fontSize = parseFloat(cs.fontSize) || 19;

      x = Math.round((inputRect.left - wrapRect.left + padLeft + textWidth - input.scrollLeft) * 10) / 10;
      if (x < -2 || x > inputRect.width + 2) {
        hide();
        return;
      }
      caretHeight = clamp(Math.round(fontSize * 1.15), 16, 36);
      y = Math.round((inputRect.top - wrapRect.top + (inputRect.height - caretHeight) / 2) * 10) / 10;
    }

    input.classList.add('smooth-caret-active');

    const dy = Math.abs(y - lastY);
    const dx = Math.abs(x - lastX);
    const shouldSnap = instant || !visible || dy > 96 || (dy > 4 && dx > 160);
    if (shouldSnap) caretEl.classList.add('no-glide');
    else caretEl.classList.remove('no-glide');

    caretEl.style.height = `${caretHeight}px`;
    caretEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    if (shouldSnap) {
      void caretEl.offsetWidth;
      caretEl.classList.remove('no-glide');
    }

    const moved = dx > 0.4 || dy > 0.4;
    lastX = x;
    lastY = y;
    visible = true;
    caretEl.classList.add('visible');

    if (moved || !instant) {
      caretEl.classList.add('is-moving');
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        caretEl.classList.remove('is-moving');
      }, 480);
    }
  };

  const scheduleSync = (instant = false) => {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      positionNow(instant);
    });
  };

  const onFocus = () => scheduleSync(true);
  const onBlur = () => hide();
  const onMove = () => scheduleSync(false);
  const onResize = () => {
    if (visible) scheduleSync(true);
  };
  const onCompStart = () => {
    composing = true;
    hide();
  };
  const onCompEnd = () => {
    composing = false;
    scheduleSync(true);
  };

  input.addEventListener('focus', onFocus);
  input.addEventListener('blur', onBlur);
  input.addEventListener('input', onMove);
  input.addEventListener('keydown', onMove);
  input.addEventListener('keyup', onMove);
  input.addEventListener('mouseup', onMove);
  input.addEventListener('scroll', onMove);
  input.addEventListener('compositionstart', onCompStart);
  input.addEventListener('compositionend', onCompEnd);
  window.addEventListener('resize', onResize);

  return {
    sync: (opts) => scheduleSync(Boolean(opts?.instant)),
    hide,
    destroy: () => {
      hide();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      mirror.remove();
      input.removeEventListener('focus', onFocus);
      input.removeEventListener('blur', onBlur);
      input.removeEventListener('input', onMove);
      input.removeEventListener('keydown', onMove);
      input.removeEventListener('keyup', onMove);
      input.removeEventListener('mouseup', onMove);
      input.removeEventListener('scroll', onMove);
      input.removeEventListener('compositionstart', onCompStart);
      input.removeEventListener('compositionend', onCompEnd);
      window.removeEventListener('resize', onResize);
    }
  };
}
