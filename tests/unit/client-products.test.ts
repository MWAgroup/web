import { describe, expect, it } from 'vitest';
import {
  clientProductRows,
  clientProductTargets,
  isClientProductsUrl,
} from '$app/common/helpers/client-products';
import { ClientProduct } from '$app/common/interfaces/client-product';
import invoiceItems from '$tests/helpers/data/invoice_item';

const row: ClientProduct = {
  invoice_id: 'Opnel5aKBz',
  number: 'INV-0001',
  date: '2026-01-31',
  line_hash: 'a'.repeat(64),
  line: { ...invoiceItems[0], product_key: 'widget', custom_value1: 'SN-123' },
};

describe('client product identities', () => {
  it('distinguishes identical displayed lines and keeps API selections as returned pairs', () => {
    const displayed = clientProductRows([row, row], 1);
    expect(new Set(displayed.map(({ id }) => id)).size).toBe(2);
    expect(clientProductRows([row], 2)[0].id).not.toBe(displayed[0].id);
    expect(displayed[0].line).toBe(row.line);
    expect(clientProductTargets(displayed)).toEqual([
      { invoice_id: row.invoice_id, line_hash: row.line_hash },
      { invoice_id: row.invoice_id, line_hash: row.line_hash },
    ]);
    expect(row).not.toHaveProperty('id');
  });

  it('preserves a server hash even when JavaScript sees different line data', () => {
    const changedRow = { ...row, line: { ...row.line, cost: 999 } };
    expect(clientProductTargets([changedRow])).toEqual([
      { invoice_id: row.invoice_id, line_hash: row.line_hash },
    ]);
  });

  it.each([
    ['/api/v1/clients/client-id/products', true],
    [
      'https://example.test/api/v1/clients/client-id/products?sort=date|desc',
      true,
    ],
    ['/api/v1/clients/client-id/products/bulk', true],
    ['/api/v1/products', false],
    ['/api/v1/clients/client-id/products-other', false],
    [undefined, false],
  ])('recognizes product queries: %s', (url, expected) => {
    expect(isClientProductsUrl(url)).toBe(expected);
  });
});
