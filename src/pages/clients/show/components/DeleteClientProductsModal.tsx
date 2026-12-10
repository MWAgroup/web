/**
 * Invoice Ninja (https://invoiceninja.com).
 *
 * @link https://github.com/invoiceninja/invoiceninja source repository
 *
 * @copyright Copyright (c) 2022. Invoice Ninja LLC (https://invoiceninja.com)
 *
 * @license https://www.elastic.co/licensing/elastic-license
 */

import { useTranslation } from 'react-i18next';
import { Button } from '$app/components/forms';
import { Modal } from '$app/components/Modal';

interface Props {
  visible: boolean;
  count: number;
  isDeleting?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteClientProductsModal(props: Props) {
  const [t] = useTranslation();

  return (
    <Modal
      title={t('are_you_sure')}
      text={`${t('delete')}: ${props.count}`}
      visible={props.visible}
      onClose={() => !props.isDeleting && props.onClose()}
    >
      <div className="flex justify-end space-x-2">
        <Button
          type="secondary"
          onClick={props.onClose}
          disabled={props.isDeleting}
        >
          {t('cancel')}
        </Button>
        <Button onClick={props.onConfirm} disabled={props.isDeleting}>
          {t('delete')}
        </Button>
      </div>
    </Modal>
  );
}
