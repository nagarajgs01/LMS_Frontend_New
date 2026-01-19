import React, {createContext, useContext, useMemo} from 'react';
import {
  CourseWorkspaceHook,
  createCourseWorkspaceStore
} from "../store/useCourseWorkspaceStore";
import {IServiceFactory} from "../api/endpoints";
import {MockServiceFactory} from "@/pages/CourseWorkspacePage/api/mocks";

export type UserRole = "teacher" | "student";
export type PageMode = "create" | "edit" | "view" | "singleEdit";

const serviceFactory = new MockServiceFactory();

export interface CourseWorkspaceContextValue {
  role: UserRole;
  mode: PageMode;
  setMode: (mode: PageMode) => void;
  useCourseWorkspaceStore: CourseWorkspaceHook;
  serviceFactory: IServiceFactory;
}

const CourseWorkspaceContext = createContext<CourseWorkspaceContextValue | null>(null);

export const useCourseWorkspace = () => {
  const context = useContext(CourseWorkspaceContext);
  if (!context) {
    throw new Error('useCoursePage must be used within CoursePageProvider');
  }
  return context;
};

interface CourseWorkspaceProviderProps {
  children: React.ReactNode;
  role?: UserRole;
  initialMode?: PageMode;
}

export const CourseWorkspaceProvider: React.FC<CourseWorkspaceProviderProps> = ({
                                                                                  children,
                                                                                  role = 'teacher',
                                                                                  initialMode = 'view'
                                                                                }) => {
  const [mode, setMode] = React.useState<PageMode>(initialMode);
  const store = useMemo(() => {
    return createCourseWorkspaceStore(role);
  }, [role]);
  
  const value: CourseWorkspaceContextValue = useMemo(() => {
    return {
      role,
      mode,
      setMode,
      useCourseWorkspaceStore: store,
      serviceFactory
    }
  }, [role, mode, store]);
  
  return (
    <CourseWorkspaceContext.Provider value={value}>
      {children}
    </CourseWorkspaceContext.Provider>
  );
};