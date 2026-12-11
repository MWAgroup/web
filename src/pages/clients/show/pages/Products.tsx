/**
 * Invoice Ninja (https://invoiceninja.com).
 *
 * @link https://github.com/invoiceninja/invoiceninja source repository
 *
 * @copyright Copyright (c) 2022. Invoice Ninja LLC (https://invoiceninja.com)
 *
 * @license https://www.elastic.co/licensing/elastic-license
 */

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MdDelete, MdEdit } from 'react-icons/md';
import { useNavigate, useParams } from 'react-router-dom';
import {
  clientProductRows,
  clientProductTargets,
} from '$app/common/helpers/client-products';
import { route } from '$app/common/helpers/route';
import { useHasPermission } from '$app/common/hooks/permissions/useHasPermission';
import { useInvoiceEditorPaths } from '$app/common/hooks/useInvoiceEditor';
import { ClientProduct } from '$app/common/interfaces/client-product';
import { CustomBulkAction, DataTable } from '$app/components/DataTable';
import { DataTableColumnsPicker } from '$app/components/DataTableColumnsPicker';
import { DropdownElement } from '$app/components/dropdown/DropdownElement';
import { Icon } from '$app/components/icons/Icon';
import { useInvoiceFilters } from '$app/pages/invoices/common/hooks/useInvoiceFilters';
import { DeleteClientProductsModal } from '../components/DeleteClientProductsModal';
import { EditClientProductsModal } from '../components/EditClientProductsModal';
import { useClientProductBulk } from '../hooks/useClientProductBulk';
import {
  defaultColumns,
  useAllClientProductColumns,
  useClientProductColumns,
} from '../hooks/useClientProductColumns';

export default function Products() {
  const { id } = useParams();
  const [t] = useTranslation();
  const navigate = useNavigate();
  const bulk = useClientProductBulk();
  const hasPermission = useHasPermission();

  const [editRows, setEditRows] = useState<ClientProduct[]>([]);
  const [deleteRows, setDeleteRows] = useState<ClientProduct[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);

  const customActions = [
    (clientProduct: ClientProduct) => (
      <DropdownElement
        onClick={() => setEditRows([clientProduct])}
        icon={<Icon element={MdEdit} />}
      >
        {t('edit')}
      </DropdownElement>
    ),
    (clientProduct: ClientProduct) => (
      <DropdownElement
        onClick={() => setDeleteRows([clientProduct])}
        icon={<Icon element={MdDelete} />}
      >
        {t('delete')}
      </DropdownElement>
    ),
  ];

  const customBulkActions: CustomBulkAction<ClientProduct>[] = [
    ({ selectedResources }) => (
      <DropdownElement
        onClick={() => {
          setEditRows(selectedResources);
        }}
        icon={<Icon element={MdEdit} />}
      >
        {t('edit')}
      </DropdownElement>
    ),
    ({ selectedResources }) => (
      <DropdownElement
        onClick={() => {
          setDeleteRows(selectedResources);
        }}
        icon={<Icon element={MdDelete} />}
      >
        {t('delete')}
      </DropdownElement>
    ),
  ];

  const invoicePaths = useInvoiceEditorPaths();

  const filters = useInvoiceFilters();
  const columns = useClientProductColumns();
  const clientProductColumns = useAllClientProductColumns();

  return (
    <>
      <DataTable<ClientProduct>
        key={id}
        resource="client_product"
        endpoint={route('/api/v1/clients/:id/products?sort=date|desc', { id })}
        transformResources={clientProductRows}
        clearSelectionOnRefetch
        staleTime={0}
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
        withResourcefulActions
        hideEditableOptions={!hasPermission('edit_invoice')}
        customActions={customActions}
        customBulkActions={customBulkActions}
        showArchive={() => false}
        showRestore={() => false}
        showDelete={() => false}
        withoutDefaultBulkActions
        withoutPageAsPreference
      />

      <EditClientProductsModal
        rows={editRows}
        visible={editRows.length > 0}
        onClose={() => setEditRows([])}
      />

      <DeleteClientProductsModal
        visible={deleteRows.length > 0}
        count={deleteRows.length}
        isDeleting={isDeleting}
        onClose={() => setDeleteRows([])}
        onConfirm={() => {
          setIsDeleting(true);
          bulk('delete', clientProductTargets(deleteRows))
            .then(() => setDeleteRows([]))
            .catch(() => {})
            .finally(() => setIsDeleting(false));
        }}
      />
    </>
  );
}
