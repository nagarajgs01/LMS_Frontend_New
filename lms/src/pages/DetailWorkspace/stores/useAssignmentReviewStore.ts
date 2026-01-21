import {AssignmentForReview, ReviewState, StudentState} from "../types";
import {create} from "zustand";
import {
  DEFAULT_ASSIGNMENT_FOR_REVIEW
} from "../constants";
import {LoadableStore} from "@/types/stores";
import {v4} from "uuid";
import {useCourseWorkspaceStore} from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";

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

export const useAssignmentReviewStore = create<AssignmentReviewStore>((set, get) => ({
  assignment: {...DEFAULT_ASSIGNMENT_FOR_REVIEW, id: v4(), updatedAt: new Date().toISOString()},
  selectedStudentId: null,
  draftReview: {
    grade: '',
    teacherComment: '',
    isSaving: false,
  },
  
  load: (assignment) => {
    const firstStudent = assignment.studentStates[0];
    const initialDraft = firstStudent?.review
      ? {
        grade: firstStudent.review.grade.toString(),
        teacherComment: firstStudent.review.teacherComment,
        isSaving: false,
      }
      : {grade: '', teacherComment: '', isSaving: false};
    
    set({
      assignment: {...assignment},
      selectedStudentId: firstStudent?.studentId || null,
      draftReview: initialDraft,
    });
  },
  
  setSelectedStudentId: (studentId) => {
    const {assignment, draftReview} = get();
    const student = assignment.studentStates.find(s => s.studentId === studentId);
    
    if (student) {
      const newDraft = student.review
        ? {
          grade: student.review.grade.toString(),
          teacherComment: student.review.teacherComment,
          isSaving: draftReview.isSaving,
        }
        : {grade: '', teacherComment: '', isSaving: false};
      
      set({
        selectedStudentId: studentId,
        draftReview: newDraft,
      });
    }
  },
  
  setDraftGrade: (grade) => {
    set(state => ({
      draftReview: {
        ...state.draftReview,
        grade,
      },
    }));
  },
  
  setDraftTeacherComment: (comment) => {
    set(state => ({
      draftReview: {
        ...state.draftReview,
        teacherComment: comment,
      },
    }));
  },
  
  updateStudentReview: async (studentId, review) => {
    const store = get();
    const workspaceStore = useCourseWorkspaceStore();
    if (workspaceStore.activeUnitIndex === null) {
      return;
    }
    
    set(state => ({
      draftReview: {
        ...state.draftReview,
        isSaving: true,
      },
    }));
    
    try {
      await workspaceStore.serviceFactory.getAssignmentService().reviewSubmission({
        courseCode: workspaceStore.courseInfo.courseCode,
        courseUnitId: workspaceStore.courseInfo.courseUnits[workspaceStore.activeUnitIndex].id,
        assignmentId: store.assignment.id,
        studentId,
      }, {
        grade: Number(store.draftReview.grade),
        gradedAt: new Date().toISOString(),
        teacherComment: store.draftReview.teacherComment,
      });
      
      const updatedStudentStates = store.assignment.studentStates.map(student => {
        if (student.studentId === studentId) {
          return {
            ...student,
            review,
          };
        }
        return student;
      });
      
      set(state => ({
        assignment: {
          ...state.assignment,
          studentStates: updatedStudentStates,
        },
        draftReview: {
          ...state.draftReview,
          isSaving: false,
        },
      }));
    } catch (error) {
      set(state => ({
        draftReview: {
          ...state.draftReview,
          isSaving: false,
        },
      }));
      throw error;
    }
  },
  
  resetDraft: () => {
    set({
      draftReview: {
        grade: '',
        teacherComment: '',
        isSaving: false,
      },
    });
  },
  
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
}));