import styles from './Checklist.module.css';
import { Icon } from './Icon';

export function Checklist({ items }: { items: readonly (readonly [label: string, ready: boolean])[] }) {
  return (
    <ul className={styles.checks}>
      {items.map(([label, ready]) => (
        <li key={label}>
          <span className={ready ? styles.ready : styles.missing}>{ready && <Icon name="check" size={18} />}</span>
          {label}
          <span className="visually-hidden">{ready ? 'ready' : 'missing'}</span>
        </li>
      ))}
    </ul>
  );
}
