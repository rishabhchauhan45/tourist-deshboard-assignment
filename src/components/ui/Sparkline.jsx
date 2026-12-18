import { motion } from 'framer-motion';

export function Sparkline({ points = [12, 18, 15, 22, 26, 24, 31], stroke = '#328BCB', height = 28 }) {
  if (!points.length) return null;
  const width = 96;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = Math.max(1, max - min);

  const coords = points.map((p, idx) => {
    const x = (idx / Math.max(1, points.length - 1)) * (width - 4) + 2;
    const y = height - 4 - ((p - min) / range) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const pathD = `M ${coords.join(' L ')}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      className="overflow-visible"
    >
      <motion.path
        d={pathD}
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
      />
    </svg>
  );
}
