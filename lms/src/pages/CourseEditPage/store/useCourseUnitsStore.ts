import {create} from 'zustand';
import {hydrateCourseFromBundle} from '../utils/courseHydrationUtils';
import {extractCourseCode} from '../utils/courseValidationUtils';
import {
  handleContentAdd,
  handleCourseAdd,
  handleCourseContentUpload,
  handleCourseDetailsContentUpload,
  handleCourseEdit,
  handleCourseInfoContentDelete,
  handleInstructorAdd
} from '@/sections/course/add-content/course_CRUD_utils.jsx';
import {handleAssignmentsPerWeekAdd} from "@/sections/course/add-content/assignment/assignment_CRUD_utils";

interface CourseUnit {
  name: string;
  title: string;
  description: string;
  contents: any[];
  assignments: Assignment[];
  orderIndex?: number;
}

interface Assignment {
  id?: string;
  name: string;
  dueDate: string;
  description: string;
  files?: any[];
}

interface CourseInfo {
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
}

interface CourseUnitsStore {
  courseInfo: CourseInfo;
  assignmentFiles: any[];
  units: CourseUnit[];
  activeUnitIndex: number | null;
  initialCourseInfoContents: any[];
  
  setCourseInfo: (courseInfo: CourseInfo) => void;
  setAssignmentFiles: (files: any[]) => void;
  setUnits: (units: CourseUnit[]) => void;
  setActiveUnitIndex: (index: number | null) => void;
  setInitialCourseInfoContents: (contents: any[]) => void;
  
  addUnit: (unit?: Partial<CourseUnit>) => void;
  updateUnit: (unitIndex: number, updates: Partial<CourseUnit>) => void;
  removeUnit: (unitIndex: number) => void;
  
  updateUnitContent: (unitIndex: number, contentIndex: number, content: any) => void;
  addUnitContent: (unitIndex: number, content: any) => void;
  removeUnitContent: (unitIndex: number, contentIndex: number) => void;
  
  updateAssignment: (unitIndex: number, assignmentIndex: number, assignment: Partial<Assignment>) => void;
  addAssignment: (unitIndex: number, assignment: Assignment) => void;
  removeAssignment: (unitIndex: number, assignmentIndex: number) => void;
  
  hydrateFromBundle: (params: { courseId: string; user: any; t: any }) => Promise<void>;
  handleCreateCourse: (user: any, navigate: any) => Promise<void>;
  handleUpdateCourse: (courseId: string, user: any, navigate: any) => Promise<void>;
}

const DEFAULT_UNIT: CourseUnit = {
  name: `WEEK 1`,
  title: '',
  description: '',
  contents: [],
  assignments: [],
};

const DEFAULT_COURSE_INFO: CourseInfo = {
  courseCode: "ctest01",
  teacherId: "",
  instructorName: "",
  school: "Test Uni",
  semester: "Spring 2025",
  teacherName: "",
  teacherPhone: "",
  teacherEmail: "",
  name: "",
  title: "",
  contents: []
};

export const useCourseUnitsStore = create<CourseUnitsStore>((set, get) => ({
  courseInfo: DEFAULT_COURSE_INFO,
  assignmentFiles: [],
  units: [{...DEFAULT_UNIT}],
  activeUnitIndex: null,
  initialCourseInfoContents: [],
  
  setCourseInfo: (courseInfo) => set({courseInfo}),
  
  setAssignmentFiles: (assignmentFiles) => set({assignmentFiles}),
  
  setUnits: (units) => set({units}),
  
  setActiveUnitIndex: (activeUnitIndex) => set({activeUnitIndex}),
  
  setInitialCourseInfoContents: (initialCourseInfoContents) => set({initialCourseInfoContents}),
  
  addUnit: (unit = {}) => {
    const {units} = get();
    const nextIndex = units.length;
    
    const newUnit: CourseUnit = {
      ...DEFAULT_UNIT,
      name: `WEEK ${nextIndex + 1}`,
      ...unit,
      orderIndex: nextIndex
    };
    
    set({
      units: [...units, newUnit],
      activeUnitIndex: nextIndex
    });
  },
  
  updateUnit: (unitIndex, updates) => {
    const {units} = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    newUnits[unitIndex] = {
      ...newUnits[unitIndex],
      ...updates
    };
    
    set({units: newUnits});
  },
  
  removeUnit: (unitIndex) => {
    const {units} = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = units.filter((_, index) => index !== unitIndex);
    
    const updatedUnits = newUnits.map((unit, index) => ({
      ...unit,
      orderIndex: index
    }));
    
    set({
      units: updatedUnits,
      activeUnitIndex: null
    });
  },
  
  updateUnitContent: (unitIndex, contentIndex, content) => {
    const {units} = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (contentIndex >= 0 && contentIndex < unit.contents.length) {
      unit.contents[contentIndex] = content;
    } else {
      unit.contents.push(content);
    }
    
    set({units: newUnits});
  },
  
  addUnitContent: (unitIndex, content) => {
    const {units} = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    newUnits[unitIndex].contents.push(content);
    
    set({units: newUnits});
  },
  
  removeUnitContent: (unitIndex, contentIndex) => {
    const {units} = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (contentIndex >= 0 && contentIndex < unit.contents.length) {
      unit.contents.splice(contentIndex, 1);
      set({units: newUnits});
    }
  },
  
  updateAssignment: (unitIndex, assignmentIndex, assignment) => {
    const {units} = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (assignmentIndex >= 0 && assignmentIndex < unit.assignments.length) {
      unit.assignments[assignmentIndex] = {
        ...unit.assignments[assignmentIndex],
        ...assignment
      };
    } else {
      unit.assignments.push(assignment as Assignment);
    }
    
    set({units: newUnits});
  },
  
  addAssignment: (unitIndex, assignment) => {
    const {units} = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    newUnits[unitIndex].assignments.push(assignment);
    
    set({units: newUnits});
  },
  
  removeAssignment: (unitIndex, assignmentIndex) => {
    const {units} = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (assignmentIndex >= 0 && assignmentIndex < unit.assignments.length) {
      unit.assignments.splice(assignmentIndex, 1);
      set({units: newUnits});
    }
  },
  
  hydrateFromBundle: async (params) => {
    const {courseId, user, t} = params;
    if (!courseId || !user) return;
    
    const hydratedData = await hydrateCourseFromBundle({
      courseId,
      user,
      t
    });
    
    if (!hydratedData) return;
    
    const {
      courseInfo,
      initialCourseInfoContents,
      weeksWithAssignments,
      assignmentFiles
    } = hydratedData;
    
    set({
      courseInfo,
      initialCourseInfoContents,
      assignmentFiles
    });
    
    for (const w of weeksWithAssignments) {
      get().addUnit(w);
    }
  },
  
  handleCreateCourse: async (user, navigate) => {
    const {courseInfo, units} = get();
    const courseCode = extractCourseCode(courseInfo.name) || courseInfo.courseCode;
    const courseInfoWithCode = {...courseInfo, courseCode};
    
    const response = await handleCourseAdd(courseInfoWithCode, user.accessToken);
    const newCourseId = response.data.data.courseId;
    
    await handleInstructorAdd(newCourseId, user.id, user.accessToken);
    await handleCourseContentUpload(newCourseId, courseInfo.contents, user.id, user.accessToken);
    
    for (let i = 0; i < units.length; i++) {
      const {name, title, description, contents} = units[i];
      
      const contentRes = await handleContentAdd(newCourseId, description, name, title, i, user.accessToken);
      const courseContentId = contentRes.data.data.courseContentId;
      await handleCourseDetailsContentUpload(newCourseId, courseContentId, contents, user.id, user.accessToken);
      await handleAssignmentsPerWeekAdd(newCourseId, courseContentId, units[i].assignments ?? [], user.id, user.accessToken);
    }
    
    navigate(`/course/${newCourseId}`);
  },
  
  handleUpdateCourse: async (courseId, user, navigate) => {
    const {courseInfo, initialCourseInfoContents} = get();
    const courseCode = extractCourseCode(courseInfo.name) || courseInfo.courseCode;
    const courseInfoWithCode = {...courseInfo, courseCode};
    
    await handleCourseEdit(courseId, courseInfoWithCode, user.accessToken);
    
    const hasCourseInfoChanged = JSON.stringify(initialCourseInfoContents) !== JSON.stringify(courseInfo.contents);
    if (hasCourseInfoChanged) {
      await handleCourseInfoContentDelete(initialCourseInfoContents, user.accessToken);
      await handleCourseContentUpload(courseId, courseInfo.contents, user.id, user.accessToken);
    }
    
    navigate(`/course/${courseId}`);
  }
}));