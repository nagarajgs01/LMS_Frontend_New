import React, {useState, useEffect, RefObject, useCallback} from 'react';

export const useWidgetEditMode = (
  widgetRefs: RefObject<HTMLDivElement>[]
): [boolean, React.Dispatch<React.SetStateAction<boolean>>] => {
  const [isEditingWidget, setIsEditingWidget] = useState(false);
  
  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (
      isEditingWidget &&
      widgetRefs.every((ref) => !ref.current?.contains(e.target as Node))
    ) {
      setIsEditingWidget(false);
    }
  }, [isEditingWidget, widgetRefs]);
  
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleClickOutside]);
  
  return [isEditingWidget, setIsEditingWidget];
};