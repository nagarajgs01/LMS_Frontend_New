import {StateCreator} from 'zustand';
import {CourseWorkspaceStore} from "../useCourseWorkspaceStore";
import {UserRole, WorkspaceMode} from "../../types";
import {DetailWorkspaceProps} from "@/pages/DetailWorkspacePage/types";

export interface ContextSlice {
  role: UserRole;
  setRole: (role: UserRole) => void;
  workspaceMode: WorkspaceMode;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  detailWorkspaceProps: DetailWorkspaceProps | null;
  openDetailWorkspace: (props: DetailWorkspaceProps) => void;
  closeDetailWorkspace: () => void;
}

const storedRole = localStorage.getItem("level");

const initialRole: UserRole =
  storedRole?.toLowerCase() === "teacher" ? "teacher" : "student";


export const createContextSlice: StateCreator<
  CourseWorkspaceStore,
  [["zustand/immer", never]],
  [],
  ContextSlice
> = (set, get) => {
  let previousWorkspaceMode: WorkspaceMode = "view";
  
  return {
    role: initialRole,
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
        state.workspaceMode = "view";
        state.detailWorkspaceProps = null;
      });
    },
  };
};