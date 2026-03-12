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
  isGroup:number;
  submissionRequired: number;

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
    isGroup: 0,
    submissionRequired: 1, 
    settings: {
      allowLateSubmission: true, 
      allowedResubmissionCount: 20,
    },
    gradePublish: 0,
    submissionNumber: 0,
  },
};



export interface FileEntity extends BaseEntity {
  filename: string;
  fileSize: number;
  mimeType: string;
  filePath: string;
  _rawFile?: File; 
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
  assignmentId: number;
  studentName: string;
  submissionCount: number;
  submissionContent: string;
}


export interface ReviewEntity extends BaseEntity {
  submissionId: number;
  grade: number;
  teacherComment: string;
}

