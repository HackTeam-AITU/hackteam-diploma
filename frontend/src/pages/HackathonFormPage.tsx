import { useNavigate, useParams } from 'react-router';

import { Checklist } from '../components/Checklist';
import { Choices } from '../components/Choices';
import { EventRow } from '../components/EventRow';
import { Field, useForm } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { Status } from '../components/Status';
import { day } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { formatLabels } from '../data/labels';
import type { EventFormat, HackathonDate, ManagedHackathon } from '../data/types';
import styles from './HackathonFormPage.module.css';
import { NotFoundPage } from './NotFoundPage';

/** The value of a date field with the time zone of the event, or `null` while the field is empty. */
const toIso = (value: string) => (value ? `${value}:00+05:00` : null);
const formats = Object.entries(formatLabels) as [EventFormat, string][];
const emptyForm = {
  name: '',
  summary: '',
  description: '',
  submissionRequirements: 'Project summary, repository link and a short demo.',
  format: 'ON_SITE' as EventFormat,
  location: '',
  registrationOpensAt: '',
  registrationClosesAt: '',
  startsAt: '',
  submissionDeadline: '',
  endsAt: '',
  minTeamSize: '3',
  maxTeamSize: '4',
  maxParticipants: '',
};
type FormValues = typeof emptyForm;

const toForm = (hackathon: ManagedHackathon): FormValues => {
  const local = (iso: string | null) => iso?.slice(0, 16) ?? '';
  return {
    ...hackathon,
    location: hackathon.location ?? '',
    registrationOpensAt: local(hackathon.registrationOpensAt),
    registrationClosesAt: local(hackathon.registrationClosesAt),
    startsAt: local(hackathon.startsAt),
    submissionDeadline: local(hackathon.submissionDeadline),
    endsAt: local(hackathon.endsAt),
    minTeamSize: String(hackathon.minTeamSize),
    maxTeamSize: String(hackathon.maxTeamSize),
    maxParticipants: String(hackathon.maxParticipants ?? ''),
  };
};

const validate = (values: FormValues) => {
  const [min, max] = [Number(values.minTeamSize), Number(values.maxTeamSize)];
  const required = (value: string, message: string) => (value.trim() ? undefined : message);
  const date = (value: string, previous: string, message: string) => (!value ? 'Choose a date and time' : previous && value < previous ? message : undefined);
  return {
    name: required(values.name, 'Give the hackathon a name'),
    summary: required(values.summary, 'Write one line for the catalog'),
    description: required(values.description, 'Describe what people will do'),
    location: values.format === 'ONLINE' ? undefined : required(values.location, 'Write the city or the building'),
    registrationOpensAt: date(values.registrationOpensAt, '', ''),
    registrationClosesAt: date(values.registrationClosesAt, values.registrationOpensAt, 'Registration closes before it opens'),
    startsAt: date(values.startsAt, values.registrationClosesAt, 'The event starts before registration closes'),
    submissionDeadline: date(values.submissionDeadline, values.startsAt, 'Projects are due before the event starts'),
    endsAt: date(values.endsAt, values.submissionDeadline, 'The event ends before projects are due'),
    minTeamSize: min >= 1 ? undefined : 'Write 1 or more',
    maxTeamSize: max >= min ? undefined : 'Write the same number or more',
    maxParticipants: values.maxParticipants === '' || Number(values.maxParticipants) > 0 ? undefined : 'Write a number or leave it empty',
  };
};

export function HackathonFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { managedHackathons, update } = useDemo();
  const existing = managedHackathons.find((hackathon) => hackathon.id === id);
  const { values, errors, set, submit } = useForm(existing ? toForm(existing) : emptyForm, validate);
  if (id && !existing) return <NotFoundPage what="hackathon" />;

  const published = existing?.status === 'PUBLISHED';
  const missing = validate(values);
  const closesAt = toIso(values.registrationClosesAt);
  const checks = [
    ['Name and description', !missing.name && !missing.summary && !missing.description],
    ['Place', !missing.location],
    ['Registration period', !missing.registrationOpensAt && !missing.registrationClosesAt],
    ['Event days and project deadline', !missing.startsAt && !missing.submissionDeadline && !missing.endsAt],
    ['Team size', !missing.minTeamSize && !missing.maxTeamSize],
  ] as const;

  const save = (status: ManagedHackathon['status']) => {
    const hackathon: ManagedHackathon = {
      ...values,
      id: existing?.id ?? `hackathon-${managedHackathons.length + 1}`,
      name: values.name.trim(),
      location: values.format === 'ONLINE' ? null : values.location.trim(),
      timeZone: 'Asia/Almaty',
      registrationOpensAt: toIso(values.registrationOpensAt),
      registrationClosesAt: toIso(values.registrationClosesAt),
      startsAt: toIso(values.startsAt),
      submissionDeadline: toIso(values.submissionDeadline),
      endsAt: toIso(values.endsAt),
      minTeamSize: Number(values.minTeamSize),
      maxTeamSize: Number(values.maxTeamSize),
      maxParticipants: values.maxParticipants ? Number(values.maxParticipants) : null,
      registeredCount: existing?.registeredCount ?? 0,
      organizer: 'Aigerim Sadykova',
      status,
    };
    update({ managedHackathons: existing ? managedHackathons.map((item) => (item.id === existing.id ? hackathon : item)) : [...managedHackathons, hackathon] });
    navigate('/organizer');
  };

  const dateField = (key: HackathonDate, label: string) => (
    <Field label={label} error={errors[key]}>
      {(control) => <input {...control} type="datetime-local" value={values[key]} onChange={(event) => set({ [key]: event.target.value })} />}
    </Field>
  );
  const numberField = (key: 'minTeamSize' | 'maxTeamSize' | 'maxParticipants', label: string, hint?: string) => (
    <Field label={label} hint={hint} error={errors[key]}>
      {(control) => (
        <input {...control} type="number" min="1" disabled={published && key !== 'maxParticipants'} value={values[key]} onChange={(event) => set({ [key]: event.target.value })} />
      )}
    </Field>
  );

  return (
    <div className="page">
      <PageHeader
        title={existing ? `Edit ${existing.name}` : 'Create a hackathon'}
        lead={published ? 'Changes are visible at once. Team size cannot change after publication.' : 'Save a draft at any point. Students see the event only after you publish it.'}
        back={{ to: '/organizer', label: 'Your hackathons' }}
      />

      <div className="split">
        <form className="stack stack-large" noValidate onSubmit={submit(() => save('PUBLISHED'))}>
          <section className="stack">
            <h2>About</h2>
            <Field label="Name" error={errors.name}>
              {(control) => <input {...control} maxLength={150} value={values.name} onChange={(event) => set({ name: event.target.value })} />}
            </Field>
            <Field label="One line for the catalog" error={errors.summary}>
              {(control) => <input {...control} maxLength={120} value={values.summary} onChange={(event) => set({ summary: event.target.value })} />}
            </Field>
            <Field label="Description" error={errors.description}>
              {(control) => <textarea {...control} maxLength={5000} value={values.description} onChange={(event) => set({ description: event.target.value })} />}
            </Field>
            <Field label="What teams submit">
              {(control) => <textarea {...control} maxLength={2000} value={values.submissionRequirements} onChange={(event) => set({ submissionRequirements: event.target.value })} />}
            </Field>
          </section>

          <section className="stack">
            <h2>Place</h2>
            <Choices legend="Format" options={formats} selected={[values.format]} onToggle={(format) => set({ format })} />
            {values.format !== 'ONLINE' && (
              <Field label="City or building" error={errors.location}>
                {(control) => <input {...control} maxLength={150} value={values.location} onChange={(event) => set({ location: event.target.value })} />}
              </Field>
            )}
          </section>

          <section className="stack">
            <div>
              <h2>Dates</h2>
              <p className="muted">Astana time, UTC+5</p>
            </div>
            <div className={styles.pair}>
              {dateField('registrationOpensAt', 'Registration opens')}
              {dateField('registrationClosesAt', 'Registration closes')}
              {dateField('startsAt', 'Event starts')}
              {dateField('submissionDeadline', 'Projects are due')}
              {dateField('endsAt', 'Event ends')}
            </div>
          </section>

          <section className="stack">
            <h2>People</h2>
            <div className={styles.pair}>
              {numberField('minTeamSize', 'Smallest team')}
              {numberField('maxTeamSize', 'Largest team')}
              {numberField('maxParticipants', 'Places in total', 'Leave empty for no limit')}
            </div>
          </section>

          <div className="row actions-full">
            <button className="button button-primary">{published ? 'Save changes' : 'Publish hackathon'}</button>
            {!published && (
              <button type="button" className="button" disabled={Boolean(missing.name || missing.minTeamSize || missing.maxTeamSize)} onClick={() => save('DRAFT')}>
                Save draft
              </button>
            )}
          </div>
        </form>

        <aside className={styles.aside}>
          <div className={styles.preview}>
            <h2>In the catalog</h2>
            <EventRow
              name={values.name || 'Hackathon name'}
              summary={values.summary || 'One line for the catalog'}
              format={values.format}
              location={values.format === 'ONLINE' ? null : values.location || null}
              minTeamSize={Number(values.minTeamSize)}
              maxTeamSize={Number(values.maxTeamSize)}
              startsAt={toIso(values.startsAt)}
              endsAt={toIso(values.endsAt)}
              timeZone="Asia/Almaty"
              status={<Status tone="active">{closesAt ? `Register by ${day(closesAt)}` : 'Registration date'}</Status>}
            />
          </div>
          <div className="stack stack-small">
            <h2>Before you publish</h2>
            <Checklist items={checks} />
          </div>
        </aside>
      </div>
    </div>
  );
}
