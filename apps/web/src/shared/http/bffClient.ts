import type { Item, ItemCreate } from '@jeremie/shared';

type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: 'include',
    headers: {
      accept: 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  const payload = await response.json().catch(() => ({} as Record<string, unknown>));

  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload &&
      'error' in payload &&
      typeof payload.error === 'string'
        ? payload.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export const bffClient = {
  items: {
    async create(input: ItemCreate): Promise<Item> {
      const result = await requestJson<ApiEnvelope<Item>>('/bff/items', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(input),
      });

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to create item');
      }

      return result.data;
    },
    async list(): Promise<Item[]> {
      const result = await requestJson<ApiEnvelope<Item[]>>('/bff/items');
      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to list items');
      }
      return result.data;
    },
  },
};
