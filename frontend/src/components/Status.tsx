import type { ReactNode } from 'react';

import styles from './Status.module.css';

/** The text carries the meaning; the square only repeats it. */
export function Status({ tone = 'quiet', children }: { tone?: 'quiet' | 'active' | 'waiting' | 'done'; children: ReactNode }) {
  return <span className={`${styles.status} ${styles[tone]}`}>{children}</span>;
}
