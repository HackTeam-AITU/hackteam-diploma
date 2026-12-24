import { createContext, useContext, useState, type ReactNode } from 'react';

import * as examples from './examples';
import { hackathonOf } from './teamRules';
import type { Evaluation, Invitation, JoinRequest, ManagedHackathon, Profile, ReceivedInvitation, Team } from './types';

interface DemoState {
  profile: Profile;
  registeredIds: string[];
  /** Teams of the current user, at most one for each hackathon. */
  teams: Team[];
  /** The team the pages show when there are several. */
  teamId: string;
  sentInvitations: Invitation[];
  receivedInvitations: ReceivedInvitation[];
  /** Requests to the teams the current user leads. */
  joinRequests: JoinRequest[];
  /** Requests the current user sent to other teams. */
  sentRequests: JoinRequest[];
  managedHackathons: ManagedHackathon[];
  evaluations: Record<string, Evaluation>;
  researchConsent: boolean | null;
}

const initialState: DemoState = {
  profile: examples.initialProfile,
  registeredIds: examples.initialRegisteredIds,
  teams: [examples.initialTeam],
  teamId: examples.initialTeam.id,
  sentInvitations: examples.initialSentInvitations,
  receivedInvitations: examples.initialReceivedInvitations,
  joinRequests: examples.initialJoinRequests,
  sentRequests: [],
  managedHackathons: [examples.hackathons[0], examples.draftHackathon, examples.pastHackathon],
  evaluations: examples.initialEvaluations,
  researchConsent: null,
};

const DemoContext = createContext<(DemoState & { team: Team | null; update: (patch: Partial<DemoState>) => void }) | null>(null);

/** Keeps the example state while the pages are open. A reload starts the example again. */
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const update = (patch: Partial<DemoState>) => setState((current) => ({ ...current, ...patch }));
  const team = state.teams.find(({ id }) => id === state.teamId) ?? state.teams[0] ?? null;
  return <DemoContext value={{ ...state, team, update }}>{children}</DemoContext>;
}

export function useDemo() {
  const demo = useContext(DemoContext);
  if (!demo) throw new Error('useDemo must be used inside DemoProvider');
  return demo;
}

/** For the pages inside `TeamRoutes`, which are shown only to people with a team. */
export function useTeam() {
  const { team, teams, update } = useDemo();
  if (!team) throw new Error('useTeam must be used inside TeamRoutes');
  return {
    team,
    hackathon: hackathonOf(team),
    updateTeam: (patch: Partial<Team>) => update({ teams: teams.map((item) => (item.id === team.id ? { ...item, ...patch } : item)) }),
  };
}
