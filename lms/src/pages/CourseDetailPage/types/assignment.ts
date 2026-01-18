import {AssignmentStatus} from './course'
import { FileInfo } from './submission';

export interface AssignmentThumbnail {
  id: string;
  unitId: string;
  title: string;
  type: string;
  dueTime: string;
  status: AssignmentStatus;
  createdAt: string;
  updatedAt: string;
  roleSpecificInfo: EitherOr<TeacherAssignmentThumbnail, StudentAssignmentThumbnail>;
}

export interface StudentAssignmentThumbnail {
  isSubmitted: boolean;
  isGraded: boolean;
  grade?: number;
  maxGrade: number;
}

export interface TeacherAssignmentThumbnail {
  totalStudents: number;
  submittedCount: number;
  gradedCount: number;
  averageGrade?: number;
  maxGrade: number;
}

export interface AssignmentBase {
  id: string;
  unitId: string;
  title: string;
  description: string;
  type: string;
  dueTime: string;
  maxGrade: number;
  attachments: FileInfo[];
  status: AssignmentStatus;
  createdAt: string;
  updatedAt: string;
  settings?: AssignmentSettings;
}

export interface AssignmentSettings {
  allowLateSubmission: boolean;
  requireFileUpload: boolean;
  requireTextContent: boolean;
  allowResubmission: boolean;
  gradeVisibility: 'immediate' | 'afterDueDate' | 'manual';
}

export interface StudentAssignmentDetail extends AssignmentBase {
  studentInfo: StudentSubmissionInfo;
  classStats?: ClassStatistics;
}

export interface StudentSubmissionInfo {
  isSubmitted: boolean;
  submittedAt?: string;
  submissionContent?: string;
  submissionFiles: FileInfo[];
  grade?: number;
  isGraded: boolean;
  gradedAt?: string;
  teacherComment?: string;
  feedbackFiles: FileInfo[];
  resubmissionCount: number;
}

export interface TeacherAssignmentDetail extends AssignmentBase {
  submissions: StudentSubmission[];
  statistics: AssignmentStatistics;
}

export interface StudentSubmission {
  studentId: string;
  studentName: string;
  studentNumber?: string;
  isSubmitted: boolean;
  submittedAt?: string;
  lateSubmission?: boolean;
  submissionContent?: string;
  submissionFiles: FileInfo[];
  isGraded: boolean;
  grade?: number;
  maxGrade: number;
  gradedAt?: string;
  teacherComment?: string;
  feedbackFiles: FileInfo[];
  resubmissionCount: number;
}

export interface AssignmentStatistics {
  totalStudents: number;
  submittedCount: number;
  gradedCount: number;
  averageGrade?: number;
  highestGrade?: number;
  lowestGrade?: number;
  lateSubmissions: number;
  resubmissionCount: number;
}

export interface ClassStatistics {
  averageGrade?: number;
  submittedCount: number;
  totalStudents: number;
}