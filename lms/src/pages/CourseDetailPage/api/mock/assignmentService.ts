import {IAssignmentService} from '../endpoints';
import {
  AssignmentBase,
  StudentAssignmentDetail,
  TeacherAssignmentDetail,
  CreateAssignmentRequest,
  UpdateAssignmentRequest,
  StudentSubmissionInfo,
  StudentSubmission,
  AssignmentStatistics,
} from '../../types';

export class MockAssignmentService implements IAssignmentService {
  private mockAssignments: Record<string, AssignmentBase> = {};
  private mockStudentSubmissions: Record<string, StudentSubmissionInfo> = {};
  private mockTeacherSubmissions: Record<string, StudentSubmission[]> = {};
  
  constructor() {
    this.initializeMockData();
  }
  
  private initializeMockData() {
    const assignment1Id = 'assignment-001';
    this.mockAssignments[assignment1Id] = {
      id: assignment1Id,
      unitId: 'unit-001',
      title: 'First Programming Assignment',
      description: 'Complete basic programming exercises and submit Python files',
      type: 'programming',
      dueTime: '2024-03-15T23:59:59Z',
      maxGrade: 100,
      attachments: [
        {
          id: 'file-001',
          name: 'Assignment_Requirements.pdf',
          type: 'application/pdf',
          size: 1024000,
          url: '/files/assignments/001/requirements.pdf',
          uploadedAt: '2024-02-10T10:00:00Z',
          uploadedBy: 'teacher-001',
        },
        {
          id: 'file-002',
          name: 'Sample_Code.py',
          type: 'text/x-python',
          size: 5120,
          url: '/files/assignments/001/sample.py',
          uploadedAt: '2024-02-10T10:05:00Z',
          uploadedBy: 'teacher-001',
        },
      ],
      status: 'published',
      createdAt: '2024-02-10T09:00:00Z',
      updatedAt: '2024-02-10T09:00:00Z',
      settings: {
        allowLateSubmission: true,
        requireFileUpload: true,
        requireTextContent: false,
        allowResubmission: false,
        gradeVisibility: 'afterDueDate',
      },
    };
    
    const assignment2Id = 'assignment-002';
    this.mockAssignments[assignment2Id] = {
      id: assignment2Id,
      unitId: 'unit-001',
      title: 'Data Types Exercise',
      description: 'Practice with Python data types and basic operations',
      type: 'exercise',
      dueTime: '2024-02-28T23:59:59Z',
      maxGrade: 50,
      attachments: [
        {
          id: 'file-003',
          name: 'Exercise_Worksheet.pdf',
          type: 'application/pdf',
          size: 512000,
          url: '/files/assignments/002/worksheet.pdf',
          uploadedAt: '2024-02-15T14:00:00Z',
          uploadedBy: 'teacher-001',
        },
      ],
      status: 'published',
      createdAt: '2024-02-15T13:00:00Z',
      updatedAt: '2024-02-15T13:00:00Z',
      settings: {
        allowLateSubmission: false,
        requireFileUpload: false,
        requireTextContent: true,
        allowResubmission: true,
        gradeVisibility: 'immediate',
      },
    };
    
    this.mockStudentSubmissions[`assignment-001-student-001`] = {
      isSubmitted: true,
      submittedAt: '2024-03-14T15:30:00Z',
      submissionContent: 'I have completed all the exercises. Here is my implementation...',
      submissionFiles: [
        {
          id: 'submission-file-001',
          name: 'main.py',
          type: 'text/x-python',
          size: 2048,
          url: '/files/submissions/001/student-001/main.py',
          uploadedAt: '2024-03-14T15:30:00Z',
          uploadedBy: 'student-001',
        },
      ],
      grade: 92,
      isGraded: true,
      gradedAt: '2024-03-16T10:00:00Z',
      teacherComment: 'Excellent work! Code is well-structured and all requirements are met. Consider adding more comments for clarity.',
      feedbackFiles: [],
      resubmissionCount: 0,
    };
    
    this.mockTeacherSubmissions['assignment-001'] = this.generateStudentSubmissions('assignment-001', 10);
  }
  
  private generateStudentSubmissions(assignmentId: string, count: number): StudentSubmission[] {
    const submissions: StudentSubmission[] = [];
    const assignment = this.mockAssignments[assignmentId];
    
    for (let i = 1; i <= count; i++) {
      const studentId = `student-${i.toString().padStart(3, '0')}`;
      const submitted = i <= 7;
      const graded = i <= 5;
      const late = i === 7;
      
      submissions.push({
        studentId,
        studentName: `Student ${i}`,
        studentNumber: `S202400${i}`,
        isSubmitted: submitted,
        submittedAt: submitted ? `2024-03-${14 + i}T10:00:00Z` : undefined,
        lateSubmission: late,
        submissionContent: submitted ? `This is Student ${i}'s submission content...` : undefined,
        submissionFiles: submitted ? [{
          id: `sub-file-${i}`,
          name: `assignment${i}.py`,
          type: 'text/x-python',
          size: 1024 * i,
          url: `/files/submissions/${assignmentId}/${studentId}/main.py`,
          uploadedAt: `2024-03-${14 + i}T10:00:00Z`,
          uploadedBy: studentId,
        }] : [],
        isGraded: graded,
        grade: graded ? Math.floor(Math.random() * 20) + 80 : undefined,
        maxGrade: assignment?.maxGrade || 100,
        gradedAt: graded ? `2024-03-${16 + i}T14:00:00Z` : undefined,
        teacherComment: graded ? 'Good work! Keep it up.' : undefined,
        feedbackFiles: [],
        resubmissionCount: i === 3 ? 1 : 0,
      });
    }
    
    return submissions;
  }
  
  private generateStatistics(submissions: StudentSubmission[]): AssignmentStatistics {
    const gradedSubmissions = submissions.filter(s => s.isGraded && s.grade !== undefined);
    const submittedSubmissions = submissions.filter(s => s.isSubmitted);
    const lateSubmissions = submissions.filter(s => s.lateSubmission).length;
    const resubmissionCount = submissions.reduce((sum, s) => sum + s.resubmissionCount, 0);
    
    const grades = gradedSubmissions.map(s => s.grade!);
    const averageGrade = grades.length > 0
      ? Math.round(grades.reduce((a, b) => a + b, 0) / grades.length)
      : undefined;
    
    return {
      totalStudents: submissions.length,
      submittedCount: submittedSubmissions.length,
      gradedCount: gradedSubmissions.length,
      averageGrade,
      highestGrade: grades.length > 0 ? Math.max(...grades) : undefined,
      lowestGrade: grades.length > 0 ? Math.min(...grades) : undefined,
      lateSubmissions,
      resubmissionCount,
    };
  }
  
  async getAssignmentForStudent(assignmentId: string, studentId: string): Promise<StudentAssignmentDetail> {
    const assignment = this.mockAssignments[assignmentId];
    if (!assignment) {
      throw new Error(`Assignment ${assignmentId} not found`);
    }
    
    const submissionKey = `${assignmentId}-${studentId}`;
    const studentInfo = this.mockStudentSubmissions[submissionKey] || {
      isSubmitted: false,
      submittedAt: undefined,
      submissionContent: undefined,
      submissionFiles: [],
      grade: undefined,
      isGraded: false,
      gradedAt: undefined,
      teacherComment: undefined,
      feedbackFiles: [],
      resubmissionCount: 0,
    };
    
    const classStats = {
      averageGrade: 85,
      submittedCount: 30,
      totalStudents: 45,
    };
    
    return {
      ...assignment,
      studentInfo,
      classStats,
    };
  }
  
  async getAssignmentForTeacher(assignmentId: string): Promise<TeacherAssignmentDetail> {
    const assignment = this.mockAssignments[assignmentId];
    if (!assignment) {
      throw new Error(`Assignment ${assignmentId} not found`);
    }
    
    const submissions = this.mockTeacherSubmissions[assignmentId] || [];
    const statistics = this.generateStatistics(submissions);
    
    return {
      ...assignment,
      submissions,
      statistics,
    };
  }
  
  async getAssignmentForEdit(assignmentId: string): Promise<AssignmentBase> {
    const assignment = this.mockAssignments[assignmentId];
    if (!assignment) {
      throw new Error(`Assignment ${assignmentId} not found`);
    }
    return assignment;
  }
  
  async createAssignment(data: CreateAssignmentRequest): Promise<{ id: string }> {
    const newId = `assignment-${Date.now()}`;
    
    this.mockAssignments[newId] = {
      id: newId,
      ...data,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    return {id: newId};
  }
  
  async updateAssignment(data: UpdateAssignmentRequest): Promise<void> {
    const assignment = this.mockAssignments[data.id];
    if (!assignment) {
      throw new Error(`Assignment ${data.id} not found`);
    }
    
    this.mockAssignments[data.id] = {
      ...assignment,
      ...data,
      updatedAt: new Date().toISOString(),
    };
  }
  
  async deleteAssignment(assignmentId: string): Promise<void> {
    if (!this.mockAssignments[assignmentId]) {
      throw new Error(`Assignment ${assignmentId} not found`);
    }
    
    delete this.mockAssignments[assignmentId];
    delete this.mockTeacherSubmissions[assignmentId];
    
    Object.keys(this.mockStudentSubmissions).forEach(key => {
      if (key.startsWith(`${assignmentId}-`)) {
        delete this.mockStudentSubmissions[key];
      }
    });
  }
}