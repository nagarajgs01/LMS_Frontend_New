import {AssignmentBase} from "../../../types";
import {create} from "zustand";
import {DEFAULT_ASSIGNMENT_BASE} from "../../../constants";
import {LoadableStore} from "@/types/stores";
import {v4} from "uuid";

export interface AssignmentEditStore extends LoadableStore<AssignmentBase>{
  assignment: AssignmentBase;
}

export const useAssignmentEditStore = create<AssignmentEditStore>((set, get) => ({
  assignment: {...DEFAULT_ASSIGNMENT_BASE, id: v4(), updatedAt: new Date().toISOString()},
  
  load: (assignment) => set({assignment: {...assignment}}),
}))