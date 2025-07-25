import { useRef } from 'react';
import useOutsideClick from './useOutsideClick';
const PlusButtonMenu = ({ onSelect, onClose }) => {
    const ref = useRef(null);
    useOutsideClick(ref, onClose);
    const options = [
      { label: 'Ask AI', icon: '/icons/course/plus_ai.png', value: 'ask-ai' },
      { label: 'Mention', icon: '/icons/course/plus_mention.png', value: 'mention' },
      { label: 'Duplicate', icon: '/icons/course/plus_duplicate.png', value: 'duplicate' },
      { label: 'Turn into', icon: '/icons/course/plus_turn.png', value: 'turn-into' },
      { label: 'Delete', icon: '/icons/course/plus_delete.png', value: 'delete' },
      { label: 'Color', icon: '/icons/course/plus_color.png', value: 'color' },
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
            <img src={opt.icon} alt={opt.label} className="w-5 h-5" />
            <span>{opt.label}</span>
          </div>
        ))}
      </div>
    );
  };

export default PlusButtonMenu;