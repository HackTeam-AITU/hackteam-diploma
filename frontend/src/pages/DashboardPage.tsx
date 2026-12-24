import { Link } from 'react-router';

import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { dayTime } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { hackathons, receivedInvitation, team, trial } from '../data/examples';
import styles from './DashboardPage.module.css';

const hackathon = hackathons.find(({ id }) => id === team.hackathonId)!;

export function DashboardPage() {
  const { profile, trialTasks, teamTasks, trialDecision, submission, invitationAnswer, registeredIds } = useDemo();
  const joined = trialDecision === 'JOIN';
  const firstName = profile.fullName.split(' ')[0];

  const steps = [
    { title: 'Register', note: 'Done on 28 Oct', to: `/hackathons/${hackathon.id}` },
    { title: 'Find teammates', note: 'Sam and Taylor said yes', to: '/teammates' },
    { title: 'Trial Sprint', note: `3–4 Nov, ${trial.window}`, to: '/trial' },
    { title: 'Build', note: '6–8 Nov', to: '/team' },
    { title: 'Submit', note: `By ${dayTime(hackathon.submissionDeadline)}`, to: '/team/submission' },
  ];
  const current = submission ? steps.length : joined ? 3 : 2;

  const myTasks = (joined ? teamTasks : trialTasks).filter(({ assignee, status }) => assignee === team.members[0].name && status !== 'DONE');
  const otherEvents = hackathons.filter(({ id }) => id !== hackathon.id && registeredIds.includes(id));

  return (
    <div className="page">
      <PageHeader title={hackathon.name} lead={`You are taking part with ${joined ? team.name : 'a team that is still forming'}`}>
        <Link className="button" to={`/hackathons/${hackathon.id}`}>
          Event page
        </Link>
      </PageHeader>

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

      <div className={`split ${styles.details}`}>
        <section>
          <h2>{firstName}, your tasks</h2>
          {myTasks.length > 0 ? (
            <ul className={`rows ${styles.list}`}>
              {myTasks.map((task) => (
                <li key={task.id}>
                  <Link to={joined ? '/team/tasks' : '/trial'}>
                    <span>
                      <strong>{task.title}</strong>
                      <span className="muted">
                        {joined ? team.project : 'Trial Sprint'}, due {dayTime(`${task.due}:00+05:00`)}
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
                        <span className="muted">You are registered and have no team yet</span>
                      </span>
                      <Icon name="arrow" />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        {invitationAnswer === null ? (
          <aside className="panel stack stack-small">
            <div className="row">
              {receivedInvitation.team.members.map(({ name, role }) => (
                <Avatar key={name} name={name} role={role} size={56} />
              ))}
            </div>
            <h2>{receivedInvitation.team.name} invites you to a Trial Sprint</h2>
            <p className="muted">
              For Climate Solutions Lab, {receivedInvitation.effort}. Answer by {dayTime(receivedInvitation.expiresAt)}.
            </p>
            <div className={styles.answer}>
              <Link className="button button-primary" to="/invitations">
                Read the invitation
              </Link>
            </div>
          </aside>
        ) : (
          <aside className="panel stack stack-small">
            <h2>No new invitations</h2>
            <p className="muted">Teams can find you while your profile is visible in search.</p>
            <div className={styles.answer}>
              <Link className="button" to="/profile">
                Check my profile
              </Link>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
