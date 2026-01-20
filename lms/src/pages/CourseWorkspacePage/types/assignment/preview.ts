export interface AssignmentPreview {
  id: string;
  // The index (starting from 0) the assignment appears in the assignments list
  index: number;
  title: string;
  type: string;
  // A specified time format should be agreed
  dueTime: string;
  roleSpecificInfo: EitherOr<TeacherAssignmentPreview, StudentAssignmentPreview>;
}

export interface StudentAssignmentPreview {
  // The number of submissions made by the student
  submissionsCount: number;
  // The grade the student received for submission, null if not graded
  grade: number | null;
}

export interface TeacherAssignmentPreview {
  totalStudentsCount: number;
  submittedCount: number;
  gradedCount: number;
  averageGrade: number | null;
}