import React from "react";

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="flex items-center justify-center min-h-screen">
        <div
          className="fixed inset-0 bg-black bg-opacity-50"
          onClick={onClose}
        ></div>

        <div className="bg-white p-6 relative z-10 max-w-lg w-full mx-4">
          <h3 className="text-lg font-medium mb-4">{title}</h3>
          <div>{children}</div>
          <button onClick={onClose} className="absolute top-2 right-2 text-xl">
            ×
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
