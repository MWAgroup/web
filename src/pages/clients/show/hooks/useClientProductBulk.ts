/**
 * Invoice Ninja (https://invoiceninja.com).
 *
 * @link https://github.com/invoiceninja/invoiceninja source repository
 *
 * @copyright Copyright (c) 2022. Invoice Ninja LLC (https://invoiceninja.com)
 *
 * @license https://www.elastic.co/licensing/elastic-license
 */

import { useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { endpoint } from '$app/common/helpers';
import { request } from '$app/common/helpers/request';
import { route } from '$app/common/helpers/route';
import { toast } from '$app/common/helpers/toast/toast';
import { $refetch } from '$app/common/hooks/useRefetch';
import { InvoiceStatus } from '$app/common/enums/invoice-status';
import { ClientProduct } from '$app/common/interfaces/client-product';

export function clientProductsQueryKey(clientId: string | undefined) {
  return route('/api/v1/clients/:id/products', { id: clientId });
}

export function isClientProductLocked(clientProduct: ClientProduct) {
  return [InvoiceStatus.Cancelled, InvoiceStatus.Reversed].includes(
    String(clientProduct.invoice_status_id) as InvoiceStatus,
  );
}

export function useClientProductBulk() {
  const { id } = useParams();
  const queryClient = useQueryClient();

  return (
    action: 'update' | 'delete',
    ids: string[],
    fields?: Record<string, unknown>,
  ) => {
    toast.processing();

    return request(
      'POST',
      endpoint('/api/v1/clients/:id/products/bulk', { id }),
      {
        action,
        ids,
        ...(fields && { fields }),
      },
    ).then(() => {
      toast.success(
        action === 'delete' ? 'deleted_product' : 'updated_product',
      );

      $refetch(['invoices']);

      queryClient.invalidateQueries({
        queryKey: [clientProductsQueryKey(id)],
      });
    });
  };
}
