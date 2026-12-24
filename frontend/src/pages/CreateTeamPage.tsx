import { Link, useNavigate, useSearchParams } from 'react-router';

import { Choices, toggled } from '../components/Choices';
import { Field, useForm } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { ParticipantBadge } from '../components/ParticipantBadge';
import { toneFor } from '../components/pixels';
import { useDemo } from '../data/DemoContext';
import { hackathons, team } from '../data/examples';
import { roleLabels, roleOptions } from '../data/labels';
import type { RoleCode } from '../data/types';
import styles from './CreateTeamPage.module.css';

export function CreateTeamPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { profile, registeredIds } = useDemo();
  // One team per hackathon, so events where the person already has a team are not offered.
  const available = hackathons.filter(({ id }) => registeredIds.includes(id) && id !== team.hackathonId);
  const { values, errors, set, submit } = useForm(
    { hackathonId: params.get('hackathon') ?? available[0]?.id ?? '', name: '', goal: '', roles: [] as RoleCode[] },
    ({ name, roles }) => ({
      name: name.trim() ? undefined : 'Give the team a name',
      roles: roles.length === 0 ? 'Choose who you are looking for' : roles.length > 3 ? 'A team has up to 4 people, so choose 3 roles at most' : undefined,
    }),
  );

  if (available.length === 0) {
    return (
      <div className="page">
        <PageHeader title="Create a team" lead={`You already have ${team.name} for Campus Build Weekend. Register for another hackathon to start a new team.`} back={{ to: '/teammates', label: 'Find teammates' }}>
          <Link className="button button-primary" to="/hackathons">
            Explore hackathons
          </Link>
        </PageHeader>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader title="Create a team" lead="Say what you want to build and who is missing. You become the team leader." back={{ to: '/teammates', label: 'Find teammates' }} />
      <div className="split">
        <form className="stack" noValidate onSubmit={submit(() => navigate('/teammates'))}>
          <Field label="Hackathon">
            {(control) => (
              <select {...control} value={values.hackathonId} onChange={(event) => set({ hackathonId: event.target.value })}>
                {available.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Team name" error={errors.name}>
            {(control) => <input {...control} maxLength={100} value={values.name} onChange={(event) => set({ name: event.target.value })} />}
          </Field>
          <Field label="Goal, optional" hint="One sentence people can agree or disagree with">
            {(control) => <textarea {...control} maxLength={500} value={values.goal} onChange={(event) => set({ goal: event.target.value })} />}
          </Field>
          <div>
            <Choices legend="Who are you looking for?" multiple options={roleOptions} selected={values.roles} onToggle={(role) => set({ roles: toggled(values.roles, role) })} />
            {errors.roles && (
              <p className={styles.error} role="alert">
                {errors.roles}
              </p>
            )}
          </div>
          <div className="row actions-full">
            <button className="button button-primary">Create team</button>
          </div>
        </form>

        <aside className={styles.preview} aria-label="Team preview">
          <ParticipantBadge name={profile.fullName} skills="Team leader" role={roleLabels[profile.roles[0]]} variant={toneFor(profile.roles[0])} />
          <ParticipantBadge name="Free place" skills={`${Math.max(values.roles.length, 1)} to fill`} role={values.roles.map((role) => roleLabels[role]).join(', ') || 'Any role'} variant="blank" />
        </aside>
      </div>
    </div>
  );
}
