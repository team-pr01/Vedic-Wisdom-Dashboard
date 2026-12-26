/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, AlertTriangle } from "lucide-react";
import Button from "../Button/Button";

type Props = {
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  itemType?: string;
  isLoading?: boolean;
};

const DeleteConfirmationModal: React.FC<Props> = ({
  onClose,
  onConfirm,
  itemType = "item",
  isLoading = false,
}) => {
  const [inputText, setInputText] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const requiredText =
    "I understand that deleting this item is permanent and cannot be undone.";

  const isMatch = inputText === requiredText;
  const busy = isLoading || isProcessing;

  useEffect(() => {
    requestAnimationFrame(() => setIsVisible(true));

    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [onClose, busy]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
  };

  const handleConfirm = async () => {
    if (!isMatch || busy) return;

    try {
      setIsProcessing(true);
      await onConfirm(); // wait for API to finish
      onClose(); // close after completion
    } catch (error) {
      console.error("Delete failed:", error);
      // Keep modal open on error so user can retry or cancel
    } finally {
      setIsProcessing(false);
    }
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center px-4 transition-all duration-200 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => !busy && onClose()}
      />

      {/* Modal */}
      <div
        className={`relative bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 transition-all duration-200 ${
          isVisible ? "scale-100 translate-y-0" : "scale-95 translate-y-2"
        }`}
      >
        {/* Close Button */}
        <button
          onClick={() => !busy && onClose()}
          disabled={busy}
          className="absolute top-4 right-4 p-1.5 hover:bg-neutral-100 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Close modal"
        >
          <X className="h-4 w-4 text-neutral-400" />
        </button>

        {/* Centered Big Warning Icon */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center justify-center w-20 h-20 rounded-full bg-red-50 mb-3">
            <AlertTriangle className="h-10 w-10 text-red-500" />
          </div>

          <h2 className="text-lg font-semibold text-neutral-900 font-Inter">
            Delete {itemType}?
          </h2>
          <p className="text-xs text-neutral-400 mt-1 mb-5">
            This action is permanent and cannot be undone.
          </p>
        </div>

        {/* Confirmation Input */}
        <div className="mb-5">
          <div className="text-[11px] text-neutral-5 bg-neutral-50/50 p-2.5 rounded-lg border border-neutral-200 mb-2.5 font-mono leading-relaxed select-all">
            {requiredText}
          </div>
          <input
            ref={inputRef}
            value={inputText}
            onChange={handleInputChange}
            disabled={busy}
            className={`w-full px-3.5 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-all font-Roboto ${
              inputText && !isMatch
                ? "border-red-300 focus:ring-red-200 bg-red-50/30"
                : isMatch
                  ? "border-green-300 focus:ring-green-200 bg-green-50/30"
                  : "border-neutral-200 focus:ring-neutral-200 focus:border-neutral-300"
            } disabled:opacity-60`}
            placeholder="Type the confirmation text..."
            autoComplete="off"
            spellCheck={false}
          />
          {!isMatch && inputText && (
            <p className="flex items-center gap-1.5 text-xs text-red-500 mt-1.5">
              <AlertTriangle className="h-3 w-3" />
              Text doesn't match
            </p>
          )}
          {isMatch && (
            <p className="text-xs text-green-600 mt-1.5">✓ Text matches</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            label="Cancel"
            variant="secondary"
            onClick={onClose}
            className="flex-1"
            isDisabled={busy}
          />
          <Button
            label={busy ? "Deleting..." : "Delete"}
            variant="danger"
            onClick={handleConfirm}
            disabled={!isMatch || busy}
            className={`flex-1 ${
              !isMatch || busy
                ? "opacity-40 cursor-not-allowed"
                : "hover:shadow-lg hover:shadow-red-500/20"
            }`}
            isLoading={busy}
            isDisabled={!isMatch || busy}
          />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default DeleteConfirmationModal;