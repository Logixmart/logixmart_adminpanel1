import { createApiClient } from './http';

/**
 * Courses API contract.
 *
 * Backend status (2026-11-19): `/api/courses` is not implemented yet and
 * currently returns 404. The client below uses the same response shape as
 * `jobPost.ts`; see `docs/course-modules.md` for the endpoints the backend
 * needs to expose. No responses are mocked here.
 */

export const COURSE_DURATIONS = ['45 Days', '3 Months', '6 Months'] as const;
export type CourseDurationKey = (typeof COURSE_DURATIONS)[number];

/** Serializable icon keys. Lucide components are mapped only in the UI. */
export const COURSE_ICONS = [
  'Code',
  'Smartphone',
  'Briefcase',
  'TrendingUp',
  'GraduationCap',
  'Laptop',
  'Palette',
  'Database',
  'Cloud',
  'Cpu',
  'Globe',
  'PenTool',
  'Terminal',
  'Sparkles',
] as const;
export type CourseIconKey = (typeof COURSE_ICONS)[number];

export interface CourseDuration {
  title: string;
  topics: string[];
}

export interface Course {
  id: number;
  title: string;
  category: string;
  icon: CourseIconKey;
  description: string;
  qualifications: string[];
  durations: Record<CourseDurationKey, CourseDuration[]>;
}

export interface CourseListParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
}

export interface CourseListResponse {
  success: boolean;
  data: Course[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  message?: string;
}

export interface CreateCoursePayload {
  title: string;
  category: string;
  icon: CourseIconKey;
  description: string;
  qualifications: string[];
  durations: Record<CourseDurationKey, CourseDuration[]>;
}

export type UpdateCoursePayload = Partial<CreateCoursePayload>;

const courseApi = createApiClient('/api/courses');

export async function createCourse(payload: CreateCoursePayload): Promise<Course> {
  const response = await courseApi.post<{ success: boolean; data: Course }>(
    '/',
    payload
  );
  return response.data.data;
}

export async function getCourses(params?: CourseListParams): Promise<CourseListResponse> {
  const response = await courseApi.get<CourseListResponse>('/', { params });
  return response.data;
}

export async function getCourseById(id: number): Promise<Course> {
  const response = await courseApi.get<{ success: boolean; data: Course }>(
    `/${String(id)}`
  );
  return response.data.data;
}

export async function updateCourse(
  id: number,
  payload: UpdateCoursePayload
): Promise<Course> {
  const response = await courseApi.patch<{ success: boolean; data: Course }>(
    `/${String(id)}`,
    payload
  );
  return response.data.data;
}

export async function deleteCourse(id: number): Promise<void> {
  await courseApi.delete(`/${String(id)}`);
}
