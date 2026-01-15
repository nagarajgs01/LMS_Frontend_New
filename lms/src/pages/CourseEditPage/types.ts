export interface CourseInfo {
  courseCode: string;
  teacherId: string;
  instructorName: string;
  school: string;
  semester: string;
  teacherName: string;
  teacherPhone: string;
  teacherEmail: string;
  name: string;
  title: string;
  contents: any[];
  units?: number;
}

export interface CourseUnit {
  id?: string;
  name: string;
  title: string;
  description: string;
  contents: any[];
  assignments: Assignment[];
  orderIndex?: number;
}

export interface Assignment {
  weekLabel?: string;
  id: string;
  title: string;
  criteria: string;
  type: string;
  dueTime: string | null;
  courseContentId: string | null;
  contents: any[];
  unitIndex?: number;
}