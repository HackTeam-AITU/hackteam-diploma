import { Link } from 'react-router';

import { CountGrid } from '../components/CountGrid';
import { PageHeader } from '../components/PageHeader';
import { Status } from '../components/Status';
import { dateKey, day, eventDays } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { today } from '../data/examples';
import { registrationsOf } from '../data/registrations';
import type { ManagedHackathon } from '../data/types';
import styles from './OrganizerPage.module.css';

function registrationPeriod({ registrationOpensAt, registrationClosesAt }: ManagedHackathon) {
  if (!registrationOpensAt || !registrationClosesAt) return 'Not set';
  if (dateKey(registrationOpensAt) > today) return `Opens ${day(registrationOpensAt)}`;
  return `${dateKey(registrationClosesAt) < today ? 'Closed' : 'Closes'} ${day(registrationClosesAt)}`;
}

export function OrganizerPage() {
  const { managedHackathons, teams: ownTeams } = useDemo();
  const current = managedHackathons[0];
  const { total, confirmed, withoutTeam } = registrationsOf(current.id, ownTeams);

  return (
    <div className="page">
      <PageHeader title="Your hackathons" lead="Registrations, teams and projects in one place">
        <Link className="button button-primary" to="/organizer/hackathons/new">
          Create hackathon
        </Link>
      </PageHeader>

      <section className={`panel ${styles.current}`}>
        <div className={styles.places}>
          <h2>{current.name}</h2>
          <CountGrid filled={current.registeredCount} total={current.maxParticipants!} label="places taken" columns={20} />
          <p>
            <strong>{current.registeredCount}</strong> of {current.maxParticipants} places taken
          </p>
        </div>
        <div className={styles.teams}>
          <h3>Teams</h3>
          <CountGrid filled={confirmed} total={total} label="teams confirmed" columns={6} />
          <p>
            <strong>{confirmed}</strong> of {total} teams confirmed
          </p>
          <p className="muted">{withoutTeam.length} people have no team yet</p>
          <Link className="button" to={`/organizer/hackathons/${current.id}`}>
            See people and teams
          </Link>
        </div>
      </section>

      <h2 className={styles.heading}>All events</h2>
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Hackathon</th>
            <th scope="col">Days</th>
            <th scope="col">Registration</th>
            <th scope="col">People</th>
            <th scope="col">Status</th>
            <th scope="col">
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {managedHackathons.map((hackathon) => {
            const { days, month } = eventDays(hackathon);
            const draft = hackathon.status === 'DRAFT';
            const finished = hackathon.endsAt !== null && dateKey(hackathon.endsAt) < today;
            return (
              <tr key={hackathon.id}>
                <th scope="row">{hackathon.name}</th>
                <td data-label="Days">
                  {hackathon.startsAt && hackathon.endsAt ? `${days} ${month}` : 'Not set'}
                </td>
                <td data-label="Registration">{registrationPeriod(hackathon)}</td>
                <td data-label="People">{draft ? 'Not open yet' : hackathon.registeredCount}</td>
                <td data-label="Status">
                  <Status tone={draft ? 'quiet' : finished ? 'done' : 'active'}>{draft ? 'Draft' : finished ? 'Finished' : 'Published'}</Status>
                </td>
                <td>
                  {finished ? (
                    <Link className="text-link" to={`/organizer/hackathons/${hackathon.id}`}>
                      See projects
                    </Link>
                  ) : (
                    <Link className="text-link" to={`/organizer/hackathons/${hackathon.id}/edit`} aria-label={`Edit ${hackathon.name}`}>
                      Edit
                    </Link>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
