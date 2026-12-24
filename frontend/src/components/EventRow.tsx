import type { ReactNode } from 'react';

import { eventDays } from '../data/dates';
import { formatLabels } from '../data/labels';
import type { ManagedHackathon } from '../data/types';
import styles from './EventRow.module.css';

type EventRowProps = Pick<ManagedHackathon, 'name' | 'summary' | 'format' | 'location' | 'minTeamSize' | 'maxTeamSize' | 'startsAt' | 'endsAt' | 'timeZone'> & {
  status: ReactNode;
};

/** One hackathon in the catalog. The organizer sees the same row as a preview. */
export function EventRow({ name, summary, format, location, minTeamSize, maxTeamSize, status, ...schedule }: EventRowProps) {
  const { days, month } = eventDays(schedule);
  return (
    <div className={styles.row}>
      <div className={styles.date}>
        {days} <small>{month}</small>
      </div>
      <div className={styles.text}>
        <strong>{name}</strong>
        <span>{summary}</span>
        <span className={styles.meta}>
          <span>
            {formatLabels[format]}
            {location && `, ${location}`}
          </span>
          <span>
            Teams of {minTeamSize}–{maxTeamSize}
          </span>
        </span>
      </div>
      <div className={styles.status}>{status}</div>
    </div>
  );
}
