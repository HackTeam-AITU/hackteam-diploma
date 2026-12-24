import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { Dialog } from '../components/Dialog';
import { Field } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { ParticipantBadge } from '../components/ParticipantBadge';
import { toneFor } from '../components/pixels';
import { ScoreGrid, scoreOf } from '../components/ScoreGrid';
import { WeekOverlap } from '../components/WeekGrid';
import { useDemo } from '../data/DemoContext';
import { candidates } from '../data/examples';
import { roleLabels, roleOptions } from '../data/labels';
import { firstName as firstNameOf, inviteObstacle, relationTo, withInvitation } from '../data/teamRules';
import type { Candidate, Team } from '../data/types';
import styles from './MatchPage.module.css';
import { NotFoundPage } from './NotFoundPage';

export function MatchPage() {
  const { id } = useParams();
  const { profile, team } = useDemo();
  const candidate = candidates.find((item) => item.id === id);
  if (!candidate) return <NotFoundPage what="person" />;

  const { score, outOf } = scoreOf(candidate.criteria);
  const firstName = firstNameOf(candidate.name);

  return (
    <div className="page">
      <PageHeader title={`You and ${candidate.name}`} lead={team ? `Why this person is recommended for ${team.name}` : 'What your profiles have in common'} back={{ to: '/teammates', label: 'All recommendations' }} />

      <div className={styles.layout}>
        <aside className={styles.person}>
          <div className={styles.badge}>
            <ParticipantBadge name={candidate.name} skills={candidate.skills.join(', ')} role={roleLabels[candidate.role]} variant={toneFor(candidate.role)} />
          </div>
          <dl className="facts">
            <div>
              <dt>Goal</dt>
              <dd>{candidate.goal}</dd>
            </div>
            <div>
              <dt>Finished projects</dt>
              <dd>{candidate.projects ?? 'Not stated'}</dd>
            </div>
          </dl>
          {team ? (
            <Actions candidate={candidate} team={team} />
          ) : (
            <Link className="button" to="/team/new">
              Create a team to invite {firstName}
            </Link>
          )}
        </aside>

        <div className="stack stack-large">
          <section className={`panel ${styles.score}`}>
            <h2 className="visually-hidden">Score</h2>
            <ScoreGrid criteria={candidate.criteria} />
            <div>
              <p className={styles.total}>
                <strong>{score}</strong> of {outOf} {outOf < 100 ? 'points we know' : 'points'}
              </p>
              <ul className={styles.criteria}>
                {candidate.criteria.map(({ label, points, max, reason }) => (
                  <li key={label}>
                    <div>
                      <h3>{label}</h3>
                      <span>{points === null ? 'Not known' : `${points} of ${max}`}</span>
                    </div>
                    <p className="muted small">{reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className={styles.week}>
            <div>
              <h2>When you are both free</h2>
              {candidate.week ? (
                <ul className={styles.legend}>
                  <li>Both of you</li>
                  <li>Only one of you</li>
                </ul>
              ) : (
                <p className="muted">{firstName} does not show exact hours. {candidate.criteria[1].reason}.</p>
              )}
            </div>
            {candidate.week && <WeekOverlap mine={profile.week} theirs={candidate.week} name={firstName} />}
          </section>

          <p className="muted small">
            The score adds up what both profiles say. It does not rate {firstName} and does not promise that the team will work well. A Trial Sprint is a safer way to find out.
          </p>
        </div>
      </div>
    </div>
  );
}

/** The leader decides whether to invite straight to the team or to try a Trial Sprint first. */
function Actions({ candidate, team }: { candidate: Candidate; team: Team }) {
  const { sentInvitations, joinRequests } = useDemo();
  const [inviting, setInviting] = useState(false);
  const relation = relationTo(candidate.id, team, sentInvitations, joinRequests);
  const firstName = firstNameOf(candidate.name);

  if (relation === 'MEMBER' || relation === 'TRIAL') {
    return (
      <Link className="button" to={relation === 'TRIAL' ? '/trial' : '/team'}>
        {relation === 'TRIAL' ? 'Open your Trial Sprint' : 'Open the team'}
      </Link>
    );
  }
  if (relation === 'INVITED') {
    return (
      <Link className="button" to="/invitations">
        See the invitation
      </Link>
    );
  }

  const obstacle = inviteObstacle(team, sentInvitations);
  return (
    <div className="stack stack-small">
      {relation === 'ASKED' && (
        <Link className="button button-primary" to="/invitations">
          Answer {firstName}&rsquo;s request
        </Link>
      )}
      {obstacle ? (
        <p className="muted small">{obstacle}</p>
      ) : (
        <>
          {relation === null && (
            <button type="button" className="button button-primary" onClick={() => setInviting(true)}>
              Invite to the team
            </button>
          )}
          <Link className="button" to={`/trial/new?with=${candidate.id}`}>
            Try a Trial Sprint first
          </Link>
          <p className="muted small">A Trial Sprint is optional: one small task together before anyone joins.</p>
        </>
      )}
      {inviting && <InviteDialog candidate={candidate} team={team} onClose={() => setInviting(false)} />}
    </div>
  );
}

function InviteDialog({ candidate, team, onClose }: { candidate: Candidate; team: Team; onClose: () => void }) {
  const { sentInvitations, update } = useDemo();
  const navigate = useNavigate();
  const [role, setRole] = useState(candidate.role);
  const [message, setMessage] = useState('');
  const firstName = firstNameOf(candidate.name);

  return (
    <Dialog title={`Invite ${firstName} to ${team.name}`} onClose={onClose}>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          update({ sentInvitations: withInvitation(sentInvitations, { kind: 'TEAM', team, person: candidate, role, message: message.trim(), expiresAt: '2026-11-05T18:00:00+05:00' }) });
          navigate('/invitations');
        }}
      >
        <Field label="Role in the team">
          {(control) => (
            <select {...control} value={role} onChange={(event) => setRole(event.target.value as typeof role)}>
              {roleOptions.map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label={`Message to ${firstName}, optional`}>
          {(control) => <textarea {...control} maxLength={500} value={message} onChange={(event) => setMessage(event.target.value)} />}
        </Field>
        <p className="muted small">If {firstName} accepts, {firstName} becomes a member right away. The place stays reserved until then.</p>
        <div className="row actions-full">
          <button className="button button-primary">Send invitation</button>
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
}
