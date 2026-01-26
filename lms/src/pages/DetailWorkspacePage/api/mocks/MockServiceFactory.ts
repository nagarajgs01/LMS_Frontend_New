import {IAssignmentService, IServiceFactory} from "../";

export class MockAssignmentService implements IAssignmentService {
  async getAssignmentForStudent() {
    return {
      id: "1",
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 0,
      title: "Mock Assignment",
      description: "This is a mock assignment\n\n**I'm using Markdown!**\n\n- a\n - bb\n\n`using System`",
      type: "Homework",
      dueTime: new Date(),
      attachments: [{
        id: "test",
        name: "mock_pdf",
        type: "pdf",
        size: 1024,
        uploadedAt: new Date().toISOString().substring(0, 10),
      }],
      settings: {
        allowLateSubmission: false,
        allowedResubmissionCount: 3,
      },
      submission: {
        submissionCount: 2,
        submittedAt: new Date(),
        submissionContent: "I finished\n\n## Grading\n\n `typescript`.",
        submissionFiles: [{
          id: "test-1",
          name: "mock_word",
          type: "docx",
          size: 512,
          uploadedAt: new Date().toISOString().substring(0, 10),
        }, {
          id: "test-2",
          name: "mock_img",
          type: "jpeg",
          size: 256,
          uploadedAt: new Date().toISOString().substring(0, 10),
        }],
      },
      review: {
        grade: 50,
        gradedAt: new Date(),
        teacherComment: "Hahaha",
      },
    };
  }
  
  async submitAssignment() {
    // Mock implementation
  }
  
  async getAssignmentForEdit() {
    return {
      id: "1",
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 0,
      title: "Mock Assignment",
      description: "This is a mock assignment\n\n**I'm using Markdown!**\n\n- a\n - bb\n\n`using System`",
      type: "Homework",
      dueTime: new Date(),
      attachments: [{
        id: "test",
        name: "mock_file",
        type: "pdf",
        size: 1024,
        uploadedAt: new Date().toISOString().substring(0, 10),
      }],
      settings: {
        allowLateSubmission: false,
        allowedResubmissionCount: 3,
      },
    };
  }
  
  async updateAssignment() {
    // Mock implementation
  }
  
  async getAssignmentForReview() {
    return {
      id: "1",
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 0,
      title: "Mock Assignment",
      description: "This is a mock assignment\n\n**I'm using Markdown!**\n\n- a\n - bb\n\n`using System`",
      type: "Homework",
      dueTime: new Date(),
      attachments: [{
        id: "test",
        name: "mock_file",
        type: "pdf",
        size: 1024,
        uploadedAt: new Date().toISOString().substring(0, 10),
      }],
      settings: {
        allowLateSubmission: false,
        allowedResubmissionCount: 3,
      },
      studentStates: [{
        studentId: "1",
        studentName: "John Smith",
        submission: {
          submissionCount: 2,
          submittedAt: new Date(),
          submissionContent: "I finished\n\n **Grading**\n---\n `typescript`.",
          submissionFiles: [{
            id: "test-1",
            name: "mock_word",
            type: "docx",
            size: 512,
            uploadedAt: new Date().toISOString().substring(0, 10),
          }, {
            id: "test-2",
            name: "mock_img",
            type: "jpeg",
            size: 256,
            uploadedAt: new Date().toISOString().substring(0, 10),
          }],
        },
        review: {
          grade: 50,
          gradedAt: new Date(),
          teacherComment: "Hahaha",
        },
      }, {
        studentId: "2",
        studentName: "Alex",
        submission: {
          submissionCount: 1,
          submittedAt: new Date(),
          submissionContent: "I finished",
          submissionFiles: [],
        },
        review: null,
      }, {
        studentId: "3",
        studentName: "River",
        submission: null,
        review: null,
      }, {
        studentId: "4",
        studentName: "River",
        submission: null,
        review: null,
      }, {
        studentId: "5",
        studentName: "River",
        submission: null,
        review: null,
      }, {
        studentId: "6",
        studentName: "River",
        submission: null,
        review: null,
      }, {
        studentId: "7",
        studentName: "River",
        submission: null,
        review: null,
      }],
    };
  }
  
  async reviewSubmission(): Promise<void> {
    // Mock implementation
  }
}

export class MockServiceFactory implements IServiceFactory {
  getAssignmentService(): IAssignmentService {
    return new MockAssignmentService();
  }
}