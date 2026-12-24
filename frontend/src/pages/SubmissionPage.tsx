import { useState } from 'react';
import { Link } from 'react-router';

import { Avatar } from '../components/Avatar';
import { Checklist } from '../components/Checklist';
import { Field, isWebLink, useForm } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { dayTime } from '../data/dates';
import { useTeam } from '../data/DemoContext';
import { nameList } from '../data/teamRules';
import type { Submission } from '../data/types';
import styles from './SubmissionPage.module.css';

const validate = ({ title, summary, repository, demo }: Submission) => ({
  title: title.trim() ? undefined : 'Give the project a title',
  summary: summary.trim() ? undefined : 'Describe the project in one or two sentences',
  repository: isWebLink(repository) ? undefined : 'Add a full link to the repository that starts with https://',
  demo: isWebLink(demo) ? undefined : 'Add a full link to the demo that starts with https://',
});

export function SubmissionPage() {
  const { team, hackathon, updateTeam } = useTeam();
  const { submission } = team;
  const [editing, setEditing] = useState(submission === null);
  const deadline = dayTime(hackathon.submissionDeadline);

  return (
    <div className="page">
      <PageHeader
        title={editing ? 'Submit your project' : 'Your project is submitted'}
        lead={`${hackathon.name}, ${editing ? `due ${deadline}` : `you can change it until ${deadline}`}`}
        back={{ to: '/team', label: team.name }}
      />
      {editing ? (
        <SubmissionForm
          initial={submission ?? { title: team.project ?? '', summary: team.goal, repository: '', demo: '' }}
          onSubmit={(valid) => {
            updateTeam({ submission: valid, project: valid.title });
            setEditing(false);
          }}
        />
      ) : (
        <Receipt submission={submission!} teamName={team.name} onEdit={() => setEditing(true)} />
      )}
    </div>
  );
}

function SubmissionForm({ initial, onSubmit }: { initial: Submission; onSubmit: (submission: Submission) => void }) {
  const { team, hackathon } = useTeam();
  const { values, errors, set, submit } = useForm(initial, validate);
  const missing = validate(values);
  const checks = [
    ['Title', !missing.title],
    ['Summary', !missing.summary],
    ['Repository link', !missing.repository],
    ['Demo link', !missing.demo],
  ] as const;

  return (
    <div className="split">
      <form className="stack" noValidate onSubmit={submit(onSubmit)}>
        <Field label="Project title" error={errors.title}>
          {(control) => <input {...control} maxLength={120} value={values.title} onChange={(event) => set({ title: event.target.value })} />}
        </Field>
        <Field label="Summary" hint="What it does and for whom" error={errors.summary}>
          {(control) => <textarea {...control} maxLength={600} value={values.summary} onChange={(event) => set({ summary: event.target.value })} />}
        </Field>
        <Field label="Repository" hint="Check that the judges can open it" error={errors.repository}>
          {(control) => (
            <input {...control} type="url" placeholder="https://github.com/team/project" value={values.repository} onChange={(event) => set({ repository: event.target.value })} />
          )}
        </Field>
        <Field label="Demo" error={errors.demo}>
          {(control) => <input {...control} type="url" value={values.demo} onChange={(event) => set({ demo: event.target.value })} />}
        </Field>
        <div className="row actions-full">
          <button className="button button-primary">Submit project</button>
        </div>
      </form>

      <aside className="panel stack">
        <h2>
          {checks.filter(([, ready]) => ready).length} of {checks.length} ready
        </h2>
        <Checklist items={checks} />
        <div className={styles.team}>
          {team.members.map(({ id, name, role }) => (
            <Avatar key={id} name={name} role={role} />
          ))}
        </div>
        <p className="muted small">You submit for the whole team: {nameList(team.members)}. Everyone can change the project until {dayTime(hackathon.submissionDeadline)}.</p>
      </aside>
    </div>
  );
}

function Receipt({ submission, teamName, onEdit }: { submission: Submission; teamName: string; onEdit: () => void }) {
  return (
    <div className="split">
      <section className="panel stack" role="status">
        <h2 className={styles.title}>{submission.title}</h2>
        <p>{submission.summary}</p>
        <dl className="facts">
          <div>
            <dt>Repository</dt>
            <dd className={styles.link}>{submission.repository.replace('https://', '')}</dd>
          </div>
          <div>
            <dt>Demo</dt>
            <dd className={styles.link}>{submission.demo.replace('https://', '')}</dd>
          </div>
          <div>
            <dt>Team</dt>
            <dd>{teamName}</dd>
          </div>
        </dl>
        <div className="row actions-full">
          <button type="button" className="button" onClick={onEdit}>
            Change the project
          </button>
        </div>
      </section>
      <aside className="stack stack-small">
        <h2>What happens next</h2>
        <p className="muted">Judges look at the projects after the deadline. Results stay closed until the organizer publishes them.</p>
        <div>
          <Link className="button" to="/team">
            Back to the team
          </Link>
        </div>
      </aside>
    </div>
  );
}
