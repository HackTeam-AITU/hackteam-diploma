import { useRef, useState, type KeyboardEvent } from 'react';

import type { Week } from '../data/types';
import styles from './WeekGrid.module.css';

const FIRST_HOUR = 8;
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hourLabel = (index: number) => `${index + FIRST_HOUR}:00`;
const hourIndexes = (week: Week) => [...week[0]].map((_, index) => index);

export const countHours = (week: Week) => week.join('').replaceAll('0', '').length;

/** Neighbouring hours with the same mark are drawn as one block. */
const joined = (marks: string, hour: number) => [marks[hour - 1] === marks[hour] && styles.above, marks[hour + 1] === marks[hour] && styles.below].filter(Boolean).join(' ');

/** "18–21" for the hour that starts a block. */
function blockTime(marks: string, hour: number) {
  if (marks[hour - 1] === marks[hour]) return null;
  let end = hour;
  while (marks[end] === marks[hour]) end += 1;
  return (
    <small>
      {hour + FIRST_HOUR}–{end + FIRST_HOUR}
    </small>
  );
}

export function WeekPicker({ week, onChange }: { week: Week; onChange: (week: Week) => void }) {
  const [active, setActive] = useState({ day: 0, hour: 10 });
  const painting = useRef<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  // A fast mouse can cross several hours before the next render, so painting starts from the latest week.
  const latest = useRef(week);
  latest.current = week;
  const paint = (day: number, hour: number, value: string) => {
    latest.current = latest.current.map((row, index) => (index === day ? row.slice(0, hour) + value + row.slice(hour + 1) : row));
    onChange(latest.current);
  };

  const move = (event: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!step) return;
    event.preventDefault();
    const day = Math.min(6, Math.max(0, active.day + step[0]));
    const hour = Math.min(week[0].length - 1, Math.max(0, active.hour + step[1]));
    setActive({ day, hour });
    grid.current?.querySelector<HTMLElement>(`[data-cell="${day}-${hour}"]`)?.focus();
  };

  return (
    <div
      ref={grid}
      className={`${styles.grid} ${styles.picker}`}
      role="group"
      aria-label="Hours you are free. Arrow keys move, Space selects."
      onKeyDown={move}
      onPointerUp={() => (painting.current = null)}
      onPointerLeave={() => (painting.current = null)}
    >
      <Header />
      {hourIndexes(week).map((hour) => (
        <div key={hour} className={styles.hour}>
          <span aria-hidden="true">{hourLabel(hour)}</span>
          {days.map((label, day) => {
            const free = week[day][hour] === '1';
            return (
              <button
                key={label}
                type="button"
                className={free ? joined(week[day], hour) : undefined}
                data-cell={`${day}-${hour}`}
                aria-pressed={free}
                aria-label={`${label} ${hourLabel(hour)}`}
                tabIndex={active.day === day && active.hour === hour ? 0 : -1}
                onFocus={() => setActive({ day, hour })}
                onClick={(event) => event.detail === 0 && paint(day, hour, free ? '0' : '1')}
                onPointerDown={(event) => {
                  // A finger scrolls the page, so only a mouse paints several hours at once.
                  if (event.pointerType === 'mouse') painting.current = free ? '0' : '1';
                  paint(day, hour, free ? '0' : '1');
                }}
                onPointerEnter={() => painting.current && paint(day, hour, painting.current)}
              >
                {free && blockTime(week[day], hour)}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Two weeks on one grid: hours both people are free, and hours only one of them is. */
export function WeekOverlap({ mine, theirs, name }: { mine: Week; theirs: Week; name: string }) {
  /** How many of the two are free: 0, 1 or 2. */
  const marks = mine.map((row, day) => [...row].map((cell, hour) => Number(cell) + Number(theirs[day][hour])).join(''));
  return (
    <div className={styles.grid} role="img" aria-label={`You and ${name} share ${marks.join('').split('2').length - 1} free hours a week`}>
      <Header />
      {hourIndexes(mine)
        .filter((hour) => marks.some((row) => row[hour] !== '0'))
        .map((hour) => (
          <div key={hour} className={styles.hour}>
            <span>{hourLabel(hour)}</span>
            {days.map((label, day) => {
              const mark = marks[day][hour];
              if (mark === '0') return <i key={label} />;
              return (
                <i key={label} className={`${mark === '2' ? styles.both : styles.one} ${joined(marks[day], hour)}`}>
                  {mark === '2' && blockTime(marks[day], hour)}
                </i>
              );
            })}
          </div>
        ))}
    </div>
  );
}

function Header() {
  return (
    <div className={styles.hour} aria-hidden="true">
      <span />
      {days.map((day) => (
        <b key={day}>{day}</b>
      ))}
    </div>
  );
}
