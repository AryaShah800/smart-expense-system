import { useEffect } from "react";
import type { Notification } from "../types/models";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { overlayBackdrop, smooth } from "../lib/motion";

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
}

export default function NotificationPanel({ isOpen, onClose, notifications }: NotificationPanelProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="notification-panel"
          className="notification-panel-backdrop"
          variants={overlayBackdrop}
          initial="hidden"
          animate="show"
          exit="hidden"
          onClick={onClose}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && onClose()}
          aria-label="Close notifications"
        >
          <motion.div
            className="notification-panel-inner"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: "100%" }}
            animate={{ y: 0, transition: smooth }}
            exit={{ y: "100%", transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
          >
            <div className="notification-panel-header">
              <h3 className="notification-panel-title">Notifications</h3>
              <button
                type="button"
                onClick={onClose}
                className="notification-panel-close"
                aria-label="Close"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="notification-panel-list">
              {notifications.length === 0 ? (
                <p className="notification-panel-empty">No new notifications</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n._id}
                    className={`notification-panel-item ${n.isRead ? "" : "unread"}`}
                  >
                    <p className="notification-panel-message">{n.message}</p>
                    <span className="notification-panel-time">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
          )}
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
}
