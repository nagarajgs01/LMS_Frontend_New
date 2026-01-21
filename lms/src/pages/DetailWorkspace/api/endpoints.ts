import {
  AssignmentQuery,
  AssignmentForStudentResponse,
  AssignmentSubmissionRequest,
  AssignmentForEditResponse,
  AssignmentForReviewResponse,
  ReviewSubmissionRequest,
  UpdateAssignmentRequest,
} from './types/assignment';

export interface IAssignmentService {
  getAssignmentForStudent(query: AssignmentQuery): Promise<AssignmentForStudentResponse>;
  
  submitAssignment(query: AssignmentQuery, submission: AssignmentSubmissionRequest): Promise<void>;
  
  getAssignmentForEdit(query: AssignmentQuery): Promise<AssignmentForEditResponse>;
  
  updateAssignment(query: AssignmentQuery, updates: UpdateAssignmentRequest): Promise<void>;
  
  getAssignmentForReview(query: AssignmentQuery): Promise<AssignmentForReviewResponse>;
  
  reviewSubmission(query: AssignmentQuery & { studentId: string }, review: ReviewSubmissionRequest): Promise<void>;
}

export interface IServiceFactory {
  getAssignmentService(): IAssignmentService;
}

export class MockServiceFactory implements IServiceFactory {
    getAssignmentService(): IAssignmentService {
        throw new Error("Method not implemented.");
    }
  
}
