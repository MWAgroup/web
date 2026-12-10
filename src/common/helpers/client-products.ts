import {
  ClientProduct,
  ClientProductRow,
  ClientProductTarget,
} from '../interfaces/client-product';

export function clientProductRows(
  rows: ClientProduct[],
  page: number
): ClientProductRow[] {
  return rows.map((row, index) => ({
    ...row,
    // Identical lines share a hash. Page and display index distinguish them.
    id: `${row.invoice_id}-${row.line_hash}-${page}-${index}`,
  }));
}

export function clientProductTargets(
  rows: ClientProductTarget[]
): ClientProductTarget[] {
  return rows.map(({ invoice_id, line_hash }) => ({ invoice_id, line_hash }));
}

export function isClientProductsUrl(url: unknown): url is string {
  return (
    typeof url === 'string' &&
    /\/api\/v1\/clients\/[^/?]+\/products(?:\/bulk)?(?:\?|$)/.test(url)
  );
}
