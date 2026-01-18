import {create} from 'zustand';
import {hydrateCourseFromBundle} from '../utils/courseHydrationUtils';
import {AssignmentThumbnail, AssignmentFile, CourseInfo, CourseUnit} from "../types";
import {DEFAULT_COURSE_INFO, DEFAULT_COURSE_UNIT} from "../constants";

interface CourseInfoStore {
  courseInfo: CourseInfo;
  setCourseInfo: (courseInfo: Partial<CourseInfo>) => void;
}

interface CourseUnitsStore {
  courseUnits: CourseUnit[];
  activeUnitIndex: number | null;
  setActiveUnitIndex: (index: number | null) => void;
  addUnit: (unit?: Partial<CourseUnit>) => void;
  updateUnit: (unitIndex: number, updates: Partial<CourseUnit>) => void;
  removeUnit: (unitIndex: number) => void;
  updateUnitContent: (unitIndex: number, content: string) => void;
}

interface AssignmentsStore {
  addAssignment: (assignment: AssignmentThumbnail) => void;
  removeAssignment: (assignment: AssignmentThumbnail) => void;
  updateAssignment: (assignment: AssignmentThumbnail) => void;
  assignmentFiles: AssignmentFile[];
  uploadAssignmentFile: (file: File, assignmentId: string) => Promise<void>;
  removeAssignmentFile: (fileId: string, assignmentId: string) => void;
}

interface CourseDataStore {
  hydrateFromBundle: (params: { courseId: string; user: any; t: any }) => Promise<void>;
}

type CourseEditStore = CourseInfoStore & CourseUnitsStore & AssignmentsStore & CourseDataStore;

export const useCourseEditStore = create<CourseEditStore>((set, get) => ({
  courseInfo: {...DEFAULT_COURSE_INFO},
  courseUnits: [{...DEFAULT_COURSE_UNIT}],
  activeUnitIndex: null,
  assignmentFiles: [],
  
  setCourseInfo: (courseInfo: Partial<CourseInfo>) => set({courseInfo: {...DEFAULT_COURSE_INFO, ...courseInfo}}),
  
  setActiveUnitIndex: (activeUnitIndex) => set({activeUnitIndex}),
  
  addUnit: (unit = {}) => {
    const {courseUnits} = get();
    const nextIndex = courseUnits.length;
    
    const newUnit: CourseUnit = {
      ...DEFAULT_COURSE_UNIT,
      name: `WEEK ${nextIndex + 1}`,
      ...unit,
    };
    
    set({
      courseUnits: [...courseUnits, newUnit],
      activeUnitIndex: nextIndex
    });
  },
  
  updateUnit: (unitIndex, updates) => {
    const {courseUnits} = get();
    
    if (unitIndex < 0 || unitIndex >= courseUnits.length) return;
    
    const newUnits = [...courseUnits];
    newUnits[unitIndex] = {
      ...newUnits[unitIndex],
      ...updates
    };
    
    set({courseUnits: newUnits});
  },
  
  removeUnit: (unitIndex) => {
    const {courseUnits} = get();
    
    if (unitIndex < 0 || unitIndex >= courseUnits.length) return;
    
    const newUnits = courseUnits.filter((_, index) => index !== unitIndex);
    
    const updatedUnits = newUnits.map((unit, index) => ({
      ...unit,
      orderIndex: index
    }));
    
    set({
      courseUnits: updatedUnits,
      activeUnitIndex: null
    });
  },
  
  updateUnitContent: (unitIndex, content) => {
    const {courseUnits} = get();
    
    if (unitIndex < 0 || unitIndex >= courseUnits.length) return;
    
    const newUnits = [...courseUnits];
    const unit = newUnits[unitIndex];
    if (unit.content.length === 0) {
      unit.content.push({
        type: "text",
        content,
      })
    } else {
      unit.content[0] = {
        type: "text",
        content,
      }
    }
    
    set({courseUnits: newUnits});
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
      courseUnits,
      assignmentFiles
    } = hydratedData;
    
    set({
      courseInfo,
      courseUnits,
      assignmentFiles
    });
  },
  
  uploadAssignmentFile: async (file: File, assignmentId: string) => {
    // TODO
  },
  
  removeAssignmentFile: (fileId: string, assignmentId: string) => {
    // TODO
  },
}));