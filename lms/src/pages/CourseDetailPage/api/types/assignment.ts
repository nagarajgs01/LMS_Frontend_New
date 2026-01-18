import {
  AssignmentBase,
  AssignmentThumbnail,
  StudentAssignment,
  AssignmentForReview
} from "@/pages/CourseDetailPage/types";

export type CreateAssignmentRequest = Omit<AssignmentThumbnail, 'roleSpecificInfo'>;

export type UpdateAssignmentRequest = Omit<AssignmentThumbnail, 'id' | 'roleSpecificInfo'>;

export type AssignmentForStudentResponse = StudentAssignment;

export type AssignmentSubmissionRequest = Omit<StudentAssignment, keyof AssignmentBase>

export type AssignmentForEditResponse = AssignmentBase;

export type AssignmentForReviewResponse = AssignmentForReview;