import type {
  Department,
  MaintenanceReport,
  ReportDraft,
  User,
} from '../types/campusfix';
import { deriveReportTitle } from '../utils/campusfix';
import { adaptBackendReport } from './reportAdapter';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, '') ?? '';

// Hold live JWT strictly in JS memory rather than localStorage to reduce token exposure.
let memoryToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function isLiveApiConfigured(): boolean {
  return API_BASE_URL.length > 0;
}

export function getStoredToken(): string | null {
  return memoryToken;
}

export function setStoredToken(token: string | null): void {
  memoryToken = token;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function asObject(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

interface ApiCategory {
  id: string;
  name: string;
}

function adaptBackendUser(value: unknown): User {
  const envelope = asObject(value);
  const user = asObject(envelope?.user) ?? envelope;
  const id = user?._id ?? user?.id;
  const fullName = user?.fullName ?? user?.name;
  const email = user?.email;
  const role = user?.role;
  if (
    !user ||
    (typeof id !== 'string' && typeof id !== 'number') ||
    typeof fullName !== 'string' ||
    typeof email !== 'string' ||
    (role !== 'student' && role !== 'staff' && role !== 'admin')
  ) {
    throw new ApiError('The server returned an invalid user response.', 502);
  }
  return {
    id: String(id),
    fullName,
    email,
    role,
    ...(typeof user.mustChangePassword === 'boolean'
      ? { mustChangePassword: user.mustChangePassword }
      : {}),
  };
}

async function authResponse(
  path: string,
  init: RequestInit
): Promise<{ token: string; user: User }> {
  const payload = asObject(await apiRequest<unknown>(path, init));
  if (!payload || typeof payload.token !== 'string' || !payload.token) {
    throw new ApiError('The server returned an invalid authentication response.', 502);
  }
  return { token: payload.token, user: adaptBackendUser(payload.user) };
}

function unwrapReport(value: unknown): unknown {
  const envelope = asObject(value);
  if (!envelope || !asObject(envelope.report)) {
    throw new ApiError('The server returned an invalid report response.', 502);
  }
  return envelope.report;
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError('VITE_API_BASE_URL is not configured.', 503);
  }

  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw new ApiError('Could not reach the CampusFix server. Check your connection and try again.', 0);
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = (await response.json()) as { message?: string; error?: string };
      if (payload.message) message = payload.message;
      else if (payload.error) message = payload.error;
    } catch {
      // Keep default status message.
    }

    const isAuthAttempt = path === '/api/auth/login' || path === '/api/auth/register';
    if (response.status === 401 && !isAuthAttempt) {
      setStoredToken(null);
      unauthorizedHandler?.();
      throw new ApiError('Your session has expired. Please sign in again.', 401);
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

/**
 * Confirmed backend endpoints (from the DCIT323 CampusFix backend):
 * - POST /api/auth/register
 * - POST /api/auth/login
 * - GET  /api/auth/me
 * - GET  /api/categories
 * - POST /api/reports
 * - GET  /api/reports
 * - GET  /api/reports/:id
 * - PATCH /api/reports/:id
 * - DELETE /api/reports/:id
 * - POST /api/reports/:id/upvote
 * - GET /api/departments
 * - GET /api/departments/:id
 */
export const campusFixApi = {
  auth: {
    register: (payload: { fullName: string; email: string; password: string }) =>
      authResponse('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: payload.fullName,
          email: payload.email,
          password: payload.password,
        }),
      }),
    login: (payload: { email: string; password: string }) =>
      authResponse('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    googleLogin: (credential: string) =>
      authResponse('/api/auth/google', {
        method: 'POST',
        body: JSON.stringify({ credential }),
      }),
    me: async () => adaptBackendUser(await apiRequest<unknown>('/api/auth/me')),
  },

  reports: {
    list: async () => {
      const payload = asObject(await apiRequest<unknown>('/api/reports'));
      if (!payload || !Array.isArray(payload.reports)) {
        throw new ApiError('The server returned an invalid reports list.', 502);
      }
      return payload.reports.map((report) => adaptBackendReport(report));
    },
    getById: async (id: string) => {
      const payload = await apiRequest<unknown>(`/api/reports/${encodeURIComponent(id)}`);
      return adaptBackendReport(unwrapReport(payload));
    },
    create: async (draft: ReportDraft) => {
      const categories = await campusFixApi.categories.list();
      const selectedCategory = categories.find(
        (category) => category.name.toLowerCase() === draft.category.trim().toLowerCase()
      );
      if (!selectedCategory) {
        throw new ApiError(`The category "${draft.category}" is not available.`, 400);
      }

      const payload = await apiRequest<unknown>('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          title: deriveReportTitle(draft.description, draft.category),
          description: draft.description,
          category: selectedCategory.id,
          location: {
            building: draft.building,
            area: draft.roomOrDetail,
          },
        }),
      });
      return adaptBackendReport(unwrapReport(payload), draft.category);
    },
    update: async (
      id: string,
      patch: Pick<MaintenanceReport, 'description' | 'building' | 'roomOrDetail'>,
      categoryFallback = ''
    ) => {
      const payload = await apiRequest<unknown>(`/api/reports/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          description: patch.description,
          location: {
            building: patch.building,
            area: patch.roomOrDetail,
          },
        }),
      });
      return adaptBackendReport(unwrapReport(payload), categoryFallback);
    },
    remove: (id: string) =>
      apiRequest<void>(`/api/reports/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }),
    toggleMeToo: async (id: string) => {
      const payload = asObject(
        await apiRequest<unknown>(`/api/reports/${encodeURIComponent(id)}/upvote`, {
          method: 'POST',
        })
      );
      if (
        !payload ||
        typeof payload.upvotes !== 'number' ||
        typeof payload.upvoted !== 'boolean'
      ) {
        throw new ApiError('The server returned an invalid upvote response.', 502);
      }
      return { meTooCount: payload.upvotes, supported: payload.upvoted };
    },
  },

  categories: {
    list: async (): Promise<ApiCategory[]> => {
      const payload = asObject(await apiRequest<unknown>('/api/categories'));
      if (!payload || !Array.isArray(payload.categories)) {
        throw new ApiError('The server returned an invalid categories list.', 502);
      }
      return payload.categories.map((value) => {
        const category = asObject(value);
        const id = category?._id ?? category?.id;
        const name = category?.name;
        if (
          (typeof id !== 'string' && typeof id !== 'number') ||
          typeof name !== 'string' ||
          !name.trim()
        ) {
          throw new ApiError('The server returned an invalid category.', 502);
        }
        return { id: String(id), name: name.trim() };
      });
    },
  },

  departments: {
    list: () => apiRequest<Department[]>('/api/departments'),
    getById: (id: string) => apiRequest<Department>(`/api/departments/${encodeURIComponent(id)}`),
  },
};
