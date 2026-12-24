import { useState } from 'react';

import { Avatar } from '../components/Avatar';
import { Field } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { eventDays } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { eventRegistrations, pastHackathon, rubric, type RegisteredTeam } from '../data/examples';
import type { Evaluation } from '../data/types';
import styles from './EvaluationPage.module.css';

/** Points for one criterion. */
export const MAX_POINTS = 10;
const { days, month } = eventDays(pastHackathon);
const projects = eventRegistrations[pastHackathon.id].teams.filter(({ project }) => project !== null);

export function EvaluationPage() {
  const [selected, setSelected] = useState(projects[0]);
  const { evaluations, update } = useDemo();

  return (
    <div className="page">
      <PageHeader title="Evaluate projects" lead={`${pastHackathon.name}, ${days} ${month}. Teams see the results after the organizer publishes them.`} />
      <div className={styles.layout}>
        <nav aria-label="Projects" className={styles.projects}>
          {projects.map((team) => (
            <button key={team.name} type="button" aria-pressed={team === selected} onClick={() => setSelected(team)}>
              <strong>{team.project}</strong>
              {team.name}
              {evaluations[team.name] && ', evaluated'}
            </button>
          ))}
        </nav>
        <Rubric
          key={selected.name}
          team={selected}
          evaluation={evaluations[selected.name]}
          onSave={(evaluation) => update({ evaluations: { ...evaluations, [selected.name]: evaluation } })}
        />
      </div>
    </div>
  );
}

interface RubricProps {
  team: RegisteredTeam;
  evaluation: Evaluation | undefined;
  onSave: (evaluation: Evaluation) => void;
}

function Rubric({ team, evaluation, onSave }: RubricProps) {
  const [scores, setScores] = useState(evaluation?.scores ?? (team === projects[0] ? { [rubric[0]]: 8, [rubric[1]]: 8, [rubric[2]]: 9 } : {}));
  const [feedback, setFeedback] = useState(evaluation?.feedback ?? '');
  const [submitted, setSubmitted] = useState(false);
  const total = Object.values(scores).reduce((sum, score) => sum + score, 0);
  const missing = rubric.filter((criterion) => !scores[criterion]);

  return (
    <form
      className={styles.rubric}
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
        if (missing.length === 0) onSave({ scores, feedback });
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
            {Array.from({ length: MAX_POINTS }, (_, index) => index + 1).map((value) => (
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
          <strong>{total}</strong> of {rubric.length * MAX_POINTS}
        </p>
        <div>
          <p role="status" className={submitted && missing.length > 0 ? styles.error : 'muted'}>
            {submitted && missing.length > 0 ? `Choose points for: ${missing.join(', ')}` : evaluation ? 'Saved. The team does not see it yet.' : ''}
          </p>
          <button className="button button-primary">Save evaluation</button>
        </div>
      </footer>
    </form>
  );
}
