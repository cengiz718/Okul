import { useEffect } from 'react';

/**
 * Enables Android TV D-Pad (Arrow keys, Enter, Back/Escape) spatial navigation
 * across all interactive elements marked with `.tv-focusable`.
 */
export function useTVNavigation(onBack?: () => void) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'GoBack') {
        if (onBack) {
          e.preventDefault();
          onBack();
        }
        return;
      }

      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        return;
      }

      const focusables = Array.from(
        document.querySelectorAll<HTMLElement>('.tv-focusable:not([disabled])')
      ).filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      });

      if (focusables.length === 0) return;

      const active = document.activeElement as HTMLElement | null;
      if (!active || !focusables.includes(active)) {
        e.preventDefault();
        focusables[0].focus({ preventScroll: false });
        return;
      }

      e.preventDefault();
      const activeRect = active.getBoundingClientRect();
      const ax = activeRect.left + activeRect.width / 2;
      const ay = activeRect.top + activeRect.height / 2;

      let bestEl: HTMLElement | null = null;
      let bestScore = Infinity;

      for (const candidate of focusables) {
        if (candidate === active) continue;
        const rect = candidate.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = cx - ax;
        const dy = cy - ay;

        let isValid = false;
        let primary = 0;
        let secondary = 0;

        if (e.key === 'ArrowRight' && dx > 12) {
          isValid = true;
          primary = dx;
          secondary = Math.abs(dy);
        } else if (e.key === 'ArrowLeft' && dx < -12) {
          isValid = true;
          primary = -dx;
          secondary = Math.abs(dy);
        } else if (e.key === 'ArrowDown' && dy > 12) {
          isValid = true;
          primary = dy;
          secondary = Math.abs(dx);
        } else if (e.key === 'ArrowUp' && dy < -12) {
          isValid = true;
          primary = -dy;
          secondary = Math.abs(dx);
        }

        if (isValid) {
          const score = primary + secondary * 2.4;
          if (score < bestScore) {
            bestScore = score;
            bestEl = candidate;
          }
        }
      }

      if (bestEl) {
        bestEl.focus();
        bestEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBack]);
}
