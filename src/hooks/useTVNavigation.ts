import { useEffect } from 'react';

type Direction = 'up' | 'down' | 'left' | 'right';

function mapDirectionKey(e: KeyboardEvent): Direction | null {
  const k = e.key;
  if (k === 'ArrowUp' || k === 'Up' || k === 'DPadUp' || e.keyCode === 38) return 'up';
  if (k === 'ArrowDown' || k === 'Down' || k === 'DPadDown' || e.keyCode === 40) return 'down';
  if (k === 'ArrowLeft' || k === 'Left' || k === 'DPadLeft' || e.keyCode === 37) return 'left';
  if (k === 'ArrowRight' || k === 'Right' || k === 'DPadRight' || e.keyCode === 39) return 'right';
  return null;
}

function isBackKey(e: KeyboardEvent): boolean {
  const k = e.key;
  return (
    k === 'Escape' ||
    k === 'Backspace' ||
    k === 'GoBack' ||
    k === 'BrowserBack' ||
    e.keyCode === 4 ||
    e.keyCode === 27 ||
    e.keyCode === 461 ||
    e.keyCode === 10009
  );
}

function isTvSelectKey(e: KeyboardEvent): boolean {
  // Handle Android TV DPAD_CENTER (23) and non-standard Select keys; let native Enter click buttons once
  return e.key === 'Select' || e.key === 'Accept' || e.keyCode === 23 || e.keyCode === 66;
}

function getFocusableElements(): HTMLElement[] {
  const dialogs = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]')).filter(
    (d) => {
      const r = d.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }
  );
  const scope: ParentNode = dialogs.length > 0 ? dialogs[dialogs.length - 1] : document;

  return Array.from(
    scope.querySelectorAll<HTMLElement>(
      '.tv-focusable:not([disabled]):not([aria-hidden="true"]), button.tv-focusable:not([disabled]), a.tv-focusable, select.tv-focusable:not([disabled]), input.tv-focusable:not([disabled])'
    )
  ).filter((el) => {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

function findNextFocusable(
  active: HTMLElement,
  candidates: HTMLElement[],
  dir: Direction
): HTMLElement | null {
  const activeRect = active.getBoundingClientRect();
  const ax = activeRect.left + activeRect.width / 2;
  const ay = activeRect.top + activeRect.height / 2;

  let bestStrict: HTMLElement | null = null;
  let bestStrictScore = Infinity;
  let bestLoose: HTMLElement | null = null;
  let bestLooseScore = Infinity;

  for (const candidate of candidates) {
    if (candidate === active) continue;
    const rect = candidate.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = cx - ax;
    const dy = cy - ay;

    let primary = 0;
    let secondary = 0;
    let inDirection = false;
    let hasOverlap = false;

    if (dir === 'right' && dx > 8) {
      inDirection = true;
      primary = dx;
      secondary = Math.abs(dy);
      hasOverlap = rect.bottom > activeRect.top - 12 && rect.top < activeRect.bottom + 12;
    } else if (dir === 'left' && dx < -8) {
      inDirection = true;
      primary = -dx;
      secondary = Math.abs(dy);
      hasOverlap = rect.bottom > activeRect.top - 12 && rect.top < activeRect.bottom + 12;
    } else if (dir === 'down' && dy > 8) {
      inDirection = true;
      primary = dy;
      secondary = Math.abs(dx);
      hasOverlap = rect.right > activeRect.left - 12 && rect.left < activeRect.right + 12;
    } else if (dir === 'up' && dy < -8) {
      inDirection = true;
      primary = -dy;
      secondary = Math.abs(dx);
      hasOverlap = rect.right > activeRect.left - 12 && rect.left < activeRect.right + 12;
    }

    if (!inDirection) continue;

    // Prefer aligned items in the same row/column strongly
    const strictScore = primary + secondary * (hasOverlap ? 0.65 : 2.6);
    if (strictScore < bestStrictScore) {
      bestStrictScore = strictScore;
      bestStrict = candidate;
    }

    // Loose fallback so large grids never feel stuck
    const looseScore = Math.hypot(primary, secondary * 1.15);
    if (looseScore < bestLooseScore) {
      bestLooseScore = looseScore;
      bestLoose = candidate;
    }
  }

  return bestStrict || bestLoose;
}

/**
 * Enables Android TV & TV Box D-Pad (Arrow keys, DPAD_CENTER, Enter, Back/Escape)
 * spatial navigation with modal focus trapping and reliable scroll-into-view.
 */
export function useTVNavigation(onBack?: () => void) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName || '';
      const inputType = target instanceof HTMLInputElement ? target.type : '';

      const isTextField =
        tag === 'TEXTAREA' ||
        (tag === 'INPUT' && inputType !== 'range' && inputType !== 'button' && inputType !== 'checkbox');

      if (isBackKey(e)) {
        if (isTextField && e.key === 'Backspace') return;
        if (onBack) {
          e.preventDefault();
          onBack();
        }
        return;
      }

      if (tag === 'SELECT') {
        return;
      }

      if (isTextField) {
        return;
      }

      const dir = mapDirectionKey(e);

      // Let Left/Right arrows adjust <input type="range"> sliders naturally
      if (tag === 'INPUT' && inputType === 'range' && (dir === 'left' || dir === 'right')) {
        return;
      }

      if (isTvSelectKey(e)) {
        const active = document.activeElement as HTMLElement | null;
        if (active && active !== document.body) {
          e.preventDefault();
          active.click();
        }
        return;
      }

      if (!dir) return;

      const focusables = getFocusableElements();
      if (focusables.length === 0) return;

      const active = document.activeElement as HTMLElement | null;
      if (!active || !focusables.includes(active)) {
        e.preventDefault();
        // Prefer main workspace buttons over sticky header when starting TV navigation
        const mainFirst =
          focusables.find((el) => el.closest('main')) || focusables[0];
        mainFirst.focus({ preventScroll: true });
        mainFirst.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        return;
      }

      e.preventDefault();
      const next = findNextFocusable(active, focusables, dir);
      if (next) {
        next.focus({ preventScroll: true });
        next.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      } else {
        // Gentle scroll fallback at top/bottom edge of page
        if (dir === 'down') window.scrollBy({ top: 180, behavior: 'smooth' });
        if (dir === 'up') window.scrollBy({ top: -180, behavior: 'smooth' });
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBack]);
}
