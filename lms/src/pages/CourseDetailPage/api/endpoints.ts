import {
  CourseDetailResponse,
  CreateCourseRequest,
  CourseUpdateRequest,
  CreateCourseUnitRequest,
  UpdateCourseUnitRequest
} from "./types/course";
import {
  CreateAssignmentRequest,
  UpdateAssignmentRequest,
  AssignmentForStudentResponse,
  AssignmentSubmissionRequest,
  AssignmentForEditResponse,
  AssignmentForReviewResponse,
} from './types/assignment';

export interface ICourseService {
  getCourseDetail(courseCode: string): Promise<CourseDetailResponse>;
  
  createCourse(courseInfo: CreateCourseRequest): Promise<void>;
  
  updateCourse(courseCode: string, updates: CourseUpdateRequest): Promise<void>;
  
  deleteCourse(courseCode: string): Promise<void>;
  
  createCourseUnit(courseCode: string, courseUnit: CreateCourseUnitRequest): Promise<void>;
  
  updateCourseUnit(courseCode: string, courseUnitId: string, updates: UpdateCourseUnitRequest): Promise<void>;
  
  deleteCourseUnit(courseCode: string, courseUnitId: string): Promise<void>;
}

export interface IAssignmentService {
  createAssignment(courseCode: string, courseUnitId: string, data: CreateAssignmentRequest): Promise<void>;
  
  updateAssignment(courseCode: string, courseUnitId: string, assignmentId: string, data: UpdateAssignmentRequest): Promise<void>;
  
  deleteAssignment(courseCode: string, courseUnitId: string, assignmentId: string): Promise<void>;
  
  getAssignmentForStudent(courseCode: string, courseUnitId: string, assignmentId: string): Promise<AssignmentForStudentResponse>;
  
  submitAssignment(courseCode: string, courseUnitId: string, assignmentId: string, submission: AssignmentSubmissionRequest): Promise<void>;
  
  getAssignmentForEdit(courseCode: string, courseUnitId: string, assignmentId: string): Promise<AssignmentForEditResponse>;
  
  getAssignmentForReview(courseCode: string, courseUnitId: string, assignmentId: string): Promise<AssignmentForReviewResponse>;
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