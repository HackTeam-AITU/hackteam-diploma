import { useState } from 'react';
import { Link } from 'react-router';

import { Person } from '../components/Avatar';
import { Dialog } from '../components/Dialog';
import { useForm } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { TeamFields, validateTeam } from '../components/TeamFields';
import { useDemo, useTeam } from '../data/DemoContext';
import { roleLabels } from '../data/labels';
import { firstName, freePlaces, isLed, leaderOf, withLeader, withoutMember } from '../data/teamRules';
import type { TeamMember } from '../data/types';
import styles from './ManageTeamPage.module.css';

const back = { to: '/team', label: 'My team' };

export function ManageTeamPage() {
  const { team } = useTeam();
  if (!isLed(team)) {
    return (
      <div className="page">
        <PageHeader title={`Manage ${team.name}`} lead={`${firstName(leaderOf(team).name)} leads this team, so only ${firstName(leaderOf(team).name)} can change it.`} back={back} />
      </div>
    );
  }
  return (
    <div className="page">
      <PageHeader title={`Manage ${team.name}`} lead="Only you, the team leader, see this page" back={back} />
      <div className="split">
        <TeamForm />
        <Members />
      </div>
    </div>
  );
}

function TeamForm() {
  const { team, hackathon, updateTeam } = useTeam();
  const [saved, setSaved] = useState(false);
  const places = hackathon.maxTeamSize - team.members.length;
  const { values, errors, set, submit } = useForm({ name: team.name, goal: team.goal, openRoles: team.openRoles }, (valid) => validateTeam(valid, places));

  return (
    <form
      className="stack"
      noValidate
      onSubmit={submit(({ name, goal, openRoles }) => {
        updateTeam({ name: name.trim(), goal: goal.trim(), openRoles });
        setSaved(true);
      })}
    >
      <TeamFields
        values={values}
        errors={errors}
        places={places}
        maxTeamSize={hackathon.maxTeamSize}
        set={(patch) => {
          setSaved(false);
          set(patch);
        }}
      />
      <div className="row actions-full">
        <button className="button button-primary">Save changes</button>
        <p role="status" className="muted">
          {saved && 'Saved'}
        </p>
      </div>
    </form>
  );
}

function Members() {
  const { sentInvitations } = useDemo();
  const { team, hackathon, updateTeam } = useTeam();
  const [action, setAction] = useState<{ kind: 'REMOVE' | 'LEAD'; member: TeamMember } | null>(null);
  const places = freePlaces(team, sentInvitations);

  return (
    <section className="stack">
      <div>
        <h2>Members</h2>
        <p className="muted">
          {team.members.length} of up to {hackathon.maxTeamSize} people
        </p>
      </div>
      <ul className={styles.members}>
        {team.members.map((member) => (
          <li key={member.id}>
            <Person name={member.name} role={member.role}>
              {roleLabels[member.role]}, {member.leader ? 'team leader' : member.inTrial ? 'in the Trial Sprint' : 'member'}
            </Person>
            {!member.leader && (
              <div className="row">
                {!member.inTrial && (
                  <button type="button" className="button button-small" aria-label={`Make ${member.name} the leader`} onClick={() => setAction({ kind: 'LEAD', member })}>
                    Make leader
                  </button>
                )}
                <button type="button" className="button button-small button-danger" aria-label={`Remove ${member.name}`} onClick={() => setAction({ kind: 'REMOVE', member })}>
                  Remove
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {team.members.some(({ inTrial }) => inTrial) && <p className="muted small">People in the Trial Sprint can lead the team after they join it.</p>}
      {places > 0 && (
        <div>
          <Link className="button" to="/teammates">
            Invite people
          </Link>
        </div>
      )}
      {action && (
        <ConfirmDialog
          {...action}
          onClose={() => setAction(null)}
          onConfirm={() => {
            updateTeam(action.kind === 'LEAD' ? withLeader(team, action.member.id) : withoutMember(team, action.member.id));
            setAction(null);
          }}
        />
      )}
    </section>
  );
}

interface ConfirmDialogProps {
  kind: 'REMOVE' | 'LEAD';
  member: TeamMember;
  onConfirm: () => void;
  onClose: () => void;
}

function ConfirmDialog({ kind, member, onConfirm, onClose }: ConfirmDialogProps) {
  const { team, hackathon } = useTeam();
  const name = firstName(member.name);
  const belowMinimum = team.confirmed && team.members.length <= hackathon.minTeamSize;

  return (
    <Dialog title={kind === 'LEAD' ? `Make ${name} the leader?` : `Remove ${name} from ${team.name}?`} onClose={onClose}>
      <div className="stack">
        {kind === 'LEAD' ? (
          <p>You stay in the team. From now on only {name} can change it, invite people and answer requests.</p>
        ) : (
          <p>
            {name} loses access to the team, and unfinished tasks go to you.
            {belowMinimum && ` ${hackathon.name} needs at least ${hackathon.minTeamSize} people, so the team will no longer be confirmed.`}
          </p>
        )}
        <div className="row actions-full">
          <button type="button" className={`button ${kind === 'LEAD' ? 'button-primary' : 'button-danger'}`} onClick={onConfirm}>
            {kind === 'LEAD' ? 'Make leader' : `Remove ${name}`}
          </button>
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </Dialog>
  );
}
