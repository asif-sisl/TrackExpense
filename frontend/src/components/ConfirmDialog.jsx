import { AlertTriangle, LoaderCircle } from "lucide-react";

import Modal from "./Modal";

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm deletion",
  message,
  error = "",
  loading = false,
  confirmText = "Delete",
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} disabled={loading}>
      <div className="space-y-5">
        <div className="flex items-start gap-4">
          <div
            className="rounded-full
            bg-red-100 p-3 text-red-600"
          >
            <AlertTriangle size={24} />
          </div>

          <div className="min-w-0 flex-1">
            <p
              className="break-words text-sm
              leading-relaxed text-slate-700"
            >
              {message}
            </p>

            <p
              className="mt-2 text-xs
              text-slate-500"
            >
              This action cannot be undone.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border
              border-red-200 bg-red-50 p-3
              text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div
          className="flex justify-end
          gap-3 border-t border-slate-100 pt-4"
        >
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border
              border-slate-300 px-4 py-2.5
              text-sm font-medium text-slate-600
              hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex items-center gap-2
              rounded-lg bg-red-600
              px-4 py-2.5 text-sm font-medium
              text-white hover:bg-red-700
              disabled:opacity-50"
          >
            {loading && <LoaderCircle size={16} className="animate-spin" />}

            {loading ? "Deleting..." : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
