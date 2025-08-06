
import React from 'react';
import { useRef } from 'react';
import useOutsideClick from './useOutsideClick';  
const SelectionToolbar = ({ onSelect, onClose }) => {
    const ref = useRef(null);
    useOutsideClick(ref, onClose);
    return (
    <div
      ref={ref}
      className="absolute mb-14 z-20 min-w-[14rem] justify-center flex items-center gap-2 bg-white border rounded-full shadow px-3 py-1 text-sm"
    >
      <button className='cursor-pointer flex items-center gap-1 hover:bg-gray-100 ' onClick={() => onSelect('ai')}>
        <img src="/icons/course/ai_icon.png" alt="AI" className="w-5 h-5" />
        <span className='text-[15px] text-[rgba(45,55,72,1)]'>Ask AI</span>
        </button>
        <img src="/icons/course/Line 44.png" alt="divider" className='h-5' />
      <button className='cursor-pointer flex items-center gap-1 hover:bg-gray-100' onClick={() => onSelect('color')}>
        <span className='text-[15px] text-[rgba(45,55,72,1)]'>Color</span>
      </button>
      <img src="/icons/course/Line 44.png" alt="divider" className='h-5' />
      <button className='cursor-pointer hover:bg-gray-100' onClick={() => onSelect('bold')}>
        <img src="/icons/course/text-bold.png" alt="bold"/>
      </button>
      <button className='cursor-pointer hover:bg-gray-100' onClick={() => onSelect('italic')}>
        <img src="/icons/course/text-italic.png" alt="italic"/>
      </button>
      <button className='cursor-pointer hover:bg-gray-100' onClick={() => onSelect('underline')}>
        <img src="/icons/course/text-underline.png" alt="underline"/>
      </button>
      <img src="/icons/course/Line 44.png" alt="divider" className='h-5' />
      <button className='cursor-pointer' onClick={() => onSelect('h1')}>
        <img src="/icons/course/slash_heading1.png" alt="h1"/>
      </button>
      <button className='cursor-pointer' onClick={() => onSelect('h2')}>
        <img src="/icons/course/slash_heading2.png" alt="h2"/>
      </button>
      <button className='cursor-pointer' onClick={() => onSelect('h3')}>
        <img src="/icons/course/slash_heading3.png" alt="h3"/>
      </button>
      <img src="/icons/course/Line 44.png" alt="divider" className='h-5' />
      <button className='cursor-pointer' onClick={() => onSelect('link')}>
        <img src="/icons/course/link-2.png" alt="link"/>
      </button>
    </div>
  );
};

export default SelectionToolbar;