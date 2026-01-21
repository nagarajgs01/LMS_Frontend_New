import { AxiosInstance } from 'axios';
import { ICourseUnitService } from '../endpoints';
import {
  CourseUnitQuery,
  CreateCourseUnitRequest,
  UpdateCourseUnitRequest,
} from '../types/courseUnit';
import { ApiResponse } from './apiClient';




//Backend Folder/CourseContent Data Transfer Object from SwaggerUI
interface BackendFolder {
  id?: number;
  courseId: number;
  name: string;
  description: string;
  orderIndex: number;
  title: string;
  submissionRequired: boolean;
}


export class CourseUnitService implements ICourseUnitService {
  private client: AxiosInstance;

  constructor(client: AxiosInstance) {
    this.client = client;
  }

  
  async createCourseUnit(
    query: Omit<CourseUnitQuery, 'courseUnitId'>,
    courseUnit: CreateCourseUnitRequest
  ): Promise<void> {
    const payload: BackendFolder = {
      courseId: parseInt(query.courseCode, 10),
      name: courseUnit.title,
      title: courseUnit.title,
      description: courseUnit.description || '',
      orderIndex: courseUnit.index,
      submissionRequired: false,
    };

    await this.client.post<ApiResponse<BackendFolder>>('/courseContent/add', payload);
  }


  async updateCourseUnit(
    query: CourseUnitQuery,
    updates: UpdateCourseUnitRequest
  ): Promise<void> {
    const payload: BackendFolder = {
      id: parseInt(query.courseUnitId, 10),
      courseId: parseInt(query.courseCode, 10),
      name: updates.title,
      title: updates.title,
      description: updates.description || '',
      orderIndex: updates.index,
      submissionRequired: false,
    };

    await this.client.put<ApiResponse<BackendFolder>>('/courseContent/update', payload);
  }


  async deleteCourseUnit(query: CourseUnitQuery): Promise<void> {
    await this.client.delete<ApiResponse<void>>(
      `/courseContent/delete/${query.courseUnitId}`
    );
  }
}
