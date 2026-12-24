import { Link, useNavigate } from 'react-router';

import { AuthLayout } from '../components/AuthLayout';
import { Field, useForm } from '../components/Field';
import { ParticipantBadge } from '../components/ParticipantBadge';
import { useDemo } from '../data/DemoContext';

const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value);

export function RegisterPage() {
  const navigate = useNavigate();
  const { profile, update } = useDemo();
  const { values, errors, set, submit } = useForm({ fullName: '', email: '', password: '' }, ({ fullName, email, password }) => ({
    fullName: fullName.trim() ? undefined : 'Write the name your teammates will see',
    email: isEmail(email) ? undefined : 'Write an email address like alex@example.com',
    password: password.length >= 8 ? undefined : 'Use at least 8 characters',
  }));
  const name = values.fullName.trim();

  return (
    <AuthLayout
      title="Create your account"
      lead="Start with your name. Skills and free hours come next."
      badge={<ParticipantBadge name={name || 'Your name'} skills="Your skills" role="Your role" variant={name ? 'blue' : 'blank'} />}
    >
      <form
        className="stack"
        noValidate
        onSubmit={submit(() => {
          update({ profile: { ...profile, fullName: name } });
          navigate('/profile');
        })}
      >
        <Field label="Full name" error={errors.fullName}>
          {(control) => <input {...control} autoComplete="name" maxLength={100} value={values.fullName} onChange={(event) => set({ fullName: event.target.value })} />}
        </Field>
        <Field label="Email" error={errors.email}>
          {(control) => <input {...control} type="email" autoComplete="email" maxLength={254} value={values.email} onChange={(event) => set({ email: event.target.value })} />}
        </Field>
        <Field label="Password" hint="At least 8 characters" error={errors.password}>
          {(control) => (
            <input {...control} type="password" autoComplete="new-password" value={values.password} onChange={(event) => set({ password: event.target.value })} />
          )}
        </Field>
        <button className="button button-primary">Create account</button>
        <p className="muted small">
          Already have an account? <Link className="text-link" to="/login">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
