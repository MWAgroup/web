/**
 * Invoice Ninja (https://invoiceninja.com).
 *
 * @link https://github.com/invoiceninja/invoiceninja source repository
 *
 * @copyright Copyright (c) 2022. Invoice Ninja LLC (https://invoiceninja.com)
 *
 * @license https://www.elastic.co/licensing/elastic-license
 */

import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { date } from '$app/common/helpers';
import { route } from '$app/common/helpers/route';
import { useFormatMoney } from '$app/common/hooks/money/useFormatMoney';
import { useCurrentCompanyDateFormats } from '$app/common/hooks/useCurrentCompanyDateFormats';
import { useInvoiceEditorPaths } from '$app/common/hooks/useInvoiceEditor';
import { useReactSettings } from '$app/common/hooks/useReactSettings';
import { ClientProduct } from '$app/common/interfaces/client-product';
import { useClientQuery } from '$app/common/queries/clients';
import { DataTableColumns } from '$app/components/DataTable';
import { Link } from '$app/components/forms';
import { useClientProductCustomFields } from './useClientProductCustomFields';

export const defaultColumns: string[] = [
  'product_key',
  'notes',
  'quantity',
  'cost',
  'line_total',
  'invoice_number',
  'invoice_date',
];

export function useAllClientProductColumns() {
  const customFields = useClientProductCustomFields();

  const clientProductColumns: string[] = [
    'product_key',
    'notes',
    'quantity',
    'cost',
    'discount',
    'line_total',
    'invoice_number',
    'invoice_date',
    ...customFields.map((field) => field.label),
  ];

  return clientProductColumns;
}

export function useClientProductColumns() {
  const [t] = useTranslation();
  const { id } = useParams();

  const formatMoney = useFormatMoney();
  const invoicePaths = useInvoiceEditorPaths();
  const reactSettings = useReactSettings();
  const { dateFormat } = useCurrentCompanyDateFormats();
  const clientProductCustomFields = useClientProductCustomFields();

  const { data: client } = useClientQuery({ id, enabled: Boolean(id) });

  const formatClientMoney = (value: string | number) =>
    formatMoney(value, client?.country_id, client?.settings?.currency_id);

  const columns: DataTableColumns<ClientProduct> = [
    {
      column: 'product_key',
      id: 'product_key',
      label: t('product_key'),
      format: (_value, clientProduct) => (
        <Link to={route(invoicePaths.edit, { id: clientProduct.invoice_id })}>
          {clientProduct.line.product_key}
        </Link>
      ),
    },
    {
      column: 'notes',
      id: 'notes',
      label: t('notes'),
      format: (_value, clientProduct) => clientProduct.line.notes,
    },
    {
      column: 'quantity',
      id: 'quantity',
      label: t('quantity'),
      format: (_value, clientProduct) => clientProduct.line.quantity,
    },
    {
      column: 'cost',
      id: 'cost',
      label: t('cost'),
      format: (_value, clientProduct) =>
        formatClientMoney(clientProduct.line.cost),
    },
    {
      column: 'discount',
      id: 'discount',
      label: t('discount'),
      format: (_value, clientProduct) =>
        clientProduct.line.is_amount_discount
          ? formatClientMoney(clientProduct.line.discount)
          : `${clientProduct.line.discount}%`,
    },
    {
      column: 'line_total',
      id: 'line_total',
      label: t('line_total'),
      format: (_value, clientProduct) =>
        formatClientMoney(clientProduct.line.line_total),
    },
    {
      column: 'invoice_number',
      id: 'number',
      label: t('invoice_number'),
      format: (value, clientProduct) => (
        <Link to={route(invoicePaths.edit, { id: clientProduct.invoice_id })}>
          {value}
        </Link>
      ),
    },
    {
      column: 'invoice_date',
      id: 'date',
      label: t('invoice_date'),
      format: (value) => date(value, dateFormat),
    },
    ...clientProductCustomFields.map((field) => ({
      column: field.label,
      id: field.id,
      label: field.label,
      format: (_value: string | number, clientProduct: ClientProduct) =>
        clientProduct.line[field.id],
    })),
  ];

  const list: string[] =
    reactSettings?.react_table_columns?.clientProduct || defaultColumns;

  return columns
    .filter((column) => list.includes(column.column ?? ''))
    .sort(
      (a, b) => list.indexOf(a.column ?? '') - list.indexOf(b.column ?? '')
    );
}
