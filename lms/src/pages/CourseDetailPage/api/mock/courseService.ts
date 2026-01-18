import {ICourseService} from '../endpoints';
import {CourseInfo, CourseUnit, AssignmentThumbnail} from '../../types';

export class MockCourseService implements ICourseService {
  private mockCourses: Record<string, CourseInfo> = {
    'course-001': {
      courseCode: 'CS101',
      teacherId: 'teacher-001',
      name: 'Introduction to Computer Science',
      description: 'Fundamental concepts of computer science and programming',
      school: 'School of Computer Science',
      semester: 'Spring 2024',
      teacherName: 'Dr. Emily Johnson',
      teacherPhone: '555-0123',
      teacherEmail: 'ejohnson@university.edu',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
    'course-002': {
      courseCode: 'MATH201',
      teacherId: 'teacher-002',
      name: 'Calculus II',
      description: 'Advanced topics in integral calculus and series',
      school: 'Department of Mathematics',
      semester: 'Spring 2024',
      teacherName: 'Prof. Michael Chen',
      teacherPhone: '555-0456',
      teacherEmail: 'mchen@university.edu',
      createdAt: '2024-01-10T09:00:00Z',
      updatedAt: '2024-01-10T09:00:00Z',
    },
  };
  
  private mockUnits: Record<string, CourseUnit> = {
    'unit-001': {
      id: 'unit-001',
      courseId: 'course-001',
      name: 'Unit 1',
      title: 'Programming Fundamentals',
      description: 'Basic programming concepts and syntax',
      order: 1,
      assignments: [],
      createdAt: '2024-01-20T09:00:00Z',
      updatedAt: '2024-01-20T09:00:00Z',
    },
    'unit-002': {
      id: 'unit-002',
      courseId: 'course-001',
      name: 'Unit 2',
      title: 'Data Structures',
      description: 'Introduction to basic data structures',
      order: 2,
      assignments: [],
      createdAt: '2024-01-25T09:00:00Z',
      updatedAt: '2024-01-25T09:00:00Z',
    },
    'unit-003': {
      id: 'unit-003',
      courseId: 'course-002',
      name: 'Unit 1',
      title: 'Integration Techniques',
      description: 'Various methods of integration',
      order: 1,
      assignments: [],
      createdAt: '2024-01-18T09:00:00Z',
      updatedAt: '2024-01-18T09:00:00Z',
    },
  };
  
  async getCourse(courseId: string): Promise<CourseInfo> {
    const course = this.mockCourses[courseId];
    if (!course) {
      throw new Error(`Course ${courseId} not found`);
    }
    return course;
  }
  
  async getCourseUnits(courseId: string): Promise<CourseUnit[]> {
    return Object.values(this.mockUnits)
      .filter(unit => unit.courseId === courseId)
      .sort((a, b) => a.order - b.order);
  }
  
  async getUnitAssignments(): Promise<AssignmentThumbnail[]> {
    return [];
  }
}