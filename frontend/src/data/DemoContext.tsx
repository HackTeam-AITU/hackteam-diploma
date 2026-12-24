import { createContext, useContext, useState, type ReactNode } from 'react';

import * as examples from './examples';
import type { Hackathon, Invitation, Profile, Submission, Task } from './types';

interface DemoState {
  profile: Profile;
  registeredIds: string[];
  sentInvitations: Invitation[];
  /** Answer to the received Trial Sprint invitation. */
  invitationAnswer: 'ACCEPTED' | 'DECLINED' | null;
  /** Teams that were asked for a place. */
  askedTeamIds: string[];
  trialTasks: Task[];
  trialDecision: 'JOIN' | 'LEAVE' | null;
  teamTasks: Task[];
  submission: Submission | null;
  managedHackathons: Hackathon[];
  researchConsent: boolean | null;
}

const initialState: DemoState = {
  profile: examples.initialProfile,
  registeredIds: ['campus-build-weekend'],
  sentInvitations: examples.initialSentInvitations,
  invitationAnswer: null,
  askedTeamIds: [],
  trialTasks: examples.initialTrialTasks,
  trialDecision: null,
  teamTasks: examples.initialTeamTasks,
  submission: null,
  managedHackathons: [examples.hackathons[0], examples.draftHackathon, examples.pastHackathon],
  researchConsent: null,
};

const DemoContext = createContext<(DemoState & { update: (patch: Partial<DemoState>) => void }) | null>(null);

/** Keeps the example state while the pages are open. A reload starts the example again. */
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const update = (patch: Partial<DemoState>) => setState((current) => ({ ...current, ...patch }));
  return <DemoContext value={{ ...state, update }}>{children}</DemoContext>;
}

export function useDemo() {
  const demo = useContext(DemoContext);
  if (!demo) throw new Error('useDemo must be used inside DemoProvider');
  return demo;
}
