import {ICourseUnitService} from '../endpoints';
import {
  CourseUnitQuery,
  CreateCourseUnitRequest,
  UpdateCourseUnitRequest,
} from '../types/courseUnit';
import {mockCourseUnits} from '@/mocks/mockData';

export class MockCourseUnitService implements ICourseUnitService {
  async createCourseUnit(query: Omit<CourseUnitQuery, 'courseUnitId'>, courseUnit: CreateCourseUnitRequest): Promise<void> {
    await this.delay();
    
    const newUnit = {
      ...courseUnit,
      parentCourseCode: query.courseCode,
      assignments: [],
    };
    
    mockCourseUnits.push(newUnit);
  }
  
  async updateCourseUnit(query: CourseUnitQuery, updates: UpdateCourseUnitRequest): Promise<void> {
    await this.delay();
    
    const unitIndex = mockCourseUnits.findIndex(u => u.id === query.courseUnitId);
    if (unitIndex === -1) {
      throw new Error(`Course unit with ID ${query.courseUnitId} not found`);
    }
    
    mockCourseUnits[unitIndex] = {
      ...mockCourseUnits[unitIndex],
      ...updates,
    };
  }
  
  async deleteCourseUnit(query: CourseUnitQuery): Promise<void> {
    await this.delay();
    
    const unitIndex = mockCourseUnits.findIndex(u => u.id === query.courseUnitId);
    if (unitIndex === -1) {
      throw new Error(`Course unit with ID ${query.courseUnitId} not found`);
    }
    
    mockCourseUnits.splice(unitIndex, 1);
  }
  
  private delay(ms = 300): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}