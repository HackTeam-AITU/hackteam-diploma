import { Link } from 'react-router';

import { Person } from '../components/Avatar';
import { PageHeader } from '../components/PageHeader';
import { TaskBoard } from '../components/TaskBoard';
import { day } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { team, trial } from '../data/examples';
import { roleLabels } from '../data/labels';
import styles from './TrialPage.module.css';

export function TrialPage() {
  const { trialTasks, update } = useDemo();
  return (
    <div className="page">
      <PageHeader title="Trial Sprint" lead={`${team.name}: ${trial.goal.toLowerCase()}`}>
        <Link className="button button-primary" to="/trial/review">
          Finish and decide
        </Link>
      </PageHeader>

      <ol className={styles.timeline}>
        <li>
          <strong>
            {day(trial.from)} and {day(trial.to)}
          </strong>
          Work together, {trial.window}
          <br />
          {trial.effort}
        </li>
        <li>
          <strong>{day(trial.decisionOn)}</strong>
          Each person decides: join or part ways
        </li>
      </ol>

      <TaskBoard tasks={trialTasks} people={team.members} defaultDue={`${trial.to}T18:00`} onChange={(tasks) => update({ trialTasks: tasks })} />

      <div className={styles.about}>
        <section>
          <h2>Who takes part</h2>
          <ul className={styles.people}>
            {team.members.map(({ name, role }) => (
              <li key={name}>
                <Person name={name} role={role} size={56}>
                  {roleLabels[role]}
                </Person>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>How you agreed to work</h2>
          <ul className={styles.agreement}>
            {team.agreement.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>What is recorded</h2>
          <p className="muted">Tasks, deadlines and results are visible to the three of you. A link to outside work is a reference, not a proof. Nobody gets a rating.</p>
        </section>
      </div>
    </div>
  );
}
