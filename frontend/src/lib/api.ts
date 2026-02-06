interface FetchOptions extends RequestInit {
  timeout?: number;
}

interface ApiError {
  error: string;
  code?: string;
}

/**
 * Error codes that trigger automatic token refresh:
 * - TOKEN_EXPIRED: Access token has expired
 * - NO_ACCESS_TOKEN: No access token in cookies
 * - INVALID_TOKEN: Access token is malformed or invalid
 * 
 * Error codes that redirect to login:
 * - REFRESH_TOKEN_EXPIRED: Refresh token has expired
 * - NO_REFRESH_TOKEN: No refresh token in cookies
 * - INVALID_REFRESH_TOKEN: Refresh token is invalid
 * - USER_NOT_FOUND: User doesn't exist in database
 */

const API_BASE_URL = 'http://localhost:5000/api';

async function customFetch<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { timeout = 30000, ...fetchOptions } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...fetchOptions,
      signal: controller.signal,
      credentials: 'include', 
      headers: {
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
      },
    });

    clearTimeout(timeoutId);

    const data = await response.json();

    if (!response.ok) {
      const error = data as ApiError;

      if (error.code === 'TOKEN_EXPIRED' || 
          error.code === 'NO_ACCESS_TOKEN' || 
          error.code === 'INVALID_TOKEN') {
        try {
          await refreshToken();
          return customFetch(endpoint, options);
        } catch (refreshError) {
          window.location.href = '/';
          throw new Error('Session expired, please login again');
        }
      }

      if (error.code === 'REFRESH_TOKEN_EXPIRED' || 
          error.code === 'NO_REFRESH_TOKEN' ||
          error.code === 'INVALID_REFRESH_TOKEN' ||
          error.code === 'USER_NOT_FOUND') {
        window.location.href = '/';
        throw new Error('Session expired, please login again');
      }

      throw new Error(error.error || 'An error occurred');
    }

    return data;
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      throw error;
    }
    
    throw new Error('An unexpected error occurred');
  }
}

export const api = {
  getOAuthUrl: () =>
    customFetch<{ authUrl: string }>('/auth/google'),

  getCurrentUser: () =>
    customFetch<User>('/auth/me'),

  logout: () =>
    customFetch<{ message: string }>('/auth/logout', { method: 'POST' }),

  getEvents: (days: number = 7) =>
    customFetch<Event[]>(`/events?days=${days}`),

  createEvent: (event: CreateEventData) =>
    customFetch<Event>('/events', {
      method: 'POST',
      body: JSON.stringify(event),
    }),
};

async function refreshToken() {
  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Token refresh failed');
  }

  return response.json();
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
}

export interface Event {
  id: string;
  googleId: string;
  summary: string;
  description: string | null;
  startTime: string;
  endTime: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventData {
  summary: string;
  date: string;
  startTime: string;
  endTime: string;
  description?: string;
}
