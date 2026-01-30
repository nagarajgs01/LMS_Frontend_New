import {
  CourseInfo
} from "../../types";

export interface CourseQuery {
  courseId: string;
}

export type CourseDetailResponse = CourseInfo;

export type CreateCourseRequest = Omit<CourseInfo, 'courseUnits'>

export type CourseUpdateRequest = Omit<CourseInfo, 'courseCode' | 'courseUnits'>;