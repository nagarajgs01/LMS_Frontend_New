import {StateCreator} from 'zustand';
import {
  AssignmentPreview,
  CourseInfo,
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
  [],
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
    
    const newCourseInfo: CourseInfo = {...courseInfo};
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
    newCourseInfo.courseUnits[activeUnitIndex].assignments.push({...newAssignment, roleSpecificInfo: roleSpecific});
    
    set({courseInfo: newCourseInfo});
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
    
    const newCourseInfo: CourseInfo = {...courseInfo};
    newCourseInfo.courseUnits[activeUnitIndex].assignments[assignmentIndex] = newAssignment;
    
    set({courseInfo: newCourseInfo});
  },
  
  deleteAssignment: async (assignmentIndex) => {
    const {courseInfo, activeUnitIndex, serviceFactory} = get();
    if (activeUnitIndex === null || assignmentIndex < 0 || assignmentIndex > courseInfo.courseUnits[assignmentIndex].assignments.length) return;
    
    const assignmentService = serviceFactory.getAssignmentService();
    
    await assignmentService.deleteAssignment({
      courseCode: courseInfo.courseCode,
      courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
      assignmentId: courseInfo.courseUnits[activeUnitIndex].assignments[assignmentIndex].id,
    });
    
    const newAssignments = courseInfo.courseUnits[activeUnitIndex].assignments.splice(assignmentIndex, 1);
    for (let i = assignmentIndex; i < newAssignments.length; i++) {
      const a = newAssignments[i];
      a.index--;
      await assignmentService.updateAssignmentThumbnail({
        courseCode: courseInfo.courseCode,
        courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
        assignmentId: a.id,
      }, a);
    }
    const newCourseInfo: CourseInfo = {...courseInfo};
    newCourseInfo.courseUnits[activeUnitIndex].assignments = newAssignments;
    
    set({courseInfo: newCourseInfo});
  },
});