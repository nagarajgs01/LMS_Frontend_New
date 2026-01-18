import {IAssignmentService} from '../endpoints';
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
} from '../types/assignment';
import {mockAssignments, mockStudentStates} from './mockData';

export class MockAssignmentService implements IAssignmentService {
  private assignments = [...mockAssignments];
  private studentStates = new Map<string, Map<string, any>>(); // assignmentId -> studentId -> state
  
  constructor() {
    // Initialize with mock data
    mockStudentStates.forEach(state => {
      const assignmentId = 'assignment-2'; // Link to second assignment
      if (!this.studentStates.has(assignmentId)) {
        this.studentStates.set(assignmentId, new Map());
      }
      this.studentStates.get(assignmentId)!.set(state.studentId, state);
    });
  }
  
  async createAssignment(_query: Omit<AssignmentQuery, 'assignmentId'>, assignment: CreateAssignmentRequest): Promise<void> {
    await this.delay();
    
    const newAssignmentId = `assignment-${Date.now()}`;
    
    const newAssignment: AssignmentForEditResponse = {
      ...assignment,
      id: newAssignmentId,
      description: "",
      attachments: [],
      updatedAt: new Date().toISOString(),
      settings: {
        allowLateSubmission: true,
        allowedResubmissionCount: 3,
      },
    };
    
    this.assignments.push(newAssignment);
  }
  
  async deleteAssignment(query: AssignmentQuery): Promise<void> {
    await this.delay();
    
    const assignmentIndex = this.assignments.findIndex(a => a.id === query.assignmentId);
    if (assignmentIndex === -1) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    this.assignments.splice(assignmentIndex, 1);
    this.studentStates.delete(query.assignmentId);
  }
  
  async getAssignmentForStudent(query: AssignmentQuery): Promise<AssignmentForStudentResponse> {
    await this.delay();
    
    const assignment = this.assignments.find(a => a.id === query.assignmentId);
    if (!assignment) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    // For demo, use first student
    const studentId = 'student-1';
    const studentState = this.studentStates.get(query.assignmentId)?.get(studentId);
    
    return {
      ...assignment,
      submission: studentState?.submission || null,
      review: studentState?.review || null,
    };
  }
  
  async submitAssignment(query: AssignmentQuery, submission: AssignmentSubmissionRequest): Promise<void> {
    await this.delay();
    
    const assignment = this.assignments.find(a => a.id === query.assignmentId);
    if (!assignment) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    // For demo, use first student
    const studentId = 'student-1';
    if (!this.studentStates.has(query.assignmentId)) {
      this.studentStates.set(query.assignmentId, new Map());
    }
    
    const studentMap = this.studentStates.get(query.assignmentId)!;
    const currentState = studentMap.get(studentId) || {};
    
    studentMap.set(studentId, {
      ...currentState,
      studentId,
      studentName: 'Current Student',
      submission: {
        ...submission,
        submissionCount: (currentState.submission?.submissionCount || 0) + 1,
        submittedAt: new Date().toISOString(),
      },
    });
  }
  
  async getAssignmentForEdit(query: AssignmentQuery): Promise<AssignmentForEditResponse> {
    await this.delay();
    
    const assignment = this.assignments.find(a => a.id === query.assignmentId);
    if (!assignment) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    return assignment;
  }
  
  async updateAssignmentThumbnail(query: AssignmentQuery, updates: UpdateAssignmentThumbnailRequest): Promise<void> {
    return this.updateAssignmentPrivate(query, updates);
  }
  
  updateAssignment(query: AssignmentQuery, updates: UpdateAssignmentRequest): Promise<void> {
    return this.updateAssignmentPrivate(query, updates);
  }
  
  async getAssignmentForReview(query: AssignmentQuery): Promise<AssignmentForReviewResponse> {
    await this.delay();
    
    const assignment = this.assignments.find(a => a.id === query.assignmentId);
    if (!assignment) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    const studentStates = Array.from(this.studentStates.get(query.assignmentId)?.values() || []);
    
    return {
      ...assignment,
      studentStates: studentStates.length > 0
        ? studentStates
        : mockStudentStates, // Fallback to mock data
    };
  }
  
  async reviewSubmission(query: AssignmentQuery & {
    studentId: string
  }, review: ReviewSubmissionRequest): Promise<void> {
    await this.delay();
    
    const assignment = this.assignments.find(a => a.id === query.assignmentId);
    if (!assignment) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    if (!this.studentStates.has(query.assignmentId)) {
      throw new Error(`No student states found for assignment ${query.assignmentId}`);
    }
    
    const studentMap = this.studentStates.get(query.assignmentId)!;
    const currentState = studentMap.get(query.studentId);
    
    if (!currentState) {
      throw new Error(`Student ${query.studentId} not found for assignment ${query.assignmentId}`);
    }
    
    studentMap.set(query.studentId, {
      ...currentState,
      review: {
        ...review,
        gradedAt: new Date().toISOString(),
      },
    });
  }
  
  private async updateAssignmentPrivate(query: AssignmentQuery, updates: UpdateAssignmentRequest | UpdateAssignmentThumbnailRequest): Promise<void> {
    await this.delay();
    
    const assignmentIndex = this.assignments.findIndex(a => a.id === query.assignmentId);
    if (assignmentIndex === -1) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    this.assignments[assignmentIndex] = {
      ...this.assignments[assignmentIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
  }
  
  private delay(ms = 300): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}