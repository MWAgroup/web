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
import { useHasPermission } from '$app/common/hooks/permissions/useHasPermission';
import { Icon } from '$app/components/icons/Icon';
import { DropdownElement } from '$app/components/dropdown/DropdownElement';
import { CustomBulkAction } from '$app/components/DataTable';
import { EditClientProductsModal } from '../components/EditClientProductsModal';
import { DeleteClientProductsModal } from '../components/DeleteClientProductsModal';
import {
  isClientProductLocked,
  useClientProductBulk,
} from '../hooks/useClientProductBulk';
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
  const [t] = useTranslation();
  const navigate = useNavigate();
  const bulk = useClientProductBulk();
  const hasPermission = useHasPermission();

  const [editRows, setEditRows] = useState<ClientProduct[]>([]);
  const [deleteRows, setDeleteRows] = useState<ClientProduct[]>([]);
  const [clearSelection, setClearSelection] = useState<(() => void) | null>(
    null,
  );

  const canEdit = (rows: ClientProduct[]) =>
    hasPermission('edit_invoice') &&
    rows.every((row) => !isClientProductLocked(row) && !row.is_deleted);

  const customActions = [
    (clientProduct: ClientProduct) =>
      canEdit([clientProduct]) && (
        <DropdownElement
          onClick={() => setEditRows([clientProduct])}
          icon={<Icon element={MdEdit} />}
        >
          {t('edit')}
        </DropdownElement>
      ),
    (clientProduct: ClientProduct) =>
      canEdit([clientProduct]) && (
        <DropdownElement
          onClick={() => setDeleteRows([clientProduct])}
          icon={<Icon element={MdDelete} />}
        >
          {t('delete')}
        </DropdownElement>
      ),
  ];

  const customBulkActions: CustomBulkAction<ClientProduct>[] = [
    ({ selectedResources, setSelected }) =>
      canEdit(selectedResources) && (
        <DropdownElement
          onClick={() => {
            setClearSelection(() => () => setSelected([]));
            setEditRows(selectedResources);
          }}
          icon={<Icon element={MdEdit} />}
        >
          {t('edit')}
        </DropdownElement>
      ),
    ({ selectedResources, setSelected }) =>
      canEdit(selectedResources) && (
        <DropdownElement
          onClick={() => {
            setClearSelection(() => () => setSelected([]));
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
        withResourcefulActions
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
        onSaved={() => clearSelection?.()}
      />

      <DeleteClientProductsModal
        visible={deleteRows.length > 0}
        count={deleteRows.length}
        onClose={() => setDeleteRows([])}
        onConfirm={() => {
          bulk(
            'delete',
            deleteRows.map((row) => row.id),
          ).then(() => clearSelection?.()).catch(() => {});
          setDeleteRows([]);
        }}
      />
    </>
  );
}
