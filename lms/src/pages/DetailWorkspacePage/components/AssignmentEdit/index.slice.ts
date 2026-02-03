import {LoadableStore} from "@/types/stores";
import {AssignmentEntity} from "@/pages/DetailWorkspacePage/config";
import {StateCreator} from "zustand";
import {AssignmentEditStore} from "@/pages/DetailWorkspacePage/stores/useAssignmentEditStore";
import {AssignmentForEditResponse} from "@/apis";

export interface AssignmentEditSlice extends LoadableStore<AssignmentForEditResponse> {
  assignment: AssignmentEntity,
  updateRoot: (patch: Partial<AssignmentEntity>) => void;
}

export const createAssignmentEditSlice: StateCreator<
  AssignmentEditStore,
  [["zustand/immer", never]],
  [],
  AssignmentEditSlice
> = (set, get) => ({
  loadRoot: (data) => {
    const {load, addRelations, clearAll} = get();
    clearAll();
    load("assignments", {...data});
    
    const fileIds = Array<number>();
    for (const file of data.attachments) {
      load("files", {...file});
      fileIds.push(file.id);
    }
    addRelations("assignmentFiles", data.id, fileIds);
    
    set(state => {
      state.assignment = {...data};
    });
  },

  updateRoot: (patch: Partial<AssignmentEntity>) => {
    set(state => {
      state.assignment = {
        ...state.assignment,
        ...patch,
        updatedAt: new Date(),
      };

      const entityName = 'assignments';
      const id = state.assignment.id;
      if (state.entities && state.entities[entityName] && id !== undefined && id !== null) {
        const existing = state.entities[entityName].byId[id];
        if (existing) {
          state.entities[entityName].byId[id] = {
            ...existing,
            ...patch,
            updatedAt: new Date(),
          } as any;
          state.__meta.dirty.add(`${entityName}:${id}`);
        }
      }
    });
  },
  
  assignment: {
    title: "",
    description: "",
    type: "",
    dueTime: new Date(),
    settings: {
      allowLateSubmission: false,
      allowedResubmissionCount: 0
    },
    id: -1,
    createdAt: new Date(),
    updatedAt: new Date()
  }
});