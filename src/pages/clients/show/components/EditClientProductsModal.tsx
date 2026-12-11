/**
 * Invoice Ninja (https://invoiceninja.com).
 *
 * @link https://github.com/invoiceninja/invoiceninja source repository
 *
 * @copyright Copyright (c) 2022. Invoice Ninja LLC (https://invoiceninja.com)
 *
 * @license https://www.elastic.co/licensing/elastic-license
 */

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { clientProductTargets } from '$app/common/helpers/client-products';
import { ClientProduct } from '$app/common/interfaces/client-product';
import { Button, InputField } from '$app/components/forms';
import { InputCustomField } from '$app/components/forms/InputCustomField';
import { Modal } from '$app/components/Modal';
import { useClientProductBulk } from '../hooks/useClientProductBulk';
import { useClientProductCustomFields } from '../hooks/useClientProductCustomFields';

interface Props {
  rows: ClientProduct[];
  visible: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

const textFields = [
  'product_key',
  'notes',
  'tax_name1',
  'tax_name2',
  'tax_name3',
  'custom_value1',
  'custom_value2',
  'custom_value3',
  'custom_value4',
] as const;
const numberFields = [
  'cost',
  'quantity',
  'discount',
  'tax_rate1',
  'tax_rate2',
  'tax_rate3',
] as const;

export function EditClientProductsModal({
  rows,
  visible,
  onClose,
  onSaved,
}: Props) {
  const [t] = useTranslation();
  const bulk = useClientProductBulk();
  const customFields = useClientProductCustomFields();

  const isMass = rows.length > 1;
  const discountType = Array.from(
    new Set(
      rows.map(({ line }) => t(line.is_amount_discount ? 'amount' : 'percent'))
    )
  ).join(' / ');

  const [values, setValues] = useState<Record<string, string>>({});
  const [changedFields, setChangedFields] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!visible) {
      return;
    }

    if (rows.length === 1) {
      const line = rows[0].line;
      const initial: Record<string, string> = {};

      [...textFields, ...numberFields].forEach((key) => {
        initial[key] = String(line[key] ?? '');
      });

      setValues(initial);
    } else {
      setValues({});
    }
    setChangedFields(new Set());
  }, [visible, rows]);

  const change = (key: string, value: string | number | boolean) => {
    // Blur callbacks from custom fields must not turn untouched blanks into edits.
    if (String(value) === (values[key] ?? '')) {
      return;
    }
    setValues((current) => ({ ...current, [key]: String(value) }));
    setChangedFields((current) => new Set(current).add(key));
  };

  const save = () => {
    const fields: Record<string, unknown> = {};

    changedFields.forEach((key) => {
      const value = values[key];
      const isNumber = (numberFields as readonly string[]).includes(key);

      if (value === '' && isNumber) {
        return;
      }

      fields[key] = isNumber ? Number(value) : value;
    });

    if (!Object.keys(fields).length) {
      return;
    }

    setIsSaving(true);

    bulk('update', clientProductTargets(rows), fields)
      .then(() => {
        onSaved?.();
        onClose();
      })
      .catch(() => {})
      .finally(() => setIsSaving(false));
  };

  return (
    <Modal
      title={t('edit')}
      visible={visible}
      onClose={() => !isSaving && onClose()}
      size="large"
      overflowVisible
    >
      <div className="flex flex-col space-y-4">
        <div className="max-h-48 overflow-auto text-sm border rounded">
          <table className="w-full">
            <thead>
              <tr className="text-left">
                <th className="p-2">{t('product_key')}</th>
                <th className="p-2">{t('notes')}</th>
                <th className="p-2">{t('quantity')}</th>
                <th className="p-2">{t('cost')}</th>
                <th className="p-2">{t('discount')}</th>
                {customFields.map((field) => (
                  <th key={field.id} className="p-2">
                    {field.label}
                  </th>
                ))}
                <th className="p-2">{t('invoice_number')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={`${row.invoice_id}-${row.line_hash}-${index}`}>
                  <td className="p-2">{row.line.product_key}</td>
                  <td className="p-2">{row.line.notes}</td>
                  <td className="p-2">{row.line.quantity}</td>
                  <td className="p-2">{row.line.cost}</td>
                  <td className="p-2">
                    {row.line.discount}
                    {!row.line.is_amount_discount && row.line.discount
                      ? '%'
                      : ''}
                  </td>
                  {customFields.map((field) => (
                    <td key={field.id} className="p-2">
                      {String(row.line[field.id] ?? '')}
                    </td>
                  ))}
                  <td className="p-2">{row.number}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {isMass && (
          <span className="text-sm">
            {t('products')}: {rows.length}
          </span>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            changeOverride
            label={t('product_key')}
            value={values.product_key ?? ''}
            onValueChange={(value) => change('product_key', value)}
          />
          <InputField
            changeOverride
            label={t('quantity')}
            type="number"
            value={values.quantity ?? ''}
            onValueChange={(value) => change('quantity', value)}
          />
          <InputField
            changeOverride
            label={t('cost')}
            type="number"
            value={values.cost ?? ''}
            onValueChange={(value) => change('cost', value)}
          />
          <InputField
            changeOverride
            label={t('discount')}
            type="number"
            value={values.discount ?? ''}
            onValueChange={(value) => change('discount', value)}
          />
          <div className="flex flex-col space-y-2">
            <label
              htmlFor="client-product-discount-type"
              className="text-sm font-medium"
            >
              {t('type')}
            </label>
            <output id="client-product-discount-type" className="text-sm">
              {discountType}
            </output>
          </div>
          {[1, 2, 3].map((index) => (
            <div key={index} className="flex flex-col space-y-4">
              <InputField
                changeOverride
                label={`${t('tax_name')} ${index}`}
                value={values[`tax_name${index}`] ?? ''}
                onValueChange={(value) => change(`tax_name${index}`, value)}
              />
              <InputField
                changeOverride
                label={`${t('tax_rate')} ${index}`}
                type="number"
                value={values[`tax_rate${index}`] ?? ''}
                onValueChange={(value) => change(`tax_rate${index}`, value)}
              />
            </div>
          ))}
          {customFields.map((field) => (
            <div key={field.id}>
              <label className="text-sm font-medium">{field.label}</label>
              <InputCustomField
                field={field.id as string}
                defaultValue={values[field.id as string] ?? ''}
                value={field.definition}
                onValueChange={(value) => change(field.id as string, value)}
              />
            </div>
          ))}
        </div>

        <InputField
          changeOverride
          element="textarea"
          label={t('notes')}
          value={values.notes ?? ''}
          onValueChange={(value) => change('notes', value)}
        />

        <div className="flex justify-end space-x-2">
          <Button type="secondary" onClick={onClose} disabled={isSaving}>
            {t('cancel')}
          </Button>
          <Button
            onClick={save}
            disabled={isSaving || changedFields.size === 0}
          >
            {t('save')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
