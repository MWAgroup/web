import { AxiosError } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  error: vi.fn(),
  reload: vi.fn(),
  clear: vi.fn(),
  dispatch: vi.fn(),
  embedded: vi.fn(),
  postToHost: vi.fn(),
}));
vi.mock('$app/common/queries/common/headers', () => ({
  defaultHeaders: () => ({}),
}));
vi.mock('$app/common/helpers', () => ({
  checkJsonObject: (value: string | undefined) =>
    value ? JSON.parse(value) : {},
}));
vi.mock('$app/common/hooks/useRefetch', () => ({ $refetch: vi.fn() }));
vi.mock('$app/common/helpers/embed', () => ({
  isEmbedded: mocks.embedded,
  postToHost: mocks.postToHost,
}));
vi.mock('$app/common/helpers/local-storage', () => ({
  clearLocalStorage: mocks.clear,
}));
vi.mock('$app/common/helpers/toast/toast', () => ({
  toast: { error: mocks.error, processing: vi.fn() },
}));

import { request } from '$app/common/helpers/request';

function denied(
  status: number,
  url = '/api/v1/clients/client-id/products/bulk'
) {
  return request(
    'POST',
    url,
    { action: 'update' },
    {
      adapter: async (config) => {
        throw new AxiosError('Denied', 'ERR_BAD_REQUEST', config, undefined, {
          data: {
            message: 'Invalid selection',
            errors: { ids: ['Stale or ambiguous selection'] },
          },
          status,
          statusText: 'Denied',
          headers: {},
          config,
        });
      },
    }
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.embedded.mockReturnValue(false);
  vi.stubGlobal('window', {
    location: { reload: mocks.reload },
    dispatchEvent: mocks.dispatch,
  });
  vi.stubGlobal(
    'CustomEvent',
    class extends Event {
      detail: unknown;
      constructor(name: string, init?: CustomEventInit) {
        super(name);
        this.detail = init?.detail;
      }
    }
  );
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('client products authorization and validation', () => {
  it('rejects denied list authorization without logging a valid session out', async () => {
    await expect(
      denied(401, '/api/v1/clients/client-id/products?per_page=20')
    ).rejects.toMatchObject({ response: { status: 401 } });
    expect(mocks.error).toHaveBeenCalledWith('unauthorized_action');
    expect(mocks.clear).not.toHaveBeenCalled();
    expect(mocks.reload).not.toHaveBeenCalled();
  });
  it('rejects forbidden bulk actions so success handlers cannot run', async () => {
    await expect(denied(403)).rejects.toMatchObject({
      response: { status: 403 },
    });
    expect(mocks.error).toHaveBeenCalledWith('unauthorized_action');
  });
  it('rejects missing product endpoints so bulk success handlers cannot run', async () => {
    await expect(denied(404)).rejects.toMatchObject({
      response: { status: 404 },
    });
    expect(mocks.error).toHaveBeenCalledWith('record_not_found');
  });
  it('preserves missing-record handling for other endpoints', async () => {
    await expect(denied(404, '/api/v1/invoices')).resolves.toBeUndefined();
    expect(mocks.error).toHaveBeenCalledWith('record_not_found');
  });
  it('rejects stale/ambiguous selections and forwards backend validation messages', async () => {
    await expect(denied(422)).rejects.toMatchObject({
      response: { status: 422 },
    });
    const event = mocks.dispatch.mock.calls[0][0];
    expect(event.type).toBe('display.error.toaster');
    expect(event.detail.error.response.data.errors.ids).toEqual([
      'Stale or ambiguous selection',
    ]);
  });
  it('preserves embedded authentication failure reporting to the host', async () => {
    mocks.embedded.mockReturnValue(true);
    await expect(denied(401, '/api/v1/invoices')).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(mocks.postToHost).toHaveBeenCalledWith('error', { status: 401 });
    expect(mocks.clear).not.toHaveBeenCalled();
    expect(mocks.reload).not.toHaveBeenCalled();
  });
  it('keeps embedded rate limits from reloading or clearing the session', async () => {
    mocks.embedded.mockReturnValue(true);
    await expect(denied(429, '/api/v1/invoices')).rejects.toMatchObject({
      response: { status: 429 },
    });
    expect(mocks.error).toHaveBeenCalledWith('error_title');
    expect(mocks.postToHost).not.toHaveBeenCalled();
    expect(mocks.clear).not.toHaveBeenCalled();
    expect(mocks.reload).not.toHaveBeenCalled();
  });
  it('preserves the existing session-expiry behavior for other endpoints', async () => {
    await expect(denied(401, '/api/v1/invoices')).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(mocks.clear).toHaveBeenCalledOnce();
    expect(mocks.reload).toHaveBeenCalledOnce();
  });
});
