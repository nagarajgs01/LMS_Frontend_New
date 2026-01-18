import {
  CourseInfo,
  CourseUnit,
  AssignmentThumbnail,
  StudentAssignmentDetail,
  TeacherAssignmentDetail,
  CreateAssignmentRequest,
  UpdateAssignmentRequest,
  SubmissionRequest,
  GradeRequest,
  Role,
  AssignmentBase,
  FileInfo,
} from '../types';

export interface ICourseService {
  getCourse(courseId: string): Promise<CourseInfo>;
  
  getCourseUnits(courseId: string): Promise<CourseUnit[]>;
  
  getUnitAssignments(unitId: string, role: Role): Promise<AssignmentThumbnail[]>;
}

export interface IAssignmentService {
  getAssignmentForStudent(assignmentId: string, studentId: string): Promise<StudentAssignmentDetail>;
  
  getAssignmentForTeacher(assignmentId: string): Promise<TeacherAssignmentDetail>;
  
  getAssignmentForEdit(assignmentId: string): Promise<AssignmentBase>;
  
  createAssignment(data: CreateAssignmentRequest): Promise<{ id: string }>;
  
  updateAssignment(data: UpdateAssignmentRequest): Promise<void>;
  
  deleteAssignment(assignmentId: string): Promise<void>;
}

export interface ISubmissionService {
  submitAssignment(data: SubmissionRequest): Promise<void>;
  
  gradeAssignment(data: GradeRequest): Promise<void>;
  
  uploadFile(file: File): Promise<FileInfo>;
  
  deleteFile(fileId: string): Promise<void>;
}

export interface IServiceFactory {
  getCourseService(): ICourseService;
  
  getAssignmentService(): IAssignmentService;
  
  getSubmissionService(): ISubmissionService;
}