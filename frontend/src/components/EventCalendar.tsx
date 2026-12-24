import { dateKey, dateRange } from '../data/dates';
import type { Hackathon } from '../data/types';
import styles from './EventCalendar.module.css';

interface EventCalendarProps {
  hackathons: Hackathon[];
  registeredIds: string[];
  trialDays: string[];
  /** The hackathon to point out. */
  highlightedId: string | null;
}

/** Repeats the list as days, to compare it with your own plans. Hidden from screen readers: the list has the same dates. */
export function EventCalendar({ hackathons, registeredIds, trialDays, highlightedId }: EventCalendarProps) {
  const eventByDay = new Map(
    hackathons.flatMap((hackathon) => dateRange(dateKey(hackathon.startsAt), dateKey(hackathon.endsAt)).map((date) => [date, hackathon.id] as const)),
  );
  const months = [...new Set([...eventByDay.keys(), ...trialDays].map((date) => date.slice(0, 7)))].sort();

  const kindOf = (date: string) => {
    const id = eventByDay.get(date);
    if (id) return registeredIds.includes(id) ? styles.registered : styles.event;
    return trialDays.includes(date) ? styles.trial : undefined;
  };

  return (
    <div className={styles.calendar} aria-hidden="true">
      {months.map((month) => {
        const [year, number] = month.split('-').map(Number);
        const dates = dateRange(`${month}-01`, `${month}-${new Date(Date.UTC(year, number, 0)).getUTCDate()}`);
        const firstWeekday = (new Date(`${month}-01T00:00Z`).getUTCDay() + 6) % 7;
        return (
          <div key={month}>
            <h2>{new Date(`${month}-01T00:00Z`).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })}</h2>
            <div className={styles.days}>
              {dates.map((date, index) => (
                <span
                  key={date}
                  className={kindOf(date)}
                  data-highlighted={(highlightedId !== null && eventByDay.get(date) === highlightedId) || undefined}
                  style={index === 0 ? { gridColumnStart: firstWeekday + 1 } : undefined}
                >
                  {index + 1}
                </span>
              ))}
            </div>
          </div>
        );
      })}
      <ul className={styles.legend}>
        <li className={styles.event}>Hackathon</li>
        <li className={styles.registered}>You are registered</li>
        {trialDays.length > 0 && <li className={styles.trial}>Your Trial Sprint</li>}
      </ul>
    </div>
  );
}
