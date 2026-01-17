import React, {createContext, useContext} from 'react';

export type UserRole = 'teacher' | 'student';
export type PageMode = 'create' | 'edit' | 'view';

interface CoursePageModeContextValue {
  role: UserRole;
  mode: PageMode;
  isEditable: boolean;
  isTeacherView: boolean;
  setMode: (mode: PageMode) => void;
  canEdit: () => boolean;
  canSubmit: () => boolean;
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
  
  const isStudentView = role === 'student';
  const isTeacherView = role === 'teacher';
  const isEditable = isTeacherView && mode === 'edit';
  
  const canEdit = () => isTeacherView && mode === 'edit';
  const canSubmit = () => isStudentView && mode === 'view';
  
  const value = {
    role,
    mode,
    isEditable,
    isStudentView,
    isTeacherView,
    setMode,
    canEdit,
    canSubmit,
  };
  
  return (
    <CoursePageContext.Provider value={value}>
      {children}
    </CoursePageContext.Provider>
  );
};