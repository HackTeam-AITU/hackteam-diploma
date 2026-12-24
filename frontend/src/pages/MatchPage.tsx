import { Link, useParams } from 'react-router';

import { PageHeader } from '../components/PageHeader';
import { ParticipantBadge } from '../components/ParticipantBadge';
import { toneFor } from '../components/pixels';
import { ScoreGrid, scoreOf } from '../components/ScoreGrid';
import { WeekOverlap } from '../components/WeekGrid';
import { useDemo } from '../data/DemoContext';
import { candidates } from '../data/examples';
import { roleLabels } from '../data/labels';
import styles from './MatchPage.module.css';
import { NotFoundPage } from './NotFoundPage';

export function MatchPage() {
  const { id } = useParams();
  const { profile, sentInvitations } = useDemo();
  const candidate = candidates.find((item) => item.id === id);
  if (!candidate) return <NotFoundPage what="person" />;

  const { score, outOf } = scoreOf(candidate.criteria);
  const invitation = sentInvitations.find(({ to }) => to === candidate.name);
  const firstName = candidate.name.split(' ')[0];

  return (
    <div className="page">
      <PageHeader title={`You and ${candidate.name}`} lead="Why this person is recommended for Campus Builders" back={{ to: '/teammates', label: 'All recommendations' }} />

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
          {invitation ? (
            <Link className="button" to={invitation.status === 'ACCEPTED' ? '/trial' : '/invitations'}>
              {invitation.status === 'ACCEPTED' ? 'Open your Trial Sprint' : 'See the invitation'}
            </Link>
          ) : (
            <Link className="button button-primary" to={`/trial/new?with=${candidate.id}`}>
              Invite to a Trial Sprint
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
