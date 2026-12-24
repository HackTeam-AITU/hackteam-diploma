import { Link } from 'react-router';

import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { day, dayTime, eventDays } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { candidates, currentUserId, hackathons } from '../data/examples';
import { roleLabels } from '../data/labels';
import { firstName, hackathonOf, inTrialSprint, isLed } from '../data/teamRules';
import type { Team } from '../data/types';
import styles from './DashboardPage.module.css';

export function DashboardPage() {
  const { profile, team, teams, registeredIds } = useDemo();
  const hackathon = team && hackathonOf(team);
  const tasks = team?.confirmed ? team.tasks : team?.trial && inTrialSprint(team) ? team.trial.tasks : [];
  const myName = team?.members.find(({ id }) => id === currentUserId)!.name;
  const myTasks = tasks.filter(({ assignee, status }) => assignee === myName && status !== 'DONE');
  const ownTeamOf = (hackathonId: string) => teams.find((item) => item.hackathonId === hackathonId);
  const otherEvents = hackathons.filter(({ id }) => id !== hackathon?.id && registeredIds.includes(id));

  return (
    <div className="page">
      {team && hackathon ? (
        <>
          <PageHeader title={hackathon.name} lead={`You are taking part with ${team.confirmed ? team.name : 'a team that is still forming'}`}>
            <Link className="button" to={`/hackathons/${hackathon.id}`}>
              Event page
            </Link>
          </PageHeader>
          <Steps team={team} />
        </>
      ) : (
        <PageHeader title="Overview" lead="You have no team yet. Find one that needs you or create your own.">
          <Link className="button button-primary" to="/teammates?show=teams">
            Find a team
          </Link>
          <Link className="button" to="/team/new">
            Create a team
          </Link>
        </PageHeader>
      )}

      <div className={`split ${styles.details}`}>
        <section>
          <h2>{firstName(profile.fullName)}, your tasks</h2>
          {myTasks.length > 0 ? (
            <ul className={`rows ${styles.list}`}>
              {myTasks.map((task) => (
                <li key={task.id}>
                  <Link to={team?.confirmed ? '/team/tasks' : '/trial'}>
                    <span>
                      <strong>{task.title}</strong>
                      <span className="muted">
                        {team?.confirmed ? (team.project ?? team.name) : 'Trial Sprint'}, due {dayTime(`${task.due}:00+05:00`)}
                      </span>
                    </span>
                    <Icon name="arrow" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={`muted ${styles.none}`}>Nothing is waiting for you.</p>
          )}

          {otherEvents.length > 0 && (
            <>
              <h2 className={styles.other}>Other events</h2>
              <ul className={`rows ${styles.list}`}>
                {otherEvents.map(({ id, name }) => (
                  <li key={id}>
                    <Link to={`/hackathons/${id}`}>
                      <span>
                        <strong>{name}</strong>
                        <span className="muted">{ownTeamOf(id)?.name ?? 'You are registered and have no team yet'}</span>
                      </span>
                      <Icon name="arrow" />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <Waiting />
      </div>
    </div>
  );
}

function Steps({ team }: { team: Team }) {
  const { trial, confirmed, submission } = team;
  const hackathon = hackathonOf(team);
  const { days, month } = eventDays(hackathon);
  const steps = [
    { title: 'Register', note: 'Done', to: `/hackathons/${hackathon.id}` },
    { title: 'Find teammates', note: `${team.members.length} of up to ${hackathon.maxTeamSize} people`, to: '/teammates' },
    { title: 'Trial Sprint', note: trial ? `${day(trial.from)} and ${day(trial.to)}, ${trial.window}` : 'Optional', to: '/trial' },
    { title: 'Build', note: `${days} ${month}`, to: '/team' },
    { title: 'Submit', note: `By ${dayTime(hackathon.submissionDeadline)}`, to: '/team/submission' },
  ];
  const current = submission ? steps.length : confirmed ? 3 : inTrialSprint(team) ? 2 : 1;

  return (
    <ol className={`stagger ${styles.steps}`}>
      {steps.map(({ title, note, to }, index) => (
        <li key={title} data-state={index < current ? 'done' : index === current ? 'current' : 'next'} aria-current={index === current ? 'step' : undefined}>
          <Link to={to}>
            <span className={styles.mark}>{index < current ? <Icon name="check" /> : index + 1}</span>
            <strong>{title}</strong>
            <span>{note}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** Everything that needs an answer: invitations to the participant and requests to the teams the participant leads. */
function Waiting() {
  const { teams, receivedInvitations, joinRequests } = useDemo();
  const items = [
    ...receivedInvitations
      .filter(({ status }) => status === 'PENDING')
      .map(({ id, team, trial, expiresAt }) => ({
        id,
        name: team.members[0].name,
        role: team.members[0].role,
        title: `${team.name} invites you to ${trial ? 'a Trial Sprint' : 'the team'}`,
        note: `Answer by ${dayTime(expiresAt)}`,
      })),
    ...joinRequests.flatMap(({ id, teamId, personId, role, status }) => {
      const team = teams.find((item) => item.id === teamId);
      if (status !== 'PENDING' || !team || !isLed(team)) return [];
      const { name } = candidates.find((person) => person.id === personId)!;
      return [{ id, name, role, title: `${name} asks to join ${team.name}`, note: roleLabels[role] }];
    }),
  ];

  if (items.length === 0) {
    return (
      <aside className="panel stack stack-small">
        <h2>Nobody waits for your answer</h2>
        <p className="muted">Teams can find you while your profile is visible in search.</p>
        <div className={styles.answer}>
          <Link className="button" to="/profile">
            Check my profile
          </Link>
        </div>
      </aside>
    );
  }
  return (
    <aside className="panel stack">
      <h2>Waiting for your answer</h2>
      <ul className="stack">
        {items.map(({ id, name, role, title, note }) => (
          <li key={id} className={styles.waiting}>
            <Avatar name={name} role={role} />
            <p>
              <strong>{title}</strong>
              <span className="muted">{note}</span>
            </p>
          </li>
        ))}
      </ul>
      <div className={styles.answer}>
        <Link className="button button-primary" to="/invitations">
          Read and answer
        </Link>
      </div>
    </aside>
  );
}
