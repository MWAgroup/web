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
import { Link } from '$app/components/forms';
import { DataTableColumnsExtended } from '$app/pages/invoices/common/hooks/useInvoiceColumns';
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
    'created_at',
    'updated_at',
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

  const columns: DataTableColumnsExtended<ClientProduct, string> = [
      {
        column: 'product_key',
        id: 'product_key',
        label: t('product_key'),
        format: (value, clientProduct) => (
          <Link
            to={route(invoicePaths.edit, { id: clientProduct.invoice_id })}
          >
            {value}
          </Link>
        ),
      },
      {
        column: 'notes',
        id: 'notes',
        label: t('notes'),
      },
      {
        column: 'quantity',
        id: 'quantity',
        label: t('quantity'),
      },
      {
        column: 'cost',
        id: 'cost',
        label: t('cost'),
        format: (value) => formatClientMoney(value as number),
      },
      {
        column: 'discount',
        id: 'discount',
        label: t('discount'),
        format: (value, clientProduct) =>
          clientProduct.is_amount_discount
            ? formatClientMoney(value as number)
            : `${value}%`,
      },
      {
        column: 'line_total',
        id: 'line_total',
        label: t('line_total'),
        format: (value) => formatClientMoney(value as number),
      },
      {
        column: 'invoice_number',
        id: 'invoice_number',
        label: t('invoice_number'),
        format: (value, clientProduct) => (
          <Link
            to={route(invoicePaths.edit, { id: clientProduct.invoice_id })}
          >
            {value}
          </Link>
        ),
      },
      {
        column: 'invoice_date',
        id: 'invoice_date',
        label: t('invoice_date'),
          format: (value) => date(value, dateFormat),
        },
        ...clientProductCustomFields.map((field) => ({
          column: field.label,
          id: field.id,
          label: field.label,
        })),
        {
          column: 'created_at',
        id: 'created_at',
        label: t('created_at'),
        format: (value) => date(value, dateFormat),
      },
      {
        column: 'updated_at',
        id: 'updated_at',
        label: t('updated_at'),
        format: (value) => date(value, dateFormat),
      },
    ];

  const list: string[] =
    reactSettings?.react_table_columns?.clientProduct || defaultColumns;

  return columns
    .filter((column) => list.includes(column.column))
    .sort((a, b) => list.indexOf(a.column) - list.indexOf(b.column));
}
