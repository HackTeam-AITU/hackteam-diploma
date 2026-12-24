import { useState } from 'react';

import { PageHeader } from '../components/PageHeader';
import { useDemo } from '../data/DemoContext';

export function ResearchPage() {
  const { researchConsent, update } = useDemo();
  const [changing, setChanging] = useState(false);
  const answer = (consent: boolean) => {
    update({ researchConsent: consent });
    setChanging(false);
  };

  return (
    <div className="page">
      <PageHeader title="Help us study how teams form" lead="HackTeam is a diploma project. The study is voluntary and separate from your account." back={{ to: '/profile', label: 'My profile' }} />

      <div className="split">
        <div className="stack stack-large">
          <section className="stack stack-small">
            <h2>What we want to learn</h2>
            <p>Do explained recommendations and a short Trial Sprint help students choose a team? We compare the choices people make, not the people.</p>
          </section>
          <section className="stack stack-small">
            <h2>What we would use</h2>
            <dl className="facts">
              <div>
                <dt>Recommendations you saw</dt>
                <dd>Order and points</dd>
              </div>
              <div>
                <dt>Trial Sprint</dt>
                <dd>Finished or not, task results</dd>
              </div>
              <div>
                <dt>Your team decision</dt>
                <dd>Joined or not</dd>
              </div>
              <div>
                <dt>Short questionnaire</dt>
                <dd>Only the answers you give</dd>
              </div>
            </dl>
          </section>
          <section className="stack stack-small">
            <h2>What we would not use</h2>
            <p>Your name, email and the text of your private reflections. Your records are stored under a code instead of a name.</p>
          </section>
        </div>

        <aside className="panel stack">
          {researchConsent === null || changing ? (
            <>
              <h2>Do you want to take part?</h2>
              <p className="muted">Everything on HackTeam works the same with either answer. You can change it on this page at any time.</p>
              <button type="button" className="button button-primary" onClick={() => answer(true)}>
                Take part
              </button>
              <button type="button" className="button" onClick={() => answer(false)}>
                Do not take part
              </button>
            </>
          ) : (
            <>
              <h2 role="status">{researchConsent ? 'You take part in the study' : 'You do not take part'}</h2>
              <p className="muted">{researchConsent ? 'Thank you. We use only the data listed on this page.' : 'We do not use your activity for research.'}</p>
              <button type="button" className="button" onClick={() => setChanging(true)}>
                Change my answer
              </button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
