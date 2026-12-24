import { Link } from 'react-router';

import { PageHeader } from '../components/PageHeader';

export function NotFoundPage({ what = 'page' }: { what?: string }) {
  return (
    <div className="page">
      <PageHeader title={`We cannot find this ${what}`} lead="The link may be old, or it may have a typo.">
        <Link className="button button-primary" to="/hackathons">
          See all hackathons
        </Link>
      </PageHeader>
    </div>
  );
}
