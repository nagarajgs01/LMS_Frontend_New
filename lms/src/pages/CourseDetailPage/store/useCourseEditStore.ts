import {create} from 'zustand';
import {AssignmentThumbnail, CourseInfo, CourseUnit} from "../types";
import {MockServiceFactory} from "../api/mocks"
import {DEFAULT_COURSE_INFO, DEFAULT_COURSE_UNIT} from "../constants";
import {v4} from "uuid";

const serviceFactory = new MockServiceFactory();

const courseService = serviceFactory.getCourseService();
const courseUnitService = serviceFactory.getCourseUnitService();

interface CourseInfoStore {
  courseInfo: CourseInfo;
  setCourseInfo: (courseInfo: Partial<CourseInfo>) => void;
}

interface CourseUnitsStore {
  activeUnitIndex: number | null;
  setActiveUnitIndex: (index: number | null) => void;
  createUnit: () => Promise<void>;
  updateUnit: (unitIndex: number, updates: Partial<CourseUnit>) => Promise<void>;
  removeUnit: (unitIndex: number) => Promise<void>;
}

interface AssignmentsStore {
  addAssignment: (assignment: AssignmentThumbnail) => void;
  removeAssignment: (assignment: AssignmentThumbnail) => void;
  updateAssignment: (assignment: AssignmentThumbnail) => void;
  uploadAssignmentFile: (file: File, assignmentId: string) => Promise<void>;
  removeAssignmentFile: (fileId: string, assignmentId: string) => void;
}

interface CourseDataStore {
  loadCourseInfo: (params: { courseCode: string; user: any; }) => Promise<void>;
}

type CourseEditStore = CourseInfoStore & CourseUnitsStore & AssignmentsStore & CourseDataStore;

export const useCourseEditStore = create<CourseEditStore>((set, get) => ({
  courseInfo: {...DEFAULT_COURSE_INFO},
  activeUnitIndex: null,
  assignmentFiles: [],
  
  setCourseInfo: (courseInfo: Partial<CourseInfo>) => set({courseInfo: {...DEFAULT_COURSE_INFO, ...courseInfo}}),
  
  setActiveUnitIndex: (activeUnitIndex) => set({activeUnitIndex}),
  
  createUnit: async () => {
    const {courseInfo} = get();
    
    const nextIndex = courseInfo.courseUnits.length;
    const newUnit: CourseUnit = {
      ...DEFAULT_COURSE_UNIT,
      index: nextIndex,
      id: v4()
    };
    
    await courseUnitService.createCourseUnit({courseCode: courseInfo.courseCode}, newUnit);
    
    const newCourseInfo: CourseInfo = {...courseInfo};
    newCourseInfo.courseUnits = [...courseInfo.courseUnits, newUnit];
    set({
      courseInfo: newCourseInfo,
      activeUnitIndex: nextIndex
    });
  },
  
  updateUnit: async (unitIndex, updates) => {
    const {courseInfo} = get();
    if (unitIndex < 0 || unitIndex >= courseInfo.courseUnits.length) return;
    
    const newUnit = {
      ...courseInfo.courseUnits[unitIndex],
      ...updates
    };
    
    await courseUnitService.updateCourseUnit({
      courseCode: courseInfo.courseCode,
      courseUnitId: newUnit.id
    }, newUnit)
    
    const newCourseInfo: CourseInfo = {...courseInfo};
    newCourseInfo.courseUnits[unitIndex] = newUnit;
    set({courseInfo: newCourseInfo});
  },
  
  removeUnit: async (unitIndex) => {
    const {courseInfo} = get();
    if (unitIndex < 0 || unitIndex >= courseInfo.courseUnits.length) return;
    
    const idForRemoval = courseInfo.courseUnits[unitIndex].id;
    
    await courseUnitService.deleteCourseUnit({courseCode: courseInfo.courseCode, courseUnitId: idForRemoval});
    
    const newUnits = courseInfo.courseUnits.filter((_, index) => index !== unitIndex);
    const updatedUnits = newUnits.map((unit, index) => {
      const u: CourseUnit = {
        ...unit,
        index
      }
      return u;
    });
    const newCourseInfo: CourseInfo = {...courseInfo, courseUnits: updatedUnits};
    
    set({
      courseInfo: newCourseInfo,
      activeUnitIndex: null
    });
  },
  
  addAssignment: (assignment) => {
    const {courseUnits} = get();
    const unitIndex = courseUnits.findIndex(u => u.id === assignment.unitId);
    
    if (unitIndex < 0 || unitIndex >= courseUnits.length) return;
    
    const newUnits = [...courseUnits];
    newUnits[unitIndex].assignments.push(assignment);
    
    set({courseUnits: newUnits});
  },
  
  removeAssignment: (assignment) => {
    const {courseUnits} = get();
    const unitIndex = courseUnits.findIndex(u => u.id === assignment.unitId);
    
    if (unitIndex < 0 || unitIndex >= courseUnits.length) return;
    
    const newUnits = [...courseUnits];
    const unit = newUnits[unitIndex];
    const index = unit.assignments.findIndex(a => a.id === assignment.id);
    
    if (index >= 0 && index < unit.assignments.length) {
      unit.assignments.splice(index, 1);
      set({courseUnits: newUnits});
    }
  },
  
  updateAssignment: (assignment: AssignmentThumbnail) => {
    const {courseUnits} = get();
    const unitIndex = courseUnits.findIndex(u => u.id === assignment.unitId);
    
    if (unitIndex < 0 || unitIndex >= courseUnits.length) return;
    
    const newUnits = [...courseUnits];
    const unit = newUnits[unitIndex];
    const index = unit.assignments.findIndex(a => a.id === assignment.id);
    unit.assignments[index] = assignment;
    
    set({courseUnits: newUnits});
  },
  
  loadCourseInfo: async ({courseCode, user}) => {
    if (!courseCode || !user) return;
    
    const courseInfo = await courseService.getCourseDetail({courseCode});
    set({courseInfo});
  },
  
  uploadAssignmentFile: async (file: File, assignmentId: string) => {
    // TODO
  },
  
  removeAssignmentFile: (fileId: string, assignmentId: string) => {
    // TODO
  },
}));