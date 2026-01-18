import {AssignmentSettings} from "./assignment";

export interface FileInfo {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedAt: string;
  uploadedBy?: string;
}

export interface SubmissionRequest {
  studentId: string;
  assignmentId: string;
  content?: string;
  files: FileInfo[];
}

export interface GradeRequest {
  studentId: string;
  assignmentId: string;
  grade: number;
  comment?: string;
  feedbackFiles?: FileInfo[];
}

export interface CreateAssignmentRequest {
  unitId: string;
  title: string;
  description: string;
  type: string;
  dueTime: string;
  maxGrade: number;
  attachments: FileInfo[];
  settings?: AssignmentSettings;
}

export interface UpdateAssignmentRequest extends Partial<CreateAssignmentRequest> {
  id: string;
}