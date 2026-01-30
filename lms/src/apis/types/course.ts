export interface CoursePreviewResponse {
  id: number;
  courseCode: string;
  name: string;
  teacherName: string;
  courseUnitsCount: number;
  avatarUrl?: string;
}

export interface CourseInfo {
  id: number;
  createdAt: string; // ISO 8601 string
  updatedAt: string; // ISO 8601 string
  courseCode: string;
  name: string;
  description: string;
  school: string;
  semester: string;
  teacherName: string;
  teacherPhone: string;
  teacherEmail: string;
}

export interface CourseUnit {
  id: number;
  createdAt: string;
  updatedAt: string;
  sortOrder: number;
  title: string;
  description: string;
}

export interface Assignment {
  id: number;
  createdAt: string;
  updatedAt: string;
  courseUnitId: number;
  title: string;
  type: string;
  dueTime: string; // ISO 8601 string
}

export interface CourseDetailDTO {
  courseInfo: CourseInfo;
  courseUnits: CourseUnit[];
  assignments: Assignment[];
}

export interface CreateCourseRequest {
  courseCode: string;
  name: string;
  description: string;
  school: string;
  semester: string;
}

export interface CreateCourseUnitRequest {
  sortOrder: number;
  title: string;
  description: string;
}

export interface CreateAssignmentRequest {
  title: string;
  type: string;
  dueTime: string; // ISO 8601 string
}

export interface CourseUpdate {
  courseCode?: string;
  name?: string;
  description?: string;
  school?: string;
  semester?: string;
}

export interface CourseUnitUpdate {
  sortOrder?: number;
  title?: string;
  description?: string;
}

export interface AssignmentUpdate {
  title?: string;
  description?: string;
  type?: string;
  dueTime?: string; // ISO 8601 string
  settings?: {
    allowLateSubmission: boolean;
    allowedResubmissionCount: number;
  };
}

export interface UpdateCourseRequest {
  courseUpdate?: CourseUpdate;
  courseUnitUpdateMap?: Record<number, CourseUnitUpdate>;
  assignmentUpdateMap?: Record<number, AssignmentUpdate>;
}