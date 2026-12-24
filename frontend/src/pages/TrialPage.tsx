import { Link } from 'react-router';

import { Person } from '../components/Avatar';
import { PageHeader } from '../components/PageHeader';
import { TaskBoard } from '../components/TaskBoard';
import { day } from '../data/dates';
import { useTeam } from '../data/DemoContext';
import { roleLabels } from '../data/labels';
import styles from './TrialPage.module.css';

export function TrialPage() {
  const { team, updateTeam } = useTeam();
  const { trial } = team;
  if (!trial) return <NoTrial teamName={team.name} />;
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

      <TaskBoard tasks={trial.tasks} people={team.members} defaultDue={`${trial.to}T18:00`} onChange={(tasks) => updateTeam({ trial: { ...trial, tasks } })} />

      <div className={styles.about}>
        <section>
          <h2>Who takes part</h2>
          <ul className={styles.people}>
            {team.members.map(({ id, name, role }) => (
              <li key={id}>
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
          <p className="muted">Tasks, deadlines and results are visible to the people in the trial. A link to outside work is a reference, not a proof. Nobody gets a rating.</p>
        </section>
      </div>
    </div>
  );
}

export function NoTrial({ teamName }: { teamName: string }) {
  return (
    <div className="page">
      <PageHeader title="Trial Sprint" lead={`${teamName} has no Trial Sprint. It is optional: a small task you do together before someone joins the team.`}>
        <Link className="button button-primary" to="/teammates">
          Choose who to try it with
        </Link>
      </PageHeader>
    </div>
  );
}
