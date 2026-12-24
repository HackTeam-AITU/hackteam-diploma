import { Link, useNavigate } from 'react-router';

import { AuthLayout } from '../components/AuthLayout';
import { Field, useForm } from '../components/Field';
import { ParticipantBadge } from '../components/ParticipantBadge';

export function LoginPage() {
  const navigate = useNavigate();
  const { values, errors, set, submit } = useForm({ email: '', password: '' }, ({ email, password }) => ({
    email: email.trim() ? undefined : 'Write your email address',
    password: password ? undefined : 'Write your password',
  }));

  return (
    <AuthLayout
      title="Sign in"
      lead="Your team, invitations and tasks are where you left them."
      badge={<ParticipantBadge name="Taylor Kim" skills="Figma, user flows" role="Design" variant="amber" />}
    >
      <form className="stack" noValidate onSubmit={submit(() => navigate('/dashboard'))}>
        <Field label="Email" error={errors.email}>
          {(control) => <input {...control} type="email" autoComplete="email" value={values.email} onChange={(event) => set({ email: event.target.value })} />}
        </Field>
        <Field label="Password" error={errors.password}>
          {(control) => (
            <input {...control} type="password" autoComplete="current-password" value={values.password} onChange={(event) => set({ password: event.target.value })} />
          )}
        </Field>
        <button className="button button-primary">Sign in</button>
        <p className="muted small">
          New here? <Link className="text-link" to="/register">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
