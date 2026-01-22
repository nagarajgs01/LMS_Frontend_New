import {StateCreator} from 'zustand';
import {
  AssignmentPreview,
  StudentAssignmentPreview,
  TeacherAssignmentPreview
} from "../../types";
import {DEFAULT_ASSIGNMENT_PREVIEW} from "../../constants";
import {v4} from "uuid";
import {CourseWorkspaceStore} from "../useCourseWorkspaceStore";

export interface AssignmentSlice {
  createAssignment: () => Promise<void>;
  updateAssignment: (assignmentIndex: number, updates: Partial<Omit<AssignmentPreview, 'id' | 'index' | 'roleSpecificInfo'>>) => Promise<void>;
  deleteAssignment: (assignmentIndex: number) => Promise<void>;
}

export const createAssignmentSlice: StateCreator<
  CourseWorkspaceStore,
  [["zustand/immer", never]],
  [],
  AssignmentSlice
> = (set, get) => ({
  createAssignment: async () => {
    const {courseInfo, activeUnitIndex, role, serviceFactory} = get();
    if (activeUnitIndex === null) return;
    
    const newAssignment: Omit<AssignmentPreview, 'roleSpecificInfo'> = {
      ...DEFAULT_ASSIGNMENT_PREVIEW,
      id: v4(),
      index: courseInfo.courseUnits[activeUnitIndex].assignments.length,
    };
    
    await serviceFactory.getAssignmentService().createAssignment({
      courseCode: courseInfo.courseCode,
      courseUnitId: courseInfo.courseUnits[activeUnitIndex].id
    }, newAssignment);
    
    const roleSpecific: EitherOr<TeacherAssignmentPreview, StudentAssignmentPreview> =
      role === "teacher" ? {
        totalStudentsCount: 0,
        submittedCount: 0,
        gradedCount: 0,
        averageGrade: null,
      } : {
        submissionsCount: 0,
        grade: null,
      };
    
    set((state) => {
      state.courseInfo.courseUnits[activeUnitIndex!].assignments.push({
        ...newAssignment,
        roleSpecificInfo: roleSpecific
      });
    });
  },
  
  updateAssignment: async (assignmentIndex, updates) => {
    const {courseInfo, activeUnitIndex, serviceFactory} = get();
    if (activeUnitIndex === null) return;
    
    const newAssignment: AssignmentPreview = {
      ...courseInfo.courseUnits[activeUnitIndex].assignments[assignmentIndex],
      ...updates,
    }
    
    await serviceFactory.getAssignmentService().updateAssignmentThumbnail({
      courseCode: courseInfo.courseCode,
      courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
      assignmentId: newAssignment.id,
    }, newAssignment);
    
    set((state) => {
      state.courseInfo.courseUnits[activeUnitIndex!].assignments[assignmentIndex] = newAssignment;
    });
  },
  
  deleteAssignment: async (assignmentIndex) => {
    const {courseInfo, activeUnitIndex, serviceFactory} = get();
    if (activeUnitIndex === null || assignmentIndex < 0 || assignmentIndex >= courseInfo.courseUnits[activeUnitIndex].assignments.length) return;
    
    const assignmentService = serviceFactory.getAssignmentService();
    
    await assignmentService.deleteAssignment({
      courseCode: courseInfo.courseCode,
      courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
      assignmentId: courseInfo.courseUnits[activeUnitIndex].assignments[assignmentIndex].id,
    });
    
    set((state) => {
      const assignments = state.courseInfo.courseUnits[activeUnitIndex!].assignments;
      assignments.splice(assignmentIndex, 1);
      
      for (let i = assignmentIndex; i < assignments.length; i++) {
        assignments[i].index = i;
      }
    });
    
    const {courseInfo: updatedCourseInfo} = get();
    const assignmentsAfterDeletion = updatedCourseInfo.courseUnits[activeUnitIndex].assignments;
    for (let i = assignmentIndex; i < assignmentsAfterDeletion.length; i++) {
      const a = assignmentsAfterDeletion[i];
      await assignmentService.updateAssignmentThumbnail({
        courseCode: courseInfo.courseCode,
        courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
        assignmentId: a.id,
      }, a);
    }
  },
});