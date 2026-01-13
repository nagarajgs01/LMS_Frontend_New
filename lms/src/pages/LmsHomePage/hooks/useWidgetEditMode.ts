import React, {useState, useEffect, RefObject} from 'react';

export const useWidgetEditMode = (
  widgetRefs: RefObject<HTMLDivElement>[]
): [boolean, React.Dispatch<React.SetStateAction<boolean>>] => {
  const [isEditingWidget, setIsEditingWidget] = useState(false);
  
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        isEditingWidget &&
        widgetRefs.every((ref) => !ref.current?.contains(e.target as Node))
      ) {
        setIsEditingWidget(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isEditingWidget, widgetRefs]);
  
  return [isEditingWidget, setIsEditingWidget];
};