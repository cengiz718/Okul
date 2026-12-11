import React from 'react';
import { Volume2 } from 'lucide-react';

export type MascotMood = 'welcome' | 'happy' | 'encourage' | 'celebrate' | 'guide';
export type MascotCharacter = 'owl' | 'robot' | 'fox' | 'cat';

interface MascotCompanionProps {
  mood: MascotMood;
  message: string;
  onSpeak?: (text: string) => void;
  compact?: boolean;
  character?: MascotCharacter;
  animationsEnabled?: boolean;
}

const CHARACTER_NAMES: Record<MascotCharacter, string> = {
  owl: 'Bilge Baykuş · Okuma Maskotu',
  robot: 'Mino · Matematik & Bilim Arkadaşı',
  fox: 'Zeki Tilki · BİLSEM & Mantık Rehberi',
  cat: 'Pati · Oyun & Hikâye Dostu',
};

export const MascotCompanion: React.FC<MascotCompanionProps> = ({
  mood,
  message,
  onSpeak,
  compact = false,
  character = 'owl',
  animationsEnabled = true,
}) => {
  const isJoy = mood === 'happy' || mood === 'celebrate';
  const isWelcome = mood === 'welcome';
  const ringBg =
    mood === 'celebrate'
      ? 'bg-amber-50/95 border-amber-300'
      : mood === 'happy'
      ? 'bg-emerald-50/95 border-emerald-300'
      : mood === 'encourage'
      ? 'bg-sky-50/95 border-sky-300'
      : 'bg-white/95 border-sky-200';

  const motionClass = !animationsEnabled
    ? ''
    : isJoy
    ? 'animate-bounce-soft'
    : isWelcome
    ? 'animate-wiggle'
    : 'animate-float-slow';

  const sizePx = compact ? 46 : 58;

  return (
    <div
      className={`rounded-2xl border-2 px-3.5 py-2.5 flex items-center gap-3 shadow-sm transition-colors ${ringBg}`}
    >
      {/* 3D-Shaded Educational Mascot Character */}
      <div className={`shrink-0 ${motionClass}`} aria-hidden="true">
        {character === 'robot' ? (
          <svg width={sizePx} height={sizePx} viewBox="0 0 64 64">
            <defs>
              <radialGradient id="robo3d" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#67E8F9" />
                <stop offset="65%" stopColor="#0284C7" />
                <stop offset="100%" stopColor="#0369A1" />
              </radialGradient>
            </defs>
            <line x1="32" y1="6" x2="32" y2="14" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
            <circle cx="32" cy="5" r="4" fill={isJoy ? '#FACC15' : '#38BDF8'} />
            <rect x="13" y="14" width="38" height="32" rx="12" fill="url(#robo3d)" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="19" y="21" width="26" height="16" rx="6" fill="#0F172A" />
            <circle cx="26" cy="29" r="3.2" fill="#38BDF8" />
            <circle cx="38" cy="29" r="3.2" fill="#38BDF8" />
            <path d="M26 34 Q32 38 38 34" stroke="#4ADE80" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <rect x="20" y="47" width="24" height="12" rx="5" fill="#0EA5E9" />
            <ellipse cx="9" cy="40" rx="4.5" ry="9" transform={isJoy ? 'rotate(-35 9 40)' : 'rotate(12 9 40)'} fill="#38BDF8" />
            <ellipse cx="55" cy="40" rx="4.5" ry="9" transform={isJoy ? 'rotate(35 55 40)' : 'rotate(-12 55 40)'} fill="#38BDF8" />
          </svg>
        ) : character === 'fox' ? (
          <svg width={sizePx} height={sizePx} viewBox="0 0 64 64">
            <defs>
              <radialGradient id="fox3d" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FDBA74" />
                <stop offset="65%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#C2410C" />
              </radialGradient>
            </defs>
            <polygon points="14,24 18,7 30,19" fill="#EA580C" />
            <polygon points="50,24 46,7 34,19" fill="#EA580C" />
            <ellipse cx="32" cy="36" rx="22" ry="20" fill="url(#fox3d)" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M12 37 Q22 30 32 45 Q42 30 52 37 Q44 54 32 55 Q20 54 12 37 Z" fill="#FFFBEB" />
            <circle cx="24" cy="31" r="3.6" fill="#0F172A" />
            <circle cx="40" cy="31" r="3.6" fill="#0F172A" />
            <circle cx="23" cy="29.8" r="1.2" fill="#FFFFFF" />
            <circle cx="39" cy="29.8" r="1.2" fill="#FFFFFF" />
            <circle cx="32" cy="40" r="3.2" fill="#0F172A" />
            <path d="M27 46 Q32 50 37 46" stroke="#9A3412" strokeWidth="2" fill="none" strokeLinecap="round" />
            {isJoy && <circle cx="52" cy="14" r="4.5" fill="#FACC15" />}
          </svg>
        ) : character === 'cat' ? (
          <svg width={sizePx} height={sizePx} viewBox="0 0 64 64">
            <defs>
              <radialGradient id="cat3d" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="65%" stopColor="#FB923C" />
                <stop offset="100%" stopColor="#EA580C" />
              </radialGradient>
            </defs>
            <polygon points="14,26 17,9 29,21" fill="#FB923C" />
            <polygon points="50,26 47,9 35,21" fill="#FB923C" />
            <ellipse cx="32" cy="37" rx="21" ry="19" fill="url(#cat3d)" stroke="#FFFFFF" strokeWidth="2" />
            <ellipse cx="32" cy="43" rx="12" ry="9" fill="#FEF3C7" />
            <circle cx="24" cy="33" r="3.8" fill="#0F172A" />
            <circle cx="40" cy="33" r="3.8" fill="#0F172A" />
            <circle cx="23" cy="31.5" r="1.3" fill="#FFFFFF" />
            <circle cx="39" cy="31.5" r="1.3" fill="#FFFFFF" />
            <polygon points="30,39 34,39 32,42" fill="#FB7185" />
            <path d="M26 46 Q32 50 38 46" stroke="#78350F" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width={sizePx} height={sizePx} viewBox="0 0 64 64" fill="none">
            <defs>
              <radialGradient id="owl3d" cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#7DD3FC" />
                <stop offset="60%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#0369A1" />
              </radialGradient>
            </defs>
            <circle cx="32" cy="34" r="24" fill="url(#owl3d)" stroke="#FFFFFF" strokeWidth="2" />
            <ellipse cx="32" cy="41" rx="15" ry="14" fill="#E0F2FE" />
            <path d="M14 16 L22 12 L20 22 Z" fill="#0284C7" />
            <path d="M50 16 L42 12 L44 22 Z" fill="#0284C7" />
            <ellipse
              cx="10"
              cy="36"
              rx="6"
              ry="11"
              transform={isJoy ? 'rotate(-34 10 36)' : isWelcome ? 'rotate(-20 10 36)' : 'rotate(8 10 36)'}
              fill="#0284C7"
            />
            <ellipse
              cx="54"
              cy="36"
              rx="6"
              ry="11"
              transform={isJoy ? 'rotate(34 54 36)' : 'rotate(-8 54 36)'}
              fill="#0284C7"
            />
            <circle cx="24" cy="27" r="7.5" fill="#FFFFFF" />
            <circle cx="40" cy="27" r="7.5" fill="#FFFFFF" />
            <circle cx="25" cy="27" r="3.6" fill="#0F172A" />
            <circle cx="41" cy="27" r="3.6" fill="#0F172A" />
            <circle cx="26.2" cy="25.5" r="1.3" fill="#FFFFFF" />
            <circle cx="42.2" cy="25.5" r="1.3" fill="#FFFFFF" />
            <path d="M29 31 L35 31 L32 37 Z" fill="#F59E0B" />
            <circle cx="17" cy="33" r="2.8" fill="#F472B6" opacity="0.65" />
            <circle cx="47" cy="33" r="2.8" fill="#F472B6" opacity="0.65" />
            {isJoy && (
              <path
                d="M32 2 L34.2 7 L39.5 7.5 L35.5 11 L36.7 16.2 L32 13.4 L27.3 16.2 L28.5 11 L24.5 7.5 L29.8 7 Z"
                fill="#FACC15"
              />
            )}
          </svg>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-bold text-sky-800 flex items-center gap-1.5">
          <span>{CHARACTER_NAMES[character]}</span>
          {isJoy && <span className="text-emerald-700">· Alkış!</span>}
        </div>
        <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
          {message}
        </p>
      </div>

      {onSpeak && (
        <button
          type="button"
          onClick={() => onSpeak(message)}
          aria-label="Maskotu dinle"
          className="tv-focusable aero-btn w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700 hover:bg-sky-100 shrink-0"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
