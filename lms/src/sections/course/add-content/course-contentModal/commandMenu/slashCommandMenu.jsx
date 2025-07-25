import React from 'react';
import { useRef } from 'react';
import useOutsideClick from './useOutsideClick';
const SlashCommandMenu = ({ onSelect, onClose }) => {
  const ref = useRef(null);
  useOutsideClick(ref, onClose);
  const mediaOptions = [
    { label: 'Image', icon: '/icons/course/slash_image.png', type: 'image' },
    { label: 'Video', icon: '/icons/course/slash_video.png', type: 'video' },
    { label: 'File', icon: '/icons/course/slash_file.png', type: 'file' },
  ];

  const blockOptions = [
    { label: 'Text', icon: '/icons/course/slash_text.png', type: 'text' },
    { label: 'Heading 1', icon: '/icons/course/slash_heading1.png', type: 'h1' },
    { label: 'Heading 2', icon: '/icons/course/slash_heading2.png', type: 'h2' },
    { label: 'Heading 3', icon: '/icons/course/slash_heading3.png', type: 'h3' },
    { label: 'Bulleted List', icon: '/icons/course/slash_bulletlist.png', type: 'ul' },
    { label: 'Number List', icon: '/icons/course/slash_numlist.png', type: 'ol' },
    { label: 'Callout', icon: '/icons/course/slash_callout.png', type: 'callout' },
  ];

  return (
    <div ref={ref} className="absolute z-10 w-64 bg-white rounded-xl shadow-md p-2 text-sm mt-[23rem]">
      <div className="text-xs text-gray-400 px-2 py-1">Media</div>
      {mediaOptions.map((item) => (
        <div
          key={item.type}
          className="flex items-center gap-2 hover:bg-gray-100 cursor-pointer px-3 py-1 rounded"
          onClick={() => onSelect(item.type)}
        >
          <img src={item.icon} alt={item.label} className="w-5 h-5" />
          <span>{item.label}</span>
        </div>
      ))}
      <div className="text-xs text-gray-400 px-2 py-1 mt-2">Basic Blocks</div>
      {blockOptions.map((item) => (
        <div
          key={item.type}
          className="flex items-center gap-2 hover:bg-gray-100 cursor-pointer px-3 py-1 rounded"
          onClick={() => onSelect(item.type)}
        >
          <img src={item.icon} alt={item.label} className="w-5 h-5" />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default SlashCommandMenu;
