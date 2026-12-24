import { Link } from 'react-router';

import { Icon } from '../components/Icon';
import { ParticipantBadge, type ParticipantBadgeProps } from '../components/ParticipantBadge';
import { ScoreGrid, scoreOf } from '../components/ScoreGrid';
import { eventDays } from '../data/dates';
import { candidates, hackathons } from '../data/examples';
import { formatLabels } from '../data/labels';
import styles from './HomePage.module.css';

const badges: ParticipantBadgeProps[] = [
  { name: 'Sam Rivera', skills: 'Node.js, PostgreSQL', role: 'Backend', variant: 'blue' },
  { name: 'Your name', skills: 'Your skills', role: 'Your role', variant: 'blank' },
  { name: 'Taylor Kim', skills: 'Figma, user flows', role: 'Design', variant: 'amber' },
];
const match = candidates[0];

export function HomePage() {
  return (
    <>
      <title>HackTeam</title>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={`stagger ${styles.intro}`}>
            <h1>Try your hackathon team before you join</h1>
            <p>Discover student hackathons, meet people with complementary skills, and test the fit in a short Trial Sprint.</p>
            <div className={styles.actions}>
              <a className="button button-primary" href="#events">
                Find a hackathon
              </a>
              <Link className="button" to="/register">
                Create your profile
              </Link>
            </div>
          </div>
          <div
            className={styles.rack}
            role="img"
            aria-label="Three hackathon badges on lanyards: Sam Rivera, backend; a blank badge for you; Taylor Kim, design"
          >
            {badges.map((badge) => (
              <ParticipantBadge key={badge.name} {...badge} />
            ))}
          </div>
        </div>
      </section>

      <section id="events" className={styles.discover}>
        <div className={styles.events}>
          <h2>Find your event</h2>
          <p>Explore hackathons that fit your interests and schedule.</p>
          <ul className="rows">
            {hackathons.slice(0, 3).map((hackathon) => {
              const { days, month } = eventDays(hackathon);
              return (
                <li key={hackathon.id} className="reveal">
                  <Link to={`/hackathons/${hackathon.id}`}>
                    <span className={styles.date}>
                      {days} <small>{month}</small>
                    </span>
                    <span className={styles.event}>
                      <strong>{hackathon.name}</strong>
                      <span className={styles.summary}>{hackathon.summary}</span>
                      <span>{formatLabels[hackathon.format]}</span>
                    </span>
                    <Icon name="arrow" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={styles.match}>
          <h2>Meet your teammates</h2>
          <p>Review skills, availability, and explained recommendations.</p>
          <div className={styles.score}>
            <ScoreGrid criteria={match.criteria} />
            <div>
              <div className={styles.total}>
                <strong>{scoreOf(match.criteria).score}</strong>
                <span>
                  of 100 points
                  <br />
                  with {match.name}
                </span>
              </div>
              <dl>
                {match.criteria.map(({ label, points, max }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      {points} of {max}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <p>Every point has a reason. The score is not a rating of the person.</p>
        </div>
      </section>

      <section className={styles.trial}>
        <div className={styles.trialInner}>
          <div className={styles.trialIntro}>
            <h2>Try, decide, build</h2>
            <p>Collaborate in a short Trial Sprint, then choose your team. Joining is always a separate decision.</p>
          </div>
          <ol>
            <li className="reveal">
              <span>3–4 Nov</span>
              <h3>Trial Sprint</h3>
              <p>Build and review one shared feature, about 2&nbsp;hours per person</p>
            </li>
            <li className="reveal">
              <span>5 Nov</span>
              <h3>Decide</h3>
              <p>Join the team or part ways</p>
            </li>
            <li className="reveal">
              <span>6–8 Nov</span>
              <h3>Campus Build Weekend</h3>
              <p>Build with the team you chose</p>
            </li>
          </ol>
        </div>
      </section>
    </>
  );
}
