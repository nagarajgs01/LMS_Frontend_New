import {ICourseService} from "@/pages/CourseCataloguePage/api/endpoints";
import {CourseMetadataPreview} from "@/pages/CourseCataloguePage/types";
import {V2ApiClient} from "@/apis";

export class CourseService implements ICourseService {
  async getCourseThumbnail(): Promise<CourseMetadataPreview[]> {
    return (await V2ApiClient.get<CourseMetadataPreview[]>("/v2/courses")).data;
  }
}