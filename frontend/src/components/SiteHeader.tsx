import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router';

import { Icon } from './Icon';
import styles from './SiteHeader.module.css';

export interface NavItem {
  to: string;
  label: string;
  /** Highlight only on this exact address. */
  end?: boolean;
}

/** `children` stands at the end of the navigation: sign-in actions or the current person. */
export function SiteHeader({ items, children }: { items: NavItem[]; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={styles.header} onKeyDown={(event) => event.key === 'Escape' && closeMenu()}>
      <Link className={styles.brand} to="/" onClick={closeMenu}>
        <svg aria-hidden="true" width="24" height="30" viewBox="0 0 24 30">
          <rect width="24" height="30" rx="6" fill="var(--primary)" />
          <rect x="7" y="5" width="10" height="3" rx="1.5" fill="#fff" />
          <path d="M8.5 15.5h0M15.5 15.5h0M8.5 22.5h0" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        </svg>
        HackTeam
      </Link>
      <button
        className={styles.menuButton}
        type="button"
        aria-label="Menu"
        aria-expanded={menuOpen}
        aria-controls="site-nav"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <Icon name={menuOpen ? 'close' : 'menu'} />
      </button>
      <nav id="site-nav" className={styles.nav} data-open={menuOpen} aria-label="Main" onClick={(event) => event.target instanceof Element && event.target.closest('a') && closeMenu()}>
        {items.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end}>
            {label}
          </NavLink>
        ))}
        {children}
      </nav>
    </header>
  );
}
