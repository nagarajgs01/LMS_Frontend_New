import React from "react";
import {
  AssignmentBase,
  AssignmentForReview,
  AssignmentForStudent,
} from "./assignment";
import {StudentAssignmentQuery} from "../components/AssignmentSubmit";
import {AssignmentReviewQuery} from "../components/AssignmentReview";
import {AssignmentEditQuery} from "../components/AssignmentEdit";
import {StudentAssignmentStore} from "../stores/useStudentAssignmentStore";
import {AssignmentReviewStore} from "../stores/useAssignmentReviewStore";
import {AssignmentEditStore} from "../stores/useAssignmentEditStore";

export type DetailWorkspaceType =
  "student-assignment"
  | "teacher-assignment-review"
  | "teacher-assignment-edit";

type DetailWorkspaceDataMap = {
  "student-assignment": AssignmentForStudent;
  "teacher-assignment-review": AssignmentForReview;
  "teacher-assignment-edit": AssignmentBase;
}

type DetailWorkspaceQueryMap = {
  "student-assignment": StudentAssignmentQuery;
  "teacher-assignment-review": AssignmentReviewQuery;
  "teacher-assignment-edit": AssignmentEditQuery;
};

type DetailWorkspaceStoreMap = {
  "student-assignment": StudentAssignmentStore;
  "teacher-assignment-review": AssignmentReviewStore;
  "teacher-assignment-edit": AssignmentEditStore;
};

export interface DetailWorkspaceConfig<
  TType extends DetailWorkspaceType = DetailWorkspaceType
> {
  type: TType;
  component: React.ComponentType;
  store: () => DetailWorkspaceStoreMap[TType];
  queryFn: (
    query: DetailWorkspaceQueryMap[TType]
  ) => () => Promise<DetailWorkspaceDataMap[TType]>;
  queryKey: (
    query: DetailWorkspaceQueryMap[TType]
  ) => string[];
}

export type DetailWorkspaceProps = {
  [T in DetailWorkspaceType]: {
    type: T;
    query: DetailWorkspaceQueryMap[T];
  };
}[DetailWorkspaceType];

export type DetailWorkspaceConfigMap = {
  [TType in DetailWorkspaceType]: DetailWorkspaceConfig<TType>;
};