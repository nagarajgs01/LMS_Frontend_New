import {CourseMetadataPreview} from "../../types";

export interface CourseQuery {
  courseCode: string;
}

export type CourseThumbnailListResponse = CourseMetadataPreview[];