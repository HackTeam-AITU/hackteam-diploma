import { Link, useParams, useSearchParams } from 'react-router';

import { Avatar, Person } from '../components/Avatar';
import { Choices } from '../components/Choices';
import { PageHeader } from '../components/PageHeader';
import { Status } from '../components/Status';
import { day, eventDays } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { rubric } from '../data/examples';
import { registrationsOf } from '../data/registrations';
import type { ManagedHackathon } from '../data/types';
import { MAX_POINTS } from './EvaluationPage';
import styles from './ManagedHackathonPage.module.css';
import { NotFoundPage } from './NotFoundPage';

type Registrations = ReturnType<typeof registrationsOf>;

export function ManagedHackathonPage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const { managedHackathons, teams: ownTeams } = useDemo();
  const hackathon = managedHackathons.find((item) => item.id === id);
  if (!hackathon) return <NotFoundPage what="hackathon" />;

  const { days, month } = eventDays(hackathon);
  const dates = hackathon.startsAt && hackathon.endsAt ? `${days} ${month}` : 'No dates yet';
  const registrations = registrationsOf(hackathon.id, ownTeams);
  const view = params.get('show') === 'people' ? 'people' : 'teams';
  const views = [
    ['teams', `Teams, ${registrations.total}`],
    ['people', `Without a team, ${registrations.withoutTeam.length}`],
  ] as const;

  return (
    <div className="page">
      <PageHeader title={hackathon.name} lead={`${dates}, ${hackathon.registeredCount} people registered`} back={{ to: '/organizer', label: 'Your hackathons' }}>
        <Link className="button" to={`/organizer/hackathons/${hackathon.id}/edit`}>
          Edit hackathon
        </Link>
      </PageHeader>

      {hackathon.registeredCount === 0 ? (
        <div className="panel stack stack-small">
          <h2>Nobody has registered yet</h2>
          <p className="muted">People and teams appear here after you publish the hackathon and registration opens.</p>
        </div>
      ) : (
        <>
          <div className={styles.views}>
            <Choices legend="What to show" hideLegend options={views} selected={[view]} onToggle={(show) => setParams(show === 'people' ? { show } : {}, { replace: true })} />
          </div>
          {view === 'teams' ? <Teams hackathon={hackathon} registrations={registrations} /> : <WithoutTeam people={registrations.withoutTeam} />}
        </>
      )}
    </div>
  );
}

function Teams({ hackathon, registrations: { teams, total } }: { hackathon: ManagedHackathon; registrations: Registrations }) {
  const { evaluations } = useDemo();
  const withProjects = teams.some(({ project }) => project !== null);
  const pointsOf = (team: string) => {
    const evaluation = evaluations[team];
    return evaluation ? `${Object.values(evaluation.scores).reduce((sum, points) => sum + points, 0)} of ${rubric.length * MAX_POINTS}` : null;
  };

  return (
    <>
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Team</th>
            <th scope="col">Members</th>
            <th scope="col">Team status</th>
            {withProjects && <th scope="col">Project</th>}
            {withProjects && <th scope="col">Points from the judge</th>}
          </tr>
        </thead>
        <tbody>
          {teams.map(({ name, members, confirmed, project }) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>
                <div className={styles.members}>
                  <span>
                    {members.map((member) => (
                      <Avatar key={member} name={member} size={40} />
                    ))}
                    {members.length < hackathon.minTeamSize && <i />}
                  </span>
                  {members.join(', ')}
                </div>
              </td>
              <td data-label="Team status">
                <Status tone={confirmed ? 'done' : 'waiting'}>
                  {confirmed ? 'Confirmed' : members.length < hackathon.minTeamSize ? `Needs ${hackathon.minTeamSize - members.length} more` : 'Still forming'}
                </Status>
              </td>
              {withProjects && <td data-label="Project">{project ?? <span className="muted">Not submitted</span>}</td>}
              {withProjects && <td data-label="Points from the judge">{project && (pointsOf(name) ?? <span className="muted">Not evaluated yet</span>)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`muted small ${styles.note}`}>
        Showing {teams.length} of {total} teams. You see names, team status and projects. Trial Sprint notes are private and are not available to organizers.
      </p>
    </>
  );
}

function WithoutTeam({ people }: { people: Registrations['withoutTeam'] }) {
  if (people.length === 0) return <p>Everyone who registered has a team.</p>;
  return (
    <>
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Person</th>
            <th scope="col">Email</th>
            <th scope="col">Registered</th>
          </tr>
        </thead>
        <tbody>
          {people.map(({ name, email, date }) => (
            <tr key={email}>
              <th scope="row">
                <Person name={name} size={40} />
              </th>
              <td data-label="Email">
                <a className="row-link" href={`mailto:${email}`}>{email}</a>
              </td>
              <td data-label="Registered">{day(date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`muted small ${styles.note}`}>They can still join a team or create one before the event starts.</p>
    </>
  );
}
