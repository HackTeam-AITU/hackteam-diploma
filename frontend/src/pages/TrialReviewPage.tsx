import { useState } from 'react';
import { Link } from 'react-router';

import { Avatar } from '../components/Avatar';
import { CountGrid } from '../components/CountGrid';
import { Field } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { useTeam } from '../data/DemoContext';
import { currentUserId } from '../data/examples';
import { nameList, withStatus } from '../data/teamRules';
import { NoTrial } from './TrialPage';
import styles from './TrialReviewPage.module.css';

const questions = [
  ['communication', 'How did you keep each other informed?'],
  ['coordination', 'Was it clear who does what?'],
  ['improve', 'What should the team change?'],
] as const;

export function TrialReviewPage() {
  const { team, hackathon, updateTeam } = useTeam();
  const [reflection, setReflection] = useState({ communication: '', coordination: '', improve: '' });
  const { trial, members } = team;
  if (!trial) return <NoTrial teamName={team.name} />;

  const done = trial.tasks.filter(({ status }) => status === 'DONE').length;
  const others = members.filter(({ id, inTrial }) => inTrial && id !== currentUserId);
  const join = () => updateTeam(withStatus({ ...team, trial: { ...trial, decision: 'JOIN' }, members: members.map((member) => ({ ...member, inTrial: false })) }));

  return (
    <div className="page">
      <PageHeader title="How was it to work together?" lead={`Look back at the Trial Sprint with ${team.name}, then decide for yourself`} back={{ to: '/trial', label: 'Trial Sprint' }} />

      <div className="split">
        <div className="stack stack-large">
          <section className={styles.facts}>
            <CountGrid filled={done} total={trial.tasks.length} label="tasks done" columns={trial.tasks.length} />
            <div>
              <h2>
                {done} of {trial.tasks.length} tasks done
              </h2>
              <p className="muted">Unfinished tasks are normal for a short trial. They say little about a person.</p>
            </div>
          </section>

          <form className="stack" onSubmit={(event) => event.preventDefault()}>
            <div>
              <h2>Your private notes</h2>
              <p className="muted">Optional. Only you can read them, and they never appear in a profile.</p>
            </div>
            {questions.map(([key, label]) => (
              <Field key={key} label={label}>
                {(control) => <textarea {...control} maxLength={1000} value={reflection[key]} onChange={(event) => setReflection({ ...reflection, [key]: event.target.value })} />}
              </Field>
            ))}
          </form>
        </div>

        <aside className="panel panel-primary stack">
          {trial.decision === null && (
            <>
              <div className="row">
                {others.map(({ id, name, role }) => (
                  <Avatar key={id} name={name} role={role} size={64} />
                ))}
              </div>
              <h2>
                {nameList(others)} {others.length === 1 ? 'wants' : 'want'} to continue
              </h2>
              <p>The team is confirmed only if you agree too. If you part ways, nothing is written in your profile.</p>
              <button type="button" className="button button-primary" onClick={join}>
                Join {team.name}
              </button>
              <button type="button" className="button" onClick={() => updateTeam({ trial: { ...trial, decision: 'LEAVE' } })}>
                Part ways
              </button>
            </>
          )}
          {trial.decision === 'JOIN' && (
            <div className="enter stack" role="status">
              <h2>{team.confirmed ? `${team.name} is confirmed` : `You are all in ${team.name}`}</h2>
              <p>
                {team.confirmed
                  ? 'Everyone agreed. The team space is open.'
                  : `Everyone agreed. ${hackathon.name} needs at least ${hackathon.minTeamSize} people, so find ${hackathon.minTeamSize - members.length} more.`}
              </p>
              <Link className="button button-primary" to="/team">
                {team.confirmed ? 'Open the team space' : 'Open the team'}
              </Link>
            </div>
          )}
          {trial.decision === 'LEAVE' && (
            <div className="enter stack" role="status">
              <h2>You did not join {team.name}</h2>
              <p>{nameList(others)} will see only that you decided not to continue.</p>
              <Link className="button button-primary" to="/teammates">
                Find other people
              </Link>
              <button type="button" className="button" onClick={() => updateTeam({ trial: { ...trial, decision: null } })}>
                Change my decision
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
