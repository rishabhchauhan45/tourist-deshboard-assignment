import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

export function AnimatedCounter({ value, duration = 0.7, formatter }) {
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(() => (prefersReducedMotion ? value : 0));

  useEffect(() => {
    const target = Number(value) || 0;
    if (prefersReducedMotion) {
      setDisplayValue(target);
      return undefined;
    }

    const controls = animate(0, target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });

    return () => controls.stop();
  }, [value, duration, prefersReducedMotion]);

  return <span>{formatter ? formatter(displayValue) : displayValue.toLocaleString('en-IN')}</span>;
}
