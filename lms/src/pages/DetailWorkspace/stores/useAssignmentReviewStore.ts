import {ReviewState, StudentState, AssignmentForReview} from "@/types";
import {create} from "zustand";
import {immer} from "zustand/middleware/immer";
import {DEFAULT_ASSIGNMENT_FOR_REVIEW} from "../constants";
import {LoadableStore} from "@/types/stores";
import {v4} from "uuid";
import {MockServiceFactory} from "../api/endpoints";

const serviceFactory = new MockServiceFactory();

export interface AssignmentReviewStore extends LoadableStore<AssignmentForReview> {
  assignment: AssignmentForReview;
  selectedStudentId: string | null;
  draftReview: {
    grade: string;
    teacherComment: string;
    isSaving: boolean;
  };
  
  setSelectedStudentId: (studentId: string | null) => void;
  setDraftGrade: (grade: string) => void;
  setDraftTeacherComment: (comment: string) => void;
  updateStudentReview: (studentId: string, review: ReviewState) => Promise<void>;
  resetDraft: () => void;
  
  selectedStudent: StudentState | null;
  getStudentSubmissionStatus: (student: StudentState) => string;
}

export const useAssignmentReviewStore = create<AssignmentReviewStore>()(
  immer((set, get) => ({
    assignment: {...DEFAULT_ASSIGNMENT_FOR_REVIEW, id: v4(), createdAt: new Date(), updatedAt: new Date(), version: 0},
    selectedStudentId: null,
    draftReview: {
      grade: '',
      teacherComment: '',
      isSaving: false,
    },
    
    load: (assignment) => set((state) => {
      state.assignment = {
        ...assignment,
      };
      const firstStudent = assignment.studentStates[0];
      const initialDraft = firstStudent?.review
        ? {
          grade: firstStudent.review.grade.toString(),
          teacherComment: firstStudent.review.teacherComment,
          isSaving: false,
        }
        : {grade: '', teacherComment: '', isSaving: false};
      
      state.selectedStudentId = firstStudent?.studentId || null;
      state.draftReview = initialDraft;
    }),
    
    setSelectedStudentId: (studentId) => set((state) => {
      const student = state.assignment.studentStates.find(s => s.studentId === studentId);
      
      if (student) {
        const newDraft = student.review
          ? {
            grade: student.review.grade.toString(),
            teacherComment: student.review.teacherComment,
            isSaving: state.draftReview.isSaving,
          }
          : {grade: '', teacherComment: '', isSaving: false};
        
        state.selectedStudentId = studentId;
        state.draftReview = newDraft;
      }
    }),
    
    setDraftGrade: (grade) => set((state) => {
      state.draftReview.grade = grade;
    }),
    
    setDraftTeacherComment: (comment) => set((state) => {
      state.draftReview.teacherComment = comment;
    }),
    
    updateStudentReview: async (studentId, review) => {
      const store = get();
      
      set((state) => {
        state.draftReview.isSaving = true;
      });
      
      try {
        await serviceFactory.getAssignmentService().reviewSubmission({
          courseCode: 'dummy-course-code',
          courseUnitId: 'dummy-course-unit-id',
          assignmentId: store.assignment.id,
          studentId,
        }, {
          grade: Number(store.draftReview.grade),
          gradedAt: new Date(),
          teacherComment: store.draftReview.teacherComment,
        });
        
        set((state) => {
          const updatedStudentStates = state.assignment.studentStates.map(student => {
            if (student.studentId === studentId) {
              return {
                ...student,
                review,
              };
            }
            return student;
          });
          
          state.assignment = {
            ...state.assignment,
            studentStates: updatedStudentStates,
            updatedAt: new Date()
          };
          state.draftReview.isSaving = false;
        });
      } catch (error) {
        set((state) => {
          state.draftReview.isSaving = false;
        });
        throw error;
      }
    },
    
    resetDraft: () => set((state) => {
      state.draftReview = {
        grade: '',
        teacherComment: '',
        isSaving: false,
      };
    }),
    
    get selectedStudent(): StudentState | null {
      const {assignment, selectedStudentId} = get();
      if (!selectedStudentId) {
        return assignment.studentStates[0] || null;
      }
      return assignment.studentStates.find(s => s.studentId === selectedStudentId) || null;
    },
    
    getStudentSubmissionStatus: (student) => {
      if (!student.submission) return 'not-submitted';
      if (student.review) return 'graded';
      return 'submitted';
    },
  })));