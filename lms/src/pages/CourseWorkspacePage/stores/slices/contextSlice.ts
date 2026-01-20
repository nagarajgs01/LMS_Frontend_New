import {StateCreator} from 'zustand';
import {MockServiceFactory} from "../../api/mocks"
import {IServiceFactory} from "../../api/endpoints";
import {CourseWorkspaceStore} from "../useCourseWorkspaceStore";
import {UserRole, WorkspaceMode} from "../../types";
import {DetailWorkspaceProps} from "@/pages/CourseWorkspacePage/components/DetailWorkspace/types";

export interface ContextSlice {
  serviceFactory: IServiceFactory;
  role: UserRole;
  setRole: (role: UserRole) => void;
  workspaceMode: WorkspaceMode;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  detailWorkspaceProps: DetailWorkspaceProps | null;
  openDetailWorkspace: (props: DetailWorkspaceProps) => void;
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
    role: "teacher",
    setRole: (role) => set({role}),
    workspaceMode: "view",
    setWorkspaceMode: (mode) => set({workspaceMode: mode}),
    detailWorkspaceProps: null,
    openDetailWorkspace: (props) => {
      const {workspaceMode} = get();
      previousWorkspaceMode = workspaceMode;
      set({
        workspaceMode: "detailWorkspace",
        detailWorkspaceProps: props
      });
    },
    closeDetailWorkspace: () => {
      set({
        workspaceMode: previousWorkspaceMode,
        detailWorkspaceProps: null
      })
    },
  };
};