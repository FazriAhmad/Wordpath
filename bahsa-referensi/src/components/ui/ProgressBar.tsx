import { motion } from 'framer-motion';

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  className?: string;
  height?: string;
  showLabel?: boolean;
  animated?: boolean;
}

export function ProgressBar({
  value,
  max = 100,
  color = 'gradient-xp',
  className = '',
  height = 'h-2.5',
  showLabel = false,
  animated = true,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={className}>
      {showLabel && (
        <div className="mb-1 flex justify-between text-xs text-ink-500">
          <span>{Math.round(value)}</span>
          <span>{Math.round(max)}</span>
        </div>
      )}
      <div className={`w-full overflow-hidden rounded-full bg-ink-100 ${height}`}>
        <motion.div
          className={`h-full rounded-full ${color.startsWith('#') ? '' : color}`}
          style={color.startsWith('#') || color.startsWith('rgb') ? { background: color } : undefined}
          initial={animated ? { width: 0 } : false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

export function MasteryDots({ level }: { level: number }) {
  return (
    <div className="flex gap-1">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className={`h-1.5 w-1.5 rounded-full transition ${
            i < level ? 'bg-emerald-500' : 'bg-ink-200'
          }`}
        />
      ))}
    </div>
  );
}
