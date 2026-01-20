import {
  CourseQuery,
  CourseThumbnailListResponse,
} from "./types/course"

export interface ICourseService {
  getCourseThumbnail(query: CourseQuery): Promise<CourseThumbnailListResponse>;
}

export interface IServiceFactory {
  getCourseService(): ICourseService;
}