import { useState } from 'react';
import { Link } from 'react-router';

import { Choices, Switch, toggled } from '../components/Choices';
import { Field, isWebLink, useForm } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { ParticipantBadge } from '../components/ParticipantBadge';
import { toneFor } from '../components/pixels';
import { countHours, WeekPicker } from '../components/WeekGrid';
import { useDemo } from '../data/DemoContext';
import { roleLabels, roleOptions, skillOptions } from '../data/labels';
import styles from './ProfilePage.module.css';

const goals = { LEARN: 'Learn something new', BUILD_PRODUCT: 'Build a useful product', WIN: 'Win a prize', NETWORK: 'Meet people' };
const workStyles = { TOGETHER: 'Mostly together', INDEPENDENT: 'Mostly on my own', MIXED: 'A bit of both' };
const eventFormats = { ONLINE: 'Online', ON_SITE: 'On campus', HYBRID: 'Hybrid' };

const isCount = (value: string) => value === '' || (/^\d+$/.test(value) && Number(value) <= 100);

export function ProfilePage() {
  const { profile, update } = useDemo();
  const [saved, setSaved] = useState(false);
  const { values, errors, set, submit } = useForm(profile, ({ fullName, roles, completedProjects, attendedHackathons, link }) => ({
    fullName: fullName.trim() ? undefined : 'Write the name your teammates will see',
    roles: roles.length > 0 ? undefined : 'Choose at least one role',
    completedProjects: isCount(completedProjects) ? undefined : 'Write a number from 0 to 100',
    attendedHackathons: isCount(attendedHackathons) ? undefined : 'Write a number from 0 to 100',
    link: !link || isWebLink(link) ? undefined : 'Use a full link that starts with https://',
  }));
  const change = (patch: Partial<typeof values>) => {
    setSaved(false);
    set(patch);
  };

  const optionalSelect = (label: string, value: string, options: Record<string, string>, onChange: (value: string) => void) => (
    <Field label={label}>
      {(control) => (
        <select {...control} value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">Not stated</option>
          {Object.entries(options).map(([code, text]) => (
            <option key={code} value={code}>
              {text}
            </option>
          ))}
        </select>
      )}
    </Field>
  );

  return (
    <div className="page">
      <PageHeader title="My profile" lead="Teams see what you bring. You decide what they can see." />

      <div className={styles.layout}>
        <form
          className="stack stack-large"
          noValidate
          onSubmit={submit((valid) => {
            update({ profile: valid });
            setSaved(true);
          })}
        >
          <section className="stack">
            <h2>What you bring</h2>
            <Field label="Full name" error={errors.fullName}>
              {(control) => <input {...control} autoComplete="name" maxLength={100} value={values.fullName} onChange={(event) => change({ fullName: event.target.value })} />}
            </Field>
            <div>
              <Choices legend="Roles you want in a team" multiple options={roleOptions} selected={values.roles} onToggle={(role) => change({ roles: toggled(values.roles, role) })} />
              {errors.roles && (
                <p className={styles.error} role="alert">
                  {errors.roles}
                </p>
              )}
            </div>
            <Choices
              legend="Skills"
              multiple
              options={skillOptions.map((skill) => [skill, skill] as const)}
              selected={values.skills}
              onToggle={(skill) => change({ skills: toggled(values.skills, skill) })}
            />
          </section>

          <section className="stack">
            <div>
              <h2>Free hours</h2>
              <p className="muted">
                {countHours(values.week)} hours in a normal week, Astana time. Click or drag to change them.
              </p>
            </div>
            <WeekPicker week={values.week} onChange={(week) => change({ week })} />
          </section>

          <section className="stack">
            <div>
              <h2>Experience and preferences</h2>
              <p className="muted">All of this is optional. An empty answer means &ldquo;not known&rdquo;, never zero.</p>
            </div>
            <div className={styles.pair}>
              <Field label="Finished projects" error={errors.completedProjects}>
                {(control) => <input {...control} inputMode="numeric" value={values.completedProjects} onChange={(event) => change({ completedProjects: event.target.value })} />}
              </Field>
              <Field label="Hackathons before" error={errors.attendedHackathons}>
                {(control) => (
                  <input {...control} inputMode="numeric" value={values.attendedHackathons} onChange={(event) => change({ attendedHackathons: event.target.value })} />
                )}
              </Field>
              {optionalSelect('Goal', values.goal, goals, (goal) => change({ goal }))}
              {optionalSelect('Way of working', values.workStyle, workStyles, (workStyle) => change({ workStyle }))}
              {optionalSelect('Event format', values.preferredFormat, eventFormats, (preferredFormat) => change({ preferredFormat }))}
              <Field label="Link to a project" error={errors.link}>
                {(control) => <input {...control} type="url" value={values.link} onChange={(event) => change({ link: event.target.value })} />}
              </Field>
            </div>
          </section>

          <section className="stack">
            <h2>Who sees what</h2>
            <Switch
              label="Show me in teammate search"
              hint="Teams at the same hackathon can find you and invite you"
              checked={values.discoverable}
              onChange={(discoverable) => change({ discoverable })}
            />
            <Switch
              label="Show my exact free hours"
              hint="When this is off, others see only how many hours you share"
              checked={values.showAvailability}
              onChange={(showAvailability) => change({ showAvailability })}
            />
            <p className="muted small">Your email is visible only to members of your team. Trial Sprint reflections never appear in a profile.</p>
          </section>

          <div className="row actions-full">
            <button className="button button-primary">Save profile</button>
            <span role="status">{saved && 'Saved'}</span>
          </div>
        </form>

        <aside className={styles.aside}>
          <div className={styles.badge}>
            <ParticipantBadge
              name={values.fullName.trim() || 'Your name'}
              skills={values.skills.slice(0, 3).join(', ') || 'Your skills'}
              role={values.roles.map((role) => roleLabels[role]).join(', ') || 'Your role'}
              variant={toneFor(values.roles[0])}
            />
          </div>
          <div className="stack stack-small">
            <h3>History on HackTeam</h3>
            <p className="muted small">Nothing yet. Finished Trial Sprints, confirmed teams and submitted projects appear here as facts, without a rating.</p>
            <Link className="text-link small" to="/research">
              Taking part in the HackTeam study
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
