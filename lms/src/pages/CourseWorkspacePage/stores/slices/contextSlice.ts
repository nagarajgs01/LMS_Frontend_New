import {StateCreator} from 'zustand';
import {MockServiceFactory} from "../../api/mocks"
import {WorkspaceMode, UserRole} from "../../contexts/useCourseWorkspace";
import {IServiceFactory} from "../../api/endpoints";
import {DetailWorkspaceType} from "../../config";
import {CourseWorkspaceStore} from "../useCourseWorkspaceStore";

export interface ContextSlice {
  serviceFactory: IServiceFactory;
  role: UserRole;
  setRole: (role: UserRole) => void;
  workspaceMode: WorkspaceMode;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  detailWorkspaceProps: {
    type: DetailWorkspaceType | null;
    props: any;
  }
  openDetailWorkspace: (type: DetailWorkspaceType, props: any) => void;
  closeDetailWorkspace: () => void;
}

export const createContextSlice: StateCreator<
  CourseWorkspaceStore,
  [],
  [],
  ContextSlice
> = (set, get) => {
  let previousWorkspaceMode: WorkspaceMode = "view";
  
  return {
    serviceFactory: new MockServiceFactory(),
    role: "student",
    setRole: (role) => set({role}),
    workspaceMode: "view",
    setWorkspaceMode: (mode) => set({workspaceMode: mode}),
    detailWorkspaceProps: {
      type: null,
      props: {},
    },
    openDetailWorkspace: (type, props) => {
      const {workspaceMode} = get();
      previousWorkspaceMode = workspaceMode;
      set({
        workspaceMode: "detailWorkspace",
        detailWorkspaceProps: {
          type,
          props,
        }
      });
    },
    closeDetailWorkspace: () => {
      set({
        workspaceMode: previousWorkspaceMode,
        detailWorkspaceProps: {
          type: null,
          props: {},
        }
      })
    },
  };
};