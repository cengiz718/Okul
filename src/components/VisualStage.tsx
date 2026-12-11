import React from 'react';
import {
  CubeCoord,
  OptionVisual,
  SceneObjectKind,
  ShapeGlyph,
  ShapeKind,
  VisualSpec,
} from '../types/education';

function renderSingleShape(
  shape: ShapeKind,
  color: string,
  hollow?: boolean,
  innerDot?: boolean,
  rotation = 0,
  sizePx = 56
) {
  const fill = hollow ? 'none' : color;
  const stroke = color;
  const strokeWidth = hollow ? 6 : 2.5;

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 100 100"
      className="overflow-visible shrink-0"
      style={rotation ? { transform: `rotate(${rotation}deg)` } : undefined}
    >
      {shape === 'circle' && (
        <circle cx="50" cy="50" r="36" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      )}
      {shape === 'square' && (
        <rect
          x="16"
          y="16"
          width="68"
          height="68"
          rx="8"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      )}
      {shape === 'triangle' && (
        <polygon
          points="50,12 88,84 12,84"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'diamond' && (
        <polygon
          points="50,10 88,50 50,90 12,50"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'pentagon' && (
        <polygon
          points="50,10 89,38 74,84 26,84 11,38"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'hexagon' && (
        <polygon
          points="50,10 85,30 85,70 50,90 15,70 15,30"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'star' && (
        <polygon
          points="50,8 62,35 92,38 69,58 76,88 50,72 24,88 31,58 8,38 38,35"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'heart' && (
        <path
          d="M50 84 C20 64 10 46 10 31 C10 18 20 10 32 10 C41 10 47 16 50 22 C53 16 59 10 68 10 C80 10 90 18 90 31 C90 46 80 64 50 84 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'moon' && (
        <path
          d="M64 16 C42 18 26 34 26 54 C26 74 42 88 64 88 C50 82 44 68 44 54 C44 38 50 24 64 16 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'sun' && (
        <g>
          <circle cx="50" cy="50" r="22" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="14"
              x2="50"
              y2="22"
              stroke={stroke}
              strokeWidth="6"
              strokeLinecap="round"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
        </g>
      )}
      {innerDot && (
        <circle
          cx="50"
          cy={shape === 'triangle' ? 58 : 50}
          r="9"
          fill={hollow ? color : '#FFFFFF'}
        />
      )}
    </svg>
  );
}

export const ShapeGlyphView: React.FC<{ glyph: ShapeGlyph; boxSize?: number }> = ({
  glyph,
  boxSize = 68,
}) => {
  const count = glyph.count ?? 1;
  const sizeScale = glyph.size === 'sm' ? 0.62 : glyph.size === 'lg' ? 1.05 : 0.85;
  const basePx = Math.round(boxSize * sizeScale);

  if (count === 1) {
    return (
      <div className="flex flex-col items-center justify-center">
        {renderSingleShape(
          glyph.shape,
          glyph.color,
          glyph.hollow,
          glyph.innerDot,
          glyph.rotation ?? 0,
          basePx
        )}
        {glyph.label && (
          <span className="mt-1 text-xs font-bold text-slate-700">{glyph.label}</span>
        )}
      </div>
    );
  }

  const miniPx = Math.round(boxSize * (count === 2 ? 0.48 : 0.38));
  return (
    <div className="flex flex-wrap items-center justify-center gap-1 max-w-[92px]">
      {Array.from({ length: count }).map((_, i) => (
        <React.Fragment key={i}>
          {renderSingleShape(
            glyph.shape,
            glyph.color,
            glyph.hollow,
            glyph.innerDot,
            glyph.rotation ?? 0,
            miniPx
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export const SceneObjectSVG: React.FC<{
  object: SceneObjectKind;
  color: string;
  isShadow?: boolean;
  flip?: boolean;
  rotated?: number;
  wrongPart?: boolean;
  size?: number;
}> = ({
  object,
  color,
  isShadow = false,
  flip = false,
  rotated = 0,
  wrongPart = false,
  size = 112,
}) => {
  const c = isShadow ? '#0F172A' : color;
  const accent = isShadow ? '#0F172A' : '#F59E0B';
  const detail = isShadow ? '#0F172A' : '#FFFFFF';
  const dark = '#0F172A';

  const transformStyle: React.CSSProperties = {
    transform: `${flip ? 'scaleX(-1)' : ''} ${rotated ? `rotate(${rotated}deg)` : ''}`.trim() || undefined,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={transformStyle} className="shrink-0">
      {object === 'rocket' && (
        <g>
          <path d="M60 12 C76 28 82 54 78 82 L42 82 C38 54 44 28 60 12 Z" fill={c} />
          <polygon points="42,60 22,84 42,82" fill={accent} />
          {!wrongPart && <polygon points="78,60 98,84 78,82" fill={accent} />}
          <circle cx="60" cy="44" r="10" fill={detail} stroke={isShadow ? '#0F172A' : '#1E293B'} strokeWidth="3" />
          <path d="M50 82 L60 106 L70 82 Z" fill={isShadow ? '#0F172A' : '#EF4444'} />
        </g>
      )}
      {object === 'butterfly' && (
        <g>
          <ellipse cx="38" cy="44" rx="22" ry="18" fill={c} />
          <ellipse cx="82" cy="44" rx="22" ry="18" fill={c} />
          <ellipse cx="42" cy="74" rx="16" ry="14" fill={accent} />
          {!wrongPart && <ellipse cx="78" cy="74" rx="16" ry="14" fill={accent} />}
          <rect x="55" y="30" width="10" height="58" rx="5" fill={dark} />
          <path d="M56 32 Q46 14 38 18" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
          <path d="M64 32 Q74 14 82 18" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {object === 'owl' && (
        <g>
          <ellipse cx="60" cy="64" rx="34" ry="38" fill={c} />
          <polygon points="34,34 42,16 50,32" fill={c} />
          {!wrongPart && <polygon points="86,34 78,16 70,32" fill={c} />}
          <circle cx="47" cy="52" r="11" fill={detail} />
          <circle cx="73" cy="52" r="11" fill={detail} />
          {!isShadow && (
            <>
              <circle cx="48" cy="52" r="5" fill={dark} />
              <circle cx="72" cy="52" r="5" fill={dark} />
            </>
          )}
          <polygon points="54,60 66,60 60,72" fill={accent} />
          <ellipse cx="60" cy="84" rx="16" ry="12" fill={isShadow ? '#0F172A' : '#E0F2FE'} />
        </g>
      )}
      {object === 'cat' && (
        <g>
          <polygon points="28,46 34,18 52,36" fill={c} />
          <polygon points="92,46 86,18 68,36" fill={c} />
          <circle cx="60" cy="62" r="32" fill={c} />
          {!wrongPart && (
            <path d="M88 76 Q108 66 102 46" fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" />
          )}
          {!isShadow && (
            <>
              <circle cx="48" cy="58" r="4.5" fill={dark} />
              <circle cx="72" cy="58" r="4.5" fill={dark} />
              <polygon points="56,66 64,66 60,71" fill="#F43F5E" />
              <line x1="20" y1="62" x2="38" y2="64" stroke={dark} strokeWidth="2.5" strokeLinecap="round" />
              <line x1="82" y1="64" x2="100" y2="62" stroke={dark} strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}
        </g>
      )}
      {object === 'fox' && (
        <g>
          <polygon points="24,52 32,16 54,40" fill={c} />
          <polygon points="96,52 88,16 66,40" fill={c} />
          <polygon points="24,52 96,52 60,96" fill={c} />
          {!isShadow && (
            <>
              <polygon points="34,58 60,94 86,58 60,70" fill="#FFFFFF" />
              <circle cx="48" cy="54" r="4.5" fill={dark} />
              <circle cx="72" cy="54" r="4.5" fill={dark} />
              <circle cx="60" cy="90" r="5" fill={dark} />
            </>
          )}
        </g>
      )}
      {object === 'bunny' && (
        <g>
          <ellipse cx="44" cy="34" rx="10" ry="26" fill={c} />
          {!wrongPart && <ellipse cx="76" cy="34" rx="10" ry="26" fill={c} />}
          <circle cx="60" cy="72" r="28" fill={c} />
          {!isShadow && (
            <>
              <ellipse cx="44" cy="34" rx="5" ry="18" fill="#FDA4AF" />
              <ellipse cx="76" cy="34" rx="5" ry="18" fill="#FDA4AF" />
              <circle cx="49" cy="68" r="4" fill={dark} />
              <circle cx="71" cy="68" r="4" fill={dark} />
              <polygon points="56,76 64,76 60,81" fill="#F43F5E" />
            </>
          )}
        </g>
      )}
      {object === 'elephant' && (
        <g>
          <ellipse cx="26" cy="56" rx="18" ry="24" fill={c} />
          {!wrongPart && <ellipse cx="86" cy="56" rx="18" ry="24" fill={c} />}
          <circle cx="56" cy="58" r="28" fill={c} />
          <path d="M54 68 Q54 98 74 96" fill="none" stroke={c} strokeWidth="12" strokeLinecap="round" />
          {!isShadow && (
            <>
              <circle cx="46" cy="52" r="4" fill={dark} />
              <circle cx="66" cy="52" r="4" fill={dark} />
            </>
          )}
        </g>
      )}
      {object === 'fish' && (
        <g>
          <ellipse cx="54" cy="60" rx="34" ry="22" fill={c} />
          <polygon points="84,60 108,38 108,82" fill={accent} />
          {!wrongPart && <polygon points="48,38 62,20 68,40" fill={accent} />}
          {!isShadow && <circle cx="34" cy="56" r="4.5" fill={dark} />}
        </g>
      )}
      {object === 'tree' && (
        <g>
          <rect x="52" y="70" width="16" height="36" rx="4" fill={isShadow ? '#0F172A' : '#92400E'} />
          <circle cx="60" cy="46" r="28" fill={c} />
          <circle cx="40" cy="56" r="20" fill={c} />
          {!wrongPart && <circle cx="80" cy="56" r="20" fill={c} />}
        </g>
      )}
      {object === 'house' && (
        <g>
          <polygon points="60,18 16,54 104,54" fill={accent} />
          {!wrongPart && <rect x="78" y="24" width="12" height="20" fill={accent} />}
          <rect x="26" y="54" width="68" height="48" rx="4" fill={c} />
          <rect x="50" y="70" width="20" height="32" rx="3" fill={detail} />
        </g>
      )}
      {object === 'apple' && (
        <g>
          <path d="M60 32 C42 22 22 36 24 62 C26 88 46 100 60 94 C74 100 94 88 96 62 C98 36 78 22 60 32 Z" fill={c} />
          <rect x="57" y="14" width="6" height="18" rx="3" fill={isShadow ? '#0F172A' : '#78350F'} />
          {!wrongPart && <ellipse cx="72" cy="20" rx="12" ry="6" fill={isShadow ? '#0F172A' : '#16A34A'} />}
        </g>
      )}
      {object === 'umbrella' && (
        <g>
          <path d="M16 58 C16 28 104 28 104 58 Z" fill={c} />
          <path d="M60 58 L60 92 C60 100 72 100 72 92" fill="none" stroke={isShadow ? '#0F172A' : '#334155'} strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {object === 'car' && (
        <g>
          <path d="M24 62 L36 38 L80 38 L94 62 Z" fill={c} />
          <rect x="14" y="60" width="92" height="24" rx="8" fill={c} />
          <circle cx="36" cy="86" r="11" fill={dark} />
          {!wrongPart && <circle cx="84" cy="86" r="11" fill={dark} />}
          {!isShadow && <rect x="40" y="44" width="36" height="14" rx="3" fill="#E0F2FE" />}
        </g>
      )}
      {object === 'boat' && (
        <g>
          <polygon points="18,74 102,74 88,96 32,96" fill={c} />
          <rect x="57" y="24" width="6" height="50" fill={dark} />
          <polygon points="63,24 63,68 96,68" fill={accent} />
          {!wrongPart && <polygon points="57,32 57,68 28,68" fill={isShadow ? '#0F172A' : '#38BDF8'} />}
        </g>
      )}
      {object === 'flower' && (
        <g>
          <rect x="56" y="60" width="8" height="44" rx="4" fill={isShadow ? '#0F172A' : '#16A34A'} />
          <circle cx="60" cy="26" r="14" fill={c} />
          <circle cx="80" cy="42" r="14" fill={c} />
          <circle cx="72" cy="64" r="14" fill={c} />
          <circle cx="48" cy="64" r="14" fill={c} />
          {!wrongPart && <circle cx="40" cy="42" r="14" fill={c} />}
          <circle cx="60" cy="48" r="13" fill={accent} />
        </g>
      )}
      {object === 'robot' && (
        <g>
          <line x1="60" y1="12" x2="60" y2="26" stroke={dark} strokeWidth="5" strokeLinecap="round" />
          <circle cx="60" cy="12" r="6" fill={accent} />
          <rect x="34" y="26" width="52" height="36" rx="8" fill={c} />
          <rect x="28" y="66" width="64" height="38" rx="8" fill={c} />
          {!wrongPart && <rect x="14" y="68" width="12" height="24" rx="6" fill={accent} />}
          <rect x="94" y="68" width="12" height="24" rx="6" fill={accent} />
          {!isShadow && (
            <>
              <circle cx="48" cy="44" r="5" fill={detail} />
              <circle cx="72" cy="44" r="5" fill={detail} />
            </>
          )}
        </g>
      )}
    </svg>
  );
};

const IsometricCubesSVG: React.FC<{ cubes: CubeCoord[] }> = ({ cubes }) => {
  // Painter's algorithm sort: back-to-front by (x + y), then bottom-to-top z
  const sorted = [...cubes].sort((a, b) => a.x + a.y - (b.x + b.y) || a.z - b.z);
  const w = 22;
  const h = 11;
  const zH = 22;

  return (
    <svg width="240" height="190" viewBox="-120 -115 240 190" className="max-w-full">
      {sorted.map((cube, i) => {
        const cx = (cube.x - cube.y) * w;
        const cy = (cube.x + cube.y) * h - cube.z * zH;
        const topColor = cube.color || '#60A5FA';
        const leftColor = '#2563EB';
        const rightColor = '#1D4ED8';
        return (
          <g key={i} transform={`translate(${cx}, ${cy})`}>
            {/* Top face */}
            <polygon
              points={`0,${-h} ${w},0 0,${h} ${-w},0`}
              fill={topColor}
              stroke="#0F172A"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Left face */}
            <polygon
              points={`${-w},0 0,${h} 0,${h + zH} ${-w},${zH}`}
              fill={leftColor}
              stroke="#0F172A"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Right face */}
            <polygon
              points={`0,${h} ${w},0 ${w},${zH} 0,${h + zH}`}
              fill={rightColor}
              stroke="#0F172A"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </svg>
  );
};

const ClockSVG: React.FC<{ hour: number; minute: number }> = ({ hour, minute }) => {
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minAngle = minute * 6;
  return (
    <svg width="176" height="176" viewBox="0 0 180 180">
      <circle cx="90" cy="90" r="80" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="8" />
      {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, idx) => {
        const angle = ((idx * 30 - 90) * Math.PI) / 180;
        const tx = 90 + Math.cos(angle) * 60;
        const ty = 90 + Math.sin(angle) * 60 + 5;
        return (
          <text
            key={num}
            x={tx}
            y={ty}
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill="#0F172A"
          >
            {num}
          </text>
        );
      })}
      {/* Hour hand */}
      <line
        x1="90"
        y1="90"
        x2="90"
        y2="48"
        stroke="#0F172A"
        strokeWidth="6"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 90 90)`}
      />
      {/* Minute hand */}
      <line
        x1="90"
        y1="90"
        x2="90"
        y2="34"
        stroke="#DC2626"
        strokeWidth="4"
        strokeLinecap="round"
        transform={`rotate(${minAngle} 90 90)`}
      />
      <circle cx="90" cy="90" r="6" fill="#F59E0B" />
    </svg>
  );
};

export const OptionVisualView: React.FC<{ visual: OptionVisual }> = ({ visual }) => {
  if (visual.kind === 'glyph') {
    return <ShapeGlyphView glyph={visual.glyph} boxSize={52} />;
  }
  if (visual.kind === 'shadow-choice') {
    return (
      <SceneObjectSVG
        object={visual.object}
        color="#0F172A"
        isShadow
        flip={visual.flip}
        rotated={visual.rotated}
        wrongPart={visual.wrongPart}
        size={60}
      />
    );
  }
  if (visual.kind === 'color-swatch') {
    return (
      <div className="flex items-center gap-2.5">
        <span
          className="w-8 h-8 rounded-full border-2 border-slate-900/15 shrink-0"
          style={{ backgroundColor: visual.hex }}
        />
        <span className="font-semibold text-slate-900">{visual.label}</span>
      </div>
    );
  }
  return <span className="font-semibold text-slate-900">{visual.text}</span>;
};

export const VisualStage: React.FC<{ visual: VisualSpec }> = ({ visual }) => {
  if (visual.type === 'matrix') {
    const colsClass = visual.gridSize === 3 ? 'grid-cols-3' : 'grid-cols-2';
    return (
      <div className={`grid ${colsClass} gap-2.5 sm:gap-3 p-3 sm:p-4 bg-white rounded-2xl border border-slate-200 max-w-[330px] w-full mx-auto`}>
        {visual.cells.map((cell, idx) => (
          <div
            key={idx}
            className={`aspect-square flex items-center justify-center rounded-xl border ${
              cell === null
                ? 'bg-amber-50 border-amber-400 border-dashed animate-pulse-gentle'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            {cell ? (
              <ShapeGlyphView glyph={cell} boxSize={visual.gridSize === 3 ? 54 : 68} />
            ) : (
              <span className="font-display text-3xl font-extrabold text-amber-600">?</span>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (visual.type === 'analogy') {
    return (
      <div className="flex flex-col gap-3 w-full max-w-md mx-auto">
        <div className="flex items-center justify-center gap-3 sm:gap-4 bg-white p-3.5 rounded-2xl border border-slate-200">
          <div className="w-20 h-20 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200">
            <ShapeGlyphView glyph={visual.a} boxSize={56} />
          </div>
          <span className="text-2xl font-extrabold text-blue-600" aria-hidden="true">➔</span>
          <div className="w-20 h-20 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200">
            <ShapeGlyphView glyph={visual.b} boxSize={56} />
          </div>
        </div>
        <div className="flex items-center justify-center gap-3 sm:gap-4 bg-white p-3.5 rounded-2xl border border-slate-200">
          <div className="w-20 h-20 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200">
            <ShapeGlyphView glyph={visual.c} boxSize={56} />
          </div>
          <span className="text-2xl font-extrabold text-blue-600" aria-hidden="true">➔</span>
          <div className="w-20 h-20 flex items-center justify-center rounded-xl bg-amber-50 border-2 border-dashed border-amber-400 animate-pulse-gentle">
            <span className="font-display text-3xl font-extrabold text-amber-600">?</span>
          </div>
        </div>
      </div>
    );
  }

  if (visual.type === 'sequence') {
    return (
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 bg-white p-4 rounded-2xl border border-slate-200 w-full max-w-lg mx-auto">
        {visual.items.map((item, idx) => (
          <div
            key={idx}
            className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200"
          >
            {'shape' in item ? (
              <ShapeGlyphView glyph={item} boxSize={48} />
            ) : (
              <span
                className="font-display text-xl sm:text-2xl font-extrabold tabular-nums"
                style={{ color: item.color || '#0F172A' }}
              >
                {item.text}
              </span>
            )}
          </div>
        ))}
        <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-xl bg-amber-50 border-2 border-dashed border-amber-400 animate-pulse-gentle">
          <span className="font-display text-2xl font-extrabold text-amber-600">?</span>
        </div>
      </div>
    );
  }

  if (visual.type === 'shadow') {
    return (
      <div className="flex flex-col items-center justify-center bg-white p-6 rounded-2xl border border-slate-200 max-w-xs mx-auto w-full">
        <div className="animate-float-slow">
          <SceneObjectSVG object={visual.object} color={visual.objectColor} size={132} />
        </div>
        <span className="mt-2 text-xs font-medium text-slate-500">
          Yukarıdaki şeklin doğru gölgesini bul
        </span>
      </div>
    );
  }

  if (visual.type === 'cubes') {
    return (
      <div className="flex flex-col items-center justify-center bg-white p-4 rounded-2xl border border-slate-200 max-w-sm mx-auto w-full">
        <IsometricCubesSVG cubes={visual.cubes} />
        <span className="mt-1 text-xs font-medium text-slate-500">
          Alttaki gizli küpleri saymayı unutma
        </span>
      </div>
    );
  }

  if (visual.type === 'cipher') {
    return (
      <div className="flex flex-col gap-3 w-full max-w-md mx-auto">
        <div className="grid grid-cols-3 gap-2 bg-white p-3 rounded-2xl border border-slate-200">
          {visual.pairs.map((p, i) => (
            <div
              key={i}
              className="flex items-center justify-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200"
            >
              <ShapeGlyphView glyph={p.glyph} boxSize={34} />
              <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">= {p.code}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-3 bg-amber-50 p-3.5 rounded-2xl border border-amber-300">
          {visual.target.map((g, i) => (
            <ShapeGlyphView key={i} glyph={g} boxSize={42} />
          ))}
          <span className="font-display text-2xl font-extrabold text-amber-700">= ?</span>
        </div>
      </div>
    );
  }

  if (visual.type === 'odd-one-out') {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-4 rounded-2xl border border-slate-200 max-w-md mx-auto w-full">
        {visual.items.map((item, idx) => (
          <div
            key={idx}
            className="aspect-square flex flex-col items-center justify-center rounded-xl bg-slate-50 border border-slate-200 p-2"
          >
            <ShapeGlyphView glyph={item} boxSize={54} />
            <span className="mt-1 text-xs font-bold text-slate-500">{idx + 1}</span>
          </div>
        ))}
      </div>
    );
  }

  if (visual.type === 'math-counters') {
    const renderCounterItem = (idx: number, crossed = false) => (
      <div
        key={idx}
        className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border ${
          crossed
            ? 'bg-rose-50 border-rose-200 opacity-55'
            : 'bg-emerald-50 border-emerald-200'
        }`}
      >
        {visual.itemKind === 'apple' && (
          <svg width="24" height="24" viewBox="0 0 24 24">
            <circle cx="12" cy="14" r="7" fill="#DC2626" />
            <rect x="11" y="4" width="2" height="4" fill="#78350F" />
            <ellipse cx="14.5" cy="5.5" rx="3" ry="1.6" fill="#16A34A" />
          </svg>
        )}
        {visual.itemKind === 'star' && (
          <svg width="24" height="24" viewBox="0 0 24 24">
            <polygon
              points="12,2 15,9 22,9.5 16.5,14 18.2,21 12,17.2 5.8,21 7.5,14 2,9.5 9,9"
              fill="#F59E0B"
            />
          </svg>
        )}
        {visual.itemKind === 'ball' && (
          <svg width="24" height="24" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="8" fill="#2563EB" />
            <circle cx="9.5" cy="9.5" r="2.2" fill="#93C5FD" />
          </svg>
        )}
        {visual.itemKind === 'block' && (
          <div className="w-6 h-6 rounded bg-indigo-600 border border-indigo-800" />
        )}
        {crossed && (
          <span className="absolute inset-0 flex items-center justify-center text-rose-700 font-extrabold text-xl">
            ✕
          </span>
        )}
      </div>
    );

    return (
      <div className="flex flex-col items-center gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 w-full max-w-lg mx-auto">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="flex flex-wrap justify-center gap-1.5 max-w-[190px] p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            {Array.from({ length: visual.leftCount }).map((_, i) =>
              renderCounterItem(
                i,
                visual.operator === '-' && i >= visual.leftCount - visual.rightCount
              )
            )}
          </div>
          {visual.operator === '+' && (
            <>
              <span className="font-display text-3xl font-extrabold text-blue-600">+</span>
              <div className="flex flex-wrap justify-center gap-1.5 max-w-[190px] p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                {Array.from({ length: visual.rightCount }).map((_, i) => renderCounterItem(i))}
              </div>
            </>
          )}
        </div>
        <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
          {visual.leftCount} {visual.operator} {visual.rightCount} = ?
        </div>
      </div>
    );
  }

  if (visual.type === 'clock') {
    return (
      <div className="flex flex-col items-center justify-center bg-white p-5 rounded-2xl border border-slate-200 max-w-xs mx-auto w-full">
        <ClockSVG hour={visual.hour} minute={visual.minute} />
        <span className="mt-2 text-xs font-medium text-slate-500">
          Kısa akrep saati, uzun yelkovan dakikayı gösterir
        </span>
      </div>
    );
  }

  if (visual.type === 'number-line') {
    const nums = Array.from({ length: visual.max + 1 }, (_, i) => i);
    return (
      <div className="flex flex-col items-center bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 w-full max-w-lg mx-auto">
        <div className="w-full overflow-x-auto pb-1">
          <div className="flex items-center justify-between min-w-[300px] px-2 pt-4 pb-2 relative">
            {nums.map((n) => {
              const isStart = n === visual.start;
              const isTarget = n === visual.start + visual.jump;
              return (
                <div key={n} className="flex flex-col items-center">
                  <div
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold tabular-nums border ${
                      isStart
                        ? 'bg-blue-600 text-white border-blue-700'
                        : isTarget
                        ? 'bg-amber-100 text-amber-800 border-amber-400 border-dashed'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {isTarget ? '?' : n}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <span className="mt-2 text-sm font-semibold text-blue-700 tabular-nums">
          {visual.start} sayısından {visual.jump >= 0 ? `${visual.jump} adım ileri` : `${Math.abs(visual.jump)} adım geri`} zıpla
        </span>
      </div>
    );
  }

  if (visual.type === 'scene-card') {
    return (
      <div className="flex flex-col items-center justify-center bg-white p-6 rounded-2xl border border-slate-200 max-w-sm mx-auto w-full">
        <div className="flex items-end justify-center gap-5 animate-float-slow">
          <SceneObjectSVG object={visual.object} color={visual.objectColor} size={118} />
          {visual.secondaryObject && (
            <SceneObjectSVG
              object={visual.secondaryObject}
              color="#0284C7"
              size={Math.round(118 * (visual.secondaryScale ?? 0.55))}
            />
          )}
        </div>
        {visual.badgeText && (
          <div className="mt-3 font-display text-2xl font-extrabold text-slate-900">
            {visual.badgeText}
          </div>
        )}
        {visual.caption && (
          <div className="mt-1 text-sm font-medium text-slate-600 text-center">
            {visual.caption}
          </div>
        )}
      </div>
    );
  }

  if (visual.type === 'color-mix') {
    return (
      <div className="flex items-center justify-center gap-3 sm:gap-4 bg-white p-5 rounded-2xl border border-slate-200 max-w-md mx-auto w-full">
        <div className="flex flex-col items-center gap-1.5">
          <div
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-slate-900/10"
            style={{ backgroundColor: visual.colorA }}
          />
          <span className="text-xs font-bold text-slate-700">{visual.nameA}</span>
        </div>
        <span className="font-display text-2xl font-extrabold text-slate-500">+</span>
        <div className="flex flex-col items-center gap-1.5">
          <div
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-slate-900/10"
            style={{ backgroundColor: visual.colorB }}
          />
          <span className="text-xs font-bold text-slate-700">{visual.nameB}</span>
        </div>
        <span className="font-display text-2xl font-extrabold text-slate-500">=</span>
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-50 border-2 border-dashed border-amber-400 flex items-center justify-center animate-pulse-gentle">
          <span className="font-display text-2xl font-extrabold text-amber-600">?</span>
        </div>
      </div>
    );
  }

  // word-cards
  return (
    <div className="flex flex-col items-center justify-center bg-white p-6 rounded-2xl border border-slate-200 max-w-md mx-auto w-full">
      <div
        className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-center"
        style={{ color: visual.accentColor || '#1D4ED8' }}
      >
        {visual.promptWord}
      </div>
      {visual.highlightSyllables && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {visual.highlightSyllables.map((syl, i) => (
            <span
              key={i}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 font-display text-lg font-bold text-slate-800"
            >
              {syl}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
