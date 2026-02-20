'use client';

interface ProgressRingProps {
  taken: number;
  total: number;
  size?: number;
}

export default function ProgressRing({ taken, total, size = 80 }: ProgressRingProps) {
  const percentage = total > 0 ? Math.round((taken / total) * 100) : 0;
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f5e8c7"
          strokeWidth="6"
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={percentage === 100 ? '#5fa382' : '#1e3a5f'}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-lg font-bold text-navy-900" style={{ fontFamily: 'var(--font-fraunces)' }}>
          {percentage}%
        </span>
      </div>
    </div>
  );
}
