import { useId } from 'react';

import styles from './Choices.module.css';

interface ChoicesProps<T extends string> {
  legend: string;
  hideLegend?: boolean;
  options: readonly (readonly [T, string])[];
  selected: readonly T[];
  /** Several answers instead of one. */
  multiple?: boolean;
  onToggle: (value: T) => void;
}

/** A group of native radio buttons or checkboxes drawn as chips. */
export function Choices<T extends string>({ legend, hideLegend = false, options, selected, multiple = false, onToggle }: ChoicesProps<T>) {
  const name = useId();
  return (
    <fieldset className={styles.choices}>
      <legend className={hideLegend ? 'visually-hidden' : undefined}>{legend}</legend>
      <div>
        {options.map(([value, label]) => (
          <label key={value}>
            <input type={multiple ? 'checkbox' : 'radio'} name={name} checked={selected.includes(value)} onChange={() => onToggle(value)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const toggled = <T,>(list: readonly T[], value: T) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

interface SwitchProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Switch({ label, hint, checked, onChange }: SwitchProps) {
  return (
    <label className={styles.switch}>
      <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>
        <strong>{label}</strong>
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
}
