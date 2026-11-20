import { useRef, useState } from 'react';
import { downscaleImage } from '../lib/image.ts';
import { btnGhostDanger, btnSecondary } from './ui.ts';

interface Props {
  value: string | undefined;
  onChange: (dataUrl: string | undefined) => void;
}

/** Reference photo: pick → downscale (≤800px JPEG) → data URL. View-only, no analysis. */
export default function PhotoField({ value, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await downscaleImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read this image.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      {value ? (
        <img src={value} alt="Reference" className="max-h-64 w-full rounded-xl border border-neutral-200 object-contain" />
      ) : (
        <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-neutral-300 text-sm text-neutral-400">
          No photo
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="Choose reference photo"
        onChange={(e) => void pick(e.target.files?.[0])}
      />
      <div className="flex gap-2">
        <button type="button" className={btnSecondary} disabled={busy} onClick={() => fileRef.current?.click()}>
          {busy ? 'Processing…' : value ? 'Replace photo' : 'Add photo'}
        </button>
        {value && (
          <button type="button" className={btnGhostDanger} onClick={() => onChange(undefined)}>
            Remove
          </button>
        )}
      </div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
    </div>
  );
}
