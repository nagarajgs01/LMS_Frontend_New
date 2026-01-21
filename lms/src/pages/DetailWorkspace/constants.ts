import {AssignmentBase, AssignmentForReview, AssignmentForStudent} from "./types";

export const DEFAULT_ASSIGNMENT_BASE: Omit<AssignmentBase, 'id' | 'updatedAt'> = {
  title: "New assignment",
  type: "Homework",
  dueTime: "2026-01-01T00:00:00Z",
  description: "Assignment description.",
  attachments: [],
  settings: {
    allowLateSubmission: false,
    allowedResubmissionCount: 0
  },
}

export const DEFAULT_ASSIGNMENT_FOR_STUDENT: Omit<AssignmentForStudent, 'id' | 'updatedAt'> = {
  ...DEFAULT_ASSIGNMENT_BASE,
  submission: null,
  review: null,
}

export const DEFAULT_ASSIGNMENT_FOR_REVIEW: Omit<AssignmentForReview, 'id' | 'updatedAt'> = {
  ...DEFAULT_ASSIGNMENT_BASE,
  studentStates: []
}