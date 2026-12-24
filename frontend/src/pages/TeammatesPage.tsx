import { useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';

import { Person } from '../components/Avatar';
import { Choices } from '../components/Choices';
import { Dialog } from '../components/Dialog';
import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { ScoreGrid, scoreOf } from '../components/ScoreGrid';
import { Status } from '../components/Status';
import { eventDays } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { candidates, currentUserId, teamAds } from '../data/examples';
import { roleLabels, roleOptions } from '../data/labels';
import { firstName, freePlaces, hackathonOf, isLed, leaderOf, relationTo } from '../data/teamRules';
import type { RoleCode, Team, TeamAd } from '../data/types';
import styles from './TeammatesPage.module.css';

const views = [
  ['people', 'People for my team'],
  ['teams', 'Teams looking for people'],
] as const;

const relations = {
  MEMBER: ['done', 'In your team'],
  TRIAL: ['done', 'In your Trial Sprint'],
  INVITED: ['waiting', 'Invited, no answer yet'],
  ASKED: ['active', 'Asks to join your team'],
} as const;

export function TeammatesPage() {
  const [params, setParams] = useSearchParams();
  const { team, sentInvitations } = useDemo();
  const view = params.get('show') === 'teams' ? 'teams' : 'people';

  const peopleLead = (current: Team) => {
    const places = freePlaces(current, sentInvitations);
    const free = places === 0 ? 'no free places' : places === 1 ? '1 free place' : `${places} free places`;
    const inviter = isLed(current) ? '' : ` Only ${firstName(leaderOf(current).name)}, the team leader, can invite.`;
    return `${current.name} has ${free} for ${hackathonOf(current).name}. Every recommendation shows its reasons.${inviter}`;
  };

  return (
    <div className="page">
      <PageHeader
        title="Find teammates"
        lead={
          view === 'teams'
            ? 'Teams that still have a free place, and the roles they need'
            : team
              ? peopleLead(team)
              : 'Recommendations compare people with a team, so you need a team first'
        }
      >
        <Link className="button" to="/team/new">
          Create a team
        </Link>
      </PageHeader>
      <Choices legend="What to show" hideLegend options={views} selected={[view]} onToggle={(show) => setParams(show === 'teams' ? { show } : {}, { replace: true })} />
      {view === 'teams' ? <Teams /> : team ? <People team={team} /> : null}
    </div>
  );
}

function People({ team }: { team: Team }) {
  const { sentInvitations, joinRequests } = useDemo();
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
            const relation = relationTo(candidate.id, team, sentInvitations, joinRequests);
            return (
              <li key={candidate.id}>
                <Link to={`/teammates/${candidate.id}`}>
                  <div className={styles.who}>
                    <Person name={candidate.name} role={candidate.role} size={72}>
                      {roleLabels[candidate.role]}
                      <br />
                      {candidate.skills.join(', ')}
                    </Person>
                    {relation && <Status tone={relations[relation][0]}>{relations[relation][1]}</Status>}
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
  const { teams } = useDemo();
  const [asking, setAsking] = useState<TeamAd | null>(null);
  return (
    <>
      <ul className={`stagger ${styles.teams}`}>
        {teamAds
          .filter(({ id }) => !teams.some((team) => team.id === id))
          .map((ad) => {
            const hackathon = hackathonOf(ad);
            const { days, month } = eventDays(hackathon);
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
                  {ad.members.map(({ id, name, role }) => (
                    <li key={id}>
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
                  <AskState ad={ad} onAsk={() => setAsking(ad)} />
                </div>
              </li>
            );
          })}
      </ul>
      {asking && <AskDialog ad={asking} onClose={() => setAsking(null)} />}
    </>
  );
}

/** What the participant can do about this team now. */
function AskState({ ad, onAsk }: { ad: TeamAd; onAsk: () => void }) {
  const { teams, registeredIds, receivedInvitations, sentRequests } = useDemo();
  const withLink = (text: string, label: string, tone: 'active' | 'waiting'): ReactNode => (
    <div className="row">
      <Status tone={tone}>{text}</Status>
      <Link className="text-link" to="/invitations">
        {label}
      </Link>
    </div>
  );
  const ownTeam = teams.find(({ hackathonId }) => hackathonId === ad.hackathonId);

  if (ownTeam) return <Status>You are already in {ownTeam.name} for this hackathon</Status>;
  if (receivedInvitations.some(({ team, status }) => team.id === ad.id && status === 'PENDING')) return withLink('This team invited you', 'See the invitation', 'active');
  if (sentRequests.some(({ teamId }) => teamId === ad.id)) return withLink(`You asked to join. ${firstName(leaderOf(ad).name)} will answer.`, 'See the request', 'waiting');
  if (!registeredIds.includes(ad.hackathonId)) {
    return (
      <Link className="button" to={`/hackathons/${ad.hackathonId}`}>
        Register for the event first
      </Link>
    );
  }
  return (
    <button type="button" className="button button-primary" onClick={onAsk}>
      Ask to join
    </button>
  );
}

function AskDialog({ ad, onClose }: { ad: TeamAd; onClose: () => void }) {
  const { profile, sentRequests, update } = useDemo();
  const openRoles = ad.openRoles.map(({ role }) => role);
  const [role, setRole] = useState(openRoles.find((item) => profile.roles.includes(item)) ?? openRoles[0]);
  const [message, setMessage] = useState('');
  return (
    <Dialog title={`Ask to join ${ad.name}`} onClose={onClose}>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          update({ sentRequests: [{ id: `request-${ad.id}`, teamId: ad.id, personId: currentUserId, role, message: message.trim(), status: 'PENDING' }, ...sentRequests] });
          onClose();
        }}
      >
        <Choices legend="Your role" options={openRoles.map((item) => [item, roleLabels[item]] as const)} selected={[role]} onToggle={setRole} />
        <Field label={`Message to ${firstName(leaderOf(ad).name)}, optional`} hint="What you would like to do in this team">
          {(control) => <textarea {...control} maxLength={500} value={message} onChange={(event) => setMessage(event.target.value)} />}
        </Field>
        <p className="muted small">{firstName(leaderOf(ad).name)} sees your profile and this message. If the answer is yes, you become a member of the team.</p>
        <div className="row actions-full">
          <button className="button button-primary">Send request</button>
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
}
