import { Link } from 'react-router';

import { PageHeader } from '../components/PageHeader';
import { TaskBoard } from '../components/TaskBoard';
import { dayTime } from '../data/dates';
import { useDemo } from '../data/DemoContext';
import { hackathons, team } from '../data/examples';

const hackathon = hackathons.find(({ id }) => id === team.hackathonId)!;

export function TeamTasksPage() {
  const { teamTasks, update } = useDemo();
  return (
    <div className="page">
      <PageHeader title="Tasks" lead={`${team.project}, due ${dayTime(hackathon.submissionDeadline)}`} back={{ to: '/team', label: team.name }}>
        <Link className="button" to="/team/submission">
          Submit project
        </Link>
      </PageHeader>
      <TaskBoard tasks={teamTasks} people={team.members} defaultDue="2026-11-07T18:00" onChange={(tasks) => update({ teamTasks: tasks })} />
    </div>
  );
}
