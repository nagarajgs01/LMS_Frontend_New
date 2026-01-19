import {AssignmentBase} from "../types";
import {create} from "zustand";
import {DEFAULT_ASSIGNMENT_BASE} from "@/pages/CourseDetailPage/constants";

interface AssignmentEditStore {
  // null for adding a new assignment
  assignmentId?: string;
  assignment: Omit<AssignmentBase, "id">;
  loadAssignment: (assignment: AssignmentBase) => void;
}

export const useAssignmentEditStore = create<AssignmentEditStore>((set, get) => ({
  assignmentId: null,
  
  assignment: {...DEFAULT_ASSIGNMENT_BASE, updatedAt: new Date().toISOString()},
  
  loadAssignment: (assignment) => {
    set({assignmentId: assignment.id});
    set({assignment: {...assignment}});
  },
}))