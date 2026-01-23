import {create, StateCreator} from "zustand";
import {immer} from "zustand/middleware/immer";
import {AssignmentEntity, createSlice, DetailWorkspaceAggregateRootSlice} from "@/pages/DetailWorkspacePage/config";
import {LoadableStore} from "@/types/stores";

interface DataSlice extends LoadableStore<AssignmentEntity> {
  getAssignment: () => AssignmentEntity,
}

export type AssignmentEditStore = DetailWorkspaceAggregateRootSlice & DataSlice;

export const createCourseDataSlice: StateCreator<
  AssignmentEditStore,
  [["zustand/immer", never]],
  [],
  DataSlice
> = (_set, get) => {
  return ({
    load: (data) => {
      const {create} = get();
      console.log(create("assignments", {...data,}));
    },
    
    getAssignment: () => {
      const {getAll} = get();
      const a = getAll("assignments")[0];
      if (!a) throw new Error("No assignment");
      return a;
    }
  })
};

export const useAssignmentEditStore = create<AssignmentEditStore>()(
  immer(
    (...args) => ({
      ...createSlice(...args),
      ...createCourseDataSlice(...args),
    })
  )
);