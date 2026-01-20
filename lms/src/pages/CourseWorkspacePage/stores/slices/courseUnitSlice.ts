import {StateCreator} from "zustand";
import {
  CourseInfo,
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
  [],
  [],
  CourseUnitSlice
> = (set, get) => ({
  activeUnitIndex: null,
  
  setActiveUnitIndex: (activeUnitIndex) => {
    const {courseInfo} = get();
    if (activeUnitIndex !== null && (activeUnitIndex < 0 || activeUnitIndex > courseInfo.courseUnits.length)) {
      set({activeUnitIndex: null});
      return;
    }
    set({activeUnitIndex});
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
    
    const newCourseInfo: CourseInfo = {...courseInfo};
    newCourseInfo.courseUnits = [...courseInfo.courseUnits, newUnit];
    set({
      courseInfo: newCourseInfo,
      activeUnitIndex: nextIndex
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
    
    const newCourseInfo: CourseInfo = {...courseInfo};
    newCourseInfo.courseUnits[unitIndex] = newUnit;
    set({courseInfo: newCourseInfo});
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
    
    const newUnits = courseInfo.courseUnits.splice(unitIndex, 1);
    for (let i = unitIndex; i < newUnits.length; i++) {
      const u = newUnits[i];
      u.index--;
      await courseUnitService.updateCourseUnit({
        courseCode: courseInfo.courseCode,
        courseUnitId: u.id
      }, u);
    }
    const newCourseInfo: CourseInfo = {...courseInfo, courseUnits: newUnits};
    
    set({
      courseInfo: newCourseInfo,
      activeUnitIndex: null
    });
  },
});