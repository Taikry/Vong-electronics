import type { ApiError, ApiSuccess } from '@vong/shared';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') || '/api';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function readCookie(name: string): string | null {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1] ?? '') : null;
}

async function ensureCsrfToken(): Promise<string> {
  const existing = readCookie('vong_csrf');
  if (existing) return existing;
  const res = await fetch(`${API_BASE}/auth/csrf`, { credentials: 'include' });
  const json = (await res.json()) as ApiSuccess<{ csrfToken: string }>;
  return json.data.csrfToken;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  isFormData?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = {};

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    headers['x-csrf-token'] = await ensureCsrfToken();
  }

  let bodyPayload: BodyInit | undefined;
  if (options.body !== undefined) {
    if (options.isFormData && options.body instanceof FormData) {
      bodyPayload = options.body;
    } else {
      headers['Content-Type'] = 'application/json';
      bodyPayload = JSON.stringify(options.body);
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: bodyPayload,
    credentials: 'include'
  });

  const payload = (await response.json().catch(() => null)) as ApiSuccess<T> | ApiError | null;

  if (!response.ok || !payload || !payload.success) {
    const errObj = payload && !payload.success ? payload.error : null;
    throw new ApiClientError(
      response.status,
      errObj?.code ?? 'REQUEST_FAILED',
      errObj?.message ?? `Request failed (${response.status})`,
      errObj?.details
    );
  }

  return payload.data;
}

export async function apiRequestWithMeta<T>(path: string): Promise<ApiSuccess<T>> {
  const response = await fetch(`${API_BASE}${path}`, { credentials: 'include' });
  const payload = (await response.json().catch(() => null)) as ApiSuccess<T> | ApiError | null;
  if (!response.ok || !payload || !payload.success) {
    const errObj = payload && !payload.success ? payload.error : null;
    throw new ApiClientError(
      response.status,
      errObj?.code ?? 'REQUEST_FAILED',
      errObj?.message ?? `Request failed (${response.status})`,
      errObj?.details
    );
  }
  return payload;
}
