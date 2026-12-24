import type { ManagedHackathon } from './types';

type Schedule = Pick<ManagedHackathon, 'startsAt' | 'endsAt' | 'timeZone'>;

const format = (iso: string, timeZone: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone, ...options }).format(new Date(iso));

/** "8 Nov" with a space that does not break across lines */
export const day = (iso: string, timeZone = 'Asia/Almaty') => format(iso, timeZone, { day: 'numeric', month: 'short' }).replace(' ', '\u00a0');

/** "8 Nov, 18:00" */
export const dayTime = (iso: string, timeZone = 'Asia/Almaty') =>
  `${day(iso, timeZone)}, ${format(iso, timeZone, { hour: '2-digit', minute: '2-digit' })}`;

/** The event days split for large dates: "6–8" and "Nov". A draft without dates gets a dash. */
export function eventDays({ startsAt, endsAt, timeZone }: Schedule) {
  if (!startsAt || !endsAt) return { days: '–', month: 'Dates' };
  const [from, to] = [startsAt, endsAt].map((iso) => format(iso, timeZone, { day: 'numeric' }));
  const [fromMonth, toMonth] = [startsAt, endsAt].map((iso) => format(iso, timeZone, { month: 'short' }));
  return {
    days: from === to ? from : `${from}–${to}`,
    month: fromMonth === toMonth ? fromMonth : `${fromMonth}–${toMonth}`,
  };
}

/** "2026-11-08" in the given time zone. */
export const dateKey = (iso: string, timeZone = 'Asia/Almaty') =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));

/** Every date from `from` to `to`, both included, as "2026-11-08". */
export function dateRange(from: string, to: string) {
  const dates: string[] = [];
  for (const date = new Date(`${from}T00:00Z`); date <= new Date(`${to}T00:00Z`); date.setUTCDate(date.getUTCDate() + 1)) {
    dates.push(date.toISOString().slice(0, 10));
  }
  return dates;
}
