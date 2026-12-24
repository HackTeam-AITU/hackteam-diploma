import { Link, useParams } from 'react-router';

import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { Status } from '../components/Status';
import { dateKey, dateRange, day, dayTime, eventDays } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { hackathons, initialRegisteredIds, teamAds } from '../data/examples';
import { isOpen, registrationStatus } from '../data/hackathonStatus';
import { formatLabels } from '../data/labels';
import styles from './HackathonPage.module.css';
import { NotFoundPage } from './NotFoundPage';

export function HackathonPage() {
  const { id } = useParams();
  const { registeredIds, sentRequests, teams, update } = useDemo();
  const hackathon = hackathons.find((item) => item.id === id);
  if (!hackathon) return <NotFoundPage what="hackathon" />;

  const registered = registeredIds.includes(hackathon.id);
  const ownTeam = teams.find(({ hackathonId }) => hackathonId === hackathon.id);
  const { days, month } = eventDays(hackathon);
  const closes = dateKey(hackathon.registrationClosesAt);
  const [starts, ends] = [dateKey(hackathon.startsAt), dateKey(hackathon.endsAt)];
  const lookingTeams = teamAds.filter((ad) => ad.hackathonId === hackathon.id);
  const withdraw = () =>
    update({
      registeredIds: registeredIds.filter((item) => item !== hackathon.id),
      sentRequests: sentRequests.filter(({ teamId }) => !lookingTeams.some((ad) => ad.id === teamId)),
    });

  return (
    <div className="page">
      <PageHeader title={hackathon.name} lead={hackathon.summary} back={{ to: '/hackathons', label: 'All hackathons' }} />

      <div className="split">
        <div className="stack stack-large">
          <section>
            <h2 className="visually-hidden">Schedule</h2>
            <ol className={styles.days}>
              {dateRange(closes, ends).map((date, index) => {
                const kind = date === closes ? 'closes' : date >= starts ? 'event' : 'trial';
                return (
                  <li key={date} data-kind={kind} style={{ animationDelay: `${index * 45}ms` }}>
                    <strong>{Number(date.slice(8))}</strong>
                    <span>{new Date(`${date}T00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' })}</span>
                  </li>
                );
              })}
            </ol>
            <ul className={styles.legend}>
              <li data-kind="closes">
                <strong>Registration closes</strong> {dayTime(hackathon.registrationClosesAt)}
              </li>
              <li data-kind="trial">
                <strong>Time for a Trial Sprint</strong> Optional, before the start
              </li>
              <li data-kind="event">
                <strong>Hackathon</strong> Projects are due {dayTime(hackathon.submissionDeadline)}
              </li>
            </ul>
          </section>

          <section className={styles.text}>
            <h2>What you will do</h2>
            <p>{hackathon.description}</p>
          </section>

          <section className={styles.text}>
            <h2>What to submit</h2>
            <p>{hackathon.submissionRequirements} Every team member confirms that they took part.</p>
          </section>
        </div>

        <aside className="panel stack">
          <div className={styles.when}>
            {days} <small>{month} 2026</small>
          </div>
          <Status tone={registered ? 'done' : isOpen(hackathon) ? 'active' : 'quiet'}>{registrationStatus(hackathon, registered)}</Status>
          <dl className="facts">
            <div>
              <dt>Format</dt>
              <dd>{formatLabels[hackathon.format]}</dd>
            </div>
            {hackathon.location && (
              <div>
                <dt>Place</dt>
                <dd>{hackathon.location}</dd>
              </div>
            )}
            <div>
              <dt>Team size</dt>
              <dd>
                {hackathon.minTeamSize}–{hackathon.maxTeamSize} people
              </dd>
            </div>
            <div>
              <dt>Registered</dt>
              <dd>
                {hackathon.registeredCount + Number(registered) - Number(initialRegisteredIds.includes(hackathon.id))}
                {hackathon.maxParticipants && ` of ${hackathon.maxParticipants}`}
              </dd>
            </div>
            <div>
              <dt>Organizer</dt>
              <dd>{hackathon.organizer}</dd>
            </div>
          </dl>

          {registered && ownTeam && (
            <Link className="button button-primary" to="/team" onClick={() => update({ teamId: ownTeam.id })}>
              Open my team
            </Link>
          )}
          {registered && !ownTeam && (
            <>
              <Link className="button button-primary" to="/teammates?show=teams">
                Find a team
              </Link>
              <Link className="button" to={`/team/new?hackathon=${hackathon.id}`}>
                Create a team
              </Link>
              <button type="button" className="button" onClick={withdraw}>
                Withdraw
              </button>
            </>
          )}
          {!registered && isOpen(hackathon) && (
            <button type="button" className="button button-primary" onClick={() => update({ registeredIds: [...registeredIds, hackathon.id] })}>
              Register
            </button>
          )}
          <p className="muted small">
            {registered ? 'You choose your team. A recommendation never adds you to one.' : `You can register alone and look for a team until ${day(hackathon.startsAt)}.`}
          </p>
          {lookingTeams.length > 0 && (
            <Link className={styles.teams} to="/teammates?show=teams">
              {lookingTeams.length === 1 ? '1 team is' : `${lookingTeams.length} teams are`} looking for people
              <Icon name="arrow" />
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
