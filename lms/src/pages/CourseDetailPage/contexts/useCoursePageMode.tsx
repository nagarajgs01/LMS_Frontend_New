import React, {createContext, useContext} from 'react';

export type UserRole = "teacher" | "student";
export type PageMode = "create" | "edit" | "view" | "singleEdit";

interface CoursePageModeContextValue {
  role: UserRole;
  mode: PageMode;
  setMode: (mode: PageMode) => void;
}

const CoursePageContext = createContext<CoursePageModeContextValue | undefined>(undefined);

export const useCoursePageMode = () => {
  const context = useContext(CoursePageContext);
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
  
  const value: CoursePageModeContextValue = {
    role,
    mode,
    setMode,
  };
  
  return (
    <CoursePageContext.Provider value={value}>
      {children}
    </CoursePageContext.Provider>
  );
};