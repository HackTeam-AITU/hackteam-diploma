import { useState } from 'react';
import { Link } from 'react-router';

import { Choices, Switch } from '../components/Choices';
import { EventCalendar } from '../components/EventCalendar';
import { EventRow } from '../components/EventRow';
import { Field } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { Status } from '../components/Status';
import { dateRange } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { hackathons } from '../data/examples';
import { isOpen, registrationStatus } from '../data/hackathonStatus';
import { formatLabels } from '../data/labels';
import type { EventFormat } from '../data/types';
import styles from './HackathonsPage.module.css';

type FormatFilter = EventFormat | 'ANY';

const formats = [['ANY', 'Any format'], ...Object.entries(formatLabels)] as [FormatFilter, string][];
const noFilters = { query: '', format: 'ANY' as FormatFilter, openOnly: false };

export function HackathonsPage() {
  const { registeredIds, team } = useDemo();
  const [filters, setFilters] = useState(noFilters);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const query = filters.query.trim().toLowerCase();
  const found = hackathons.filter(
    (hackathon) =>
      `${hackathon.name} ${hackathon.summary} ${hackathon.location ?? ''}`.toLowerCase().includes(query) &&
      (filters.format === 'ANY' || hackathon.format === filters.format) &&
      (!filters.openOnly || isOpen(hackathon)),
  );

  return (
    <div className="page">
      <PageHeader title="Explore hackathons" lead="Find an event that fits your interests, your schedule and the people you want to build with" />

      <div className={styles.layout}>
        <div>
          <form className={styles.filters} role="search" onSubmit={(event) => event.preventDefault()}>
            <Field label="Search">
              {(control) => (
                <input {...control} type="search" placeholder="Name, topic or city" value={filters.query} onChange={(event) => setFilters({ ...filters, query: event.target.value })} />
              )}
            </Field>
            <Choices legend="Format" options={formats} selected={[filters.format]} onToggle={(format) => setFilters({ ...filters, format })} />
            <Switch label="Only with open registration" checked={filters.openOnly} onChange={(openOnly) => setFilters({ ...filters, openOnly })} />
          </form>

          <p className={styles.count} role="status">
            {found.length === 1 ? '1 hackathon' : `${found.length} hackathons`}
          </p>

          {found.length > 0 ? (
            <ul className={`rows stagger ${styles.list}`}>
              {found.map((hackathon) => {
                const registered = registeredIds.includes(hackathon.id);
                return (
                  <li key={hackathon.id} onPointerEnter={() => setHighlightedId(hackathon.id)} onPointerLeave={() => setHighlightedId(null)}>
                    <Link to={`/hackathons/${hackathon.id}`} onFocus={() => setHighlightedId(hackathon.id)} onBlur={() => setHighlightedId(null)}>
                      <EventRow
                        {...hackathon}
                        status={<Status tone={registered ? 'done' : isOpen(hackathon) ? 'active' : 'quiet'}>{registrationStatus(hackathon, registered)}</Status>}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={`panel stack stack-small ${styles.empty}`}>
              <h2>No hackathons match these filters</h2>
              <p className="muted">Try another word or look at every format.</p>
              <div>
                <button type="button" className="button" onClick={() => setFilters(noFilters)}>
                  Clear filters
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className={styles.calendar}>
          <EventCalendar hackathons={found} registeredIds={registeredIds} trialDays={team?.trial ? dateRange(team.trial.from, team.trial.to) : []} highlightedId={highlightedId} />
        </aside>
      </div>
    </div>
  );
}
