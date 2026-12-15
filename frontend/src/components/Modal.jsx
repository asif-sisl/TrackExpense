import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

const Modal = ({ isOpen, onClose, title, children, disabled = false }) => {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleCancel = (event) => {
    event.preventDefault();

    if (!disabled) {
      onClose();
    }
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && !disabled) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className="fixed inset-0 m-auto
        max-h-[90vh] w-[calc(100%-2rem)]
        max-w-md overflow-y-auto rounded-xl
        border border-slate-200 bg-white
        p-0 shadow-xl backdrop:bg-slate-900/50"
    >
      <div
        className="flex items-center
        justify-between border-b
        border-slate-200 px-6 py-4"
      >
        <h2
          id={titleId}
          className="text-lg font-semibold
            text-slate-900"
        >
          {title}
        </h2>

        <button
          type="button"
          onClick={onClose}
          disabled={disabled}
          aria-label="Close dialog"
          className="rounded-lg p-1.5
            text-slate-500 hover:bg-slate-100
            disabled:opacity-50"
        >
          <X size={20} />
        </button>
      </div>

      <div className="p-6">{children}</div>
    </dialog>
  );
};

export default Modal;
