import React, { useState, useEffect, useRef, useCallback } from 'react';

interface UseGridLayoutReturn {
  gridWidth: number;
  containerHeight: number;
  gridRef: React.RefObject<HTMLDivElement>;
}

export const useGridLayout = (): UseGridLayoutReturn => {
  const [gridWidth, setGridWidth] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  
  const updateDimensions = useCallback(() => {
    if (gridRef.current) {
      setGridWidth(gridRef.current.offsetWidth);
      setContainerHeight(gridRef.current.offsetHeight);
    }
  }, []);
  
  useEffect(() => {
    updateDimensions();
    
    const resizeObserver = new ResizeObserver(updateDimensions);
    if (gridRef.current) {
      resizeObserver.observe(gridRef.current);
    }
    
    window.addEventListener('resize', updateDimensions);
    
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateDimensions);
    };
  }, [updateDimensions]);
  
  return { gridWidth, containerHeight, gridRef };
};