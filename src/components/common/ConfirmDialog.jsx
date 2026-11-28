import { AlertTriangle, HelpCircle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import '../../styles/components/ConfirmDialog.css';

function ConfirmDialog({
  isOpen,
  onConfirm,
  onCancel,
  onClose,
  title = 'Confirm action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  loading = false,
}) {
  const isDanger = variant === 'danger';
  const Icon = isDanger ? AlertTriangle : HelpCircle;
  const handleCancel = onCancel || onClose;

  return (
    <Modal
      isOpen={isOpen}
      onClose={loading ? undefined : handleCancel}
      title={title}
      size="sm"
      closeOnBackdrop={!loading}
      closeOnEscape={!loading}
      showCloseButton={!loading}
      className="oppora-confirm-dialog"
      footer={
        <div className="oppora-confirm-dialog__actions">
          <Button
            variant="secondary"
            onClick={handleCancel}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="oppora-confirm-dialog__content">
        <span
          className={`oppora-confirm-dialog__icon oppora-confirm-dialog__icon--${
            isDanger ? 'danger' : 'default'
          }`}
          aria-hidden="true"
        >
          <Icon size={20} />
        </span>
        <div className="oppora-confirm-dialog__message">
          {typeof message === 'string' ? <p>{message}</p> : message}
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
