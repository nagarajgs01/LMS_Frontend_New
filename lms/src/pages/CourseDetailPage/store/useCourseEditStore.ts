import {create} from 'zustand';
import {hydrateCourseFromBundle} from '../utils/courseHydrationUtils';
import {Assignment, AssignmentDetail, AssignmentFile, CourseInfo, CourseUnit} from "../types";
import {DEFAULT_ASSIGNMENT_DETAIL, DEFAULT_COURSE_INFO, DEFAULT_COURSE_UNIT} from "../constants";
import {v4} from "uuid";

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
  addAssignment: (unitIndex: number, assignment: Assignment) => void;
  removeAssignment: (unitIndex: number, assignmentIndex: string) => void;
  assignmentFiles: AssignmentFile[];
  uploadAssignmentFile: (file: File, assignmentId: string) => Promise<void>;
  removeAssignmentFile: (fileId: string, assignmentId: string) => void;
}

interface AssignmentModalStore {
  isAssignmentModalOpen: boolean;
  assignmentModalDetail: AssignmentDetail;
  setAssignmentDetail: (assignmentDetail: Partial<Omit<AssignmentDetail, 'id'>>) => void;
  openAssignmentEditModal: (assignmentId?: string) => void;
  closeAssignmentEditModal: () => void;
  saveAssignmentDetails: () => Promise<void>;
}

interface CourseDataStore {
  hydrateFromBundle: (params: { courseId: string; user: any; t: any }) => Promise<void>;
}

type CourseEditStore = CourseInfoStore & CourseUnitsStore & AssignmentsStore & AssignmentModalStore & CourseDataStore;

export const useCourseEditStore = create<CourseEditStore>((set, get) => ({
  courseInfo: {...DEFAULT_COURSE_INFO},
  courseUnits: [{...DEFAULT_COURSE_UNIT}],
  activeUnitIndex: null,
  assignmentFiles: [],
  isAssignmentModalOpen: false,
  assignmentModalDetail: {...DEFAULT_ASSIGNMENT_DETAIL, id: ""},
  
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
    if (unit.contents.length === 0) {
      unit.contents.push({
        type: "text",
        content,
      })
    } else {
      unit.contents[0] = {
        type: "text",
        content,
      }
    }
    
    set({courseUnits: newUnits});
  },
  
  addAssignment: (unitIndex, assignment) => {
    const {courseUnits} = get();
    
    if (unitIndex < 0 || unitIndex >= courseUnits.length) return;
    
    const newUnits = [...courseUnits];
    newUnits[unitIndex].assignments.push(assignment);
    
    set({courseUnits: newUnits});
  },
  
  removeAssignment: (unitIndex, assignmentId) => {
    const {courseUnits} = get();
    
    if (unitIndex < 0 || unitIndex >= courseUnits.length) return;
    
    const newUnits = [...courseUnits];
    const unit = newUnits[unitIndex];
    const index = unit.assignments.findIndex(a => a.id === assignmentId);
    
    if (index >= 0 && index < unit.assignments.length) {
      unit.assignments.splice(index, 1);
      set({courseUnits: newUnits});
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
      courseUnits,
      assignmentFiles
    } = hydratedData;
    
    set({
      courseInfo,
      courseUnits,
      assignmentFiles
    });
  },
  
  setAssignmentDetail: (detail) => {
    const {assignmentModalDetail} = get();
    set({assignmentModalDetail: {...assignmentModalDetail, ...detail}});
  },
  
  openAssignmentEditModal: (assignmentId?: string) => {
    set({isAssignmentModalOpen: true});
    const {courseUnits, activeUnitIndex} = get();
    if (activeUnitIndex !== null && assignmentId !== null) {
      const assignment = courseUnits[activeUnitIndex].assignments.find(a => a.id === assignmentId);
      const detail: AssignmentDetail = {
        contents: assignment.contents,
        dueTime: assignment.dueTime,
        id: assignment.id,
        isGroup: false,
        title: assignment.title,
        type: assignment.type
      };
      set({assignmentModalDetail: detail});
    } else {
      const detail: AssignmentDetail = {...DEFAULT_ASSIGNMENT_DETAIL, id: v4()};
      set({assignmentModalDetail: detail});
    }
  },
  
  closeAssignmentEditModal: () => {
    set({isAssignmentModalOpen: false});
  },
  
  saveAssignmentDetails: async () => {
    // TODO
  },
  
  uploadAssignmentFile: async (file: File, assignmentId: string) => {
    // TODO
  },
  
  removeAssignmentFile: (fileId: string, assignmentId: string) => {
    // TODO
  },
}));