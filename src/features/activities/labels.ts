import type { ActivityKind } from '../../content/types';

export const ACTIVITY_KIND_LABEL: Record<ActivityKind, string> = {
  quiz: 'Assessment',
  order: 'Drag & drop',
  match: 'Drag & drop',
  code: 'Code lab',
  debug: 'Debugging',
  terminal: 'Terminal',
  page: 'Page lab',
  java: 'Java lab',
  'java-setup': 'Computer check',
  project: 'Project lab',
};
