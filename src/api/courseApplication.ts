import { createApiClient, parseExportBlob } from "./http";
import type { CourseDurationKey } from "./courses";

/**
 * Course applications API contract.
 *
 * Backend status (2026-11-19): `/api/course-applications` and the public
 * `POST /api/courses/:courseId/applications` route do not exist yet (404).
 * Requests are real; see `docs/course-modules.md` for the required backend
 * routes. Nothing is mocked or short-circuited.
 */

export type CourseApplicationStatus =
  | "PENDING"
  | "REVIEWING"
  | "SHORTLISTED"
  | "INTERVIEW"
  | "SELECTED"
  | "REJECTED";

export interface CourseApplication {
  id: string;
  /** Server-side link to the course; optional for legacy records. */
  courseId?: number | null;
  applicantName: string;
  email: string;
  phone?: string | null;
  course: string;
  duration: CourseDurationKey | string;
  message?: string | null;
  qualification: string;
  status: CourseApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCourseApplicationPayload {
  courseId: number;
  duration: CourseDurationKey | string;
  applicantName: string;
  email: string;
  phone?: string | null;
  qualification: string;
  message?: string | null;
}

export interface CreateCourseApplicationResponse {
  success: boolean;
  message?: string;
  data: {
    id: string;
    courseId: number;
    applicantName: string;
    email: string;
    status: CourseApplicationStatus;
    createdAt: string;
  };
}

export interface CourseApplicationListParams {
  page?: number;
  limit?: number;
  search?: string;
  courseId?: number;
  duration?: CourseDurationKey | "";
  status?: CourseApplicationStatus | "";
}

export interface CourseApplicationListResponse {
  success: boolean;
  data: CourseApplication[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  message?: string;
}

export interface CourseApplicationExportParams {
  search?: string;
  courseId?: number;
  duration?: CourseDurationKey | "";
  status?: CourseApplicationStatus | "";
}

const courseApplicationApi = createApiClient("/api/course-applications");
const courseSubmissionApi = createApiClient("/api/courses");

/** Public submission used by the website course application form. */
export async function createCourseApplication(
  payload: CreateCourseApplicationPayload,
): Promise<CreateCourseApplicationResponse> {
  const response =
    await courseSubmissionApi.post<CreateCourseApplicationResponse>(
      `/${String(payload.courseId)}/applications`,
      {
        duration: payload.duration,
        applicantName: payload.applicantName,
        email: payload.email,
        phone: payload.phone,
        qualification: payload.qualification,
        message: payload.message,
      },
    );
  return response.data;
}

export async function getCourseApplications(
  params?: CourseApplicationListParams,
): Promise<CourseApplicationListResponse> {
  const response =
    await courseApplicationApi.get<CourseApplicationListResponse>("/", {
      params,
    });
  return response.data;
}

export async function getCourseApplicationById(
  id: string,
): Promise<CourseApplication> {
  const response = await courseApplicationApi.get<{
    success: boolean;
    data: CourseApplication;
  }>(`/${id}`);
  return response.data.data;
}

export async function updateCourseApplicationStatus(
  id: string,
  status: CourseApplicationStatus,
): Promise<CourseApplication> {
  const response = await courseApplicationApi.patch<{
    success: boolean;
    data: CourseApplication;
  }>(`/${id}/status`, { status });
  return response.data.data;
}

export async function deleteCourseApplication(id: string): Promise<void> {
  await courseApplicationApi.delete(`/${id}`);
}

export async function exportCourseApplications(
  params?: CourseApplicationExportParams,
): Promise<Blob> {
  const query: Record<string, string> = {
    _t: String(Date.now()),
  };
  if (params?.search?.trim()) {
    query.search = params.search.trim();
  }
  if (params?.courseId) {
    query.courseId = String(params.courseId);
  }
  if (params?.duration) {
    query.duration = params.duration;
  }
  if (params?.status) {
    query.status = params.status;
  }

  const response = await courseApplicationApi.get("/export", {
    params: query,
    responseType: "blob",
    headers: {
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    },
  });

  return parseExportBlob(response.data as Blob);
}
