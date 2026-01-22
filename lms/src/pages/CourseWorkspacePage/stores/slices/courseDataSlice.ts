import {StateCreator} from 'zustand';
import {
  CourseInfo
} from "../../types";
import {CourseWorkspaceStore} from "../useCourseWorkspaceStore";

export interface CourseDataSlice {
  loadCourseInfo: (courseInfo: CourseInfo) => void;
}

export const createCourseDataSlice: StateCreator<
  CourseWorkspaceStore,
  [["zustand/immer", never]],
  [],
  CourseDataSlice
> = (set) => ({
  loadCourseInfo: (courseInfo) => {
    set((state) => {
      state.courseInfo = courseInfo;
    });
  },
});