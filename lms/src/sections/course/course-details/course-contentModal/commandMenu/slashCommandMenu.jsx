import React from 'react';
import { useRef } from 'react';
import useOutsideClick from './useOutsideClick';
const SlashCommandMenu = ({ onSelect, onClose }) => {
  const ref = useRef(null);
  useOutsideClick(ref, onClose);
  const mediaOptions = [
    { label: 'Image', icon: '🖼️', type: 'image' },
    { label: 'Video', icon: '🎥', type: 'video' },
    { label: 'File', icon: '📄', type: 'file' },
  ];

  const blockOptions = [
    { label: 'Text', icon: '✏️', type: 'text' },
    { label: 'Heading 1', icon: 'H1', type: 'h1' },
    { label: 'Heading 2', icon: 'H2', type: 'h2' },
    { label: 'Heading 3', icon: 'H3', type: 'h3' },
    { label: 'Bulleted List', icon: '•', type: 'ul' },
    { label: 'Number List', icon: '1.', type: 'ol' },
    { label: 'Callout', icon: '💬', type: 'callout' },
  ];

  return (
    <div ref={ref} className="absolute z-10 w-64 bg-white rounded-xl shadow-md p-2 text-sm mt-[28rem]">
      <div className="text-xs text-gray-400 px-2 py-1">Media</div>
      {mediaOptions.map((item) => (
        <div
          key={item.type}
          className="flex items-center gap-2 hover:bg-gray-100 cursor-pointer px-3 py-1 rounded"
          onClick={() => onSelect(item.type)}
        >
          <span className="text-lg">{item.icon}</span>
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
          <span className="text-lg">{item.icon}</span>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default SlashCommandMenu;
