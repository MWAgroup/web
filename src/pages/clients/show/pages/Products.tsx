/**
 * Invoice Ninja (https://invoiceninja.com).
 *
 * @link https://github.com/invoiceninja/invoiceninja source repository
 *
 * @copyright Copyright (c) 2022. Invoice Ninja LLC (https://invoiceninja.com)
 *
 * @license https://www.elastic.co/licensing/elastic-license
 */

import { useNavigate, useParams } from 'react-router-dom';
import { route } from '$app/common/helpers/route';
import { useInvoiceEditorPaths } from '$app/common/hooks/useInvoiceEditor';
import { ClientProduct } from '$app/common/interfaces/client-product';
import { DataTable } from '$app/components/DataTable';
import { DataTableColumnsPicker } from '$app/components/DataTableColumnsPicker';
import { useInvoiceFilters } from '$app/pages/invoices/common/hooks/useInvoiceFilters';
import {
  defaultColumns,
  useAllClientProductColumns,
  useClientProductColumns,
} from '../hooks/useClientProductColumns';

export default function Products() {
  const { id } = useParams();
  const navigate = useNavigate();

  const invoicePaths = useInvoiceEditorPaths();

  const filters = useInvoiceFilters();
  const columns = useClientProductColumns();
  const clientProductColumns = useAllClientProductColumns();

  return (
    <DataTable<ClientProduct>
      resource="client_product"
      endpoint={route('/api/v1/clients/:id/products', { id })}
      columns={columns}
      customFilters={filters}
      customFilterPlaceholder="status"
      rightSide={
        <DataTableColumnsPicker
          table="clientProduct"
          columns={clientProductColumns as unknown as string[]}
          defaultColumns={defaultColumns}
        />
      }
      onTableRowClick={(clientProduct) =>
        navigate(route(invoicePaths.edit, { id: clientProduct.invoice_id }))
      }
      hideEditableOptions
      withoutDefaultBulkActions
      withoutPageAsPreference
    />
  );
}
