const apiUrl = import.meta.env.VITE_API_URL || '/api';

const errorMessages: Record<number, string> = {
  403: 'You do not have permission to do that.',
  404: 'The requested article could not be found.',
};

export class HttpError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

export interface RequestOptions {
  method?: string;
  data?: unknown;
}

export async function request<T>(
  path: string,
  { method = 'GET', data, token }: RequestOptions & { token?: string } = {},
): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(data === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: token } : {}),
    },
    body: data === undefined ? undefined : JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const message = error?.message || error?.errors?.join('\n')
      || errorMessages[response.status] || 'The request failed.';
    throw new HttpError(response.status, message);
  }

  return response.json();
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'The request failed.';
}
