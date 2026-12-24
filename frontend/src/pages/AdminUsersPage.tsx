import { useState } from 'react';

import { Person } from '../components/Avatar';
import { Choices, toggled } from '../components/Choices';
import { Dialog } from '../components/Dialog';
import { Field } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { platformUsers, type PlatformRole } from '../data/examples';
import styles from './AdminUsersPage.module.css';

const roles: [PlatformRole, string][] = [
  ['PARTICIPANT', 'Participant'],
  ['ORGANIZER', 'Organizer'],
  ['MENTOR', 'Mentor'],
  ['JUDGE', 'Judge'],
  ['ADMIN', 'Administrator'],
];
const labels = Object.fromEntries(roles);

export function AdminUsersPage() {
  const [users, setUsers] = useState(platformUsers);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<(typeof platformUsers)[number] | null>(null);
  const found = users.filter(({ name, email }) => `${name} ${email}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="page">
      <PageHeader title="Users and roles" lead="Roles open parts of the platform. Every change is written to the audit log." />
      <div className={styles.search}>
        <Field label="Search">{(control) => <input {...control} type="search" placeholder="Name or email" value={query} onChange={(event) => setQuery(event.target.value)} />}</Field>
      </div>
      <p className="visually-hidden" role="status">
        {found.length} users found
      </p>
      {found.length === 0 && <p className="muted">No users match this search.</p>}
      <ul className={styles.users}>
        {found.map((user) => (
          <li key={user.email}>
            <Person name={user.name} size={56}>
              {user.email}
            </Person>
            <span>{user.roles.map((role) => labels[role]).join(', ')}</span>
            <button type="button" className="button button-small" aria-label={`Change roles of ${user.name}`} onClick={() => setEditing(user)}>
              Change roles
            </button>
          </li>
        ))}
      </ul>

      {editing && (
        <Dialog title={editing.name} onClose={() => setEditing(null)}>
          <form
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              setUsers(users.map((user) => (user.email === editing.email ? editing : user)));
              setEditing(null);
            }}
          >
            <Choices legend="Roles" multiple options={roles} selected={editing.roles} onToggle={(role) => setEditing({ ...editing, roles: toggled(editing.roles, role) })} />
            {editing.roles.includes('ADMIN') && <p className="muted small">An administrator can change the roles of everyone, including yours.</p>}
            <div className="row actions-full">
              <button className="button button-primary" disabled={editing.roles.length === 0}>
                Save roles
              </button>
              <button type="button" className="button" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
