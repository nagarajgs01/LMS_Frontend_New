import { useRef } from 'react';
import useOutsideClick from './useOutsideClick';
const SpaceCommandMenu = ({ onSelect, onClose }) => {
    const ref = useRef(null);
    useOutsideClick(ref, onClose);
    const options = [
        { label: 'Essay', icon: '📝', value: 'essay' },
        { label: 'Outline', icon: '📋', value: 'outline' },
        { label: 'Case Study', icon: '📊', value: 'caseStudy' },
        { label: 'Article', icon: '📰', value: 'article' },
    ];
    return (
        <div ref={ref} className="absolute bg-white shadow-md rounded p-2 text-[rgba(45,55,72,1)] mt-[10rem]">
          {options.map((option) => (
            <div key={option.value} className="cursor-pointer hover:bg-[rgba(226,232,240,1)] p-1" onClick={() => onSelect(option.value)}>
              {option.icon} {option.label}
            </div>
          ))}
        </div>
    )
}
export default SpaceCommandMenu;