import {LoadableStore} from "@/types/stores";
import {AssignmentEntity} from "@/pages/DetailWorkspacePage/config";
import {StateCreator} from "zustand";
import {AssignmentEditStore} from "@/pages/DetailWorkspacePage/stores/useAssignmentEditStore";

export interface AssignmentEditSlice extends LoadableStore<AssignmentEntity> {
  assignment: AssignmentEntity,
}

export const createAssignmentEditSlice: StateCreator<
  AssignmentEditStore,
  [["zustand/immer", never]],
  [],
  AssignmentEditSlice
> = (set, get) => ({
  load: (data) => set(state => {
    const {create} = get();
    const a = create("assignments", {...data,});
    state.assignment = {...a};
  }),
  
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