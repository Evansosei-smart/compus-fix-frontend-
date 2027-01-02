import type {
  Department,
  MaintenanceReport,
  ReportDraft,
  User,
} from '../types/campusfix';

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
 * Confirmed backend endpoints (from DCIT323 CampusFix backend brief):
 * - POST /api/auth/register
 * - POST /api/auth/login
 * - GET  /api/auth/me
 * - POST /api/reports
 * - GET  /api/reports
 * - GET  /api/reports/:id
 * - PATCH /api/reports/:id
 * - DELETE /api/reports/:id
 * - GET /api/departments
 * - GET /api/departments/:id
 */
export const campusFixApi = {
  auth: {
    register: (payload: { fullName: string; email: string; password: string }) =>
  apiRequest<{ token: string; user: User }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: payload.fullName,
      email: payload.email,
      password: payload.password,
    }),
  }),
    login: (payload: { email: string; password: string }) =>
      apiRequest<{ token: string; user: User }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    googleLogin: (credential: string) =>
      apiRequest<{ token: string; user: User }>('/api/auth/google', {
        method: 'POST',
        body: JSON.stringify({ credential }),
      }),
    me: () => apiRequest<User>('/api/auth/me'),
  },

  reports: {
    list: () => apiRequest<MaintenanceReport[]>('/api/reports'),
    getById: (id: string) => apiRequest<MaintenanceReport>(`/api/reports/${encodeURIComponent(id)}`),
    create: (draft: ReportDraft) =>
      apiRequest<MaintenanceReport>('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          category: draft.category,
          description: draft.description,
          building: draft.building,
          roomOrDetail: draft.roomOrDetail,
          location: draft.roomOrDetail ? `${draft.building} · ${draft.roomOrDetail}` : draft.building,
        }),
      }),
    update: (id: string, patch: Partial<MaintenanceReport>) =>
      apiRequest<MaintenanceReport>(`/api/reports/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      }),
    remove: (id: string) =>
      apiRequest<void>(`/api/reports/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }),
  },

  departments: {
    list: () => apiRequest<Department[]>('/api/departments'),
    getById: (id: string) => apiRequest<Department>(`/api/departments/${encodeURIComponent(id)}`),
  },

  /**
   * Integration points for backend endpoints not yet confirmed:
   * - GET /api/reports/public (Nearby privacy-safe feed)
   * - POST /api/reports/:id/support (Me too one-vote-per-user toggle)
   * - POST /api/reports/:id/photos (Multipart photo uploads: JPEG/PNG/WebP, max 5, 10 MB)
   * - GET /api/categories (Dynamic maintenance categories)
   */
  unconfirmed: {
    listPublicNearby: () => apiRequest<MaintenanceReport[]>('/api/reports/public'),
    toggleMeToo: (id: string) =>
      apiRequest<{ meTooCount: number; supported: boolean }>(
        `/api/reports/${encodeURIComponent(id)}/support`,
        { method: 'POST' }
      ),
  },
};
