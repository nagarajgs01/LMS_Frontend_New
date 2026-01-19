import {
  CourseInfo,
  CourseUnit,
  AssignmentThumbnail,
  AssignmentBase,
  AssignmentForStudent,
  AssignmentForReview
} from "./types";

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

export const DEFAULT_COURSE_UNIT: Omit<CourseUnit, 'id' | 'index'> = {
  title: 'New course unit',
  description: 'Unit description.',
  assignments: [],
};

export const DEFAULT_ASSIGNMENT_THUMBNAIL: Omit<AssignmentThumbnail, 'id' | 'index' | 'roleSpecificInfo'> = {
  title: "New assignment",
  type: "Homework",
  dueTime: "2026-01-01T00:00:00Z",
}

export const DEFAULT_ASSIGNMENT_BASE: Omit<AssignmentBase, 'id' | 'updatedAt'> = {
  title: "New assignment",
  type: "Homework",
  description: "Assignment description.",
  dueTime: "2026-01-01T00:00:00Z",
  attachments: [],
  settings: {
    allowLateSubmission: false,
    allowedResubmissionCount: 0
  },
}

export const DEFAULT_ASSIGNMENT_FOR_STUDENT: Omit<AssignmentForStudent, 'id' | 'updatedAt'> = {
  ...DEFAULT_ASSIGNMENT_BASE,
}

export const DEFAULT_ASSIGNMENT_FOR_REVIEW: Omit<AssignmentForReview, 'id' | 'updatedAt'> = {
  ...DEFAULT_ASSIGNMENT_BASE,
  studentStates: []
}