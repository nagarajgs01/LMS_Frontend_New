import {BaseEntity, EntityConfig, RelationConfig} from "@/types/core/base";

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

export const assignmentEntityConfig: EntityConfig<AssignmentEntity> = {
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

export interface FileEntity extends BaseEntity {
  name: string;
  type: string;
  size: number;
}

export const fileEntityConfig: EntityConfig<FileEntity> = {
  validate: (data) => {
    const errors: Record<string, string> = {};
    if (!data.name) errors.name = 'Filename is required';
    return Object.keys(errors).length > 0 ? errors : null;
  }
};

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

export const relationsConfig: RelationConfig[] = [{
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