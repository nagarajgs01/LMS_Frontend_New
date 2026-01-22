import {StateCreator} from 'zustand';
import {
  CourseInfo
} from "../../types";
import {DEFAULT_COURSE_INFO} from "../../constants";
import {CourseWorkspaceStore} from "../useCourseWorkspaceStore";

export interface CourseInfoSlice {
  courseInfo: CourseInfo;
  updateCourseInfo: (updates: Partial<Omit<CourseInfo, 'courseUnits'>>) => void;
}

export const createCourseInfoSlice: StateCreator<
  CourseWorkspaceStore,
  [["zustand/immer", never]],
  [],
  CourseInfoSlice
> = (set) => ({
  courseInfo: {...DEFAULT_COURSE_INFO},
  
  updateCourseInfo: (updates) => {
    set((state) => {
      Object.assign(state.courseInfo, updates);
    })
  },
});