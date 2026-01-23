import {LoadableStore} from "@/types/stores";
import {StateCreator} from "zustand";
import {AssignmentForStudent} from "@/types";
import {AssignmentSubmitStore} from "@/pages/DetailWorkspacePage/stores/useAssignmentSubmitStore";
import {AssignmentEntity} from "@/pages/DetailWorkspacePage/config";

export interface AssignmentSubmitSlice extends LoadableStore<AssignmentForStudent> {
  assignment: AssignmentEntity,
}

export const createAssignmentSubmitSlice: StateCreator<
  AssignmentSubmitStore,
  [["zustand/immer", never]],
  [],
  AssignmentSubmitSlice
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