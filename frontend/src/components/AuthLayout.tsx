import type { ReactNode } from 'react';

import styles from './AuthLayout.module.css';

/** A form next to a badge that hangs from the header. */
export function AuthLayout({ title, lead, badge, children }: { title: string; lead: string; badge: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.layout}>
      <title>{`${title} | HackTeam`}</title>
      <div className={styles.form}>
        <h1>{title}</h1>
        <p className="muted">{lead}</p>
        {children}
      </div>
      <div className={styles.badge}>{badge}</div>
    </div>
  );
}
