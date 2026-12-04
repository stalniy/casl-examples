import { browser } from '$app/environment';
import { get, writable } from 'svelte/store';
import type { AppRule } from '../services/ability';
import { HttpError, request } from '../services/http';
import type { RequestOptions } from '../services/http';

interface Session {
  token: string;
  email: string;
  userId: string;
  rules: AppRule[];
}

const sessionKey = 'svelte-blog-session';

function readSession(): Session | null {
  if (!browser) return null;

  try {
    const stored = JSON.parse(localStorage.getItem(sessionKey) ?? 'null');
    return stored?.token && Array.isArray(stored.rules) ? stored : null;
  } catch {
    return null;
  }
}

const currentSession = writable(readSession());
export const session = { subscribe: currentSession.subscribe };

function setSession(value: Session | null) {
  currentSession.set(value);
  if (value) {
    localStorage.setItem(sessionKey, JSON.stringify(value));
  } else {
    localStorage.removeItem(sessionKey);
  }
}

export async function login(email: string, password: string) {
  setSession(await request<Session>('/session', { method: 'POST', data: { email, password } }));
}

export function logout() {
  setSession(null);
}

export async function requestWithSession<T>(path: string, options?: RequestOptions): Promise<T> {
  const activeSession = get(session);
  try {
    return await request<T>(path, { ...options, token: activeSession?.token });
  } catch (error) {
    if (error instanceof HttpError && error.status === 401 && activeSession && activeSession === get(session)) {
      logout();
      throw new Error('Your session expired. Please sign in again.');
    }

    throw error;
  }
}
