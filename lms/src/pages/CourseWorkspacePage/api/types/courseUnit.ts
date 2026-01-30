import {
  CourseUnit
} from "../../types";

export interface CourseUnitQuery {
  courseCode: string;
  courseUnitId: string;
}

export type CreateCourseUnitRequest = Omit<CourseUnit, 'assignments'>;

export type UpdateCourseUnitRequest = Omit<CourseUnit, 'id' | 'assignments'>;


