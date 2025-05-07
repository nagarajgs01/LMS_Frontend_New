import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const IGNORED_TAGS = ['TEXTAREA'];

export default function WidgetWrapper({ children, isEditing, setIsEditing }) {
  const wrapperRef = useRef(null);
  const menuRef = useRef(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (isMenuOpen && wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();
      setPosition({
        top: rect.top + window.scrollY - 65,
        left: rect.left + window.scrollX - 20,
      });
    }
  }, [isMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        isMenuOpen &&
        wrapperRef.current &&
        menuRef.current &&
        !wrapperRef.current.contains(e.target) &&
        !menuRef.current.contains(e.target)
      ) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleClick = (e) => {
    const tag = e.target.tagName;
    if (
      !IGNORED_TAGS.includes(tag) &&
      getComputedStyle(e.target).cursor !== 'pointer'
    ) {
      setIsMenuOpen((prev) => !prev);
    }
  };

  return (
    <>
      <div ref={wrapperRef} className="relative w-full h-full">
        <div
          className="overflow-hidden overflow-x-auto overflow-y-auto w-full h-full"
          onClick={handleClick}
        >
          {children}
        </div>
      </div>

      {isMenuOpen &&
        createPortal(
          <div
            ref={menuRef}
            style={{ top: position.top, left: position.left }}
            className="fixed z-[9999] flex items-center gap-4 px-4 py-2 bg-white rounded-full shadow-lg"
          >
            <img className="cursor-pointer" src="icons/widget-wrapper/slider-vertical.png" alt="widget-menu"/>
            <img className="cursor-pointer" src="icons/widget-wrapper/slider-horizontal.png" alt="widget-menu"/>
            <img className="cursor-pointer" src="icons/widget-wrapper/vertical_line.png" alt="widget-menu"/>
            <img className="cursor-pointer" src="icons/widget-wrapper/unlock.png" alt="widget-menu"/>
            <img className="cursor-pointer" src="icons/widget-wrapper/maximize-4.png" alt="widget-menu"
              onClick={() => setIsEditing(!isEditing)}
            />
            <img className="cursor-pointer" src="icons/widget-wrapper/vertical_line.png" alt="widget-menu"/>
            <img className="cursor-pointer" src="icons/widget-wrapper/more.png" alt="widget-menu"/>
          </div>,
          document.body
        )}
    </>
  );
}
