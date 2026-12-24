import { BrowserRouter, Route, Routes } from 'react-router';

import { ParticipantLayout, PublicLayout, StaffLayout } from './components/Layouts';
import { DemoProvider } from './data/DemoContext';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { CreateTeamPage } from './pages/CreateTeamPage';
import { DashboardPage } from './pages/DashboardPage';
import { EvaluationPage } from './pages/EvaluationPage';
import { HackathonFormPage } from './pages/HackathonFormPage';
import { HackathonPage } from './pages/HackathonPage';
import { HackathonsPage } from './pages/HackathonsPage';
import { HomePage } from './pages/HomePage';
import { InvitationsPage } from './pages/InvitationsPage';
import { LoginPage } from './pages/LoginPage';
import { ManagedHackathonPage } from './pages/ManagedHackathonPage';
import { ManageTeamPage } from './pages/ManageTeamPage';
import { MatchPage } from './pages/MatchPage';
import { NewTrialPage } from './pages/NewTrialPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OrganizerPage } from './pages/OrganizerPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { ResearchPage } from './pages/ResearchPage';
import { SubmissionPage } from './pages/SubmissionPage';
import { TeamPage } from './pages/TeamPage';
import { TeamRoutes } from './pages/TeamRoutes';
import { TeamTasksPage } from './pages/TeamTasksPage';
import { TeammatesPage } from './pages/TeammatesPage';
import { TrialPage } from './pages/TrialPage';
import { TrialReviewPage } from './pages/TrialReviewPage';

export function App() {
  return (
    <DemoProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route element={<ParticipantLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="hackathons" element={<HackathonsPage />} />
            <Route path="hackathons/:id" element={<HackathonPage />} />
            <Route path="teammates" element={<TeammatesPage />} />
            <Route path="teammates/:id" element={<MatchPage />} />
            <Route path="invitations" element={<InvitationsPage />} />
            <Route element={<TeamRoutes />}>
              <Route path="trial" element={<TrialPage />} />
              <Route path="trial/new" element={<NewTrialPage />} />
              <Route path="trial/review" element={<TrialReviewPage />} />
              <Route path="team" element={<TeamPage />} />
              <Route path="team/manage" element={<ManageTeamPage />} />
              <Route path="team/tasks" element={<TeamTasksPage />} />
              <Route path="team/submission" element={<SubmissionPage />} />
            </Route>
            <Route path="team/new" element={<CreateTeamPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="research" element={<ResearchPage />} />
          </Route>
          <Route path="organizer" element={<StaffLayout role="organizer" />}>
            <Route index element={<OrganizerPage />} />
            <Route path="hackathons/new" element={<HackathonFormPage key="new" />} />
            <Route path="hackathons/:id" element={<ManagedHackathonPage />} />
            <Route path="hackathons/:id/edit" element={<HackathonFormPage key="edit" />} />
          </Route>
          <Route path="judge" element={<StaffLayout role="judge" />}>
            <Route index element={<EvaluationPage />} />
          </Route>
          <Route path="admin" element={<StaffLayout role="admin" />}>
            <Route path="users" element={<AdminUsersPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DemoProvider>
  );
}
