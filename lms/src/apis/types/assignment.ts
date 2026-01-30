export interface FileResponse {
  id: number;
  filename: string;
  originalFilename: string;
  fileSize: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AssignmentSettings {
  allowLateSubmission?: boolean;
  allowedResubmissionCount?: number;
}

export interface AssignmentForEditResponse {
  createdAt: Date;
  updatedAt: Date;
  title: string;
  description?: string;
  type: string;
  dueTime: Date;
  settings: AssignmentSettings;
  attachments: FileResponse[];
}

export interface EditAssignmentRequest {
  title?: string;
  description?: string;
  type?: string;
  dueTime?: Date;
  settings?: AssignmentSettings;
}

export interface SubmissionResponse {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  submissionCount: number;
  submissionContent?: string;
  files: FileResponse[];
}

export interface AssignmentForSubmissionResponse {
  assignment: AssignmentForEditResponse;
  submission?: SubmissionResponse;
}

export interface AssignmentSubmissionRequest {
  submissionContent?: string;
}

export interface Assignment {
  createdAt: Date;
  updatedAt: Date;
  title: string;
  description?: string;
  type: string;
  dueTime: Date;
  settings: AssignmentSettings;
}

export interface Submission {
  createdAt: Date;
  updatedAt: Date;
  submissionCount: number;
  submissionContent?: string;
}

export interface Review {
  submissionId: number;
  createdAt: Date;
  updatedAt: Date;
  grade?: number;
  teacherComment?: string;
}

export interface FlatFile {
  id: number;
  filename: string;
  originalFilename: string;
  fileSize: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AssignmentForReviewResponse {
  assignment: Assignment;
  submissions: Record<number, Submission>;
  reviews: Record<number, Review>;
  files: Record<number, FlatFile>;
}

export interface CreateSubmissionReviewRequest {
  grade?: number;
  teacherComment?: string;
}

export interface UpdateSubmissionReviewRequest {
  grade?: number;
  teacherComment?: string;
}