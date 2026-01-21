import {
  AssignmentBase,
  AssignmentForStudent,
  AssignmentForReview,
  SubmissionState,
  ReviewState,
} from "@/types";
import {BaseEntity} from "@/types/core/base";

export interface AssignmentQuery {
  courseCode: string,
  courseUnitId: string,
  assignmentId: string
}

export type AssignmentForStudentResponse = AssignmentForStudent;

export type AssignmentSubmissionRequest = SubmissionState;

export type AssignmentForEditResponse = AssignmentBase;

export type UpdateAssignmentRequest = Omit<AssignmentBase, keyof BaseEntity>;

export type AssignmentForReviewResponse = AssignmentForReview;

export type ReviewSubmissionRequest = ReviewState;
