import type { TransactionType } from "../../types/models";
import Modal from "../Modal";
import { PressableButton } from "../ui/Pressable";

interface NewCategoryModalProps {
  isOpen: boolean;
  type: TransactionType;
  name: string;
  onNameChange: (value: string) => void;
  onClose: () => void;
  /** Creates the category; the page owns the request and cache update. */
  onCreate: () => void;
}

/** "Add Custom Category" dialog on the Add Transaction page. */
export default function NewCategoryModal({ isOpen, type, name, onNameChange, onClose, onCreate }: NewCategoryModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Custom Category">
      <div className="custom-category-modal-content">
        <p className="modal-description">Create a custom category for tracking your {type}s.</p>
        <input
          type="text"
          placeholder="e.g. Gym, Pet Care, Freelance"
          aria-label="Category name"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          className="category-modal-input"
          autoFocus
        />
        <div className="modal-actions">
          <button type="button" onClick={onClose} className="btn-modal-cancel">
            Cancel
          </button>
          <PressableButton onClick={onCreate} className="btn-modal-confirm">
            Add Category
          </PressableButton>
        </div>
      </div>
    </Modal>
  );
}
