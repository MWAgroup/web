/**
 * Invoice Ninja (https://invoiceninja.com).
 *
 * @link https://github.com/invoiceninja/invoiceninja source repository
 *
 * @copyright Copyright (c) 2022. Invoice Ninja LLC (https://invoiceninja.com)
 *
 * @license https://www.elastic.co/licensing/elastic-license
 */

import { useCurrentCompany } from '$app/common/hooks/useCurrentCompany';
import { ClientProduct } from '$app/common/interfaces/client-product';
import { customField } from '$app/components/CustomField';

export interface ClientProductCustomField {
  id: keyof ClientProduct;
  label: string;
  definition: string;
}

export function useClientProductCustomFields() {
  const company = useCurrentCompany();

  const fields: ClientProductCustomField[] = [];

  for (let i = 1; i < 5; i++) {
    const definition = company?.custom_fields?.[`product${i}`];

    if (definition) {
      fields.push({
        id: `custom_value${i}` as keyof ClientProduct,
        label: customField(definition).label(),
        definition,
      });
    }
  }

  return fields;
}
