import {CourseInfo, CourseUnit} from "../../types";

export type CourseDetailResponse = CourseInfo;

export type CreateCourseRequest = Omit<CourseInfo, 'courseUnits'>

export type CourseUpdateRequest = Omit<CourseInfo, 'courseCode' | 'courseUnits'>;

export type CreateCourseUnitRequest = Omit<CourseUnit, 'assignments'>;

export type UpdateCourseUnitRequest = Omit<CourseUnit, 'id' | 'assignments'>;