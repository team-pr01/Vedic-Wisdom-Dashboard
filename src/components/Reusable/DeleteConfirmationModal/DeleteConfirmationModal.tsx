/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from "react";
import { X, AlertTriangle } from "lucide-react";
import Button from "../Button/Button";

type Props = {
  onClose: () => void;
  onConfirm: any;
  itemName?: string;
  itemType?: string;
};

const DeleteConfirmationModal: React.FC<Props> = ({
  onClose,
  onConfirm,
  itemName = "this item",
  itemType = "item",
}) => {
  const [inputText, setInputText] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const requiredText =
    "I understand that deleting this item is permanent and cannot be undone.";

  const isMatch = inputText === requiredText;

  useEffect(() => {
    // Trigger enter animation
    requestAnimationFrame(() => setIsVisible(true));

    // Focus input after animation
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    // Close on Escape
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    // Lock body scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [onClose]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
  };

  const handleConfirm = () => {
    if (!isMatch) return;
    onConfirm();
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center px-4 transition-all duration-200 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={`relative bg-white rounded-2xl w-full max-w-md shadow-2xl transition-all duration-200 ${
          isVisible
            ? "scale-100 translate-y-0"
            : "scale-95 translate-y-2"
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-50">
              <AlertTriangle className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <h2
                id="delete-modal-title"
                className="text-lg font-semibold text-neutral-900 font-Inter"
              >
                Delete {itemType}
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                This action is irreversible
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-neutral-100 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="h-4 w-4 text-neutral-400" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 pb-6">
          {/* Warning Message */}
          <div className="bg-red-50/60 border border-red-100 rounded-lg px-4 py-3 mb-5">
            <p className="text-sm text-neutral-700 leading-relaxed">
              You are about to permanently delete{" "}
              <span className="font-semibold text-red-600">{itemName}</span>.
              This action cannot be undone.
            </p>
          </div>

          {/* Confirmation Section */}
          <div className="mb-5">
            <label
              htmlFor="confirm-input"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Type the following to confirm:
            </label>
            <div className="text-xs text-neutral-5 bg-neutral-50/50 p-3 rounded-lg border border-neutral-200 mb-3 font-mono leading-relaxed select-all">
              {requiredText}
            </div>
            <input
              ref={inputRef}
              id="confirm-input"
              value={inputText}
              onChange={handleInputChange}
              // onCopy={(e) => e.preventDefault()}
              // onPaste={(e) => e.preventDefault()}
              className={`w-full px-3.5 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-all font-Roboto ${
                inputText && !isMatch
                  ? "border-red-300 focus:ring-red-200 bg-red-50/30"
                  : isMatch
                  ? "border-green-300 focus:ring-green-200 bg-green-50/30"
                  : "border-neutral-200 focus:ring-neutral-200 focus:border-neutral-300"
              }`}
              placeholder="Type the confirmation text here..."
              autoComplete="off"
              spellCheck={false}
            />
            {!isMatch && inputText && (
              <p className="flex items-center gap-1.5 text-xs text-red-500 mt-2">
                <AlertTriangle className="h-3 w-3" />
                Text doesn't match
              </p>
            )}
            {isMatch && (
              <p className="flex items-center gap-1.5 text-xs text-green-600 mt-2">
                ✓ Text matches
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              label="Cancel"
              variant="secondary"
              onClick={onClose}
              className="flex-1"
            />
            <Button
              label="Delete"
              variant="danger"
              onClick={handleConfirm}
              disabled={!isMatch}
              className={`flex-1 ${
                !isMatch
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:shadow-lg hover:shadow-red-500/20"
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;