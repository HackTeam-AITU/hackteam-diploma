import type { OpenRole, RoleCode } from '../data/types';
import { roleLabels, roleOptions, skillOptions } from '../data/labels';
import { Choices, toggled } from './Choices';
import { Field } from './Field';
import styles from './TeamFields.module.css';

export interface TeamValues {
  name: string;
  goal: string;
  openRoles: OpenRole[];
}

/** `places` is how many people the team can still take. It depends on the team size of the hackathon. */
export const validateTeam = ({ name, openRoles }: TeamValues, places: number) => ({
  name: name.trim() ? undefined : 'Give the team a name',
  openRoles: openRoles.length > places ? `Choose ${places === 1 ? '1 role' : `${places} roles`} at most` : undefined,
});

interface TeamFieldsProps {
  values: TeamValues;
  errors: Partial<Record<keyof TeamValues, string>>;
  places: number;
  maxTeamSize: number;
  set: (patch: Partial<TeamValues>) => void;
}

const skills = skillOptions.map((skill) => [skill, skill] as const);

export function TeamFields({ values, errors, places, maxTeamSize, set }: TeamFieldsProps) {
  const { openRoles } = values;
  const toggleRole = (role: RoleCode) =>
    set({ openRoles: openRoles.some((item) => item.role === role) ? openRoles.filter((item) => item.role !== role) : [...openRoles, { role, skills: [] }] });
  const toggleSkill = (role: RoleCode, skill: string) =>
    set({ openRoles: openRoles.map((item) => (item.role === role ? { ...item, skills: toggled(item.skills, skill) } : item)) });

  return (
    <>
      <Field label="Team name" error={errors.name}>
        {(control) => <input {...control} maxLength={100} value={values.name} onChange={(event) => set({ name: event.target.value })} />}
      </Field>
      <Field label="Goal, optional" hint="One sentence people can agree or disagree with">
        {(control) => <textarea {...control} maxLength={500} value={values.goal} onChange={(event) => set({ goal: event.target.value })} />}
      </Field>
      {places > 0 ? (
        <div>
          <Choices legend="Who are you looking for?" multiple options={roleOptions} selected={openRoles.map(({ role }) => role)} onToggle={toggleRole} />
          <p className={errors.openRoles ? styles.error : styles.hint} role={errors.openRoles ? 'alert' : undefined}>
            {errors.openRoles ?? `Up to ${places}, because teams here have up to ${maxTeamSize} people`}
          </p>
        </div>
      ) : (
        <p className="muted">The team has {maxTeamSize} people, the most this hackathon allows, so it is not looking for anyone.</p>
      )}
      {openRoles.map(({ role, skills: chosen }) => (
        <div key={role} className={styles.skills}>
          <Choices legend={`Skills for ${roleLabels[role]}, optional`} multiple options={skills} selected={chosen} onToggle={(skill) => toggleSkill(role, skill)} />
        </div>
      ))}
    </>
  );
}
