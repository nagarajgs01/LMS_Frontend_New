import {
  AssignmentBase,
  AssignmentPreview,
  AssignmentForStudent,
  AssignmentForReview,
  SubmissionState,
  ReviewState
} from "../../types";

export interface AssignmentQuery {
  courseCode: string,
  courseUnitId: string,
  assignmentId: string
}

export type CreateAssignmentRequest = Omit<AssignmentPreview, 'roleSpecificInfo'>;

export type AssignmentForStudentResponse = AssignmentForStudent;

export type AssignmentSubmissionRequest = SubmissionState;

export type AssignmentForEditResponse = AssignmentBase;

export type UpdateAssignmentThumbnailRequest = Omit<AssignmentPreview, 'id' | 'roleSpecificInfo'>;

export type UpdateAssignmentRequest = Omit<AssignmentBase, 'id' | 'updatedAt'>;

export type AssignmentForReviewResponse = AssignmentForReview;

export type ReviewSubmissionRequest = ReviewState;