import { Link, useNavigate, useSearchParams } from 'react-router';

import { Field, useForm } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { ParticipantBadge } from '../components/ParticipantBadge';
import { toneFor } from '../components/pixels';
import { TeamFields, validateTeam, type TeamValues } from '../components/TeamFields';
import { useDemo } from '../data/DemoContext';
import { hackathons } from '../data/examples';
import { roleLabels } from '../data/labels';
import { newTeam, ownMembership } from '../data/teamRules';
import styles from './CreateTeamPage.module.css';

const back = { to: '/teammates', label: 'Find teammates' };
const sizeOf = (hackathonId: string) => hackathons.find(({ id }) => id === hackathonId)?.maxTeamSize ?? 0;

export function CreateTeamPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { profile, registeredIds, teams, update } = useDemo();
  // One team per hackathon, so events where the person already has a team are not offered.
  const available = hackathons.filter(({ id }) => registeredIds.includes(id) && !teams.some(({ hackathonId }) => hackathonId === id));
  const requested = available.find(({ id }) => id === params.get('hackathon')) ?? available[0];
  const { values, errors, set, submit } = useForm<TeamValues & { hackathonId: string }>({ hackathonId: requested?.id ?? '', name: '', goal: '', openRoles: [] }, (team) => {
    const problems = validateTeam(team, sizeOf(team.hackathonId) - 1);
    return team.openRoles.length === 0 ? { ...problems, openRoles: 'Choose who you are looking for' } : problems;
  });

  if (available.length === 0) {
    return (
      <div className="page">
        <PageHeader
          title="Create a team"
          lead={`${teams.length > 0 ? 'You already have a team for every hackathon you registered for. ' : ''}Register for ${teams.length > 0 ? 'another' : 'a'} hackathon to start a new team.`}
          back={back}
        >
          <Link className="button button-primary" to="/hackathons">
            Explore hackathons
          </Link>
        </PageHeader>
      </div>
    );
  }

  const maxTeamSize = sizeOf(values.hackathonId);
  const role = profile.roles[0];

  const create = ({ hackathonId, name, goal, openRoles }: typeof values) => {
    const team = newTeam({
      id: `team-${hackathonId}`,
      hackathonId,
      name: name.trim(),
      goal: goal.trim(),
      members: [ownMembership(profile.fullName, role, true)],
      openRoles,
    });
    update({ teams: [...teams, team], teamId: team.id });
    navigate('/team');
  };

  return (
    <div className="page">
      <PageHeader title="Create a team" lead="Say what you want to build and who is missing. You become the team leader." back={back} />
      <div className="split">
        <form className="stack" noValidate onSubmit={submit(create)}>
          <Field label="Hackathon">
            {(control) => (
              <select {...control} value={values.hackathonId} onChange={(event) => set({ hackathonId: event.target.value })}>
                {available.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <TeamFields values={values} errors={errors} places={maxTeamSize - 1} maxTeamSize={maxTeamSize} set={set} />
          <div className="row actions-full">
            <button className="button button-primary">Create team</button>
          </div>
        </form>

        <aside className={styles.preview} aria-label="Team preview">
          <ParticipantBadge name={profile.fullName} skills="Team leader" role={roleLabels[role]} variant={toneFor(role)} />
          <ParticipantBadge
            name="Free place"
            skills={`${Math.max(values.openRoles.length, 1)} to fill`}
            role={values.openRoles.map((item) => roleLabels[item.role]).join(', ') || 'Any role'}
            variant="blank"
          />
        </aside>
      </div>
    </div>
  );
}
