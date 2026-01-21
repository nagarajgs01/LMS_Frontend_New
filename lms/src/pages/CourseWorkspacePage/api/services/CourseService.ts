import { AxiosInstance } from 'axios';
import { ICourseService } from '../endpoints';
import {
  CourseQuery,
  CourseDetailResponse,
  CreateCourseRequest,
  CourseUpdateRequest,
} from '../types/course';
import { ApiResponse, unwrapResponse } from './apiClient';
import { CourseInfo, CourseUnit } from '../../types';

// Backend Course Data Transfer Obect from SwaggerUI

interface BackendCourse {
  id: number;
  name: string;
  courseCode: string;
  teacherId: number;
  school: string;
  semester: string;
  teacherName: string;
  teacherPhone: string;
  teacherEmail: string;
  title: string;
  courseUnitCount: number;
}

// Backend Course Data Transfer Obect from SwaggerUI

interface BackendFolder {
  id: number;
  courseId: number;
  name: string;
  description: string;
  orderIndex: number;
  title: string;
  submissionRequired: boolean;
  folderItems?: BackendFolderItem[];
}

interface BackendFolderItem {
  id: number;
  folderId: number;
  name: string;
  description: string;
  orderIndex: number;
  submissionRequired: boolean;
}




export class CourseService implements ICourseService {
  private client: AxiosInstance;
  private userId: number;

  constructor(client: AxiosInstance, userId: number) {
    this.client = client;
    this.userId = userId;
  }

 
  async getCourseDetail(query: CourseQuery): Promise<CourseDetailResponse> {
    const courseId = query.courseCode;

    // Fetch course info
    const courseResponse = await this.client.get<ApiResponse<BackendCourse>>(
      `/course/selectById/${courseId}`
    );
    const backendCourse = unwrapResponse(courseResponse);

    // Fetch course units with items
    const unitsResponse = await this.client.get<ApiResponse<BackendFolder[]>>(
      `/courseContent/selectByCourseIdWithItems/${courseId}`
    );
    const backendUnits = unwrapResponse(unitsResponse) || [];

    // Map backend response to frontend CourseInfo
    return this.mapToCourseInfo(backendCourse, backendUnits);
  }


  async createCourse(
    _query: Omit<CourseQuery, 'courseCode'>,
    courseInfo: CreateCourseRequest
  ): Promise<void> {
    const payload = this.mapToBackendCourse(courseInfo);
    await this.client.post<ApiResponse<BackendCourse>>('/course/add', payload);
  }



  async updateCourse(
    query: CourseQuery,
    updates: CourseUpdateRequest
  ): Promise<void> {
    const courseId = query.courseCode;
    const payload = {
      id: parseInt(courseId, 10),
      ...this.mapToBackendCourse({ ...updates, courseCode: query.courseCode }),
    };
    await this.client.put<ApiResponse<BackendCourse>>('/course/update', payload);
  }

  
  async deleteCourse(query: CourseQuery): Promise<void> {
    const courseId = query.courseCode;
    await this.client.delete<ApiResponse<void>>(`/course/delete/${courseId}`);
  }


  //Maps backend course + units to frontend CourseInfo
  private mapToCourseInfo(
    course: BackendCourse,
    units: BackendFolder[]
  ): CourseInfo {
    return {
      courseCode: course.id.toString(),
      name: course.name || course.title,
      description: '', // Not provided by backend
      school: course.school,
      semester: course.semester,
      teacherName: course.teacherName,
      teacherPhone: course.teacherPhone,
      teacherEmail: course.teacherEmail,
      courseUnits: units.map((unit, index) => this.mapToCourseUnit(unit, index)),
    };
  }

  // Maps backend folder to frontend CourseUnit

  private mapToCourseUnit(folder: BackendFolder, index: number): CourseUnit {
    return {
      id: folder.id.toString(),
      index: folder.orderIndex ?? index,
      title: folder.title || folder.name,
      description: folder.description || '',
      assignments: (folder.folderItems || []).map((item, itemIndex) => ({
        id: item.id.toString(),
        index: item.orderIndex ?? itemIndex,
        title: item.name,
        type: item.submissionRequired ? 'submission' : 'content',
        dueTime: '', // Not provided by backend
        roleSpecificInfo: {
          // Default to student view - backend doesn't provide this
          submissionsCount: 0,
          grade: null,
        },
      })),
    };
  }

  //Maps frontend CreateCourseRequest to backend payload

  private mapToBackendCourse(
    courseInfo: CreateCourseRequest | CourseUpdateRequest & { courseCode?: string }
  ): Partial<BackendCourse> {
    return {
      name: courseInfo.name,
      school: courseInfo.school,
      semester: courseInfo.semester,
      teacherName: courseInfo.teacherName,
      teacherPhone: courseInfo.teacherPhone,
      teacherEmail: courseInfo.teacherEmail,
      teacherId: this.userId,
    };
  }
}
