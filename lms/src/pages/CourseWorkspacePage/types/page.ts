import {LoadableStore} from "@/types/stores";
import React from "react";
import {CourseWorkspaceStore} from "../stores/useCourseWorkspaceStore";

export type UserRole = "teacher" | "student";
export type WorkspaceMode = "create" | "edit" | "view" | "detailWorkspace";
export type DetailWorkspaceType =
  "student-assignment"
  | "teacher-assignment-review"
  | "teacher-assignment-edit";

export interface DetailWorkspaceConfig<
  TData,
  TQuery,
  TStore extends LoadableStore<TData>
> {
  type: DetailWorkspaceType;
  component: React.ComponentType;
  store: () => TStore;
  queryFn: (query: TQuery) => (store: CourseWorkspaceStore) => Promise<TData>;
  queryKey: (query: TQuery) => (store: CourseWorkspaceStore) => string[];
}