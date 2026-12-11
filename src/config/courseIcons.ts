import { createElement, type ReactElement } from 'react';
import {
  Briefcase,
  Cloud,
  Code,
  Cpu,
  Database,
  Globe,
  GraduationCap,
  Laptop,
  Palette,
  PenTool,
  Smartphone,
  Sparkles,
  Terminal,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { COURSE_ICONS, type CourseIconKey } from '../api/courses';

const ICON_COMPONENTS: Record<CourseIconKey, LucideIcon> = {
  Code,
  Smartphone,
  Briefcase,
  TrendingUp,
  GraduationCap,
  Laptop,
  Palette,
  Database,
  Cloud,
  Cpu,
  Globe,
  PenTool,
  Terminal,
  Sparkles,
};

const ICON_LABELS: Record<CourseIconKey, string> = {
  Code: 'Code',
  Smartphone: 'Mobile',
  Briefcase: 'Business',
  TrendingUp: 'Marketing',
  GraduationCap: 'Education',
  Laptop: 'Laptop',
  Palette: 'Design',
  Database: 'Database',
  Cloud: 'Cloud',
  Cpu: 'Hardware',
  Globe: 'Web',
  PenTool: 'Writing',
  Terminal: 'Terminal',
  Sparkles: 'General',
};

export const COURSE_ICON_OPTIONS = COURSE_ICONS.map((key) => ({
  key,
  label: ICON_LABELS[key],
  icon: ICON_COMPONENTS[key],
}));

export function getCourseIcon(key: string | null | undefined): LucideIcon {
  if (key && Object.prototype.hasOwnProperty.call(ICON_COMPONENTS, key)) {
    return ICON_COMPONENTS[key as CourseIconKey];
  }
  return GraduationCap;
}

export function renderCourseIcon(
  key: string | null | undefined,
  size = 20
): ReactElement {
  return createElement(getCourseIcon(key), { size });
}
