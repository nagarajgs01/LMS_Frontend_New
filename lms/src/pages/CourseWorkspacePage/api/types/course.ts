import {
  CourseInfo
} from "../../types";

export interface CourseQuery {
  courseCode: string;
}

export type CourseDetailResponse = CourseInfo;

export type CreateCourseRequest = Omit<CourseInfo, 'courseUnits'>

export type CourseUpdateRequest = Omit<CourseInfo, 'courseCode' | 'courseUnits'>;