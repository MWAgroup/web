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

const textFields = ['product_key', 'notes'] as const;
const numberFields = ['cost', 'quantity', 'discount'] as const;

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

  const [values, setValues] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!visible) {
      return;
    }

    if (rows.length === 1) {
      const row = rows[0] as unknown as Record<string, unknown>;
      const initial: Record<string, string> = {};

      [
        ...textFields,
        ...numberFields,
        ...customFields.map((field) => field.id as string),
      ].forEach((key) => {
        initial[key] = row[key] === null ? '' : String(row[key] ?? '');
      });

      setValues(initial);
    } else {
      setValues({});
    }
  }, [visible, rows]);

  const change = (key: string, value: string | number | boolean) =>
    setValues((current) => ({ ...current, [key]: String(value) }));

  const save = () => {
    const fields: Record<string, unknown> = {};

    Object.entries(values).forEach(([key, value]) => {
      if (value === '') {
        return;
      }

      fields[key] = (numberFields as readonly string[]).includes(key)
        ? Number(value)
        : value;
    });

    if (!Object.keys(fields).length) {
      return;
    }

    setIsSaving(true);

    bulk(
      'update',
      rows.map((row) => row.id),
      fields,
    )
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
      onClose={onClose}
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
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="p-2">{row.product_key}</td>
                  <td className="p-2">{row.notes}</td>
                  <td className="p-2">{row.quantity}</td>
                  <td className="p-2">{row.cost}</td>
                  <td className="p-2">
                    {row.discount}
                    {!row.is_amount_discount && row.discount ? '%' : ''}
                  </td>
                  {customFields.map((field) => (
                    <td key={field.id} className="p-2">
                      {String(row[field.id] ?? '')}
                    </td>
                  ))}
                  <td className="p-2">{row.invoice_number}</td>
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
            label={t('product_key')}
            value={values.product_key ?? ''}
            onValueChange={(value) => change('product_key', value)}
          />
          <InputField
            label={t('quantity')}
            type="number"
            value={values.quantity ?? ''}
            onValueChange={(value) => change('quantity', value)}
          />
          <InputField
            label={t('cost')}
            type="number"
            value={values.cost ?? ''}
            onValueChange={(value) => change('cost', value)}
          />
          <InputField
            label={t('discount')}
            type="number"
            value={values.discount ?? ''}
            onValueChange={(value) => change('discount', value)}
          />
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
          element="textarea"
          label={t('notes')}
          value={values.notes ?? ''}
          onValueChange={(value) => change('notes', value)}
        />

        <div className="flex justify-end space-x-2">
          <Button type="secondary" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button onClick={save} disabled={isSaving}>
            {t('save')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
