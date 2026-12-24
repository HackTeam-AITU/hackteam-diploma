import type { CSSProperties } from 'react';

import styles from './ParticipantBadge.module.css';
import { pixelCells } from './pixels';

export interface ParticipantBadgeProps {
  name: string;
  skills: string;
  role: string;
  variant: 'blue' | 'amber' | 'blank';
}

export function ParticipantBadge({ name, skills, role, variant }: ParticipantBadgeProps) {
  const words = name.split(/\s+/).filter(Boolean);
  const longestWord = Math.max(...words.map((word) => word.length));

  return (
    <div className={`${styles.badge} ${styles[variant]}`} style={{ '--name-size': `min(16.5cqw, ${140 / longestWord}cqw)` } as CSSProperties}>
      <div className={styles.strap} />
      <div className={styles.clip} />
      <div className={styles.card}>
        <div className={styles.slot} />
        <svg className={styles.avatar} viewBox="-22 -22 160 160" aria-hidden="true">
          {pixelCells(variant === 'blank' ? '' : name).map(({ x, y, filled }) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="20" height="20" rx="6" className={filled ? styles.filled : styles.empty} />
          ))}
        </svg>
        <div className={styles.text}>
          <div className={styles.name}>
            {words.map((word, index) => (
              <span key={index}>{word} </span>
            ))}
          </div>
          <div className={styles.skills}>{skills}</div>
        </div>
        <div className={styles.role}>{role}</div>
      </div>
    </div>
  );
}
