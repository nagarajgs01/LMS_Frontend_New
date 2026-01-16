export interface ContentBlock {
  type: string;
  content: string;
}

export interface CourseInfo {
  courseCode: string;
  teacherId: string;
  school: string;
  semester: string;
  teacherName: string;
  teacherPhone: string;
  teacherEmail: string;
  name: string;
  title: string;
  contents: ContentBlock[];
  units?: number;
}

export interface CourseUnit {
  id: string;
  name: string;
  title: string;
  description: string;
  contents: ContentBlock[];
  assignments: Assignment[];
}

export interface Assignment {
  id: string;
  title: string;
  type: string;
  dueTime: string;
  unitId: string;
  contents: AssignmentBlock[];
}

export interface AssignmentFile {
  id: string;
  fileId: string;
  assignmentId: string;
  name: string;
  assignmentType: string;
  type: string;
  path: string;
  size: string;
  dueTime: string;
}

export interface UiScheduleEvent {
  id: string;
  dayIdx: number;
  slotIdx: number;
  duration: number;
  startIdx: number;
  endIdx: number;
  dateStart: string;
  dateEnd: string;
  building: string;
  classRoom: string;
}


export interface HydrateParams {
  courseId: string;
  user: any;
  t: any;
}

export interface HydratedCourseData {
  courseInfo: CourseInfo;
  courseUnits: CourseUnit[];
  assignmentFiles: AssignmentFile[];
  uiScheduleEvents: UiScheduleEvent[];
}

export interface AssignmentBlock {
  type: string;
  name?: string;
  originalName?: string;
  fileName?: string;
  content?: { name: string };
}

export interface AssignmentDetail {
  id: string;
  title: string;
  dueTime: string;
  type: string;
  contents: AssignmentBlock[];
  isGroup: boolean;
}