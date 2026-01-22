import {StateCreator} from "zustand";
import {
  CourseUnit
} from "../../types";
import {DEFAULT_COURSE_UNIT} from "../../constants";
import {v4} from "uuid";
import {CourseWorkspaceStore} from "../useCourseWorkspaceStore";

export interface CourseUnitSlice {
  activeUnitIndex: number | null;
  setActiveUnitIndex: (index: number | null) => void;
  createCourseUnit: () => Promise<void>;
  updateCourseUnit: (unitIndex: number, updates: Partial<Omit<CourseUnit, 'id' | 'index' | 'assignments'>>) => Promise<void>;
  deleteCourseUnit: (unitIndex: number) => Promise<void>;
}

export const createCourseUnitSlice: StateCreator<
  CourseWorkspaceStore,
  [["zustand/immer", never]],
  [],
  CourseUnitSlice
> = (set, get) => ({
  activeUnitIndex: null,
  
  setActiveUnitIndex: (activeUnitIndex) => {
    const {courseInfo} = get();
    if (activeUnitIndex !== null && (activeUnitIndex < 0 || activeUnitIndex >= courseInfo.courseUnits.length)) {
      set((state) => {
        state.activeUnitIndex = null;
      });
      return;
    }
    set((state) => {
      state.activeUnitIndex = activeUnitIndex;
    });
  },
  
  createCourseUnit: async () => {
    const {courseInfo, serviceFactory} = get();
    
    const nextIndex = courseInfo.courseUnits.length;
    const newUnit: CourseUnit = {
      ...DEFAULT_COURSE_UNIT,
      index: nextIndex,
      id: v4()
    };
    
    await serviceFactory.getCourseUnitService().createCourseUnit({
      courseCode: courseInfo.courseCode
    }, newUnit);
    
    set((state) => {
      state.courseInfo.courseUnits.push(newUnit);
      state.activeUnitIndex = nextIndex;
    });
  },
  
  updateCourseUnit: async (unitIndex, updates) => {
    const {courseInfo, serviceFactory} = get();
    if (unitIndex < 0 || unitIndex >= courseInfo.courseUnits.length) return;
    
    const newUnit: CourseUnit = {
      ...courseInfo.courseUnits[unitIndex],
      ...updates
    };
    
    await serviceFactory.getCourseUnitService().updateCourseUnit({
      courseCode: courseInfo.courseCode,
      courseUnitId: newUnit.id
    }, newUnit);
    
    set((state) => {
      state.courseInfo.courseUnits[unitIndex] = newUnit;
    });
  },
  
  deleteCourseUnit: async (unitIndex) => {
    const {courseInfo, serviceFactory} = get();
    if (unitIndex < 0 || unitIndex >= courseInfo.courseUnits.length) return;
    
    const idForRemoval = courseInfo.courseUnits[unitIndex].id;
    
    const courseUnitService = serviceFactory.getCourseUnitService();
    
    await courseUnitService.deleteCourseUnit({
      courseCode: courseInfo.courseCode,
      courseUnitId: idForRemoval
    });
    
    set((state) => {
      state.courseInfo.courseUnits.splice(unitIndex, 1);
      
      for (let i = unitIndex; i < state.courseInfo.courseUnits.length; i++) {
        state.courseInfo.courseUnits[i].index = i;
      }
      
      if (state.activeUnitIndex !== null && state.activeUnitIndex >= unitIndex) {
        if (state.activeUnitIndex >= state.courseInfo.courseUnits.length) {
          state.activeUnitIndex = state.courseInfo.courseUnits.length > 0 ? state.courseInfo.courseUnits.length - 1 : null;
        } else if (state.activeUnitIndex === unitIndex) {
          state.activeUnitIndex = null;
        } else {
          state.activeUnitIndex--;
        }
      }
    });
    
    const {courseInfo: updatedCourseInfo} = get();
    for (let i = unitIndex; i < updatedCourseInfo.courseUnits.length; i++) {
      const u = updatedCourseInfo.courseUnits[i];
      await courseUnitService.updateCourseUnit({
        courseCode: courseInfo.courseCode,
        courseUnitId: u.id
      }, u);
    }
  },
});