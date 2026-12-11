import axios from 'axios';
import { createApiClient } from './http';

export interface AdminProfile {
  name: string;
  email: string;
  role: string;
  lastLogin: string | null;
  canManageAdmins: boolean;
}

export interface UpdateAdminProfilePayload {
  name: string;
  email?: string;
}

export interface ChangeAdminPasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface LoginHistoryEntry {
  id: string | number;
  name: string;
  email: string;
  loggedInAt: string;
}

interface ProfileResponse {
  success?: boolean;
  data?: AdminProfile;
  message?: string;
  name?: string;
  email?: string;
  role?: string;
  lastLogin?: string | null;
  canManageAdmins?: boolean;
}

interface LoginHistoryResponse {
  success?: boolean;
  data?: LoginHistoryEntry[];
  message?: string;
}

interface PasswordResponse {
  success?: boolean;
  message?: string;
}

const adminProfileApi = createApiClient('/api/admin');

function readProfile(response: ProfileResponse): AdminProfile {
  const profile = response.data ?? response;
  if (
    typeof profile.name !== 'string' ||
    typeof profile.email !== 'string' ||
    typeof profile.role !== 'string' ||
    typeof profile.canManageAdmins !== 'boolean'
  ) {
    throw new Error('The server returned an invalid admin profile.');
  }

  return {
    name: profile.name,
    email: profile.email,
    role: profile.role,
    lastLogin: profile.lastLogin ?? null,
    canManageAdmins: profile.canManageAdmins,
  };
}

export async function getAdminProfile(): Promise<AdminProfile> {
  const response = await adminProfileApi.get<ProfileResponse>('/me');
  if (response.data.success === false) {
    throw new Error(response.data.message || 'Unable to load admin profile.');
  }
  return readProfile(response.data);
}

export async function updateAdminProfile(
  payload: UpdateAdminProfilePayload,
): Promise<AdminProfile> {
  const response = await adminProfileApi.patch<ProfileResponse>(
    '/profile',
    payload,
  );
  if (response.data.success === false) {
    throw new Error(response.data.message || 'Unable to update admin profile.');
  }
  return readProfile(response.data);
}

export async function changeAdminPassword(
  payload: ChangeAdminPasswordPayload,
): Promise<void> {
  const response = await adminProfileApi.post<PasswordResponse>(
    '/change-password',
    payload,
  );
  if (response.data.success === false) {
    throw new Error(response.data.message || 'Unable to change password.');
  }
}

export async function getLoginHistory(
  days: number,
): Promise<LoginHistoryEntry[]> {
  const response = await adminProfileApi.get<
    LoginHistoryResponse | LoginHistoryEntry[]
  >(
    '/login-history',
    { params: { days } },
  );
  if (Array.isArray(response.data)) return response.data;
  if (response.data.success === false) {
    throw new Error(response.data.message || 'Unable to load login history.');
  }
  if (!Array.isArray(response.data.data)) {
    throw new Error('The server returned an invalid login history.');
  }
  return response.data.data;
}

export function adminProfileErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error && error.message ? error.message : fallback;
  }

  const status = error.response?.status;
  const responseData = error.response?.data as
    | { message?: string; errors?: string[] }
    | undefined;
  const backendMessage = responseData?.message;

  if (status === 401) return 'Your session has expired. Please sign in again.';
  if (status === 403) return 'You are not authorized to perform this action.';
  if (status === 409) return 'That email address is already in use.';
  if (status === 429) return 'Too many attempts. Please wait and try again.';
  if (status === 400) {
    if (responseData?.errors?.length) return responseData.errors.join(' ');
    return backendMessage || 'Please check the submitted values.';
  }
  if (backendMessage) return backendMessage;
  if (!error.response) return 'Unable to connect to the backend server.';
  return fallback;
}
