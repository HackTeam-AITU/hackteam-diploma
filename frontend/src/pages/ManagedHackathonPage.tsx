import { Link, useParams } from 'react-router';

import { Avatar } from '../components/Avatar';
import { PageHeader } from '../components/PageHeader';
import { Status } from '../components/Status';
import { eventDays } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { registeredTeams } from '../data/examples';
import styles from './ManagedHackathonPage.module.css';
import { NotFoundPage } from './NotFoundPage';

export function ManagedHackathonPage() {
  const { id } = useParams();
  const { managedHackathons } = useDemo();
  const hackathon = managedHackathons.find((item) => item.id === id);
  if (!hackathon) return <NotFoundPage what="hackathon" />;
  const { days, month } = eventDays(hackathon);
  const { total, teams } = registeredTeams[hackathon.id] ?? { total: 0, teams: [] };
  const withProjects = teams.some(({ project }) => project !== null);

  return (
    <div className="page">
      <PageHeader title={`Teams at ${hackathon.name}`} lead={`${days} ${month}, ${hackathon.registeredCount} people registered`} back={{ to: '/organizer', label: 'Your hackathons' }}>
        <Link className="button" to={`/organizer/hackathons/${hackathon.id}/edit`}>
          Edit hackathon
        </Link>
      </PageHeader>

      {teams.length > 0 ? (
        <>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Team</th>
                <th scope="col">Members</th>
                <th scope="col">Team status</th>
                {withProjects && <th scope="col">Project</th>}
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
                    <Status tone={confirmed ? 'done' : 'waiting'}>{confirmed ? 'Confirmed' : members.length < hackathon.minTeamSize ? `Needs ${hackathon.minTeamSize - members.length} more` : 'Still forming'}</Status>
                  </td>
                  {withProjects && (
                    <td data-label="Project">
                      {project ? (
                        <Link className="text-link" to="/organizer/projects">
                          {project}
                        </Link>
                      ) : (
                        <span className="muted">Not submitted</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <p className={`muted small ${styles.note}`}>Showing {teams.length} of {total} teams. You see names, team status and projects. Trial Sprint notes are private and are not available to organizers.</p>
        </>
      ) : (
        <div className="panel stack stack-small">
          <h2>No teams yet</h2>
          <p className="muted">Teams appear here after you publish the hackathon and people register.</p>
        </div>
      )}
    </div>
  );
}
