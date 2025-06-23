import React, { useRef, useEffect } from 'react';

export default function GroupMenu( {group, setMenuOpen} ) {
  const menuRef = useRef(null);

  const handleClickOutside = (event) => {
    if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div
    ref={menuRef}
    className="absolute right-[-1.5px] top-7 w-40 rounded-md border border-[#E2E8F0] shadow-lg bg-white ring-opacity-5 z-10"
    >
        <div className="py-1">
            {group.map((item, index) => (
                <button key={index} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer">
                {item}
                </button>
            ))}    
        </div>
    </div>
  );
}
