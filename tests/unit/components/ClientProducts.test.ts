import { createElement, type ReactElement, type ReactNode } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClientProduct } from '$app/common/interfaces/client-product';
import invoiceItems from '$tests/helpers/data/invoice_item';

const mocks = vi.hoisted(() => ({
  request: vi.fn(),
  invalidate: vi.fn(),
  refetch: vi.fn(),
  success: vi.fn(),
  navigate: vi.fn(),
  columns: [] as string[],
  hasPermission: vi.fn(),
}));

vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: mocks.invalidate }),
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => [(key: string) => key],
}));
vi.mock('react-router-dom', () => ({
  useParams: () => ({ id: 'client-id' }),
  useNavigate: () => mocks.navigate,
}));
vi.mock('$app/common/helpers', () => ({
  endpoint: (url: string, params: { id: string }) =>
    url.replace(':id', params.id),
  date: (value: string) => value,
}));
vi.mock('$app/common/helpers/request', () => ({ request: mocks.request }));
vi.mock('$app/common/helpers/toast/toast', () => ({
  toast: { processing: vi.fn(), success: mocks.success },
}));
vi.mock('$app/common/hooks/useRefetch', () => ({ $refetch: mocks.refetch }));
vi.mock('$app/common/hooks/money/useFormatMoney', () => ({
  useFormatMoney: () => (value: number) => `money:${value}`,
}));
vi.mock('$app/common/hooks/useCurrentCompanyDateFormats', () => ({
  useCurrentCompanyDateFormats: () => ({ dateFormat: 'yyyy-MM-dd' }),
}));
vi.mock('$app/common/hooks/permissions/useHasPermission', () => ({
  useHasPermission: () => mocks.hasPermission,
}));
vi.mock('$app/common/hooks/useInvoiceEditor', () => ({
  useInvoiceEditorPaths: () => ({ edit: '/invoices/:id/edit' }),
}));
vi.mock('$app/common/hooks/useReactSettings', () => ({
  useReactSettings: () => ({
    react_table_columns: { clientProduct: mocks.columns },
  }),
}));
vi.mock('$app/common/queries/clients', () => ({
  useClientQuery: () => ({ data: {} }),
}));
vi.mock('$app/pages/clients/show/hooks/useClientProductCustomFields', () => ({
  useClientProductCustomFields: () => [
    { id: 'custom_value1', label: 'Serial', definition: 'Serial' },
  ],
}));
vi.mock('$app/components/forms', () => ({
  Button: ({ children, ...props }: any) =>
    createElement('button', props, children),
  InputField: (props: any) => createElement('input', props),
  SelectField: (props: any) => createElement('select', props, props.children),
  Link: (props: any) => createElement('a', props, props.children),
}));
vi.mock('$app/components/forms/InputCustomField', () => ({
  InputCustomField: (props: any) => createElement('input', props),
}));
vi.mock('$app/components/Modal', () => ({
  Modal: ({ visible, children }: { visible: boolean; children: ReactNode }) =>
    visible ? createElement('section', {}, children) : null,
}));
vi.mock('$app/components/DataTable', () => ({
  DataTable: (props: any) => createElement('data-table', props),
}));
vi.mock('$app/components/DataTableColumnsPicker', () => ({
  DataTableColumnsPicker: () => null,
}));
vi.mock('$app/components/icons/Icon', () => ({ Icon: () => null }));
vi.mock('$app/components/dropdown/DropdownElement', () => ({
  DropdownElement: (props: any) =>
    createElement('button', props, props.children),
}));
vi.mock('$app/pages/invoices/common/hooks/useInvoiceFilters', () => ({
  useInvoiceFilters: () => [],
}));

import { EditClientProductsModal } from '$app/pages/clients/show/components/EditClientProductsModal';
import { useClientProductBulk } from '$app/pages/clients/show/hooks/useClientProductBulk';
import {
  useAllClientProductColumns,
  useClientProductColumns,
} from '$app/pages/clients/show/hooks/useClientProductColumns';
import Products from '$app/pages/clients/show/pages/Products';

const row: ClientProduct = {
  invoice_id: 'Opnel5aKBz',
  number: 'INV-0001',
  date: '2026-01-31',
  line_hash: 'a'.repeat(64),
  line: {
    ...invoiceItems[0],
    product_key: 'widget',
    notes: 'A blue widget',
    quantity: 2,
    cost: 10,
    line_total: 20,
    discount: 5,
    is_amount_discount: false,
    custom_value1: 'SN-123',
  },
};

let renderer: ReactTestRenderer;
function render(element: ReactElement) {
  act(() => {
    renderer = create(element);
  });
  return renderer;
}
function hook<T>(callback: () => T): T {
  let result!: T;
  function Harness() {
    result = callback();
    return null;
  }
  render(createElement(Harness));
  return result;
}
function button(name: string) {
  return renderer.root
    .findAllByType('button')
    .find((node) => node.props.children === name)!;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.hasPermission.mockReturnValue(true);
  mocks.request.mockResolvedValue({
    data: {
      data: { action: 'update', invoice_ids: [row.invoice_id], line_count: 1 },
    },
  });
  mocks.invalidate.mockResolvedValue(undefined);
  mocks.columns = [
    'product_key',
    'notes',
    'quantity',
    'cost',
    'discount',
    'line_total',
    'invoice_number',
    'invoice_date',
    'Serial',
    'created_at',
    'updated_at',
  ];
});
afterEach(() => {
  act(() => renderer?.unmount());
});

describe('client product columns', () => {
  it('renders nested line data while retaining flat backend sort names', () => {
    const columns = hook(useClientProductColumns);
    const byId = (id: string) => columns.find((column) => column.id === id)!;
    expect(byId('product_key').format?.('', row)).toMatchObject({
      props: { children: 'widget', to: '/invoices/Opnel5aKBz/edit' },
    });
    expect(byId('notes').format?.('', row)).toBe('A blue widget');
    expect(byId('quantity').format?.('', row)).toBe(2);
    expect(byId('cost').format?.('', row)).toBe('money:10');
    expect(byId('line_total').format?.('', row)).toBe('money:20');
    expect(byId('discount').format?.('', row)).toBe('5%');
    expect(
      byId('discount').format?.('', {
        ...row,
        line: { ...row.line, is_amount_discount: true },
      })
    ).toBe('money:5');
    expect(byId('custom_value1').format?.('', row)).toBe('SN-123');
    expect(byId('number').format?.(row.number, row)).toMatchObject({
      props: { children: row.number },
    });
    expect(byId('date').format?.(row.date, row)).toBe(row.date);
    expect(columns.map(({ id }) => id)).not.toContain('created_at');
    expect(columns.map(({ id }) => id)).not.toContain('updated_at');
    expect(
      columns.every(({ id, sortKey }) => !(sortKey ?? id).startsWith('line.'))
    ).toBe(true);
  });
  it('omits unavailable invoice timestamps from the column picker', () => {
    const columns = hook(useAllClientProductColumns);
    expect(columns).not.toContain('created_at');
    expect(columns).not.toContain('updated_at');
  });
});

describe('client product permissions', () => {
  it.each([
    true,
    false,
  ])('hides editing controls unless invoice editing is allowed (%s)', (allowed) => {
    mocks.hasPermission.mockReturnValue(allowed);
    render(createElement(Products));
    const table = renderer.root.findByType('data-table' as any);
    expect(mocks.hasPermission).toHaveBeenCalledWith('edit_invoice');
    expect(table.props.hideEditableOptions).toBe(!allowed);
  });
});

describe('client product mutations', () => {
  it('posts invoice/hash targets with flat fields and waits for fresh rows', async () => {
    const bulk = hook(useClientProductBulk);
    let finishRefresh!: () => void;
    mocks.invalidate.mockReturnValue(
      new Promise<void>((resolve) => {
        finishRefresh = resolve;
      })
    );
    const targets = [{ invoice_id: row.invoice_id, line_hash: row.line_hash }];
    let finished = false;
    const save = bulk('update', targets, { cost: 25 }).then(() => {
      finished = true;
    });
    await Promise.resolve();
    expect(mocks.request).toHaveBeenCalledWith(
      'POST',
      '/api/v1/clients/client-id/products/bulk',
      { action: 'update', ids: targets, fields: { cost: 25 } }
    );
    expect(mocks.refetch).toHaveBeenCalledWith(['invoices']);
    expect(mocks.invalidate).toHaveBeenCalledWith({
      queryKey: ['/api/v1/clients/client-id/products'],
    });
    expect(finished).toBe(false);
    finishRefresh();
    await save;
    expect(finished).toBe(true);
  });

  it('prefills from row.line and submits only edited fields, including cleared text', async () => {
    const onClose = vi.fn();
    render(
      createElement(EditClientProductsModal, {
        rows: [row],
        visible: true,
        onClose,
      })
    );
    const input = (label: string) =>
      renderer.root
        .findAllByType('input')
        .find((node) => node.props.label === label)!;
    expect(input('product_key').props.value).toBe('widget');
    expect(input('cost').props.value).toBe('10');
    expect(
      renderer.root
        .findAllByType('input')
        .find((node) => node.props.field === 'custom_value1')?.props
        .defaultValue
    ).toBe('SN-123');
    expect(JSON.stringify(renderer.toJSON())).toContain('INV-0001');
    act(() => {
      input('cost').props.onValueChange('25');
      input('notes').props.onValueChange('');
      input('tax_rate 1').props.onValueChange('20');
    });
    await act(async () => {
      button('save').props.onClick();
    });
    expect(mocks.request).toHaveBeenCalledWith(
      'POST',
      '/api/v1/clients/client-id/products/bulk',
      {
        action: 'update',
        ids: [{ invoice_id: row.invoice_id, line_hash: row.line_hash }],
        fields: {
          cost: 25,
          notes: '',
          tax_rate1: 20,
        },
      }
    );
    expect(onClose).toHaveBeenCalledOnce();
  });

  it.each([
    403, 404, 422,
  ])('keeps failed edits open and ready to retry after %s', async (status) => {
    mocks.request.mockRejectedValue({ response: { status } });
    const onClose = vi.fn();
    render(
      createElement(EditClientProductsModal, {
        rows: [row],
        visible: true,
        onClose,
      })
    );
    act(() =>
      renderer.root
        .findAllByType('input')
        .find((node) => node.props.label === 'cost')!
        .props.onValueChange('25')
    );
    await act(async () => {
      button('save').props.onClick();
    });
    expect(onClose).not.toHaveBeenCalled();
    expect(mocks.success).not.toHaveBeenCalled();
    expect(mocks.invalidate).not.toHaveBeenCalled();
    expect(button('save').props.disabled).toBe(false);
  });

  it('keeps mass fields blank until changed and uses every returned pair', async () => {
    const second = { ...row, line_hash: 'b'.repeat(64) };
    render(
      createElement(EditClientProductsModal, {
        rows: [row, second],
        visible: true,
        onClose: vi.fn(),
      })
    );
    const quantity = renderer.root
      .findAllByType('input')
      .find((node) => node.props.label === 'quantity')!;
    expect(quantity.props.value).toBe('');
    act(() => quantity.props.onValueChange('3'));
    await act(async () => {
      button('save').props.onClick();
    });
    expect(mocks.request.mock.calls[0][2]).toEqual({
      action: 'update',
      ids: [row, second].map(({ invoice_id, line_hash }) => ({
        invoice_id,
        line_hash,
      })),
      fields: { quantity: 3 },
    });
  });

  it('refreshes on revisiting the list, clears selections on refetch, and deletes via pairs', async () => {
    render(createElement(Products));
    const table = renderer.root.findByType('data-table' as any);
    expect(table.props.endpoint).toContain('sort=date|desc');
    expect(table.props.clearSelectionOnRefetch).toBe(true);
    expect(table.props.staleTime).toBe(0);
    const displayed = table.props.transformResources([row, row], 1);
    expect(displayed[0].id).not.toBe(displayed[1].id);
    act(() => table.props.customActions[1](displayed[0]).props.onClick());
    await act(async () => {
      button('delete').props.onClick();
    });
    expect(mocks.request).toHaveBeenCalledWith(
      'POST',
      '/api/v1/clients/client-id/products/bulk',
      {
        action: 'delete',
        ids: [{ invoice_id: row.invoice_id, line_hash: row.line_hash }],
      }
    );
    expect(renderer.root.findAllByType('section')).toHaveLength(0);
  });

  it.each([
    403, 404, 422,
  ])('keeps failed deletes open for retry after %s', async (status) => {
    mocks.request.mockRejectedValue({ response: { status } });
    render(createElement(Products));
    const table = renderer.root.findByType('data-table' as any);
    act(() =>
      table.props.customBulkActions[1]({
        selectedResources: [row],
      }).props.onClick()
    );
    await act(async () => {
      button('delete').props.onClick();
    });
    expect(renderer.root.findAllByType('section')).toHaveLength(1);
    expect(button('delete').props.disabled).toBe(false);
    expect(mocks.success).not.toHaveBeenCalled();
  });
});

describe('mass edit partial updates', () => {
  function massInput(label: string) {
    return renderer.root
      .findAllByType('input')
      .find((node) => node.props.label === label)!;
  }

  function renderMassEdit() {
    render(
      createElement(EditClientProductsModal, {
        rows: [row, { ...row, line_hash: 'b'.repeat(64) }],
        visible: true,
        onClose: vi.fn(),
      })
    );
  }

  it('omits unchanged blank fields when changing only cost', async () => {
    renderMassEdit();
    act(() => {
      massInput('product_key').props.onValueChange('');
      massInput('notes').props.onValueChange('');
      renderer.root
        .findAllByType('input')
        .find((node) => node.props.field === 'custom_value1')!
        .props.onValueChange('');
    });
    expect(button('save').props.disabled).toBe(true);
    act(() => massInput('cost').props.onValueChange('149'));
    await act(async () => button('save').props.onClick());
    expect(mocks.request.mock.calls[0][2].fields).toEqual({ cost: 149 });
  });

  it('preserves explicit zero and an intentionally cleared text field', async () => {
    renderMassEdit();
    act(() => massInput('notes').props.onValueChange('temporary'));
    act(() => {
      massInput('notes').props.onValueChange('');
      massInput('cost').props.onValueChange('0');
    });
    await act(async () => button('save').props.onClick());
    expect(mocks.request.mock.calls[0][2].fields).toEqual({
      notes: '',
      cost: 0,
    });
  });
});

describe('invoice discount type is display only', () => {
  it.each([
    true,
    false,
  ])('displays the current type as plain text without an input (%s)', (isAmount) => {
    render(
      createElement(EditClientProductsModal, {
        rows: [{ ...row, line: { ...row.line, is_amount_discount: isAmount } }],
        visible: true,
        onClose: vi.fn(),
      })
    );
    const type = renderer.root.findByType('output');
    expect(type.props.children).toBe(isAmount ? 'amount' : 'percent');
    expect(type.props.onValueChange).toBeUndefined();
    expect(
      renderer.root
        .findAllByType('input')
        .some((node) => node.props.label === 'type')
    ).toBe(false);
    expect(renderer.root.findAllByType('select')).toHaveLength(0);
  });

  it('displays both types for a mixed selection and submits only the discount value', async () => {
    render(
      createElement(EditClientProductsModal, {
        rows: [
          row,
          {
            ...row,
            line_hash: 'b'.repeat(64),
            line: { ...row.line, is_amount_discount: true },
          },
        ],
        visible: true,
        onClose: vi.fn(),
      })
    );
    const input = (label: string) =>
      renderer.root
        .findAllByType('input')
        .find((node) => node.props.label === label)!;
    expect(renderer.root.findByType('output').props.children).toBe(
      'percent / amount'
    );
    act(() => input('discount').props.onValueChange('7'));
    await act(async () => button('save').props.onClick());
    expect(mocks.request.mock.calls[0][2].fields).toEqual({ discount: 7 });
  });
});
