// FloatingMenu.jsx
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const FloatingMenu = ({ anchorRef, isOpen, onClose, children, offsetY = -50, offsetX = -10 }) => {
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (isOpen && anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPosition({
        top: rect.top + window.scrollY + offsetY,
        left: rect.left + window.scrollX + offsetX,
      });
    }
  }, [isOpen, anchorRef, offsetY, offsetX]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        isOpen &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target)
      ) {
        onClose?.();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, anchorRef, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      style={{ top: position.top, left: position.left }}
      className="fixed z-[9999] flex items-center gap-4 px-4 py-2 bg-white rounded-full shadow-lg"
    >
      {children}
    </div>,
    document.body
  );
};

export default FloatingMenu;
