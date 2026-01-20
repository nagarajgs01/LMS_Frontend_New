import React, {createContext, useContext, useMemo} from 'react';
import {
  CourseWorkspaceHook,
  createCourseWorkspaceStore
} from "../stores/useCourseWorkspaceStore";
import {IServiceFactory} from "../api/endpoints";
import {MockServiceFactory} from "../api/mocks";
import {DetailWorkspaceType} from "../config";

export type UserRole = "teacher" | "student";
export type PageMode = "create" | "edit" | "view" | "singleEdit";

const serviceFactory = new MockServiceFactory();

export interface CourseWorkspaceContextValue {
  role: UserRole;
  mode: PageMode;
  setMode: (mode: PageMode) => void;
  useCourseWorkspaceStore: CourseWorkspaceHook;
  serviceFactory: IServiceFactory;
  detailWorkspaceProps: {
    type: DetailWorkspaceType;
    props: any;
  }
  openDetailWorkspace: (type: DetailWorkspaceType, props: any) => void;
  closeDetailWorkspace: () => void;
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
  const [previousMode, setPreviousMode] = React.useState<PageMode>(initialMode);
  const store = useMemo(() => {
    return createCourseWorkspaceStore(role);
  }, [role]);
  
  const [detailWorkspaceProps, setDetailWorkspaceProps] = React.useState<{
    type: DetailWorkspaceType | null;
    props: any | null;
  }>({
    type: null,
    props: null,
  });
  
  const value: CourseWorkspaceContextValue = useMemo(() => {
    return {
      role,
      mode,
      setMode,
      useCourseWorkspaceStore: store,
      serviceFactory,
      detailWorkspaceProps,
      openDetailWorkspace: (type, props) => {
        setDetailWorkspaceProps({type, props});
        setPreviousMode(mode);
        setMode("singleEdit");
      },
      closeDetailWorkspace: () => {
        setMode(previousMode);
        setDetailWorkspaceProps({type: null, props: null});
      }
    }
  }, [role, mode, setMode, store, previousMode, setPreviousMode]);
  
  return (
    <CourseWorkspaceContext.Provider value={value}>
      {children}
    </CourseWorkspaceContext.Provider>
  );
};