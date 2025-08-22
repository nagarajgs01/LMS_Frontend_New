import { useRef } from 'react';
import useOutsideClick from './useOutsideClick';
const SpaceCommandMenu = ({ onSelect, onClose }) => {
    const ref = useRef(null);
    useOutsideClick(ref, onClose);
    const options = [
        { label: 'Essay', icon: '/icons/course/space_essay.png', value: 'essay' },
        { label: 'Outline', icon: '/icons/course/space_outline.png', value: 'outline' },
        { label: 'Case Study', icon: '/icons/course/space_case.png', value: 'caseStudy' },
        { label: 'Article', icon: '/icons/course/space_article.png', value: 'article' },
    ];
    return (
        <div ref={ref} className="absolute bg-white shadow-md rounded p-2 text-[rgba(45,55,72,1)] mt-[10rem]">
          {options.map((option) => (
            <div key={option.value} className="cursor-pointer hover:bg-[rgba(226,232,240,1)] p-1 flex items-center gap-2" onClick={() => onSelect(option.value)}>
              <img src={option.icon} alt={option.label} className="w-5 h-5" />
              <span>{option.label}</span>
            </div>
          ))}
        </div>
    )
}
export default SpaceCommandMenu;