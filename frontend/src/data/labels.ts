import type { EventFormat, RoleCode, TaskStatus } from './types';

export const formatLabels: Record<EventFormat, string> = { ONLINE: 'Online', ON_SITE: 'On campus', HYBRID: 'Hybrid' };

export const roleLabels: Record<RoleCode, string> = {
  FRONTEND: 'Frontend',
  BACKEND: 'Backend',
  FULLSTACK: 'Fullstack',
  MOBILE: 'Mobile',
  DESIGN: 'Design',
  DATA: 'Data',
  QA: 'QA',
  PRODUCT: 'Product',
};

export const taskStatusLabels: Record<TaskStatus, string> = { TODO: 'To do', IN_PROGRESS: 'In progress', DONE: 'Done' };

export const roleOptions = Object.entries(roleLabels) as [RoleCode, string][];

export const skillOptions = [
  'React',
  'TypeScript',
  'Node.js',
  'Java',
  'Python',
  'PostgreSQL',
  'Figma',
  'User research',
  'Flutter',
  'Machine learning',
  'Testing',
  'Presenting',
];
