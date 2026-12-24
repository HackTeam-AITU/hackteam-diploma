import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { Icon } from './Icon';
import styles from './PageHeader.module.css';

interface PageHeaderProps {
  title: string;
  lead?: ReactNode;
  /** Link to the page above this one. */
  back?: { to: string; label: string };
  children?: ReactNode;
}

export function PageHeader({ title, lead, back, children }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <title>{`${title} | HackTeam`}</title>
      <div>
        {back && (
          <Link className={styles.back} to={back.to}>
            <Icon name="back" size={18} />
            {back.label}
          </Link>
        )}
        <h1>{title}</h1>
        {lead && <p>{lead}</p>}
      </div>
      {children && <div className="row actions-full">{children}</div>}
    </header>
  );
}
