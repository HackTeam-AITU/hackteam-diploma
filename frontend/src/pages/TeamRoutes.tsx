import { Link, Outlet } from 'react-router';

import { PageHeader } from '../components/PageHeader';
import { useDemo } from '../data/DemoContext';

/** Pages of a team need a team. Without one, the participant sees how to get it. */
export function TeamRoutes() {
  const { team } = useDemo();
  if (team) return <Outlet />;
  return (
    <div className="page">
      <PageHeader title="You have no team yet" lead="Join a team that looks for people, or create your own and invite the people you need">
        <Link className="button button-primary" to="/teammates?show=teams">
          Find a team
        </Link>
        <Link className="button" to="/team/new">
          Create a team
        </Link>
      </PageHeader>
    </div>
  );
}
