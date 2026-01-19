import {LoadableStore} from "@/types/stores";
import React from "react";
import {CourseWorkspaceContextValue} from "./contexts/useCourseWorkspace";
import {AssignmentForStudent} from "./types";
import {AssignmentSubmit} from "./components/DetailWorkspace/AssignmentSubmit";
import {DEFAULT_ASSIGNMENT_FOR_STUDENT} from "./constants";
import {v4} from "uuid";
import {
  StudentAssignmentStore,
  useStudentAssignmentStore
} from "./store/useStudentAssignmentStore";
import {CourseWorkspaceStore} from "@/pages/CourseWorkspacePage/store/useCourseWorkspaceStore";

export type DetailWorkspaceType = "student-assignment" | "teacher-assignment-review" | "teacher-assignment-edit";

export interface DetailWorkspaceConfig<
  TData,
  TQuery,
  TStore extends LoadableStore<TData>
> {
  type: string;
  component: React.ComponentType;
  store: () => TStore;
  queryFn: (query: TQuery) => (context: CourseWorkspaceContextValue, store: CourseWorkspaceStore) => Promise<TData>;
  queryKey: (query: TQuery) => (context: CourseWorkspaceContextValue, store: CourseWorkspaceStore) => string[];
}

export interface StudentAssignmentQuery {
  assignmentId: string;
  isNew: boolean;
}

export const StudentAssignmentProps: DetailWorkspaceConfig<AssignmentForStudent, StudentAssignmentQuery, StudentAssignmentStore> = {
  type: "student-assignment",
  component: AssignmentSubmit,
  store: useStudentAssignmentStore,
  
  queryFn: (query) => async (context, store) => {
    if (query.assignmentId === null) return {
      ...DEFAULT_ASSIGNMENT_FOR_STUDENT,
      id: v4(),
      updatedAt: new Date().toISOString(),
    };
    const {courseInfo, activeUnitIndex} = store;
    return await context.serviceFactory.getAssignmentService().getAssignmentForStudent({
      courseCode: courseInfo.courseCode,
      courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => (context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return [query.assignmentId, courseInfo.courseCode, courseInfo.courseUnits[activeUnitIndex].id];
  }
}