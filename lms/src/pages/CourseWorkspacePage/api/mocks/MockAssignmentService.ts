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
import {mockAssignments, mockStudentStates, setMockStudentStates} from '@/mocks/mockData';

export class MockAssignmentService implements IAssignmentService {
  
  async createAssignment(query: Omit<AssignmentQuery, 'assignmentId'>, assignment: CreateAssignmentRequest): Promise<void> {
    await this.delay();
    
    const newAssignment = {
      ...assignment,
      parentUnitId: query.courseUnitId,
      description: "",
      attachments: [],
      updatedAt: new Date().toISOString(),
      settings: {
        allowLateSubmission: true,
        allowedResubmissionCount: 3,
      },
    };
    
    mockAssignments.push(newAssignment);
  }
  
  async deleteAssignment(query: AssignmentQuery): Promise<void> {
    await this.delay();
    
    const assignmentIndex = mockAssignments.findIndex(a => a.id === query.assignmentId);
    if (assignmentIndex === -1) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    mockAssignments.splice(assignmentIndex, 1);
    setMockStudentStates(mockStudentStates.filter(s => s.assignmentId === query.assignmentId));
  }
  
  async getAssignmentForStudent(query: AssignmentQuery): Promise<AssignmentForStudentResponse> {
    await this.delay();
    
    const assignment = mockAssignments.find(a => a.id === query.assignmentId);
    if (!assignment) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    // For demo, use first student
    const studentId = 'student-1';
    const studentState = mockStudentStates.find(s => s.studentId === studentId && s.assignmentId === query.assignmentId);
    
    return {
      ...assignment,
      ...studentState
    };
  }
  
  async submitAssignment(query: AssignmentQuery, submission: AssignmentSubmissionRequest): Promise<void> {
    await this.delay();
    
    const assignment = mockAssignments.find(a => a.id === query.assignmentId);
    if (!assignment) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    // For demo, use first student
    const studentId = 'student-1';
    const studentStateIndex = mockStudentStates.findIndex(s => s.studentId === studentId && s.assignmentId === query.assignmentId);
    if (studentStateIndex < 0) {
      mockStudentStates.push({
        studentId,
        studentName: 'Alice Johnson',
        assignmentId: query.assignmentId,
        submission: submission,
        review: null,
      });
      return;
    }
    mockStudentStates[studentStateIndex] = {
      ...mockStudentStates[studentStateIndex],
      submission,
    }
  }
  
  async getAssignmentForEdit(query: AssignmentQuery): Promise<AssignmentForEditResponse> {
    await this.delay();
    
    const assignment = mockAssignments.find(a => a.id === query.assignmentId);
    if (!assignment) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    return {...assignment};
  }
  
  async updateAssignmentThumbnail(query: AssignmentQuery, updates: UpdateAssignmentThumbnailRequest): Promise<void> {
    return this.updateAssignmentPrivate(query, updates);
  }
  
  updateAssignment(query: AssignmentQuery, updates: UpdateAssignmentRequest): Promise<void> {
    return this.updateAssignmentPrivate(query, updates);
  }
  
  async getAssignmentForReview(query: AssignmentQuery): Promise<AssignmentForReviewResponse> {
    await this.delay();
    
    const assignment = mockAssignments.find(a => a.id === query.assignmentId);
    if (!assignment) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    const studentStates = mockStudentStates.filter(s => s.assignmentId === query.assignmentId);
    
    return {
      ...assignment,
      studentStates,
    };
  }
  
  async reviewSubmission(query: AssignmentQuery & {
    studentId: string
  }, review: ReviewSubmissionRequest): Promise<void> {
    await this.delay();
    
    const assignment = mockAssignments.find(a => a.id === query.assignmentId);
    if (!assignment) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    const stateId = mockStudentStates.findIndex(s => s.studentId === query.studentId && s.assignmentId === query.assignmentId)
    if (stateId < 0) {
      throw new Error(`No student states found for assignment ${query.assignmentId}`);
    }
    
    mockStudentStates[stateId] = {
      ...mockStudentStates[stateId],
      review: {
        ...review,
        gradedAt: new Date().toISOString(),
      },
    };
  }
  
  private async updateAssignmentPrivate(query: AssignmentQuery, updates: UpdateAssignmentRequest | UpdateAssignmentThumbnailRequest): Promise<void> {
    await this.delay();
    
    const assignmentIndex = mockAssignments.findIndex(a => a.id === query.assignmentId);
    if (assignmentIndex === -1) {
      throw new Error(`Assignment with ID ${query.assignmentId} not found`);
    }
    
    mockAssignments[assignmentIndex] = {
      ...mockAssignments[assignmentIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
  }
  
  private delay(ms = 300): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}