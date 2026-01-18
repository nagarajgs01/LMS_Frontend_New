import {ICourseService} from '../endpoints';
import {CourseInfo} from '../../types';
import {
  CreateCourseRequest,
  CreateCourseUnitRequest,
  CourseDetailResponse,
  CourseUpdateRequest, UpdateCourseUnitRequest
} from "@/pages/CourseDetailPage/api/types/course";

export class MockCourseService implements ICourseService {
  private mockCourses: CourseInfo[] = [
    {
      courseCode: 'CS101',
      name: 'Introduction to Computer Science',
      description: 'Fundamental concepts of computer science and programming',
      school: 'School of Computer Science',
      semester: 'Spring 2024',
      teacherName: 'Dr. Emily Johnson',
      teacherPhone: '555-0123',
      teacherEmail: 'ejohnson@university.edu',
      courseUnits: [
        {
          id: 'unit-001',
          title: 'Programming Fundamentals',
          description: 'Basic programming concepts and syntax',
          index: 1,
          assignments: [],
        },
        {
          id: 'unit-002',
          title: 'Data Structures',
          description: 'Introduction to basic data structures',
          index: 2,
          assignments: [],
        }
      ],
    },
    {
      courseCode: 'MATH201',
      name: 'Calculus II',
      description: 'Advanced topics in integral calculus and series',
      school: 'Department of Mathematics',
      semester: 'Spring 2024',
      teacherName: 'Prof. Michael Chen',
      teacherPhone: '555-0456',
      teacherEmail: 'mchen@university.edu',
      courseUnits: [
        {
          id: 'unit-003',
          title: 'Integration Techniques',
          description: 'Various methods of integration',
          index: 1,
          assignments: [],
        }
      ],
    }
  ];
  
  async createCourse(courseInfo: CreateCourseRequest): Promise<void> {
    if (this.mockCourses.some(c => c.courseCode === courseInfo.courseCode || c.name === courseInfo.name)) {
      throw new Error('Course already exists');
    }
    this.mockCourses.push({...courseInfo, courseUnits: []});
  }
  
  async getCourseDetail(courseCode: string): Promise<CourseDetailResponse> {
    const course = this.mockCourses.find(c => c.courseCode === courseCode);
    if (!course) {
      throw new Error(`Course ${courseCode} not found`);
    }
    return {...course, courseUnits: Object.values(course.courseUnits)};
  }
  
  async updateCourse(courseCode: string, updates: CourseUpdateRequest): Promise<void> {
    const i = this.mockCourses.findIndex(c => c.courseCode === courseCode);
    if (i < 0) throw new Error(`Course ${courseCode} not found`);
    this.mockCourses[i] = {...this.mockCourses[i], ...updates};
  }
  
  async deleteCourse(courseCode: string): Promise<void> {
    const i = this.mockCourses.findIndex(c => c.courseCode === courseCode);
    if (i < 0) throw new Error(`Course ${courseCode} not found`);
    this.mockCourses = this.mockCourses.splice(i, 1);
  }
  
  async createCourseUnit(courseCode: string, courseUnit: CreateCourseUnitRequest): Promise<void> {
  
  }
  
  async updateCourseUnit(courseCode: string, courseUnitId: string, updates: UpdateCourseUnitRequest): Promise<void> {
  
  }
  
  async deleteCourseUnit(courseCode: string, courseUnitId: string): Promise<void> {
  
  }
}