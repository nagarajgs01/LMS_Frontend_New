import {AggregateRootSlice, BaseEntity, DataSliceConfig, EntityConfig, RelationConfig} from "@/types/core/base";
import {AggregateRootGenerator} from "@/stores/core/AggregateRootGenerator";

export interface AssignmentEntity extends BaseEntity {
  title: string;
  description: string;
  type: string;
  dueTime: Date;
  settings: {
    allowLateSubmission: boolean;
    allowedResubmissionCount: number;
  };
}

export interface FileEntity extends BaseEntity {
  name: string;
  type: string;
  size: number;
}

export interface SubmissionEntity extends BaseEntity {
  submissionCount: number;
  submittedAt: Date;
  submissionContent: string;
}

export interface ReviewEntity extends BaseEntity {
  grade: number;
  gradedAt: Date;
  teacherComment: string;
}

const assignmentEntityConfig: EntityConfig<AssignmentEntity> = {
  defaultValues: {
    title: "New assignment",
    description: "No description...",
    type: "homework",
    dueTime: new Date(),
    settings: {
      allowLateSubmission: false,
      allowedResubmissionCount: 0,
    }
  },
  validate: (data) => {
    const errors: Record<string, string> = {};
    if (!data.title) errors.title = 'Title is required';
    return Object.keys(errors).length > 0 ? errors : null;
  },
};

const fileEntityConfig: EntityConfig<FileEntity> = {
  validate: (data) => {
    const errors: Record<string, string> = {};
    if (!data.name) errors.name = 'Filename is required';
    return Object.keys(errors).length > 0 ? errors : null;
  }
};

const relationsConfig: RelationConfig[] = [{
  sourceEntity: 'assignments',
  targetEntity: 'files',
  relationName: 'assignmentFiles',
  type: 'oneToMany'
}, {
  sourceEntity: "assignments",
  targetEntity: "submissions",
  relationName: "assignmentSubmissions",
  type: "oneToMany"
}, {
  sourceEntity: "submissions",
  targetEntity: "files",
  relationName: "submissionFiles",
  type: "oneToMany"
}, {
  sourceEntity: "submissions",
  targetEntity: "reviews",
  relationName: "submissionReviews",
  type: "oneToMany"
}];

type AggregateRoot = {
  assignments: AssignmentEntity;
  files: FileEntity;
  submissions: SubmissionEntity;
  reviews: ReviewEntity;
};

const config: DataSliceConfig<AggregateRoot> = {
  entities: {
    assignments: assignmentEntityConfig,
    files: fileEntityConfig,
    submissions: {},
    reviews: {},
  },
  relations: relationsConfig
};

export type DetailWorkspaceAggregateRootSlice = AggregateRootSlice<AggregateRoot>;

export const createSlice = AggregateRootGenerator.createAggregateRoot(config);