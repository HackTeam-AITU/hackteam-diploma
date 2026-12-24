import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { Person } from '../components/Avatar';
import { Choices } from '../components/Choices';
import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { ScoreGrid, scoreOf } from '../components/ScoreGrid';
import { Status } from '../components/Status';
import { eventDays } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { candidates, hackathons, team, teamAds } from '../data/examples';
import { roleLabels, roleOptions } from '../data/labels';
import type { RoleCode } from '../data/types';
import styles from './TeammatesPage.module.css';

const views = [
  ['people', 'People for my team'],
  ['teams', 'Teams looking for people'],
] as const;

export function TeammatesPage() {
  const [params, setParams] = useSearchParams();
  const view = params.get('show') === 'teams' ? 'teams' : 'people';

  return (
    <div className="page">
      <PageHeader
        title="Find teammates"
        lead={
          view === 'people'
            ? `${team.name} has 1 free place for Campus Build Weekend. Every recommendation shows its reasons.`
            : 'Teams that still have a free place, and the roles they need'
        }
      >
        <Link className="button" to="/team/new">
          Create a team
        </Link>
      </PageHeader>
      <Choices legend="What to show" hideLegend options={views} selected={[view]} onToggle={(show) => setParams(show === 'teams' ? { show } : {}, { replace: true })} />
      {view === 'people' ? <People /> : <Teams />}
    </div>
  );
}

function People() {
  const { sentInvitations } = useDemo();
  const [role, setRole] = useState<RoleCode | ''>('');
  const [skill, setSkill] = useState('');
  const found = candidates.filter(
    (candidate) => (!role || candidate.role === role) && candidate.skills.join(' ').toLowerCase().includes(skill.trim().toLowerCase()),
  );

  return (
    <>
      <div className={styles.filters}>
        <Field label="Role">
          {(control) => (
            <select {...control} value={role} onChange={(event) => setRole(event.target.value as RoleCode | '')}>
              <option value="">Any role</option>
              {roleOptions.map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Skill">{(control) => <input {...control} type="search" placeholder="Python" value={skill} onChange={(event) => setSkill(event.target.value)} />}</Field>
      </div>

      <p className="visually-hidden" role="status">
        {found.length} people found
      </p>

      {found.length > 0 ? (
        <ul className={`rows stagger ${styles.people}`}>
          {found.map((candidate) => {
            const { score, outOf } = scoreOf(candidate.criteria);
            const invitation = sentInvitations.find(({ to }) => to === candidate.name);
            return (
              <li key={candidate.id}>
                <Link to={`/teammates/${candidate.id}`}>
                  <div className={styles.who}>
                    <Person name={candidate.name} role={candidate.role} size={72}>
                      {roleLabels[candidate.role]}
                      <br />
                      {candidate.skills.join(', ')}
                    </Person>
                    {invitation && (
                      <Status tone={invitation.status === 'ACCEPTED' ? 'done' : 'waiting'}>
                        {invitation.status === 'ACCEPTED' ? 'In your Trial Sprint' : 'Invited, no answer yet'}
                      </Status>
                    )}
                  </div>
                  <ul className={styles.reasons}>
                    {candidate.criteria.slice(0, 3).map(({ label, reason }) => (
                      <li key={label}>{reason}</li>
                    ))}
                  </ul>
                  <div className={styles.score}>
                    <ScoreGrid criteria={candidate.criteria} compact />
                    <div>
                      <strong>{score}</strong>
                      <span>of {outOf}</span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={`panel stack stack-small ${styles.empty}`}>
          <h2>Nobody matches these filters</h2>
          <p className="muted">Try another role or skill. New people appear when they register for the hackathon.</p>
          <div>
            <button
              type="button"
              className="button"
              onClick={() => {
                setRole('');
                setSkill('');
              }}
            >
              Clear filters
            </button>
          </div>
        </div>
      )}
      <p className={`muted small ${styles.note}`}>
        One square is one point, 100 in total. Dashed squares are points we do not know because the profile has no data. They are not counted as zero. The score is not a rating of the
        person.
      </p>
    </>
  );
}

function Teams() {
  const { askedTeamIds, registeredIds, update } = useDemo();
  return (
    <ul className={`stagger ${styles.teams}`}>
      {teamAds.map((ad) => {
        const hackathon = hackathons.find(({ id }) => id === ad.hackathonId)!;
        const { days, month } = eventDays(hackathon);
        const registered = registeredIds.includes(hackathon.id);
        return (
          <li key={ad.id} className={styles.team}>
            <div>
              <h2>{ad.name}</h2>
              <p className={styles.goal}>{ad.goal}</p>
              <Link className={styles.event} to={`/hackathons/${hackathon.id}`}>
                {hackathon.name}, {days} {month}
                <Icon name="arrow" size={18} />
              </Link>
            </div>
            <ul className={styles.places}>
              {ad.members.map(({ name, role }) => (
                <li key={name}>
                  <Person name={name} role={role}>
                    {roleLabels[role]}
                  </Person>
                </li>
              ))}
              {ad.openRoles.map(({ role, skills }) => (
                <li key={role} className={styles.open}>
                  <Person name="" role="FRONTEND">
                    <b>{roleLabels[role]} needed</b>
                    <br />
                    {skills.join(', ')}
                  </Person>
                </li>
              ))}
            </ul>
            <div className={styles.ask}>
              {askedTeamIds.includes(ad.id) ? (
                <Status tone="waiting">You asked to join. The team leader will answer.</Status>
              ) : registered ? (
                <button type="button" className="button button-primary" onClick={() => update({ askedTeamIds: [...askedTeamIds, ad.id] })}>
                  Ask to join
                </button>
              ) : (
                <Link className="button" to={`/hackathons/${hackathon.id}`}>
                  Register for the event first
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
