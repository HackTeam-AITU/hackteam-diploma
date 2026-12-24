import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';

import { useDemo } from '../data/DemoContext';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import styles from './Layouts.module.css';
import { SiteHeader, type NavItem } from './SiteHeader';

const participantItems: NavItem[] = [
  { to: '/dashboard', label: 'Overview' },
  { to: '/hackathons', label: 'Hackathons' },
  { to: '/teammates', label: 'Find teammates' },
  { to: '/invitations', label: 'Invitations' },
  { to: '/trial', label: 'Trial Sprint' },
  { to: '/team', label: 'My team' },
];

const organizerItems: NavItem[] = [
  { to: '/organizer', label: 'Overview', end: true },
  { to: '/organizer/hackathons/new', label: 'Create hackathon' },
  { to: '/organizer/projects', label: 'Evaluate projects' },
];

const bottomItems = [
  { to: '/dashboard', label: 'Overview', icon: 'overview' },
  { to: '/hackathons', label: 'Events', icon: 'calendar' },
  { to: '/teammates', label: 'People', icon: 'people' },
  { to: '/trial', label: 'Trial', icon: 'trial' },
  { to: '/team', label: 'Team', icon: 'team' },
] as const;

export function PublicLayout() {
  return (
    <>
      <SiteHeader items={[{ to: '/hackathons', label: 'Explore hackathons' }]}>
        <NavLink to="/login">Sign in</NavLink>
        <Link className="button button-primary" to="/register">
          Get started
        </Link>
      </SiteHeader>
      <Main />
    </>
  );
}

export function ParticipantLayout() {
  const { profile } = useDemo();
  return (
    <div className={styles.withBottomBar}>
      <SiteHeader items={participantItems}>
        <NavLink className={styles.person} to="/profile">
          <Avatar name={profile.fullName} role={profile.roles[0]} size={36} />
          {profile.fullName}
        </NavLink>
      </SiteHeader>
      <Main />
      <ViewSwitch />
      <nav className={styles.bottomBar} aria-label="Workspace">
        {bottomItems.map(({ to, label, icon }) => (
          <NavLink key={to} to={to}>
            <Icon name={icon} size={24} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export function StaffLayout({ role }: { role: 'organizer' | 'admin' }) {
  return (
    <>
      <SiteHeader items={role === 'organizer' ? organizerItems : [{ to: '/admin/users', label: 'Users and roles' }]}>
        <span className={styles.role}>{role === 'organizer' ? 'Aigerim Sadykova, organizer' : 'Administrator'}</span>
      </SiteHeader>
      <Main />
      <ViewSwitch />
    </>
  );
}

/** Opens the role interfaces while there is no sign-in. Remove it when roles come from the API. */
function ViewSwitch() {
  return (
    <footer className={styles.footer}>
      <p>The people, events and numbers here are examples.</p>
      <nav aria-label="Example role">
        View as
        <Link to="/dashboard">Participant</Link>
        <Link to="/organizer">Organizer</Link>
        <Link to="/admin/users">Administrator</Link>
      </nav>
    </footer>
  );
}

function Main() {
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);

  // Without a page load, neither the scroll position nor the focus moves to the new page on its own.
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.scrollTo({ top: 0, behavior: 'instant' });
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <main ref={main} tabIndex={-1}>
      <Outlet />
    </main>
  );
}
