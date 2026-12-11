import type { CourseApplicationStatus } from '../../../api/courseApplication';

export const COURSE_APPLICATION_STATUSES: CourseApplicationStatus[] = [
  'PENDING',
  'REVIEWING',
  'SHORTLISTED',
  'INTERVIEW',
  'SELECTED',
  'REJECTED',
];

export const COURSE_APPLICATION_STATUS_OPTIONS: {
  value: CourseApplicationStatus;
  label: string;
}[] = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'REVIEWING', label: 'Reviewing' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'SELECTED', label: 'Selected' },
  { value: 'REJECTED', label: 'Rejected' },
];

export const COURSE_APPLICATION_STATUS_STYLES: Record<
  CourseApplicationStatus,
  string
> = {
  PENDING: 'bg-accent-info/10 text-accent-info border-accent-info/20',
  REVIEWING: 'bg-accent-primary/10 text-accent-primary border-accent-primary/20',
  SHORTLISTED:
    'bg-accent-secondary/10 text-accent-secondary border-accent-secondary/20',
  INTERVIEW: 'bg-warning/10 text-warning border-warning/20',
  SELECTED: 'bg-success/10 text-success border-success/20',
  REJECTED: 'bg-accent-danger/10 text-accent-danger border-accent-danger/20',
};
