import {LoadableStore} from "@/types/stores";
import React from "react";
import {CourseWorkspaceContextValue} from "./contexts/useCourseWorkspace";

import {CourseWorkspaceStore} from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";

export type DetailWorkspaceType = "student-assignment" | "teacher-assignment-review" | "teacher-assignment-edit";

export interface DetailWorkspaceConfig<
  TData,
  TQuery,
  TStore extends LoadableStore<TData>
> {
  type: DetailWorkspaceType;
  component: React.ComponentType;
  store: () => TStore;
  queryFn: (query: TQuery) => (context: CourseWorkspaceContextValue, store: CourseWorkspaceStore) => Promise<TData>;
  queryKey: (query: TQuery) => (context: CourseWorkspaceContextValue, store: CourseWorkspaceStore) => string[];
}