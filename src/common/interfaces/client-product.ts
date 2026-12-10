/**
 * Invoice Ninja (https://invoiceninja.com).
 *
 * @link https://github.com/invoiceninja/invoiceninja source repository
 *
 * @copyright Copyright (c) 2022. Invoice Ninja LLC (https://invoiceninja.com)
 *
 * @license https://www.elastic.co/licensing/elastic-license
 */

import { InvoiceItem } from './invoice-item';

export interface ClientProductTarget {
  invoice_id: string;
  line_hash: string;
}

export interface ClientProduct extends ClientProductTarget {
  number: string;
  date: string;
  line: InvoiceItem;
}

export interface ClientProductRow extends ClientProduct {
  // Used only by the table's checkboxes, never by the bulk endpoint.
  id: string;
}
