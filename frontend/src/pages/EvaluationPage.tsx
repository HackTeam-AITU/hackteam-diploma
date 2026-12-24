import { useState } from 'react';

import { Avatar } from '../components/Avatar';
import { Field } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { eventDays } from '../data/dates';
import { pastHackathon, registeredTeams, rubric, type RegisteredTeam } from '../data/examples';
import styles from './EvaluationPage.module.css';

const MAX = 10;
const { days, month } = eventDays(pastHackathon);
const projects = registeredTeams[pastHackathon.id].teams.filter(({ project }) => project !== null);

export function EvaluationPage() {
  const [selected, setSelected] = useState(projects[0]);
  const [saved, setSaved] = useState<string[]>([]);

  return (
    <div className="page">
      <PageHeader title="Evaluate projects" lead={`${pastHackathon.name}, ${days} ${month}. Results stay closed until you publish them.`} />
      <div className={styles.layout}>
        <nav aria-label="Projects" className={styles.projects}>
          {projects.map((team) => (
            <button key={team.name} type="button" aria-pressed={team === selected} onClick={() => setSelected(team)}>
              <strong>{team.project}</strong>
              {team.name}
              {saved.includes(team.name) && ', evaluated'}
            </button>
          ))}
        </nav>
        <Rubric key={selected.name} team={selected} saved={saved.includes(selected.name)} onSave={() => setSaved([...new Set([...saved, selected.name])])} />
      </div>
    </div>
  );
}

interface RubricProps {
  team: RegisteredTeam;
  saved: boolean;
  onSave: () => void;
}

function Rubric({ team, saved, onSave }: RubricProps) {
  const [scores, setScores] = useState<Record<string, number>>(team === projects[0] ? { [rubric[0]]: 8, [rubric[1]]: 8, [rubric[2]]: 9 } : {});
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const total = Object.values(scores).reduce((sum, score) => sum + score, 0);
  const missing = rubric.filter((criterion) => !scores[criterion]);

  return (
    <form
      className={styles.rubric}
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
        if (missing.length === 0) onSave();
      }}
    >
      <header className={styles.project}>
        <div>
          <h2>{team.project}</h2>
          <p className="muted">{team.name}</p>
          <p className={styles.links}>
            <a className="text-link" href="https://example.com/repository" target="_blank" rel="noreferrer">
              Repository
            </a>
            <a className="text-link" href="https://example.com/demo" target="_blank" rel="noreferrer">
              Demo
            </a>
          </p>
        </div>
        <div className="row">
          {team.members.map((name) => (
            <Avatar key={name} name={name} />
          ))}
        </div>
      </header>

      {rubric.map((criterion) => (
        <fieldset key={criterion} className={styles.criterion}>
          <legend>{criterion}</legend>
          <div>
            {Array.from({ length: MAX }, (_, index) => index + 1).map((value) => (
              <label key={value} data-filled={value <= (scores[criterion] ?? 0)}>
                <input type="radio" name={criterion} value={value} checked={scores[criterion] === value} onChange={() => setScores({ ...scores, [criterion]: value })} />
                {value}
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <Field label="Feedback for the team, optional" hint="Explain the points: what works and what to try next">
        {(control) => <textarea {...control} maxLength={2000} value={feedback} onChange={(event) => setFeedback(event.target.value)} />}
      </Field>

      <footer className={styles.total}>
        <p>
          <strong>{total}</strong> of {rubric.length * MAX}
        </p>
        <div>
          <p role="status" className={submitted && missing.length > 0 ? styles.error : 'muted'}>
            {submitted && missing.length > 0 ? `Choose points for: ${missing.join(', ')}` : saved ? 'Saved. The team does not see it yet.' : ''}
          </p>
          <button className="button button-primary">Save evaluation</button>
        </div>
      </footer>
    </form>
  );
}
