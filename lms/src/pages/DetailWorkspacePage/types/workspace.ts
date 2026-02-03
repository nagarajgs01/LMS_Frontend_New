import React from "react";
import {StudentAssignmentQuery} from "../components/AssignmentSubmit/index.config";
import {AssignmentReviewQuery} from "../components/AssignmentReview/index.config";
import {AssignmentEditQuery} from "../components/AssignmentEdit/index.config";
import {LoadableStore} from "@/types/stores";
import {AssignmentForCreateResponse, AssignmentForEditResponse, AssignmentForReviewResponse, AssignmentForSubmissionResponse} from "@/apis";
import { DEFAULT_ASSIGNMENT_BASE } from "../constants";
import { AssignmentEditConfig } from "../components/AssignmentEdit/index.config";

export const AssignmentAddConfig = {
  type: "teacher-assignment-add",
  component: AssignmentEditConfig.component,
  store: AssignmentEditConfig.store,
  queryFn: () => async () => null,
  queryKey: () => ["assignment-add"],
};


export type DetailWorkspaceType =
  "student-assignment"
  | "teacher-assignment-review"
  | "teacher-assignment-edit"
  |"teacher-assignment-add";

  export type DetailWorkspaceDataMap = {
    "student-assignment": AssignmentForSubmissionResponse;
    "teacher-assignment-review": AssignmentForReviewResponse;
    "teacher-assignment-edit": AssignmentForEditResponse;
    "teacher-assignment-add": AssignmentForCreateResponse;
  };
  

export type DetailWorkspaceQueryMap = {
  "student-assignment": StudentAssignmentQuery;
  "teacher-assignment-review": AssignmentReviewQuery;
  "teacher-assignment-edit": AssignmentEditQuery;
  "teacher-assignment-add": {
    unitId: number;
  };
};

export type DetailWorkspaceStoreMap = {
  "student-assignment": LoadableStore<AssignmentForSubmissionResponse>;
  "teacher-assignment-review": LoadableStore<AssignmentForReviewResponse>;
  "teacher-assignment-edit": LoadableStore<AssignmentForEditResponse>;
  "teacher-assignment-add": LoadableStore<AssignmentForCreateResponse>;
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