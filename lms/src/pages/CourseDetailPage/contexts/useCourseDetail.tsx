import React, {createContext, useContext, useMemo} from 'react';
import {
  CourseEditStoreHook,
  createCourseEditStore
} from "../store/useCourseEditStore";

export type UserRole = "teacher" | "student";
export type PageMode = "create" | "edit" | "view" | "singleEdit";

interface CourseDetailContextValue {
  role: UserRole;
  mode: PageMode;
  setMode: (mode: PageMode) => void;
  useCourseEditStore: CourseEditStoreHook;
}

const CourseDetailContext = createContext<CourseDetailContextValue | null>(null);

export const useCourseDetail = () => {
  const context = useContext(CourseDetailContext);
  if (!context) {
    throw new Error('useCoursePage must be used within CoursePageProvider');
  }
  return context;
};

interface CoursePageModeProviderProps {
  children: React.ReactNode;
  role?: UserRole;
  initialMode?: PageMode;
}

export const CoursePageModeProvider: React.FC<CoursePageModeProviderProps> = ({
                                                                        children,
                                                                        role = 'teacher',
                                                                        initialMode = 'view'
                                                                      }) => {
  const [mode, setMode] = React.useState<PageMode>(initialMode);
  const store = useMemo(() => {
    return createCourseEditStore(role);
  }, [role]);
  
  const value: CourseDetailContextValue = {
    role,
    mode,
    setMode,
    useCourseEditStore: store,
  };
  
  return (
    <CourseDetailContext.Provider value={value}>
      {children}
    </CourseDetailContext.Provider>
  );
};