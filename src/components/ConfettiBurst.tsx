import React from 'react';

interface ConfettiBurstProps {
  active: boolean;
}

const PARTICLES = [
  { x: '12%', color: '#2563EB', delay: '0ms', size: 10 },
  { x: '22%', color: '#F59E0B', delay: '40ms', size: 12 },
  { x: '32%', color: '#059669', delay: '80ms', size: 9 },
  { x: '42%', color: '#EC4899', delay: '20ms', size: 11 },
  { x: '52%', color: '#0284C7', delay: '60ms', size: 10 },
  { x: '62%', color: '#F59E0B', delay: '10ms', size: 12 },
  { x: '72%', color: '#059669', delay: '70ms', size: 9 },
  { x: '82%', color: '#DC2626', delay: '30ms', size: 11 },
  { x: '90%', color: '#7C3AED', delay: '50ms', size: 10 },
  { x: '18%', color: '#FACC15', delay: '100ms', size: 8 },
  { x: '48%', color: '#10B981', delay: '90ms', size: 10 },
  { x: '76%', color: '#3B82F6', delay: '110ms', size: 8 },
];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active }) => {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden z-20"
    >
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="animate-confetti absolute top-2 rounded-sm"
          style={{
            left: p.x,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
};
