import {LoadableStore} from "@/types/stores";
import {AssignmentForStudent} from "../../../types";
import {create} from "zustand";
import {DEFAULT_ASSIGNMENT_FOR_STUDENT} from "../../../constants";
import {v4} from "uuid";

export interface StudentAssignmentStore extends LoadableStore<AssignmentForStudent> {
  assignment: AssignmentForStudent;
}

export const useStudentAssignmentStore = create<StudentAssignmentStore>((set, get) => ({
  assignment: {...DEFAULT_ASSIGNMENT_FOR_STUDENT, id: v4(), updatedAt: new Date().toISOString()},
  
  load: (data) => set({assignment: data}),
}));