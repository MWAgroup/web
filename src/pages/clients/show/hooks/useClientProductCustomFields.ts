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
import { customField } from '$app/components/CustomField';

export interface ClientProductCustomField {
  id: 'custom_value1' | 'custom_value2' | 'custom_value3' | 'custom_value4';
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
        id: `custom_value${i}` as ClientProductCustomField['id'],
        label: customField(definition).label(),
        definition,
      });
    }
  }

  return fields;
}
