import {
  AssignmentBase,
  AssignmentThumbnail,
  AssignmentForStudent,
  AssignmentForReview,
  SubmissionState,
  ReviewState
} from "@/pages/CourseDetailPage/types";

export interface AssignmentQuery {
  courseCode: string,
  courseUnitId: string,
  assignmentId: string
}

export type CreateAssignmentRequest = Omit<AssignmentThumbnail, 'roleSpecificInfo'>;

export type AssignmentForStudentResponse = AssignmentForStudent;

export type AssignmentSubmissionRequest = SubmissionState;

export type AssignmentForEditResponse = AssignmentBase;

export type UpdateAssignmentRequest = Omit<AssignmentBase, 'id' | 'updatedAt'>;

export type AssignmentForReviewResponse = AssignmentForReview;

export type ReviewSubmissionRequest = ReviewState;