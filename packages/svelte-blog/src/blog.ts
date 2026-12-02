import { createMongoAbility, subject } from '@casl/ability';
import type { ForcedSubject, MongoAbility, RawRuleOf } from '@casl/ability';
import { derived, get, writable } from 'svelte/store';

interface Article {
  id: string;
  title: string;
  body: string;
  published: boolean;
  author: string;
  createdBy?: { email: string };
}

export type ArticleSubject = Article & ForcedSubject<'Article'>;
type Action = 'manage' | 'create' | 'read' | 'update' | 'delete' | 'publish';
type AppAbility = MongoAbility<[Action, 'Article' | 'all' | ArticleSubject]>;

interface Session {
  token: string;
  email: string;
  userId: string;
  rules: RawRuleOf<AppAbility>[];
}

const sessionKey = 'svelte-blog-session';
const guestRules: RawRuleOf<AppAbility>[] = [
  { action: 'read', subject: 'Article', conditions: { published: true } },
];

function readSession(): Session | null {
  try {
    const stored = JSON.parse(localStorage.getItem(sessionKey) ?? 'null');
    return stored?.token && Array.isArray(stored.rules) ? stored : null;
  } catch {
    return null;
  }
}

const currentSession = writable(readSession());
export const session = { subscribe: currentSession.subscribe };

// Rebuild the ability when the session changes so Svelte rerenders permission checks.
export const ability = derived(session, ($session) =>
  createMongoAbility<AppAbility>($session?.rules ?? guestRules),
);

function setSession(value: Session | null) {
  currentSession.set(value);
  if (value) {
    localStorage.setItem(sessionKey, JSON.stringify(value));
  } else {
    localStorage.removeItem(sessionKey);
  }
}

const apiUrl = import.meta.env.VITE_API_URL || '/api';

async function request<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const activeSession = get(session);
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(data === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(activeSession ? { Authorization: activeSession.token } : {}),
    },
    body: data === undefined ? undefined : JSON.stringify(data),
  });

  if (response.status === 401 && activeSession && activeSession === get(session)) {
    logout();
    throw new Error('Your session expired. Please sign in again.');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message || error?.errors?.join('\n') || {
      403: 'You do not have permission to do that.',
      404: 'The requested article could not be found.',
    }[response.status as 403 | 404] || 'The request failed.');
  }

  return response.json();
}

export async function login(email: string, password: string) {
  setSession(await request<Session>('/session', 'POST', { email, password }));
}

export function logout() {
  setSession(null);
}

export async function listArticles() {
  const { items } = await request<{ items: Article[] }>('/articles');
  return items.map((item) => subject('Article', item));
}

export async function loadArticle(id: string) {
  const { item } = await request<{ item: Article }>(`/articles/${id}`);
  return subject('Article', item);
}

type ArticleInput = Pick<Article, 'title' | 'body'> & Partial<Pick<Article, 'published'>>;

export async function saveArticle(data: ArticleInput, id?: string) {
  if (id) {
    await request(`/articles/${id}`, 'PATCH', data);
  } else {
    await request('/articles', 'POST', data);
  }
}

export async function deleteArticle(id: string) {
  await request(`/articles/${id}`, 'DELETE');
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'The request failed.';
}
