import { Link } from 'react-router';

import { PageHeader } from '../components/PageHeader';
import { TaskBoard } from '../components/TaskBoard';
import { dayTime } from '../data/dates';
import { useTeam } from '../data/DemoContext';

export function TeamTasksPage() {
  const { team, hackathon, updateTeam } = useTeam();
  return (
    <div className="page">
      <PageHeader title="Tasks" lead={`${team.project ?? hackathon.name}, due ${dayTime(hackathon.submissionDeadline)}`} back={{ to: '/team', label: team.name }}>
        <Link className="button" to="/team/submission">
          Submit project
        </Link>
      </PageHeader>
      <TaskBoard tasks={team.tasks} people={team.members} defaultDue={`${hackathon.startsAt.slice(0, 10)}T18:00`} onChange={(tasks) => updateTeam({ tasks })} />
    </div>
  );
}
