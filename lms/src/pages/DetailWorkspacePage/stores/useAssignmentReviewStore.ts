import { AggregateRootSlice, DataSliceConfig, RelationConfig } from "@/types/core/base";
import {
  AssignmentEntity,
  assignmentEntityConfig,
  FileEntity,
  fileEntityConfig,
  ReviewEntity,
  SubmissionEntity,
  StudentEntity,
} from "@/pages/DetailWorkspacePage/config";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { AggregateRootGenerator } from "@/stores/core/AggregateRootGenerator";
import {
  AssignmentReviewSlice,
  createAssignmentReviewSlice,
} from "@/pages/DetailWorkspacePage/components/AssignmentReview/index.slice";

const relationsConfig: RelationConfig[] = [
  {
    sourceEntity: "assignments",
    targetEntity: "files",
    relationName: "assignmentFiles",
    type: "oneToMany",
  },
  {
    sourceEntity: "assignments",
    targetEntity: "submissions",
    relationName: "assignmentSubmissions",
    type: "oneToMany",
  },

  {
    sourceEntity: "assignments",
    targetEntity: "students",
    relationName: "assignmentStudents",
    type: "oneToMany",
  },

  {
    sourceEntity: "submissions",
    targetEntity: "files",
    relationName: "submissionFiles",
    type: "oneToMany",
  },
  {
    sourceEntity: "submissions",
    targetEntity: "reviews",
    relationName: "submissionReviews",
    type: "oneToMany",
  },
];

type AggregateRoot = {
  assignments: AssignmentEntity;
  files: FileEntity;
  submissions: SubmissionEntity;
  reviews: ReviewEntity;
  students: StudentEntity;
};

const config: DataSliceConfig<AggregateRoot> = {
  entities: {
    assignments: assignmentEntityConfig,
    files: fileEntityConfig,
    submissions: {},
    reviews: {},
    students: {},
  },
  relations: relationsConfig,
};

export type AssignmentReviewStore = AggregateRootSlice<AggregateRoot> & AssignmentReviewSlice;

export const useAssignmentReviewStore = create<AssignmentReviewStore>()(
  immer((...args) => ({
    ...AggregateRootGenerator.createAggregateRoot(config)(...args),
    ...createAssignmentReviewSlice(...args),
  }))
);
