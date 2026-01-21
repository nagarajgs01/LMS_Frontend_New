import {BaseEntity} from '@/types/core/base';
import {FileInfo} from '@/types';

export interface AssignmentBase extends BaseEntity {
  title: string;
  description: string;
  type: string;
  dueTime: Date;
  attachments: FileInfo[];
  settings: AssignmentSettings;
}

export interface AssignmentSettings {
  allowLateSubmission: boolean;
  allowedResubmissionCount: number;
}

export interface SubmissionState {
  submissionCount: number;
  submittedAt: Date;
  submissionContent: string;
  submissionFiles: FileInfo[];
}

export interface ReviewState {
  grade: number;
  gradedAt: Date;
  teacherComment: string;
}

// Specialized assignment types for different contexts
export interface AssignmentForStudent extends AssignmentBase {
  submission: SubmissionState | null;
  review: ReviewState | null;
}

export interface AssignmentForReview extends AssignmentBase {
  studentStates: StudentState[];
}

export interface StudentState {
  studentId: string;
  studentName: string;
  submission: SubmissionState | null;
  review: ReviewState | null;
}