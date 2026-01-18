import {CourseInfoThumbnail} from "@/pages/CoursesPage/types";

export interface CourseQuery {
  courseCode: string;
}

export type CourseThumbnailListResponse = CourseInfoThumbnail[];