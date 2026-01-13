import {useState, useEffect, useCallback} from 'react';
import {ScreenSize} from '../types';
import {SCREEN_BREAKPOINTS} from "@/pages/LmsHomePage/constants";

export const useScreenSize = (): ScreenSize => {
  const [screenSize, setScreenSize] = useState<ScreenSize>({
    isLarge: false,
    isMedium: false,
    isSmall: true,
  });
  
  const updateScreenSize = useCallback(() => {
    const width = window.innerWidth;
    setScreenSize({
      isLarge: width >= SCREEN_BREAKPOINTS.LARGE,
      isMedium: width >= SCREEN_BREAKPOINTS.MEDIUM && width < SCREEN_BREAKPOINTS.LARGE,
      isSmall: width < SCREEN_BREAKPOINTS.MEDIUM,
    });
  }, []);
  
  useEffect(() => {
    updateScreenSize();
    window.addEventListener('resize', updateScreenSize);
    return () => window.removeEventListener('resize', updateScreenSize);
  }, [updateScreenSize]);
  
  return screenSize;
};