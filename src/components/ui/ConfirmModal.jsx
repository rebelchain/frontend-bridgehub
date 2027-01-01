export default function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[999] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-paper border border-line rounded-none w-full max-w-md p-8 space-y-6">
        <div className="space-y-2">
          <p className="ed-label">Konfirmasi Tindakan</p>
          <h3 className="ed-h5">{title}</h3>
          {description && <p className="text-[14px] text-softblack leading-relaxed">{description}</p>}
        </div>
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-line">
          <button type="button" onClick={onCancel} disabled={loading} className="ed-btn-outline">
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} disabled={loading} className="ed-btn-primary">
            {loading ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
