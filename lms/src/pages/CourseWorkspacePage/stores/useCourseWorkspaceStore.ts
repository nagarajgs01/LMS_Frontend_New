import {create} from 'zustand';
import {ContextSlice, createContextSlice} from "./slices/contextSlice";
import {CourseInfoSlice, createCourseInfoSlice} from "./slices/courseInfoSlice";
import {CourseUnitSlice, createCourseUnitSlice} from "./slices/courseUnitSlice";
import {AssignmentSlice, createAssignmentSlice} from "./slices/assignmentSlice";
import {CourseDataSlice, createCourseDataSlice} from "./slices/courseDataSlice";

export type CourseWorkspaceStore =
  ContextSlice
  & CourseInfoSlice
  & CourseUnitSlice
  & AssignmentSlice
  & CourseDataSlice;

export const createCourseWorkspaceStore = () => {
  return create<CourseWorkspaceStore>((...args) => ({
    ...createContextSlice(...args),
    ...createCourseInfoSlice(...args),
    ...createCourseUnitSlice(...args),
    ...createAssignmentSlice(...args),
    ...createCourseDataSlice(...args),
  }));
};

export const useCourseWorkspaceStore = createCourseWorkspaceStore();