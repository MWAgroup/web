import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import { act, create } from 'react-test-renderer';
import { expect, it } from 'vitest';
import { useRefetch } from '$app/common/hooks/useRefetch';

it.each([
  'invoices',
  'payments',
] as const)('invalidates all client line lists after %s change', (entity) => {
  const client = new QueryClient();
  const productKeys = [
    ['/api/v1/clients/first/products', 'page=1'],
    ['/api/v1/clients/second/products', 'page=2'],
    ['table-prefix', '/api/v1/clients/first/products', 'page=3'],
  ];
  const unrelated = ['/api/v1/products'];
  [...productKeys, unrelated].forEach((key) => client.setQueryData(key, []));
  let refetch!: ReturnType<typeof useRefetch>;
  function Harness() {
    refetch = useRefetch();
    return null;
  }
  let renderer!: ReturnType<typeof create>;
  act(() => {
    renderer = create(
      createElement(QueryClientProvider, { client }, createElement(Harness))
    );
  });
  act(() => refetch([entity]));
  productKeys.forEach((key) =>
    expect(client.getQueryState(key)?.isInvalidated).toBe(true)
  );
  expect(client.getQueryState(unrelated)?.isInvalidated).toBe(false);
  act(() => renderer.unmount());
  client.clear();
});
