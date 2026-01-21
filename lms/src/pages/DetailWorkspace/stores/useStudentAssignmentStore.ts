import {LoadableStore} from "@/types/stores";
import {AssignmentForStudent, SubmissionState} from "../types";
import {create} from "zustand";
import {DEFAULT_ASSIGNMENT_FOR_STUDENT} from "../constants";
import {v4} from "uuid";
import {FileInfo} from "@/types";
import {useCourseWorkspaceStore} from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";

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

export const useStudentAssignmentStore = create<StudentAssignmentStore>((set, get) => ({
  assignment: {...DEFAULT_ASSIGNMENT_FOR_STUDENT, id: v4(), updatedAt: new Date().toISOString()},
  submissionContent: '',
  submissionFiles: [],
  isSubmitting: false,
  isEditing: false,
  errors: {},
  
  load: (data) => set({
    assignment: data,
    submissionContent: data.submission?.submissionContent || '',
    submissionFiles: data.submission?.submissionFiles || []
  }),
  
  setSubmissionContent: (content) => set({submissionContent: content}),
  
  setSubmissionFiles: (files) => set({submissionFiles: files}),
  
  addSubmissionFile: (file) => set((state) => ({
    submissionFiles: [...state.submissionFiles, file]
  })),
  
  removeSubmissionFile: (fileId) => set((state) => ({
    submissionFiles: state.submissionFiles.filter(file => file.id !== fileId)
  })),
  
  startEditing: () => {
    const state = get();
    if (state.assignment.submission &&
      state.assignment.submission.submissionCount >= state.assignment.settings.allowedResubmissionCount) {
      return;
    }
    set({isEditing: true});
  },
  
  cancelEditing: () => {
    const state = get();
    set({
      isEditing: false,
      submissionContent: state.assignment.submission?.submissionContent || '',
      submissionFiles: state.assignment.submission?.submissionFiles || [],
      errors: {}
    });
  },
  
  validateSubmission: () => {
    const state = get();
    const errors: Record<string, string> = {};
    
    const dueTime = new Date(state.assignment.dueTime);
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
    
    set({errors});
    return Object.keys(errors).length === 0;
  },
  
  submitAssignment: async () => {
    const store = get();
    const workspaceStore = useCourseWorkspaceStore();
    
    if (workspaceStore.activeUnitIndex === null || !store.validateSubmission()) {
      return;
    }
    
    if (store.isSubmitting) return;
    
    set({isSubmitting: true});
    
    try {
      const s = store.assignment.submission;
      await workspaceStore.serviceFactory.getAssignmentService().submitAssignment({
        courseCode: workspaceStore.courseInfo.courseCode,
        courseUnitId: workspaceStore.courseInfo.courseUnits[workspaceStore.activeUnitIndex].id,
        assignmentId: store.assignment.id,
      }, {
        submissionContent: store.submissionContent,
        submissionFiles: store.submissionFiles,
        submittedAt: new Date().toISOString(),
        submissionCount: s ? s.submissionCount + 1 : 1,
      })
      
      const newSubmission: SubmissionState = {
        submissionCount: (store.assignment.submission?.submissionCount || 0) + 1,
        submittedAt: new Date().toISOString(),
        submissionContent: store.submissionContent,
        submissionFiles: store.submissionFiles
      };
      
      set({
        assignment: {
          ...store.assignment,
          submission: newSubmission
        },
        isEditing: false,
        isSubmitting: false,
        errors: {}
      });
      
    } catch (error) {
      console.error('Submission failed:', error);
      set({
        isSubmitting: false,
        errors: {submit: 'Submission failed. Please try again.'}
      });
    }
  },
  
  resetSubmission: () => set({
    submissionContent: '',
    submissionFiles: [],
    isEditing: false,
    errors: {}
  })
}));