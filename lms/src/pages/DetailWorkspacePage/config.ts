import { BaseEntity, EntityConfig } from "@/types/core/base";

export interface CourseEntity extends BaseEntity {
  courseCode: string;
  name: string;
  description: string;
  school: string;
  semester: string;
  teacherName: string;
  teacherPhone: string;
  teacherEmail: string;
}

export interface CourseUnitEntity extends BaseEntity {
  sortOrder: number;
  title: string;
  description: string;
}

export interface AssignmentEntity {
  id: number;
  courseUnitId: number;
  title: string;
  type: string;
  dueTime: Date;

  description: string;

  settings: {
    allowLateSubmission: boolean;
    allowedResubmissionCount: number;
  };

  gradePublish: number;       
  submissionNumber: number;   

  createdAt: Date;
  updatedAt: Date;
}


export const assignmentEntityConfig = {
  defaults: {
    description: "",
    settings: {
      allowLateSubmission: false,
      allowedResubmissionCount: 0,
    },
    gradePublish: 0,         
    submissionNumber: 0,     
  },
  validate: (data) => {
    const errors: Record<string, string> = {};
    if (!data.title) errors.title = 'Title is required';
    return Object.keys(errors).length > 0 ? errors : null;
  },
};

export interface FileEntity extends BaseEntity {
  filename: string;
  fileSize: number;
  mimeType: string;
  filePath: string;
}

export const fileEntityConfig: EntityConfig<FileEntity> = {
  validate: (data) => {
    const errors: Record<string, string> = {};
    if (!data.filename) errors.name = 'Filename is required';
    return Object.keys(errors).length > 0 ? errors : null;
  }
};

export interface StudentEntity extends BaseEntity {
  name: string;
  username: string;
  email?: string | null;
}

export interface SubmissionEntity extends BaseEntity {
  studentName: string;
  submissionCount: number;
  submissionContent: string;
}

export interface ReviewEntity extends BaseEntity {
  grade: number;
  teacherComment: string;
}
