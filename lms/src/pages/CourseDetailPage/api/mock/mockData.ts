import {
  CourseInfo,
  CourseUnit,
  FileInfo,
  AssignmentBase,
  AssignmentForReview,
  StudentState,
  SubmissionState,
  ReviewState,
  AssignmentForStudent,
  AssignmentThumbnail,
  StudentAssignmentThumbnail,
  TeacherAssignmentThumbnail,
  AssignmentSettings,
} from '../../types';

// Helper type for EitherOr (not provided in types but mentioned)
type EitherOr<T, U> = T | U;

// Mock data generators
const generateId = () => Math.random().toString(36).substring(2, 15);
const generateDate = (offsetDays = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString();
};

// Mock files
const mockFiles: FileInfo[] = [
  {
    id: 'file-1',
    name: 'assignment-instructions.pdf',
    type: 'application/pdf',
    size: 1024 * 512, // 512KB
    uploadedAt: generateDate(-7),
  },
  {
    id: 'file-2',
    name: 'rubric.docx',
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    size: 1024 * 256, // 256KB
    uploadedAt: generateDate(-5),
  },
];

// Mock assignment settings
const mockAssignmentSettings: AssignmentSettings = {
  allowLateSubmission: true,
  allowedResubmissionCount: 3,
};

// Mock courses
export const mockCourses: CourseInfo[] = [
  {
    courseCode: 'CS101',
    name: 'Introduction to Computer Science',
    description: 'Fundamental concepts of computer science and programming',
    school: 'School of Engineering',
    semester: 'Fall 2024',
    teacherName: 'Dr. Jane Smith',
    teacherPhone: '555-0101',
    teacherEmail: 'jane.smith@university.edu',
    courseUnits: [],
  },
  {
    courseCode: 'MATH201',
    name: 'Calculus II',
    description: 'Advanced topics in integral calculus and series',
    school: 'School of Mathematics',
    semester: 'Spring 2024',
    teacherName: 'Prof. John Doe',
    teacherPhone: '555-0102',
    teacherEmail: 'john.doe@university.edu',
    courseUnits: [],
  },
];

// Mock course units
export const mockCourseUnits: CourseUnit[] = [
  {
    id: 'unit-1',
    index: 0,
    title: 'Introduction to Programming',
    description: 'Basic programming concepts and algorithms',
    assignments: [],
  },
  {
    id: 'unit-2',
    index: 1,
    title: 'Data Structures',
    description: 'Arrays, linked lists, stacks, and queues',
    assignments: [],
  },
];

// Mock assignments
export const mockAssignments: AssignmentBase[] = [
  {
    id: 'assignment-1',
    title: 'Hello World Program',
    description: 'Write your first program that prints "Hello, World!"',
    type: 'programming',
    dueTime: generateDate(14), // Due in 2 weeks
    attachments: [mockFiles[0]],
    updatedAt: generateDate(-10),
    settings: mockAssignmentSettings,
  },
  {
    id: 'assignment-2',
    title: 'Linked List Implementation',
    description: 'Implement a singly linked list with basic operations',
    type: 'programming',
    dueTime: generateDate(21), // Due in 3 weeks
    attachments: mockFiles,
    updatedAt: generateDate(-7),
    settings: {...mockAssignmentSettings, allowLateSubmission: false},
  },
];

// Mock student states for review
export const mockStudentStates: StudentState[] = [
  {
    studentId: 'student-1',
    studentName: 'Alice Johnson',
    submission: {
      submissionCount: 2,
      submittedAt: generateDate(-1),
      submissionContent: 'I implemented the linked list with Node class and LinkedList class...',
      submissionFiles: [mockFiles[0]],
    },
    review: {
      grade: 95,
      gradedAt: generateDate(0),
      teacherComment: 'Excellent implementation with good comments.',
    },
  },
  {
    studentId: 'student-2',
    studentName: 'Bob Williams',
    submission: {
      submissionCount: 1,
      submittedAt: generateDate(-2),
      submissionContent: 'Here is my linked list implementation...',
      submissionFiles: [],
    },
    review: null,
  },
  {
    studentId: 'student-3',
    studentName: 'Charlie Brown',
    submission: null,
    review: null,
  },
];