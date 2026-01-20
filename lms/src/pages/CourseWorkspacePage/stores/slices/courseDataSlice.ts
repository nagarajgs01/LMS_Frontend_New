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
  [],
  [],
  CourseDataSlice
> = (set) => ({
  loadCourseInfo: (courseInfo) => {
    set({courseInfo});
  },
});