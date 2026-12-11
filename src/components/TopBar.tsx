import React from 'react';
import { Download } from 'lucide-react';
import { CategoryId } from '../types/education';

interface TopBarProps {
  activeSection: CategoryId | 'home';
  onNavigate: (target: CategoryId | 'home') => void;
  onOpenInstall: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onNavigate,
  onOpenInstall,
}) => {
  const navItemClass = (isActive: boolean) =>
    `tv-focusable text-sm font-bold whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-xl transition-colors ${
      isActive
        ? 'bg-white text-sky-800 shadow-sm'
        : 'text-white/95 hover:bg-white/20 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 kid-header-bar text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="tv-focusable font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white drop-shadow-sm whitespace-nowrap shrink-0 text-left"
        >
          OKULUM
        </button>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-3" aria-label="Ana Menü">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={navItemClass(activeSection === 'home')}
          >
            Ana Menü
          </button>
          <button
            type="button"
            onClick={() => onNavigate('heceleme-sesli')}
            className={navItemClass(activeSection === 'heceleme-sesli')}
          >
            Heceleme
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gelisim-raporlari')}
            className={navItemClass(activeSection === 'gelisim-raporlari')}
          >
            Gelişim Raporları
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ebeveyn-paneli')}
            className={navItemClass(activeSection === 'ebeveyn-paneli')}
          >
            Ebeveyn Paneli
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenInstall}
            className="tv-focusable aero-btn inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 text-slate-900 border-2 border-white text-xs sm:text-sm font-extrabold hover:bg-amber-300 shadow-sm whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>APK / TV Kur</span>
          </button>
        </div>
      </div>
    </header>
  );
};
