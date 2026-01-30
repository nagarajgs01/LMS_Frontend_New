import {CourseMetadataPreview} from "@/pages/CourseCataloguePage/types";

export interface ICourseService {
  getCourseThumbnail(): Promise<CourseMetadataPreview[]>;
}

export interface IServiceFactory {
  getCourseService(): ICourseService;
}