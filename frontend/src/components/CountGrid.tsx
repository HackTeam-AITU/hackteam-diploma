import styles from './CountGrid.module.css';

interface CountGridProps {
  filled: number;
  total: number;
  /** What the squares count, for example "tasks done". */
  label: string;
  columns: number;
}

/** One square is one item: a place, a team or a task. */
export function CountGrid({ filled, total, label, columns }: CountGridProps) {
  return (
    <div className={styles.grid} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }} role="img" aria-label={`${filled} of ${total} ${label}`}>
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={index < filled ? styles.filled : undefined} style={{ animationDelay: `${index * 10}ms` }} />
      ))}
    </div>
  );
}
