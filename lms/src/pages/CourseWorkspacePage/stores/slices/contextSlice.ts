import {StateCreator} from 'zustand';
import {MockServiceFactory} from "../../api/mocks"
import {IServiceFactory} from "../../api/endpoints";
import {CourseWorkspaceStore} from "../useCourseWorkspaceStore";
import {UserRole, WorkspaceMode} from "../../types";
import {DetailWorkspaceProps} from "@/pages/DetailWorkspacePage/types";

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
  [["zustand/immer", never]],
  [],
  ContextSlice
> = (set, get) => {
  let previousWorkspaceMode: WorkspaceMode = "view";
  
  return {
    serviceFactory: new MockServiceFactory(),
    role: "teacher",
    workspaceMode: "view",
    detailWorkspaceProps: null,
    
    setRole: (role) => set((state) => {
      state.role = role;
    }),
    
    setWorkspaceMode: (mode) => set((state) => {
      state.workspaceMode = mode;
    }),
    
    openDetailWorkspace: (props) => {
      const {workspaceMode} = get();
      previousWorkspaceMode = workspaceMode;
      set((state) => {
        state.workspaceMode = "detailWorkspace";
        state.detailWorkspaceProps = props;
      });
    },
    
    closeDetailWorkspace: () => {
      set((state) => {
        state.workspaceMode = previousWorkspaceMode;
        state.detailWorkspaceProps = null;
      });
    },
  };
};