import { useRef } from 'react';
import useOutsideClick from './useOutsideClick';
const PlusButtonMenu = ({ onSelect, onClose }) => {
    const ref = useRef(null);
    useOutsideClick(ref, onClose);
    const options = [
      { label: 'Ask AI', icon: '🤖', value: 'ask-ai' },
      { label: 'Mention', icon: '@', value: 'mention' },
      { label: 'Duplicate', icon: '📄', value: 'duplicate' },
      { label: 'Turn into', icon: '🔄', value: 'turn-into' },
      { label: 'Delete', icon: '🗑️', value: 'delete' },
      { label: 'Color', icon: '🎨', value: 'color' },
    ];
  
    return (
      <div ref={ref} className="absolute z-10 w-48 bg-white rounded-lg shadow-md p-2 text-sm mt-[-1rem] ml-[-1.5rem]">
        <div className="text-xs text-gray-400 px-2 py-1">Actions</div>
        {options.map((opt) => (
          <div
            key={opt.value}
            className="flex items-center gap-2 px-3 py-1 hover:bg-gray-100 rounded cursor-pointer"
            onClick={() => onSelect(opt.value)}
          >
            <span className="text-lg">{opt.icon}</span>
            <span>{opt.label}</span>
          </div>
        ))}
      </div>
    );
  };

export default PlusButtonMenu;