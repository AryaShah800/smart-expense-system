import { useEffect, useId, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { overlayBackdrop, overlaySurface } from "../lib/motion";
import "../styles/Modal.css";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  // Layout overrides keep specialized dialogs' existing styles and headers.
  className?: string;
  bodyClassName?: string;
  renderHeader?: (titleId: string, title: ReactNode) => ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const Modal = ({
  isOpen, onClose, title, children,
  className = "modal-content", bodyClassName = "modal-body", renderHeader,
}: ModalProps) => {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Keep the latest onClose without re-running the focus effect on every render.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;

    // Move focus into the dialog (first field, otherwise the dialog itself).
    const first = bodyRef.current?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? dialog)?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      // Keep Tab inside the dialog.
      if (e.key !== "Tab" || !dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const firstItem = items[0]!;
      const lastItem = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === firstItem) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      opener?.focus?.(); // give focus back to whatever opened the dialog
    };
  }, [isOpen]);

  // `propagate` lets a parent <AnimatePresence> (used by callers that unmount the
  // modal when it closes) play this exit animation before removal.
  return (
    <AnimatePresence propagate>
      {isOpen && (
        <motion.div
          key="modal-overlay"
          className="modal-overlay"
          onClick={onClose}
          variants={overlayBackdrop}
          initial="hidden"
          animate="show"
          exit="hidden"
        >
          <motion.div
            ref={dialogRef}
            className={className}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            variants={overlaySurface}
          >
            {renderHeader ? renderHeader(titleId, title) : (
              <div className="modal-header">
                <h2 id={titleId}>{title}</h2>
                <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
                  <X size={18} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            )}
            <div ref={bodyRef} className={bodyClassName}>{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
