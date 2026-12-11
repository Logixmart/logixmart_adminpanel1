import {
  COURSE_DURATIONS,
  COURSE_ICONS,
  type Course,
  type CourseDuration,
  type CourseDurationKey,
  type CourseIconKey,
  type CreateCoursePayload,
} from '../../../api/courses';

export interface CourseDurationForm {
  title: string;
  topics: string[];
}

export interface CourseFormState {
  title: string;
  category: string;
  icon: CourseIconKey;
  description: string;
  qualifications: string[];
  durations: Record<CourseDurationKey, CourseDurationForm[]>;
}

export function emptyCourseForm(): CourseFormState {
  return {
    title: '',
    category: '',
    icon: COURSE_ICONS[0],
    description: '',
    qualifications: [''],
    durations: {
      '45 Days': [],
      '3 Months': [],
      '6 Months': [],
    },
  };
}

function toDurationForm(modules: CourseDuration[] | undefined): CourseDurationForm[] {
  return (modules ?? []).map((module) => ({
    title: module.title ?? '',
    topics: module.topics?.length ? [...module.topics] : [''],
  }));
}

export function courseToForm(course: Course): CourseFormState {
  const icon = (COURSE_ICONS as readonly string[]).includes(course.icon)
    ? course.icon
    : COURSE_ICONS[0];

  return {
    title: course.title ?? '',
    category: course.category ?? '',
    icon,
    description: course.description ?? '',
    qualifications: course.qualifications?.length
      ? [...course.qualifications]
      : [''],
    durations: {
      '45 Days': toDurationForm(course.durations?.['45 Days']),
      '3 Months': toDurationForm(course.durations?.['3 Months']),
      '6 Months': toDurationForm(course.durations?.['6 Months']),
    },
  };
}

function cleanStrings(values: string[] | undefined): string[] {
  return (values ?? [])
    .map((value) => (value ?? '').trim())
    .filter(Boolean);
}

function toDurationPayload(
  modules: CourseDurationForm[] | undefined
): CourseDuration[] {
  return (modules ?? [])
    .map((module) => ({
      title: (module.title ?? '').trim(),
      topics: cleanStrings(module.topics),
    }))
    .filter((module) => module.title && module.topics.length > 0);
}

export function courseFormToPayload(form: CourseFormState): CreateCoursePayload {
  const durations: Record<CourseDurationKey, CourseDuration[]> = {
    '45 Days': toDurationPayload(form.durations['45 Days']),
    '3 Months': toDurationPayload(form.durations['3 Months']),
    '6 Months': toDurationPayload(form.durations['6 Months']),
  };

  return {
    title: form.title.trim(),
    category: form.category.trim(),
    icon: form.icon,
    description: form.description.trim(),
    qualifications: cleanStrings(form.qualifications),
    durations,
  };
}

export function validateCourseForm(form: CourseFormState): string | null {
  if (!form.title.trim()) return 'Course title is required.';
  if (!form.category.trim()) return 'Category is required.';
  if (!form.description.trim()) return 'Description is required.';
  if (cleanStrings(form.qualifications).length === 0) {
    return 'Add at least one qualification.';
  }

  for (const duration of COURSE_DURATIONS) {
    const modules = form.durations[duration] ?? [];
    for (const [index, module] of modules.entries()) {
      if (!module.title.trim()) {
        return `Module ${index + 1} under ${duration} needs a title.`;
      }
      if (cleanStrings(module.topics).length === 0) {
        return `Module ${index + 1} under ${duration} needs at least one topic.`;
      }
    }
  }

  return null;
}
