import {LoadableStore} from "@/types/stores";
import {AssignmentEntity, SubmissionEntity} from "@/pages/DetailWorkspacePage/config";
import {StateCreator} from "zustand";
import {AssignmentForReview} from "@/types";
import {AssignmentReviewStore} from "@/pages/DetailWorkspacePage/stores/useAssignmentReviewStore";

export interface AssignmentReviewSlice extends LoadableStore<AssignmentForReview> {
  assignment: AssignmentEntity,
  selectedSubmission: SubmissionEntity,
  setSelectedSubmission: (submissionId: string) => void,
}

export const createAssignmentReviewSlice: StateCreator<
  AssignmentReviewStore,
  [["zustand/immer", never]],
  [],
  AssignmentReviewSlice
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
  },
  
  selectedSubmission: {
    submissionCount: 0,
    submittedAt: new Date(),
    submissionContent: "",
    id: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    version: 0
  },
  
  setSelectedSubmission: (submissionId) => set(state => {
    const {get: entityGet} = get();
    const submission = entityGet("submissions", submissionId);
    if (submission === undefined) throw new Error("Submission not found.");
    state.selectedSubmission = {...submission};
  })
});