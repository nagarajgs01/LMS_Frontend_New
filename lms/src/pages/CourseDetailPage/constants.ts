import {CourseInfo, CourseUnit, AssignmentThumbnail} from "./types";

export const DEFAULT_COURSE_INFO: CourseInfo = {
  courseCode: "COURSE",
  name: "New Course",
  description: "Course description.",
  school: "",
  semester: "Spring 2025",
  teacherName: "",
  teacherPhone: "",
  teacherEmail: "",
  courseUnits: []
};

export const DEFAULT_COURSE_UNIT: Omit<CourseUnit, 'id'> = {
  index: Number.MAX_SAFE_INTEGER,
  title: 'New course unit',
  description: 'Unit description.',
  assignments: [],
};

export const DEFAULT_ASSIGNMENT_THUMBNAIL: Omit<AssignmentThumbnail, 'id' | 'roleSpecificInfo'> = {
  index: Number.MAX_SAFE_INTEGER,
  title: "New assignment",
  type: "Homework",
  dueTime: "2026-01-01T00:00:00Z",
}