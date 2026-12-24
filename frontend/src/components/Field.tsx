import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';

import styles from './Field.module.css';

interface ControlProps {
  id: string;
  className: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  children: (control: ControlProps) => ReactNode;
}

export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const message = error ?? hint;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children({
        id,
        className: styles.control,
        'aria-describedby': message ? `${id}-message` : undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {message && (
        <p id={`${id}-message`} className={error ? styles.error : styles.hint}>
          {message}
        </p>
      )}
    </div>
  );
}

type Errors<T> = Partial<Record<keyof T, string>>;

/** Shows errors after the first attempt to submit, then keeps them current while the person types. */
export function useForm<T extends object>(initial: T, validate: (values: T) => Errors<T>) {
  const [values, setValues] = useState(initial);
  const [attempts, setAttempts] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const errors: Errors<T> = attempts > 0 ? validate(values) : {};

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus();
  }, [attempts]);

  return {
    values,
    errors,
    set: (patch: Partial<T>) => setValues((current) => ({ ...current, ...patch })),
    submit: (onValid: (values: T) => void) => (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      form.current = event.currentTarget;
      setAttempts(attempts + 1);
      if (!Object.values(validate(values)).some(Boolean)) onValid(values);
    },
  };
}

export const isWebLink = (value: string) => /^https:\/\/[^\s/]+\.[^\s]+$/.test(value);
