export interface CoursePreviewResponse {
  id: number;
  courseCode: string;
  name: string;
  teacherName: string;
  courseUnitsCount: number;
  avatarUrl?: string;
}

export interface CourseDetailsForUserResponse {
  enrolledCourses: CoursePreviewResponse[];
  createdCourses: CoursePreviewResponse[];
}

export interface CourseInfo {
  id: number;
  createdAt: Date;
  updatedAt: Date;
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
  createdAt: Date;
  updatedAt: Date;
  sortOrder: number;
  title: string;
  description: string;
}

export interface AssignmentPreview {
  id: number;
  index: number;
  title: string;
  type: string;
  dueTime: string;
  submissionRequired: number;
  gradePublish: number;
  submissionNumber: number;

  settings: {
    allowLateSubmission: boolean;
    allowedResubmissionCount: number;
  };
}

export interface CourseAssignmentDTO {
  id: number;
  createdAt: string;
  updatedAt: string;
  courseUnitId: number;
  title: string;
  type: string;
  dueTime: string;
  
  isGroup: number;               
  submissionRequired?: number; 

  settings?: {
    allowLateSubmission: boolean;
    allowedResubmissionCount: number;
  };

  gradePublish?: number;
  submissionNumber?: number;
}


export interface CourseFileResponse {
  id: number;
  createdAt: string;
  updatedAt: string;
  entityId: number;
  entityType: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  filePath: string;
}

export interface CourseDetailDTO {
  courseInfo: CourseInfo;
  courseUnits: CourseUnit[];
  assignments: CourseAssignmentDTO[];
  courseFiles?: CourseFileResponse[];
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
  dueTime: string;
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
  dueTime?: Date;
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