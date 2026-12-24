import { Link } from 'react-router';

import { Person } from '../components/Avatar';
import { PageHeader } from '../components/PageHeader';
import { Status } from '../components/Status';
import { day, dayTime } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { candidates, teamAds } from '../data/examples';
import { roleLabels } from '../data/labels';
import { firstName, hackathonOf, inviteObstacle, isLed, newTeam, ownMembership, withMember } from '../data/teamRules';
import type { AnswerStatus, JoinRequest, ReceivedInvitation, Team } from '../data/types';
import styles from './InvitationsPage.module.css';

const statuses = { PENDING: ['waiting', 'No answer yet'], ACCEPTED: ['done', 'Accepted'], DECLINED: ['quiet', 'Declined'] } as const;
const AnswerLabel = ({ status }: { status: AnswerStatus }) => <Status tone={statuses[status][0]}>{statuses[status][1]}</Status>;

/** What a person wrote, if anything. */
const Message = ({ text }: { text: string }) =>
  text && (
    <blockquote>
      <p>{text}</p>
    </blockquote>
  );

export function InvitationsPage() {
  const { receivedInvitations, sentInvitations, sentRequests, joinRequests, teams, update } = useDemo();
  const requests = joinRequests.flatMap((request) => {
    const team = teams.find(({ id }) => id === request.teamId);
    return team && isLed(team) ? [{ request, team }] : [];
  });

  return (
    <div className="page">
      <PageHeader title="Invitations" lead="A team can invite you straight away or offer a Trial Sprint first: a short task you do together before anyone decides" />

      <div className="split">
        <section className="stack">
          <h2>For you</h2>
          {receivedInvitations.length === 0 && <p className="muted">No invitations now. Teams can find you while your profile is visible in search.</p>}
          {receivedInvitations.map((invitation) =>
            invitation.status === 'PENDING' ? <ReceivedCard key={invitation.id} invitation={invitation} /> : <AnsweredCard key={invitation.id} invitation={invitation} />,
          )}
        </section>

        <div className="stack stack-large">
          {requests.length > 0 && (
            <section className="stack">
              <h2>They ask to join</h2>
              <ul className={styles.list}>
                {requests.map(({ request, team }) => (
                  <RequestItem key={request.id} request={request} team={team} />
                ))}
              </ul>
            </section>
          )}

          <section className="stack">
            <h2>Sent by you</h2>
            <ul className={styles.list}>
              {sentRequests.map((request) => {
                const team = teamAds.find(({ id }) => id === request.teamId)!;
                return (
                  <li key={request.id}>
                    <Person name={team.name} role={team.members[0].role}>
                      You asked to join as {roleLabels[request.role]}
                    </Person>
                    <Message text={request.message} />
                    <div className={styles.answer}>
                      <AnswerLabel status={request.status} />
                      <button
                        type="button"
                        className="button button-small"
                        aria-label={`Cancel the request to ${team.name}`}
                        onClick={() => update({ sentRequests: sentRequests.filter(({ id }) => id !== request.id) })}
                      >
                        Cancel
                      </button>
                    </div>
                  </li>
                );
              })}
              {sentInvitations.map((invitation) => (
                <li key={invitation.id}>
                  <Person name={invitation.personName} role={invitation.role}>
                    {invitation.kind === 'TEAM' ? `Place in the team as ${roleLabels[invitation.role]}` : 'Trial Sprint'}, {hackathonOf(invitation).name}
                  </Person>
                  <Message text={invitation.message} />
                  <div className={styles.answer}>
                    <AnswerLabel status={invitation.status} />
                    {invitation.status === 'PENDING' && (
                      <button
                        type="button"
                        className="button button-small"
                        aria-label={`Cancel the invitation to ${invitation.personName}`}
                        onClick={() => update({ sentInvitations: sentInvitations.filter(({ id }) => id !== invitation.id) })}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  {invitation.status === 'PENDING' && <p className="muted small">Waiting until {dayTime(invitation.expiresAt)}</p>}
                </li>
              ))}
            </ul>
            <div>
              <Link className="button" to="/teammates">
                Find more people
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function ReceivedCard({ invitation }: { invitation: ReceivedInvitation }) {
  const { profile, receivedInvitations, registeredIds, teams, update } = useDemo();
  const { team, trial, role, message, expiresAt } = invitation;
  const hackathon = hackathonOf(team);
  const currentTeam = teams.find(({ hackathonId }) => hackathonId === team.hackathonId);

  const answer = (status: AnswerStatus) => receivedInvitations.map((item) => (item.id === invitation.id ? { ...item, status } : item));
  const accept = () => {
    const patch = { receivedInvitations: answer('ACCEPTED'), registeredIds: [...new Set([...registeredIds, team.hackathonId])] };
    if (trial) return update(patch);
    update({ ...patch, teams: [...teams, withMember(newTeam(team), ownMembership(profile.fullName, role, false))] });
  };

  return (
    <article className={`panel ${styles.invitation}`}>
      <div>
        <p className={styles.kind}>{trial ? 'Trial Sprint' : 'Place in the team'}</p>
        <h3>{team.name}</h3>
        <p>
          {hackathon.name}, {team.goal.toLowerCase()}
        </p>
      </div>
      <ul className={styles.members}>
        {team.members.map((member) => (
          <li key={member.id}>
            <Person name={member.name} role={member.role} size={56}>
              {roleLabels[member.role]}
              {member.leader && ', team leader'}
            </Person>
          </li>
        ))}
      </ul>
      <Message text={message} />
      <dl className="facts">
        {trial && (
          <div>
            <dt>Shared task</dt>
            <dd>{trial.goal}</dd>
          </div>
        )}
        <div>
          <dt>Your role</dt>
          <dd>{roleLabels[role]}</dd>
        </div>
        {trial && (
          <>
            <div>
              <dt>When</dt>
              <dd>
                {day(trial.from)} and {day(trial.to)}, {trial.window}
              </dd>
            </div>
            <div>
              <dt>Effort</dt>
              <dd>{trial.effort}</dd>
            </div>
          </>
        )}
        <div>
          <dt>Answer by</dt>
          <dd>{dayTime(expiresAt)}</dd>
        </div>
      </dl>
      <div className="row actions-full">
        <button type="button" className="button button-primary" disabled={currentTeam !== undefined} onClick={accept}>
          {trial ? 'Accept the Trial Sprint' : 'Join the team'}
        </button>
        <button type="button" className="button" onClick={() => update({ receivedInvitations: answer('DECLINED') })}>
          Decline
        </button>
      </div>
      <p className="muted small">
        {currentTeam
          ? `You are already in ${currentTeam.name} for this hackathon. Leave that team first if you want to accept.`
          : trial
            ? 'This does not make you a member. After the task, everyone decides separately whether to join, and your reflection stays private.'
            : 'You become a member right away. You can leave on the team page.'}
      </p>
    </article>
  );
}

function AnsweredCard({ invitation: { team, trial, status } }: { invitation: ReceivedInvitation }) {
  const { teams, update } = useDemo();
  const accepted = status === 'ACCEPTED';
  const { name, minTeamSize } = hackathonOf(team);
  const joined = teams.find(({ id }) => id === team.id);

  return (
    <div className="enter panel stack stack-small" role="status">
      <h3>{!accepted ? `You declined the invitation from ${team.name}` : trial ? `Your Trial Sprint with ${team.name} starts on ${day(trial.from)}` : `You joined ${team.name}`}</h3>
      <p className="muted">
        {!accepted
          ? 'This does not affect your profile or other invitations.'
          : trial
            ? `You are also registered for ${name}. You are not a member of the team yet.`
            : `This is your team for ${name}. ${joined?.confirmed ? 'It has enough people and is confirmed.' : `It is confirmed when it has at least ${minTeamSize} people.`}`}
      </p>
      <div>
        {!accepted ? (
          <Link className="button" to="/teammates?show=teams">
            See other teams
          </Link>
        ) : joined ? (
          <Link className="button" to="/team" onClick={() => update({ teamId: joined.id })}>
            Open the team
          </Link>
        ) : (
          <Link className="button" to="/dashboard">
            Go to overview
          </Link>
        )}
      </div>
    </div>
  );
}

function RequestItem({ request, team }: { request: JoinRequest; team: Team }) {
  const { joinRequests, sentInvitations, teams, update } = useDemo();
  const inTeam = team.members.some(({ id }) => id === request.personId);
  const person = candidates.find(({ id }) => id === request.personId)!;
  // An invitation to the same person does not compete with the request, and accepting the request replaces it.
  const otherInvitations = sentInvitations.filter(({ teamId, personId, status }) => status !== 'PENDING' || teamId !== team.id || personId !== person.id);
  const obstacle = inviteObstacle(team, otherInvitations);

  const answer = (status: AnswerStatus) => joinRequests.map((item) => (item.id === request.id ? { ...item, status } : item));
  const accept = () => {
    const member = { id: person.id, name: person.name, role: request.role, email: `${firstName(person.name).toLowerCase()}@example.com`, leader: false, inTrial: false };
    update({ joinRequests: answer('ACCEPTED'), sentInvitations: otherInvitations, teams: teams.map((item) => (item.id === team.id ? withMember(team, member) : item)) });
  };

  return (
    <li>
      <Person name={person.name} role={request.role}>
        {roleLabels[request.role]} for {team.name}
      </Person>
      <Message text={request.message} />
      {request.status === 'PENDING' ? (
        <>
          <Link className="text-link" to={`/teammates/${person.id}`}>
            See how you match
          </Link>
          <div className="row">
            <button type="button" className="button button-small button-primary" disabled={obstacle !== null} onClick={accept}>
              Accept
            </button>
            <button type="button" className="button button-small" onClick={() => update({ joinRequests: answer('DECLINED') })}>
              Decline
            </button>
          </div>
          <p className="muted small">{obstacle ?? `${firstName(person.name)} joins the team as soon as you accept.`}</p>
        </>
      ) : (
        <div role="status">
          <Status tone={request.status === 'ACCEPTED' ? 'done' : 'quiet'}>{inTeam ? 'In the team' : statuses[request.status][1]}</Status>
        </div>
      )}
    </li>
  );
}
