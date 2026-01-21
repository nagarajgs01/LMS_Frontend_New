import {
  CourseQuery,
  CourseDetailResponse,
  CreateCourseRequest,
  CourseUpdateRequest,
} from "./types/course";
import {
  CourseUnitQuery,
  CreateCourseUnitRequest,
  UpdateCourseUnitRequest,
} from "./types/courseUnit";
import {
  AssignmentQuery,
  CreateAssignmentRequest,
  AssignmentForStudentResponse,
  AssignmentSubmissionRequest,
  AssignmentForEditResponse,
  AssignmentForReviewResponse,
  ReviewSubmissionRequest,
  UpdateAssignmentRequest,
  UpdateAssignmentThumbnailRequest,
} from './types/assignment';

export interface ICourseService {
  getCourseDetail(query: CourseQuery): Promise<CourseDetailResponse>;
  
  createCourse(query: Omit<CourseQuery, 'courseCode'>, courseInfo: CreateCourseRequest): Promise<void>;
  
  updateCourse(query: CourseQuery, updates: CourseUpdateRequest): Promise<void>;
  
  deleteCourse(query: CourseQuery): Promise<void>;
}

export interface ICourseUnitService {
  createCourseUnit(query: Omit<CourseUnitQuery, 'courseUnitId'>, courseUnit: CreateCourseUnitRequest): Promise<void>;
  
  updateCourseUnit(query: CourseUnitQuery, updates: UpdateCourseUnitRequest): Promise<void>;
  
  deleteCourseUnit(query: CourseUnitQuery): Promise<void>;
}

export interface IAssignmentService {
  
  createAssignment(query: Omit<AssignmentQuery, 'assignmentId'>, assignment: CreateAssignmentRequest): Promise<void>;
  
  deleteAssignment(query: AssignmentQuery): Promise<void>;
  
  getAssignmentForStudent(query: AssignmentQuery): Promise<AssignmentForStudentResponse>;
  
  submitAssignment(query: AssignmentQuery, submission: AssignmentSubmissionRequest): Promise<void>;
  
  getAssignmentForEdit(query: AssignmentQuery): Promise<AssignmentForEditResponse>;
  
  updateAssignmentThumbnail(query: AssignmentQuery, updates: UpdateAssignmentThumbnailRequest): Promise<void>;
  
  updateAssignment(query: AssignmentQuery, updates: UpdateAssignmentRequest): Promise<void>;
  
  getAssignmentForReview(query: AssignmentQuery): Promise<AssignmentForReviewResponse>;
  
  reviewSubmission(query: AssignmentQuery & { studentId: string }, review: ReviewSubmissionRequest): Promise<void>;
}

export interface IServiceFactory {
  getCourseService(): ICourseService;
  
  getCourseUnitService(): ICourseUnitService;
  
  getAssignmentService(): IAssignmentService;
}