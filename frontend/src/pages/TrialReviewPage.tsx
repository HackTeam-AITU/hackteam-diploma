import { useState } from 'react';
import { Link } from 'react-router';

import { Avatar } from '../components/Avatar';
import { CountGrid } from '../components/CountGrid';
import { Field } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { useDemo } from '../data/DemoContext';
import { team } from '../data/examples';
import styles from './TrialReviewPage.module.css';

const questions = [
  ['communication', 'How did you keep each other informed?'],
  ['coordination', 'Was it clear who does what?'],
  ['improve', 'What should the team change?'],
] as const;

export function TrialReviewPage() {
  const { trialTasks, trialDecision, update } = useDemo();
  const [reflection, setReflection] = useState({ communication: '', coordination: '', improve: '' });
  const done = trialTasks.filter(({ status }) => status === 'DONE').length;

  return (
    <div className="page">
      <PageHeader title="How was it to work together?" lead={`Look back at the Trial Sprint with ${team.name}, then decide for yourself`} back={{ to: '/trial', label: 'Trial Sprint' }} />

      <div className="split">
        <div className="stack stack-large">
          <section className={styles.facts}>
            <CountGrid filled={done} total={trialTasks.length} label="tasks done" columns={trialTasks.length} />
            <div>
              <h2>
                {done} of {trialTasks.length} tasks done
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
          {trialDecision === null && (
            <>
              <div className="row">
                {team.members.slice(1).map(({ name, role }) => (
                  <Avatar key={name} name={name} role={role} size={64} />
                ))}
              </div>
              <h2>Sam and Taylor want to continue</h2>
              <p>The team is confirmed only if you agree too. If you part ways, nothing is written in your profile.</p>
              <button type="button" className="button button-primary" onClick={() => update({ trialDecision: 'JOIN' })}>
                Join {team.name}
              </button>
              <button type="button" className="button" onClick={() => update({ trialDecision: 'LEAVE' })}>
                Part ways
              </button>
            </>
          )}
          {trialDecision === 'JOIN' && (
            <div className="enter stack" role="status">
              <h2>{team.name} is confirmed</h2>
              <p>All three of you agreed. The team space is open.</p>
              <Link className="button button-primary" to="/team">
                Open the team space
              </Link>
            </div>
          )}
          {trialDecision === 'LEAVE' && (
            <div className="enter stack" role="status">
              <h2>You did not join {team.name}</h2>
              <p>Sam and Taylor will see only that you decided not to continue.</p>
              <Link className="button button-primary" to="/teammates">
                Find other people
              </Link>
              <button type="button" className="button" onClick={() => update({ trialDecision: null })}>
                Change my decision
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
