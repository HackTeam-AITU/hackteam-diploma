import { Link } from 'react-router';

import { CountGrid } from '../components/CountGrid';
import { PageHeader } from '../components/PageHeader';
import { ParticipantBadge } from '../components/ParticipantBadge';
import { toneFor } from '../components/pixels';
import { Status } from '../components/Status';
import { day, dayTime } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { hackathons, team, trial } from '../data/examples';
import { roleLabels } from '../data/labels';
import styles from './TeamPage.module.css';

const hackathon = hackathons.find(({ id }) => id === team.hackathonId)!;

export function TeamPage() {
  const { trialDecision, teamTasks, submission } = useDemo();
  const confirmed = trialDecision === 'JOIN';
  const done = teamTasks.filter(({ status }) => status === 'DONE').length;

  return (
    <div className="page">
      <PageHeader title={team.name} lead={`${hackathon.name}, ${confirmed ? 'confirmed team' : 'the team is still forming'}`}>
        {confirmed ? (
          <>
            <Link className="button button-primary" to="/team/tasks">
              Open tasks
            </Link>
            <Link className="button" to="/team/submission">
              {submission ? 'See the submission' : 'Submit project'}
            </Link>
          </>
        ) : (
          <Link className="button button-primary" to="/teammates">
            Find one more person
          </Link>
        )}
      </PageHeader>

      <ul className={styles.rack}>
        {team.members.map(({ name, role, leader }) => (
          <li key={name}>
            <ParticipantBadge name={name} role={roleLabels[role]} skills={leader ? 'Team leader' : confirmed ? 'Member' : 'In the Trial Sprint'} variant={toneFor(role)} />
          </li>
        ))}
        <li>
          <ParticipantBadge name="Free place" role={confirmed ? 'Any role' : 'QA or data'} skills="Up to 4 people" variant="blank" />
        </li>
      </ul>

      {confirmed ? (
        <div className={styles.details}>
          <section>
            <h2>{team.project}</h2>
            <p>{team.goal}</p>
            <div className={styles.tasks}>
              <CountGrid filled={done} total={teamTasks.length} label="tasks done" columns={4} />
              <p>
                <strong>
                  {done} of {teamTasks.length}
                </strong>
                tasks done
              </p>
            </div>
          </section>
          <section>
            <h2>Contacts</h2>
            <dl className="facts">
              {team.members.map(({ name, email }) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>
                    <a href={`mailto:${email}`}>{email}</a>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h2>How you agreed to work</h2>
            <ul className={styles.agreement}>
              {team.agreement.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
              <li>Project is due {dayTime(hackathon.submissionDeadline)}</li>
            </ul>
          </section>
        </div>
      ) : (
        <div className={styles.details}>
          <section>
            <h2>What happens next</h2>
            <p>
              The Trial Sprint ends on {day(trial.to)}. On {day(trial.decisionOn)} each person decides whether to join, and the team is confirmed when all agree.
            </p>
            <Link className="button" to="/trial">
              Open the Trial Sprint
            </Link>
          </section>
          <section>
            <h2>Team size</h2>
            <p>
              {hackathon.name} accepts teams of {hackathon.minTeamSize}–{hackathon.maxTeamSize}. You can change the team until {dayTime(hackathon.startsAt)}.
            </p>
          </section>
          <section>
            <h2>Answers</h2>
            <ul className={styles.answers}>
              <li>
                Sam Rivera <Status tone="done">Wants to continue</Status>
              </li>
              <li>
                Taylor Kim <Status tone="done">Wants to continue</Status>
              </li>
              <li>
                You <Status tone={trialDecision ? 'quiet' : 'waiting'}>{trialDecision ? 'Decided to part ways' : 'Not decided'}</Status>
              </li>
            </ul>
            {!trialDecision && <Link className="text-link" to="/trial/review">
                Decide now
              </Link>}
          </section>
        </div>
      )}
    </div>
  );
}
