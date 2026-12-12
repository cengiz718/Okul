import React from 'react';

interface FloatingWiseOwlProps {
  isSpeaking: boolean;
  onPress: () => void;
}

/**
 * Always-animated Bilge Baykuş companion present on every screen.
 * Clicking or pressing OK on the TV remote replays the current audio or gives a friendly cue.
 */
export const FloatingWiseOwl: React.FC<FloatingWiseOwlProps> = ({ isSpeaking, onPress }) => {
  return (
    <button
      type="button"
      onClick={onPress}
      title="Bilge Baykuş — Dokun ve Dinle"
      aria-label="Bilge Baykuş — Dokun ve sesli dinle"
      className="no-print tv-focusable fixed bottom-16 md:bottom-5 right-3 sm:right-5 z-30 group focus:outline-none rounded-full"
    >
      <div
        className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-b from-sky-300 via-sky-500 to-blue-700 border-4 border-white shadow-[0_10px_24px_-6px_rgba(2,132,199,0.55)] flex items-center justify-center transition-transform ${
          isSpeaking ? 'animate-bounce-soft scale-105' : 'animate-float-slow'
        }`}
      >
        <svg viewBox="0 0 100 100" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
          {/* Tiny golden graduation cap */}
          <polygon points="50,8 22,22 50,34 78,22" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="34" y="25" width="32" height="8" rx="3" fill="#D97706" />
          <line x1="74" y1="23" x2="77" y2="38" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="77" cy="40" r="3" fill="#FDE047" />

          {/* Owl body */}
          <ellipse cx="50" cy="60" rx="28" ry="26" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.5" />
          <ellipse cx="50" cy="67" rx="18" ry="15" fill="#E0F2FE" />

          {/* Cute wing flap */}
          <ellipse
            cx="21"
            cy="61"
            rx="8"
            ry="13"
            fill="#0369A1"
            className="origin-center animate-wiggle"
          />
          <ellipse
            cx="79"
            cy="61"
            rx="8"
            ry="13"
            fill="#0369A1"
            className="origin-center animate-wiggle"
          />

          {/* Eyes */}
          <circle cx="39" cy="51" r="10" fill="#FFFFFF" />
          <circle cx="61" cy="51" r="10" fill="#FFFFFF" />
          <circle cx="40" cy="52" r="5" fill="#0F172A" />
          <circle cx="60" cy="52" r="5" fill="#0F172A" />
          <circle cx="42" cy="50" r="2" fill="#FFFFFF" />
          <circle cx="62" cy="50" r="2" fill="#FFFFFF" />

          {/* Beak */}
          <polygon points="45,58 55,58 50,66" fill="#F59E0B" />

          {/* Feet */}
          <rect x="37" y="83" width="9" height="5" rx="2.5" fill="#F59E0B" />
          <rect x="54" y="83" width="9" height="5" rx="2.5" fill="#F59E0B" />
        </svg>

        {isSpeaking && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-white animate-pulse-gentle" />
        )}
      </div>
    </button>
  );
};
