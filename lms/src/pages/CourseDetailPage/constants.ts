import {AssignmentThumbnail, CourseInfo, CourseUnit} from "./types";

export const DEFAULT_COURSE_UNIT: CourseUnit = {
  id: '000',
  name: `WEEK 1`,
  title: '',
  description: '',
  content: [],
  assignments: [],
};

export const DEFAULT_COURSE_INFO: CourseInfo = {
  courseCode: "ctest01",
  teacherId: "",
  school: "Test Uni",
  semester: "Spring 2025",
  teacherName: "",
  teacherPhone: "",
  teacherEmail: "",
  name: "",
  contents: ""
};

export const DEFAULT_ASSIGNMENT: Omit<AssignmentThumbnail, 'id' | 'unitId'> = {
  contents: [{
    type: "text",
    content: {
      name: ""
    }
  }],
  dueTime: "",
  title: "New Assignment",
  type: "Homework"
}