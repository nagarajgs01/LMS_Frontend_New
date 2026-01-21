import {AssignmentBase, AssignmentSettings} from "../types";
import {create} from "zustand";
import {DEFAULT_ASSIGNMENT_BASE} from "../constants";
import {LoadableStore} from "@/types/stores";
import {v4} from "uuid";
import {FileInfo} from "@/types";
import {useCourseWorkspaceStore} from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";

export interface AssignmentEditStore extends LoadableStore<AssignmentBase> {
  assignment: AssignmentBase;
  
  isDirty: boolean;
  isSaving: boolean;
  error: string | null;
  
  updateField: <K extends keyof AssignmentBase>(field: K, value: AssignmentBase[K]) => void;
  updateSettings: <K extends keyof AssignmentSettings>(field: K, value: AssignmentSettings[K]) => void;
  updateAttachments: (attachments: FileInfo[]) => void;
  
  saveAssignment: () => Promise<void>;
  reset: () => void;
}

export const useAssignmentEditStore = create<AssignmentEditStore>((set, get) => ({
  assignment: {...DEFAULT_ASSIGNMENT_BASE, id: v4(), updatedAt: new Date().toISOString()},
  isDirty: false,
  isSaving: false,
  error: null,
  
  load: (assignment) => set({
    assignment: {...assignment},
    isDirty: false,
    error: null
  }),
  
  updateField: (field, value) => set((state) => {
    if (state.assignment[field] === value) return state;
    return {
      assignment: {...state.assignment, [field]: value},
      isDirty: true,
    };
  }),
  
  updateSettings: (field, value) => set((state) => {
    if (state.assignment.settings[field] === value) return state;
    return {
      assignment: {
        ...state.assignment,
        settings: {...state.assignment.settings, [field]: value}
      },
      isDirty: true,
    };
  }),
  
  updateAttachments: (attachments) => set((state) => {
    if (JSON.stringify(state.assignment.attachments) === JSON.stringify(attachments)) return state;
    return {
      assignment: {...state.assignment, attachments},
      isDirty: true,
    };
  }),
  
  saveAssignment: async () => {
    const store = get();
    const workspaceStore = useCourseWorkspaceStore();
    
    if (workspaceStore.activeUnitIndex === null) {
      set({error: "No active unit found"});
      return;
    }
    
    if (!store.assignment.title.trim()) {
      set({error: "Title is required"});
      return;
    }
    
    if (!store.assignment.dueTime) {
      set({error: "Due time is required"});
      return;
    }
    
    try {
      set({isSaving: true, error: null});
      await workspaceStore.serviceFactory.getAssignmentService().updateAssignment({
        courseCode: workspaceStore.courseInfo.courseCode,
        courseUnitId: workspaceStore.courseInfo.courseUnits[workspaceStore.activeUnitIndex].id,
        assignmentId: store.assignment.id,
      }, {...store.assignment});
      set({isSaving: false, isDirty: false});
    } catch (error) {
      set({
        isSaving: false,
        error: error instanceof Error ? error.message : 'Failed to save assignment'
      });
    }
  },
  
  reset: () => set({
    assignment: {...DEFAULT_ASSIGNMENT_BASE, id: v4(), updatedAt: new Date().toISOString()},
    isDirty: false,
    isSaving: false,
    error: null,
  }),
}));