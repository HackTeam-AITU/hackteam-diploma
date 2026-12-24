import { Link } from 'react-router';

import { Person } from '../components/Avatar';
import { PageHeader } from '../components/PageHeader';
import { Status } from '../components/Status';
import { day, dayTime } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { hackathons, receivedInvitation as received } from '../data/examples';
import { roleLabels } from '../data/labels';
import styles from './InvitationsPage.module.css';

const hackathonName = (id: string) => hackathons.find((hackathon) => hackathon.id === id)!.name;
const statuses = { PENDING: ['waiting', 'No answer yet'], ACCEPTED: ['done', 'Accepted'], DECLINED: ['quiet', 'Declined'] } as const;

export function InvitationsPage() {
  const { invitationAnswer, sentInvitations, registeredIds, update } = useDemo();
  const { team } = received;

  const accept = () => update({ invitationAnswer: 'ACCEPTED', registeredIds: [...new Set([...registeredIds, team.hackathonId])] });

  return (
    <div className="page">
      <PageHeader title="Invitations" lead="A Trial Sprint is a short task you do together. Saying yes to it does not make you a member of the team." />

      <div className="split">
        <section className="stack">
          <h2>For you</h2>
          {invitationAnswer === null ? (
            <article className={`panel ${styles.invitation}`}>
              <h3>{team.name}</h3>
              <p>
                {hackathonName(team.hackathonId)}, {team.goal.toLowerCase()}
              </p>
              <ul className={styles.members}>
                {team.members.map(({ name, role }) => (
                  <li key={name}>
                    <Person name={name} role={role} size={56}>
                      {roleLabels[role]}
                    </Person>
                  </li>
                ))}
              </ul>
              <dl className="facts">
                <div>
                  <dt>Shared task</dt>
                  <dd>{received.goal}</dd>
                </div>
                <div>
                  <dt>Your role</dt>
                  <dd>{roleLabels[team.openRoles[0].role]}</dd>
                </div>
                <div>
                  <dt>When</dt>
                  <dd>
                    {day(received.from)} and {day(received.to)}, {received.window}
                  </dd>
                </div>
                <div>
                  <dt>Effort</dt>
                  <dd>{received.effort}</dd>
                </div>
                <div>
                  <dt>Answer by</dt>
                  <dd>{dayTime(received.expiresAt)}</dd>
                </div>
              </dl>
              <div className="row actions-full">
                <button type="button" className="button button-primary" onClick={accept}>
                  Accept the Trial Sprint
                </button>
                <button type="button" className="button" onClick={() => update({ invitationAnswer: 'DECLINED' })}>
                  Decline
                </button>
              </div>
              <p className="muted small">After the task, everyone decides separately whether to join. What you write in the reflection stays private.</p>
            </article>
          ) : (
            <div className="enter panel stack stack-small" role="status">
              <h3>{invitationAnswer === 'ACCEPTED' ? `Your Trial Sprint with ${team.name} starts on ${day(received.from)}` : `You declined the invitation from ${team.name}`}</h3>
              <p className="muted">
                {invitationAnswer === 'ACCEPTED'
                  ? `You are also registered for ${hackathonName(team.hackathonId)}. You are not a member of the team yet.`
                  : 'This does not affect your profile or other invitations.'}
              </p>
              <div>
                <Link className="button" to={invitationAnswer === 'ACCEPTED' ? '/dashboard' : '/teammates?show=teams'}>
                  {invitationAnswer === 'ACCEPTED' ? 'Go to overview' : 'See other teams'}
                </Link>
              </div>
            </div>
          )}
        </section>

        <section className="stack">
          <h2>Sent by you</h2>
          <ul className={styles.sent}>
            {sentInvitations.map((invitation) => {
              const [tone, label] = statuses[invitation.status];
              return (
                <li key={invitation.id}>
                  <Person name={invitation.to} role={invitation.role}>
                    {roleLabels[invitation.role]} for {hackathonName(invitation.hackathonId)}
                  </Person>
                  <div className={styles.answer}>
                    <Status tone={tone}>{label}</Status>
                    {invitation.status === 'PENDING' && (
                      <button type="button" className="button button-small" onClick={() => update({ sentInvitations: sentInvitations.filter(({ id }) => id !== invitation.id) })}>
                        Cancel
                      </button>
                    )}
                  </div>
                  {invitation.status === 'PENDING' && <p className="muted small">Waiting until {dayTime(invitation.expiresAt)}</p>}
                </li>
              );
            })}
          </ul>
          <div>
            <Link className="button" to="/teammates">
              Find more people
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
