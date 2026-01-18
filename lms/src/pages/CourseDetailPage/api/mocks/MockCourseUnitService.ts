import {ICourseUnitService} from '../endpoints';
import {
  CourseUnitQuery,
  CreateCourseUnitRequest,
  UpdateCourseUnitRequest,
} from '../types/courseUnit';
import {mockCourseUnits} from './mockData';

export class MockCourseUnitService implements ICourseUnitService {
  private courseUnits = [...mockCourseUnits];
  
  async createCourseUnit(_query: Omit<CourseUnitQuery, 'courseUnitId'>, courseUnit: CreateCourseUnitRequest): Promise<void> {
    await this.delay();
    
    // Generate a unique ID for the new unit
    const newUnitId = `unit-${Date.now()}`;
    
    const newUnit = {
      ...courseUnit,
      id: newUnitId,
      assignments: [],
    };
    
    this.courseUnits.push(newUnit);
  }
  
  async updateCourseUnit(query: CourseUnitQuery, updates: UpdateCourseUnitRequest): Promise<void> {
    await this.delay();
    
    const unitIndex = this.courseUnits.findIndex(u => u.id === query.courseUnitId);
    if (unitIndex === -1) {
      throw new Error(`Course unit with ID ${query.courseUnitId} not found`);
    }
    
    this.courseUnits[unitIndex] = {
      ...this.courseUnits[unitIndex],
      ...updates,
    };
  }
  
  async deleteCourseUnit(query: CourseUnitQuery): Promise<void> {
    await this.delay();
    
    const unitIndex = this.courseUnits.findIndex(u => u.id === query.courseUnitId);
    if (unitIndex === -1) {
      throw new Error(`Course unit with ID ${query.courseUnitId} not found`);
    }
    
    this.courseUnits.splice(unitIndex, 1);
  }
  
  private delay(ms = 300): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}