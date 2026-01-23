import {create, StateCreator} from "zustand";
import {immer} from "zustand/middleware/immer";
import {AssignmentEntity, createSlice, DetailWorkspaceAggregateRootSlice} from "@/pages/DetailWorkspacePage/config";
import {LoadableStore} from "@/types/stores";

interface DataSlice extends LoadableStore<AssignmentEntity> {
  assignment: AssignmentEntity,
}

export type AssignmentEditStore = DetailWorkspaceAggregateRootSlice & DataSlice;

export const createCourseDataSlice: StateCreator<
  AssignmentEditStore,
  [["zustand/immer", never]],
  [],
  DataSlice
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

export const useAssignmentEditStore = create<AssignmentEditStore>()(
  immer(
    (...args) => ({
      ...createSlice(...args),
      ...createCourseDataSlice(...args),
    })
  )
);