import {AssignmentDetail, CourseInfo, CourseUnit} from "@/pages/CourseEditPage/types";

export const DEFAULT_COURSE_UNIT: CourseUnit = {
  id: '000',
  name: `WEEK 1`,
  title: '',
  description: '',
  contents: [],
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
  title: "",
  contents: []
};

export const DEFAULT_ASSIGNMENT_DETAIL: Omit<AssignmentDetail, 'id'> = {
  contents: [{
    type: "text",
    content: {
      name: ""
    }
  }],
  dueTime: "",
  isGroup: false,
  title: "New Assignment",
  type: "Homework"
}