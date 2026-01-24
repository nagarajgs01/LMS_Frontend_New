import {StateCreator} from 'zustand';
import {
  CourseInfo
} from "../../types";
import {CourseWorkspaceStore} from "../useCourseWorkspaceStore";
import {CourseEntity} from "@/pages/DetailWorkspacePage/config";

export interface CourseDataSlice {
  loadCourseInfo: (courseInfo: CourseInfo) => void;
  course: CourseEntity;
}

export const createCourseDataSlice: StateCreator<
  CourseWorkspaceStore,
  [["zustand/immer", never]],
  [],
  CourseDataSlice
> = (set, get) => ({
  loadCourseInfo: (courseInfo) => {
    const {create, addRelations} = get();
    const c = create("courses", {...courseInfo});
    const unitIds = Array<string>();
    
    for (const unit of courseInfo.courseUnits) {
      const u = create("courseUnits", {...unit});
      unitIds.push(u.id);
      const assignmentIds = Array<string>();
      
      for (const assignment of unit.assignments) {
        const a = create("assignments", {...assignment, description: "", settings: {
            allowLateSubmission: false,
            allowedResubmissionCount: 0
          }, dueTime: new Date(assignment.dueTime)});
        assignmentIds.push(a.id);
      }
      addRelations("courseUnitAssignments", u.id, assignmentIds);
    }
    addRelations("courseCourseUnits", c.id, unitIds);
    
    set((state) => {
      state.course = {...c};
    });
  },
  
  course: {
    name: "",
    description: "",
    school: "",
    semester: "",
    teacherName: "",
    teacherPhone: "",
    teacherEmail: "",
    id: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    version: 0
  }
});