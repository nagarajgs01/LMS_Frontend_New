import {AssignmentThumbnail} from "./assignment";

export interface CourseInfo {
  courseCode: string;
  teacherId: string;
  name: string;
  description: string;
  school: string;
  semester: string;
  teacherName: string;
  teacherPhone: string;
  teacherEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface CourseUnit {
  id: string;
  courseId: string;
  name: string;
  title: string;
  description: string;
  order: number;
  assignments: AssignmentThumbnail[];
  createdAt: string;
  updatedAt: string;
}

export type Role = 'student' | 'teacher';
export type Mode = 'view' | 'edit' | 'singleEdit';
export type AssignmentStatus = 'published' | 'draft' | 'archived';