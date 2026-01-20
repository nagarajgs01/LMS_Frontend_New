import {AssignmentForReview} from "../../../types";
import {create} from "zustand";
import {
  DEFAULT_ASSIGNMENT_FOR_REVIEW
} from "../../../constants";
import {LoadableStore} from "@/types/stores";
import {v4} from "uuid";

export interface AssignmentReviewStore extends LoadableStore<AssignmentForReview>{
  assignment: AssignmentForReview;
}

export const useAssignmentReviewStore = create<AssignmentReviewStore>((set, get) => ({
  assignment: {...DEFAULT_ASSIGNMENT_FOR_REVIEW, id: v4(), updatedAt: new Date().toISOString()},
  
  load: (assignment) => set({assignment: {...assignment}}),
}))