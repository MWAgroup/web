/**
 * Invoice Ninja (https://invoiceninja.com).
 *
 * @link https://github.com/invoiceninja/invoiceninja source repository
 *
 * @copyright Copyright (c) 2022. Invoice Ninja LLC (https://invoiceninja.com)
 *
 * @license https://www.elastic.co/licensing/elastic-license
 */

export interface ClientProduct {
  id: string;
  invoice_id: string;
  client_id: string;
  user_id: string;
  assigned_user_id: string;
  line_number: number;
  invoice_number: string;
  invoice_date: string;
  invoice_status_id: string;
  product_key: string;
  notes: string;
  cost: number;
  quantity: number;
  discount: number;
  is_amount_discount: boolean;
  line_total: number;
  tax_name1: string;
  tax_name2: string;
  tax_name3: string;
  tax_rate1: number;
  tax_rate2: number;
  tax_rate3: number;
  custom_value1: string;
  custom_value2: string;
  custom_value3: string;
  custom_value4: string;
  type_id: string;
  is_deleted: boolean;
  archived_at: number;
  created_at: number;
  updated_at: number;
}
