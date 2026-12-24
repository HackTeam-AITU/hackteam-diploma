import { useState } from 'react';
import { Link } from 'react-router';

import { Avatar } from '../components/Avatar';
import { Choices } from '../components/Choices';
import { CountGrid } from '../components/CountGrid';
import { Dialog } from '../components/Dialog';
import { PageHeader } from '../components/PageHeader';
import { ParticipantBadge } from '../components/ParticipantBadge';
import { toneFor } from '../components/pixels';
import { Status } from '../components/Status';
import { day, dayTime } from '../data/dates';
import { useDemo, useTeam } from '../data/DemoContext';
import { candidates, currentUserId } from '../data/examples';
import { roleLabels } from '../data/labels';
import { firstName, hackathonOf, inTrialSprint, isLed, leaderOf, nameList } from '../data/teamRules';
import type { Team } from '../data/types';
import styles from './TeamPage.module.css';

export function TeamPage() {
  const { teams, joinRequests, update } = useDemo();
  const { team, hackathon } = useTeam();
  const [leaving, setLeaving] = useState(false);
  const { members, openRoles, confirmed } = team;
  const led = isLed(team);
  const asking = joinRequests.filter(({ teamId, status }) => led && teamId === team.id && status === 'PENDING').map(({ personId }) => candidates.find(({ id }) => id === personId)!);

  return (
    <div className="page">
      <PageHeader title={team.name} lead={`${hackathon.name}, ${confirmed ? 'confirmed team' : 'the team is still forming'}`}>
        {confirmed && (
          <>
            <Link className="button button-primary" to="/team/tasks">
              Open tasks
            </Link>
            <Link className="button" to="/team/submission">
              {team.submission ? 'See the submission' : 'Submit project'}
            </Link>
          </>
        )}
        {!confirmed && led && members.length < hackathon.maxTeamSize && (
          <Link className="button button-primary" to="/teammates">
            Find people
          </Link>
        )}
        {led && (
          <Link className="button" to="/team/manage">
            Manage team
          </Link>
        )}
      </PageHeader>

      {teams.length > 1 && (
        <div className={styles.switch}>
          <Choices legend="Your teams" hideLegend options={teams.map(({ id, name }) => [id, name] as const)} selected={[team.id]} onToggle={(teamId) => update({ teamId })} />
        </div>
      )}

      <ul key={team.id} className={styles.rack}>
        {members.map(({ id, name, role, leader, inTrial }) => (
          <li key={id}>
            <ParticipantBadge name={name} role={roleLabels[role]} skills={leader ? 'Team leader' : inTrial ? 'In the Trial Sprint' : 'Member'} variant={toneFor(role)} />
          </li>
        ))}
        {members.length < hackathon.maxTeamSize && (
          <li>
            <ParticipantBadge name="Free place" role={openRoles.map(({ role }) => roleLabels[role]).join(' or ') || 'Any role'} skills={`Up to ${hackathon.maxTeamSize} people`} variant="blank" />
          </li>
        )}
      </ul>

      {asking.length > 0 && (
        <aside className={`panel ${styles.requests}`}>
          <div className="row">
            {asking.map(({ id, name, role }) => (
              <Avatar key={id} name={name} role={role} />
            ))}
            <p>
              <strong>
                {nameList(asking)} {asking.length === 1 ? 'asks' : 'ask'} to join
              </strong>
            </p>
          </div>
          <Link className="button" to="/invitations">
            Read and answer
          </Link>
        </aside>
      )}

      <div className={styles.details}>{confirmed ? <Confirmed team={team} /> : inTrialSprint(team) ? <InTrial team={team} /> : <Forming team={team} />}</div>

      <div className={styles.leave}>
        <button type="button" className="button button-danger" onClick={() => setLeaving(true)}>
          {members.some(({ id, inTrial }) => id !== currentUserId && !inTrial) ? 'Leave the team' : 'Disband the team'}
        </button>
      </div>
      {leaving && <LeaveDialog team={team} onClose={() => setLeaving(false)} />}
    </div>
  );
}

function Confirmed({ team }: { team: Team }) {
  const done = team.tasks.filter(({ status }) => status === 'DONE').length;
  return (
    <>
      <section>
        <h2>{team.project ?? 'Your project'}</h2>
        {team.goal && <p>{team.goal}</p>}
        {team.tasks.length > 0 && (
          <div className={styles.tasks}>
            <CountGrid filled={done} total={team.tasks.length} label="tasks done" columns={4} />
            <p>
              <strong>
                {done} of {team.tasks.length}
              </strong>
              tasks done
            </p>
          </div>
        )}
      </section>
      <Contacts team={team} />
      <section>
        <h2>{team.agreement.length > 0 ? 'How you agreed to work' : 'Deadline'}</h2>
        <ul className={styles.agreement}>
          {team.agreement.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
          <li>Project is due {dayTime(hackathonOf(team).submissionDeadline)}</li>
        </ul>
      </section>
    </>
  );
}

function InTrial({ team }: { team: Team }) {
  const trial = team.trial!;
  return (
    <>
      <section>
        <h2>What happens next</h2>
        <p>
          The Trial Sprint ends on {day(trial.to)}. On {day(trial.decisionOn)} each person decides whether to join. The team is confirmed when at least {hackathonOf(team).minTeamSize} people join.
        </p>
        <Link className="button" to="/trial">
          Open the Trial Sprint
        </Link>
      </section>
      <TeamSize team={team} />
      <section>
        <h2>Answers</h2>
        <ul className={styles.answers}>
          {team.members
            .filter(({ id }) => id !== currentUserId)
            .map(({ id, name, inTrial }) => (
              <li key={id}>
                {name} <Status tone="done">{inTrial ? 'Wants to continue' : 'Member'}</Status>
              </li>
            ))}
          <li>
            You <Status tone={trial.decision ? 'quiet' : 'waiting'}>{trial.decision ? 'Decided to part ways' : 'Not decided'}</Status>
          </li>
        </ul>
        {!trial.decision && (
          <Link className="text-link" to="/trial/review">
            Decide now
          </Link>
        )}
      </section>
    </>
  );
}

function Forming({ team }: { team: Team }) {
  const missing = hackathonOf(team).minTeamSize - team.members.length;
  return (
    <>
      <section>
        <h2>What happens next</h2>
        <p>
          The team needs {missing} more {missing === 1 ? 'person' : 'people'}. Then it is confirmed, and the tasks and the project submission open.
        </p>
      </section>
      <TeamSize team={team} />
      <Contacts team={team} />
    </>
  );
}

function TeamSize({ team }: { team: Team }) {
  const { name, minTeamSize, maxTeamSize, startsAt } = hackathonOf(team);
  return (
    <section>
      <h2>Team size</h2>
      <p>
        {name} accepts teams of {minTeamSize}–{maxTeamSize}. You can change the team until {dayTime(startsAt)}.
      </p>
    </section>
  );
}

function Contacts({ team }: { team: Team }) {
  return (
    <section>
      <h2>Contacts</h2>
      <dl className="facts">
        {team.members.map(({ id, name, email }) => (
          <div key={id}>
            <dt>{name}</dt>
            <dd>
              <a className="row-link" href={`mailto:${email}`}>{email}</a>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** A leader passes leadership on before leaving. If nobody else has joined, the team is disbanded. */
function LeaveDialog({ team, onClose }: { team: Team; onClose: () => void }) {
  const { teams, sentInvitations, receivedInvitations, joinRequests, update } = useDemo();
  const others = team.members.filter(({ id }) => id !== currentUserId);
  const joined = others.filter(({ inTrial }) => !inTrial);
  const led = isLed(team);
  const [nextLeaderId, setNextLeaderId] = useState(joined[0]?.id);

  const leave = () => {
    update({
      teams: teams.filter(({ id }) => id !== team.id),
      sentInvitations: sentInvitations.filter(({ teamId }) => teamId !== team.id),
      receivedInvitations: receivedInvitations.filter((invitation) => invitation.team.id !== team.id),
      joinRequests: joinRequests.filter(({ teamId }) => teamId !== team.id),
    });
    onClose();
  };

  if (joined.length === 0) {
    return (
      <Dialog title={`Disband ${team.name}?`} onClose={onClose}>
        <div className="stack">
          <p>
            {others.length > 0 ? `Nobody has joined yet, so the team and its Trial Sprint with ${nameList(others)} end.` : 'You are the only member, so the team ends.'} Your invitations are
            cancelled, and you stay registered for {hackathonOf(team).name}.
          </p>
          <div className="row actions-full">
            <button type="button" className="button button-danger" onClick={leave}>
              Disband the team
            </button>
            <button type="button" className="button" onClick={onClose}>
              Keep the team
            </button>
          </div>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title={`Leave ${team.name}?`} onClose={onClose}>
      <div className="stack">
        {led && <Choices legend="Who leads the team after you?" options={joined.map(({ id, name }) => [id, name] as const)} selected={[nextLeaderId]} onToggle={setNextLeaderId} />}
        <p>
          Your place becomes free, and your unfinished tasks go to {firstName(others.find(({ id }) => id === (led ? nextLeaderId : leaderOf(team).id))!.name)}. You stay registered for{' '}
          {hackathonOf(team).name}.
        </p>
        <div className="row actions-full">
          <button type="button" className="button button-danger" onClick={leave}>
            {led ? 'Pass leadership and leave' : 'Leave the team'}
          </button>
          <button type="button" className="button" onClick={onClose}>
            Stay
          </button>
        </div>
      </div>
    </Dialog>
  );
}
