import {LoadableStore} from "@/types/stores";
import {AssignmentEntity} from "@/pages/DetailWorkspacePage/config";
import {StateCreator} from "zustand";
import {AssignmentEditStore} from "@/pages/DetailWorkspacePage/stores/useAssignmentEditStore";
import {AssignmentBase} from "@/types";

export interface AssignmentEditSlice extends LoadableStore<AssignmentBase> {
  assignment: AssignmentEntity,
}

export const createAssignmentEditSlice: StateCreator<
  AssignmentEditStore,
  [["zustand/immer", never]],
  [],
  AssignmentEditSlice
> = (set, get) => ({
  load: (data) => {
    const {create, addRelations, clearAll} = get();
    clearAll();
    const a = create("assignments", {...data});
    
    const fileIds: string[] = [];
    for (const file of data.attachments) {
      const f = create("files", {...file});
      fileIds.push(f.id);
    }
    addRelations("assignmentFiles", a.id, fileIds);
    
    set(state => {
      state.assignment = {...a};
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
    id: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    version: 0
  }
});