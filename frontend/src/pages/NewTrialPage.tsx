import { useNavigate, useSearchParams } from 'react-router';

import { Person } from '../components/Avatar';
import { Choices } from '../components/Choices';
import { Field, useForm } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { day } from '../data/dates';
import { useDemo, useTeam } from '../data/DemoContext';
import { candidates } from '../data/examples';
import { roleLabels } from '../data/labels';
import { firstName as firstNameOf, inviteObstacle, withInvitation } from '../data/teamRules';
import { NotFoundPage } from './NotFoundPage';

const efforts = [
  ['1', '1 hour'],
  ['2', '2 hours'],
  ['3', '3 hours'],
  ['4', '4 hours'],
] as const;

export function NewTrialPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { sentInvitations, update } = useDemo();
  const { team, hackathon } = useTeam();
  const candidate = candidates.find(({ id }) => id === (params.get('with') ?? 'dana-omarova'));
  const { values, errors, set, submit } = useForm(
    { goal: '', from: '2026-11-04', to: '2026-11-05', effort: '2' as (typeof efforts)[number][0], message: '' },
    ({ goal, from, to }) => ({
      goal: goal.trim() ? undefined : 'Describe one small result you can finish together',
      from: from ? undefined : 'Choose the first day',
      to: !to ? 'Choose the last day' : to < from ? 'The last day is before the first one' : to >= hackathon.startsAt.slice(0, 10) ? `Finish before the hackathon starts on ${day(hackathon.startsAt)}` : undefined,
    }),
  );
  if (!candidate) return <NotFoundPage what="person" />;
  const firstName = firstNameOf(candidate.name);
  const title = `Invite ${firstName} to a Trial Sprint`;
  const back = { to: `/teammates/${candidate.id}`, label: `You and ${candidate.name}` };
  const obstacle = inviteObstacle(team, sentInvitations);
  if (obstacle) {
    return (
      <div className="page">
        <PageHeader title={title} lead={obstacle} back={back} />
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader title={title} lead="One small task, a few hours each, before anyone joins the team" back={back} />

      <div className="split">
        <form
          className="stack"
          noValidate
          onSubmit={submit(({ from, message }) => {
            update({
              sentInvitations: withInvitation(sentInvitations, {
                kind: 'TRIAL',
                team,
                person: candidate,
                role: candidate.role,
                message: message.trim(),
                expiresAt: `${from}T12:00:00+05:00`,
              }),
            });
            navigate('/invitations');
          })}
        >
          <Field label="What will you make together?" hint="For example: one screen of the project, connected to test data" error={errors.goal}>
            {(control) => <textarea {...control} maxLength={300} value={values.goal} onChange={(event) => set({ goal: event.target.value })} />}
          </Field>
          <div className="split" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 24 }}>
            <Field label="First day" error={errors.from}>
              {(control) => <input {...control} type="date" value={values.from} onChange={(event) => set({ from: event.target.value })} />}
            </Field>
            <Field label="Last day" error={errors.to}>
              {(control) => <input {...control} type="date" value={values.to} onChange={(event) => set({ to: event.target.value })} />}
            </Field>
          </div>
          <Choices legend="Time from each person" options={efforts} selected={[values.effort]} onToggle={(effort) => set({ effort })} />
          <Field label={`Message to ${firstName}, optional`}>
            {(control) => <textarea {...control} maxLength={500} value={values.message} onChange={(event) => set({ message: event.target.value })} />}
          </Field>
          <div className="row actions-full">
            <button className="button button-primary">Send invitation</button>
          </div>
        </form>

        <aside className="panel stack">
          <Person name={candidate.name} role={candidate.role} size={72}>
            {roleLabels[candidate.role]}
            <br />
            {candidate.skills.join(', ')}
          </Person>
          <h2>What {firstName} will see</h2>
          <ul className="stack stack-small">
            <li>The task, the days and the time you ask for</li>
            <li>The names and roles of everyone in {team.name}</li>
            <li>That saying no changes nothing in {firstName}&rsquo;s profile</li>
          </ul>
          <p className="muted small">The Trial Sprint starts only after {firstName} accepts. Joining the team is a separate decision after it.</p>
        </aside>
      </div>
    </div>
  );
}
