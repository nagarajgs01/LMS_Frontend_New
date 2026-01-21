import {LoadableStore} from "@/types/stores";
import {SubmissionState, AssignmentForStudent} from "@/types";
import {create} from "zustand";
import {immer} from "zustand/middleware/immer";
import {DEFAULT_ASSIGNMENT_FOR_STUDENT} from "../constants";
import {v4} from "uuid";
import {FileInfo} from "@/types";
import {MockServiceFactory} from "../api/endpoints";

const serviceFactory = new MockServiceFactory();

export interface AssignmentSubmitData {
  submissionContent: string;
  submissionFiles: FileInfo[];
}

export interface StudentAssignmentStore extends LoadableStore<AssignmentForStudent> {
  assignment: AssignmentForStudent;
  submissionContent: string;
  submissionFiles: FileInfo[];
  isSubmitting: boolean;
  isEditing: boolean;
  errors: Record<string, string>;
  
  setSubmissionContent: (content: string) => void;
  setSubmissionFiles: (files: FileInfo[]) => void;
  addSubmissionFile: (file: FileInfo) => void;
  removeSubmissionFile: (fileId: string) => void;
  startEditing: () => void;
  cancelEditing: () => void;
  validateSubmission: () => boolean;
  submitAssignment: () => Promise<void>;
  resetSubmission: () => void;
}

export const useStudentAssignmentStore = create<StudentAssignmentStore>()(
  immer((set, get) => ({
    assignment: {...DEFAULT_ASSIGNMENT_FOR_STUDENT, id: v4(), createdAt: new Date(), updatedAt: new Date(), version: 0},
    submissionContent: '',
    submissionFiles: [],
    isSubmitting: false,
    isEditing: false,
    errors: {},
    
    load: (data) => set((state) => {
      state.assignment = {
        ...data,
      };
      state.submissionContent = data.submission?.submissionContent || '';
      state.submissionFiles = data.submission?.submissionFiles || [];
    }),
    
    setSubmissionContent: (content) => set((state) => {
      state.submissionContent = content;
    }),
    
    setSubmissionFiles: (files) => set((state) => {
      state.submissionFiles = files;
    }),
    
    addSubmissionFile: (file) => set((state) => {
      state.submissionFiles.push(file);
    }),
    
    removeSubmissionFile: (fileId) => set((state) => {
      state.submissionFiles = state.submissionFiles.filter(file => file.id !== fileId);
    }),
    
    startEditing: () => {
      const state = get();
      if (state.assignment.submission &&
        state.assignment.submission.submissionCount >= state.assignment.settings.allowedResubmissionCount) {
        return;
      }
      set((state) => {
        state.isEditing = true;
      });
    },
    
    cancelEditing: () => {
      set((state) => {
        state.isEditing = false;
        state.submissionContent = state.assignment.submission?.submissionContent || '';
        state.submissionFiles = state.assignment.submission?.submissionFiles || [];
        state.errors = {};
      });
    },
    
    validateSubmission: () => {
      const state = get();
      const errors: Record<string, string> = {};
      
      const dueTime = state.assignment.dueTime;
      const now = new Date();
      if (now > dueTime && !state.assignment.settings.allowLateSubmission && !state.assignment.submission) {
        errors.dueTime = "Due time has passed and late submission is not allowed";
      }
      
      if (state.assignment.submission) {
        const remainingSubmissions = state.assignment.settings.allowedResubmissionCount - state.assignment.submission.submissionCount;
        if (remainingSubmissions <= 0) {
          errors.resubmission = "Maximum resubmission count reached";
        }
      }
      
      set((state) => {
        state.errors = errors;
      });
      return Object.keys(errors).length === 0;
    },
    
    submitAssignment: async () => {
      const store = get();
      
      if (!store.validateSubmission()) {
        return;
      }
      
      if (store.isSubmitting) return;
      
      set((state) => {
        state.isSubmitting = true;
      });
      
      try {
        const s = store.assignment.submission;
        await serviceFactory.getAssignmentService().submitAssignment({
          courseCode: 'dummy-course-code',
          courseUnitId: 'dummy-course-unit-id',
          assignmentId: store.assignment.id,
        }, {
          submissionContent: store.submissionContent,
          submissionFiles: store.submissionFiles,
          submittedAt: new Date(),
          submissionCount: s ? s.submissionCount + 1 : 1,
        })
        
        const newSubmission: SubmissionState = {
          submissionCount: (store.assignment.submission?.submissionCount || 0) + 1,
          submittedAt: new Date(),
          submissionContent: store.submissionContent,
          submissionFiles: store.submissionFiles
        };
        
        set((state) => {
          state.assignment = {
            ...state.assignment,
            submission: newSubmission,
            updatedAt: new Date()
          };
          state.isEditing = false;
          state.isSubmitting = false;
          state.errors = {};
        });
        
      } catch (error) {
        console.error('Submission failed:', error);
        set((state) => {
          state.isSubmitting = false;
          state.errors = {submit: 'Submission failed. Please try again.'};
        });
      }
    },
    
    resetSubmission: () => set((state) => {
      state.submissionContent = '';
      state.submissionFiles = [];
      state.isEditing = false;
      state.errors = {};
    })
  })));