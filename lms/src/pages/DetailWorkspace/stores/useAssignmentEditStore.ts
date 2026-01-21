import {AssignmentBase, AssignmentSettings} from "@/types";
import {create} from "zustand";
import {immer} from "zustand/middleware/immer";
import {DEFAULT_ASSIGNMENT_BASE} from "../constants";
import {LoadableStore} from "@/types/stores";
import {v4} from "uuid";
import {FileInfo} from "@/types";
import {MockServiceFactory} from "../api/endpoints";

const serviceFactory = new MockServiceFactory();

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

export const useAssignmentEditStore = create<AssignmentEditStore>()(
  immer((set, get) => ({
    assignment: {...DEFAULT_ASSIGNMENT_BASE, id: v4(), createdAt: new Date(), updatedAt: new Date(), version: 0},
    isDirty: false,
    isSaving: false,
    error: null,
    
    load: (assignment) => set((state) => {
      state.assignment = {...assignment};
      state.isDirty = false;
      state.error = null;
    }),
    
    updateField: (field, value) => set((state) => {
      if (JSON.stringify(state.assignment[field]) === JSON.stringify(value)) return;
      state.assignment[field] = value;
      state.isDirty = true;
      state.assignment.updatedAt = new Date();
    }),
    
    updateSettings: (field, value) => set((state) => {
      if (JSON.stringify(state.assignment.settings[field]) === JSON.stringify(value)) return;
      state.assignment.settings[field] = value;
      state.isDirty = true;
      state.assignment.updatedAt = new Date();
    }),
    
    updateAttachments: (attachments) => set((state) => {
      if (JSON.stringify(state.assignment.attachments) === JSON.stringify(attachments)) return;
      state.assignment.attachments = attachments;
      state.isDirty = true;
      state.assignment.updatedAt = new Date();
    }),
    
    saveAssignment: async () => {
      const store = get();
      
      if (!store.assignment.title.trim()) {
        set((state) => {
          state.error = "Title is required";
        });
        return;
      }
      
      if (!store.assignment.dueTime) {
        set((state) => {
          state.error = "Due time is required";
        });
        return;
      }
      
      try {
        set((state) => {
          state.isSaving = true;
          state.error = null;
        });
        await serviceFactory.getAssignmentService().updateAssignment({
          courseCode: 'dummy-course-code',
          courseUnitId: 'dummy-course-unit-id',
          assignmentId: store.assignment.id,
        }, {...store.assignment});
        set((state) => {
          state.isSaving = false;
          state.isDirty = false;
        });
      } catch (error) {
        set((state) => {
          state.isSaving = false;
          state.error = error instanceof Error ? error.message : 'Failed to save assignment';
        });
      }
    },
    
    reset: () => set((state) => {
      state.assignment = {
        ...DEFAULT_ASSIGNMENT_BASE,
        id: v4(),
        createdAt: new Date(),
        updatedAt: new Date(),
        version: 0
      };
      state.isDirty = false;
      state.isSaving = false;
      state.error = null;
    }),
  })));