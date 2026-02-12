import {
  ApiResponse,
  CourseDetailsForUserResponse,
  CourseDetailDTO,
  CoursePreviewResponse,
  CreateAssignmentRequest,
  CreateCourseRequest,
  CreateCourseUnitRequest,
  UpdateCourseRequest,
  V2ApiClient,
} from '@/apis';

import { V2ApiClient8083 } from "@/apis/v2-api-client-8083";


export class CourseApiService {
  private apiClient = V2ApiClient;

  constructor(apiClient?: typeof V2ApiClient) {
    if (apiClient) {
      this.apiClient = apiClient;
    }
  }

  async getCourseCatalogues(): Promise<ApiResponse<CoursePreviewResponse[]>> {
    try {
      return await this.apiClient.get<CoursePreviewResponse[]>("/v2/courses");
    } catch (error) {
      console.error(`Failed to get course catalogues`, error);
      throw error;
    }
  }

  async getCourseDetailsForUser(
    studentId: number
  ): Promise<ApiResponse<CourseDetailsForUserResponse>> {
    try {
      const token = localStorage.getItem("oldAccToken"); // use correct key
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      return await V2ApiClient8083.get<CourseDetailsForUserResponse>(
        `/v2/courses/courseDetailsForUser?studentId=${studentId}`,
        {
          headers: {
            token: token ?? "",
            "X-Timezone": timezone,
          }
        }
      );
    } catch (error) {
      console.error(
        `Failed to get course details for studentId: ${studentId}`,
        error
      );
      throw error;
    }
  }

  async getCourseDetail(courseId: number): Promise<ApiResponse<CourseDetailDTO>> {
    const token = localStorage.getItem("oldAccToken");
    const userRaw = localStorage.getItem("user");
    const studentId = userRaw ? JSON.parse(userRaw).id : null;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    console.log("IMP LOCAL STORAGE")
    console.log(localStorage);


    return V2ApiClient8083.get(
      `/v2/courses/${courseId}/detail?studentId=${studentId}`,
      {
        headers: {
          token: token ?? "",
        }
      }
    );

  }

  async createCourse(
    request: CreateCourseRequest
  ): Promise<ApiResponse<number>> {
    try {
      return await this.apiClient.post<number>(
        '/v2/courses/new',
        request
      );
    } catch (error) {
      console.error('Failed to create course', error);
      throw error;
    }
  }

  async createCourseUnit(
    courseId: number,
    request: CreateCourseUnitRequest
  ): Promise<ApiResponse<number>> {
    try {
      return await this.apiClient.post<number>(
        `/v2/courses/${courseId}/units/new`,
        request
      );
    } catch (error) {
      console.error(`Failed to create course unit for courseId: ${courseId}`, error);
      throw error;
    }
  }

  async editCourseUnit(
    courseId: number,
    courseUnitId: number,
    request: {
      sortOrder?: number;
      title?: string;
      description?: string;
    }
  ): Promise<ApiResponse<boolean>> {
    const token = localStorage.getItem("accToken");
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    return V2ApiClient8083.post<boolean>(
      `/v2/courses/${courseId}/units/${courseUnitId}/edit`,
      {
        [courseUnitId]: {
          ...request,
        },
      },
      {
        skipAuth: true,
        headers: {
          ...(token ? { token } : {}),
          "X-Timezone": timezone,
        },
      }
    );
  }

  async createAssignment(
    courseId: number,
    courseUnitId: number,
    request: CreateAssignmentRequest
  ): Promise<ApiResponse<number>> {
    try {
      return await this.apiClient.post<number>(
        `/v2/courses/${courseId}/units/${courseUnitId}/assignments/new`,
        request
      );
    } catch (error) {
      console.error(`Failed to create assignment for courseUnitId: ${courseUnitId}`, error);
      throw error;
    }
  }

  async updateCourse(
    courseId: number,
    request: UpdateCourseRequest
  ): Promise<ApiResponse<number>> {
    try {
      return await this.apiClient.post<number>(
        `/v2/courses/${courseId}/update`,
        request
      );
    } catch (error) {
      console.error(`Failed to update course: ${courseId}`, error);
      throw error;
    }
  }

  async deleteCourse(courseId: number): Promise<ApiResponse<boolean>> {
    try {
      return await this.apiClient.post<boolean>(
        `/v2/courses/${courseId}/delete`
      );
    } catch (error) {
      console.error(`Failed to delete course: ${courseId}`, error);
      throw error;
    }
  }

  async deleteCourseUnit(
    courseId: number,
    courseUnitId: number
  ): Promise<ApiResponse<boolean>> {
    try {
      return await this.apiClient.post<boolean>(
        `/v2/courses/${courseId}/units/${courseUnitId}/delete`
      );
    } catch (error) {
      console.error(`Failed to delete course unit: ${courseUnitId}`, error);
      throw error;
    }
  }

  async deleteAssignment(
    courseId: number,
    courseUnitId: number,
    assignmentId: number
  ): Promise<ApiResponse<boolean>> {
    try {
      return await this.apiClient.post<boolean>(
        `/v2/courses/${courseId}/units/${courseUnitId}/assignments/${assignmentId}/delete`
      );
    } catch (error) {
      console.error(`Failed to delete assignment: ${assignmentId}`, error);
      throw error;
    }
  }
}

export const courseApiService = new CourseApiService();