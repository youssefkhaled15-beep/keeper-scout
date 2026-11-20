import { useState } from 'react';
import Modal from './Modal.tsx';
import { btnDanger, btnPrimary, btnSecondary, input } from './ui.ts';

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  /** If set, the user must type this exact text to enable the confirm button. */
  requireText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog(props: Props) {
  // Remount body on each open so typed text resets.
  return (
    <Modal open={props.open} onClose={props.onCancel} title={props.title}>
      {props.open && <Body {...props} />}
    </Modal>
  );
}

function Body({ message, confirmLabel, destructive, requireText, onConfirm, onCancel }: Props) {
  const [typed, setTyped] = useState('');
  const blocked = requireText !== undefined && typed !== requireText;
  return (
    <div className="space-y-4">
      <p className="text-neutral-700">{message}</p>
      {requireText && (
        <label className="block text-sm">
          Type <strong>{requireText}</strong> to confirm
          <input
            className={`${input} mt-1`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoCapitalize="characters"
            autoComplete="off"
          />
        </label>
      )}
      <div className="flex gap-2">
        <button type="button" className={`${btnSecondary} flex-1`} onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className={`${destructive ? btnDanger : btnPrimary} flex-1`}
          disabled={blocked}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}
