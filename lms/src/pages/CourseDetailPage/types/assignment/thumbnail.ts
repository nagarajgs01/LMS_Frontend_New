export interface AssignmentThumbnail {
  id: string;
  // The index (starting from 0) the assignment appears in the assignments list
  index: number;
  title: string;
  type: string;
  // A specified time format should be agreed
  dueTime: string;
  roleSpecificInfo: EitherOr<TeacherAssignmentThumbnail, StudentAssignmentThumbnail>;
}

export interface StudentAssignmentThumbnail {
  // The number of submissions made by the student
  submissionsCount: number;
  // The grade the student received for submission, null if not graded
  grade?: number;
}

export interface TeacherAssignmentThumbnail {
  totalStudentsCount: number;
  submittedCount: number;
  gradedCount: number;
  averageGrade?: number;
}