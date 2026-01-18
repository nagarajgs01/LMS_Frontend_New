import {FileInfo} from '../file';

export interface SubmissionState {
  // The number of submissions made by the student
  submissionCount: number;
  submittedAt: string;
  submissionContent: string;
  submissionFiles: FileInfo[];
}

export interface ReviewState {
  grade: number;
  gradedAt: string;
  teacherComment: string;
}