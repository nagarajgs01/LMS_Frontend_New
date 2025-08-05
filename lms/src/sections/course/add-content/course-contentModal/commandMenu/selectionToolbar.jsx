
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
      <button className='cursor-pointer' onClick={() => onSelect('ai')}>🤖 Ask AI</button>
      <button className='cursor-pointer' onClick={() => onSelect('color')}>🎨 Color</button>
      <button className='cursor-pointer' onClick={() => onSelect('bold')}><b>B</b></button>
      <button className='cursor-pointer' onClick={() => onSelect('italic')}><i>I</i></button>
      <button className='cursor-pointer' onClick={() => onSelect('underline')}><u>U</u></button>
      <button className='cursor-pointer' onClick={() => onSelect('h1')}>H1</button>
      <button className='cursor-pointer' onClick={() => onSelect('h2')}>H2</button>
      <button className='cursor-pointer' onClick={() => onSelect('h3')}>H3</button>
      <button className='cursor-pointer' onClick={() => onSelect('link')}>🔗</button>
    </div>
  );
};

export default SelectionToolbar;