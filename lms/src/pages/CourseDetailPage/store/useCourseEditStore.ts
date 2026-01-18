import {create} from 'zustand';
import {
  AssignmentThumbnail,
  CourseInfo,
  CourseUnit,
  StudentAssignmentThumbnail,
  TeacherAssignmentThumbnail
} from "../types";
import {MockServiceFactory} from "../api/mocks"
import {DEFAULT_ASSIGNMENT_THUMBNAIL, DEFAULT_COURSE_INFO, DEFAULT_COURSE_UNIT} from "../constants";
import {v4} from "uuid";
import {UserRole} from "@/pages/CourseDetailPage/contexts/useCourseDetail";

const serviceFactory = new MockServiceFactory();

const courseService = serviceFactory.getCourseService();
const courseUnitService = serviceFactory.getCourseUnitService();
const assignmentService = serviceFactory.getAssignmentService();

interface ContextStore {
  role: UserRole;
}

interface CourseInfoStore {
  courseInfo: CourseInfo;
  updateCourseInfo: (updates: Partial<Omit<CourseInfo, 'courseUnits'>>) => void;
}

interface CourseUnitsStore {
  activeUnitIndex: number | null;
  setActiveUnitIndex: (index: number | null) => void;
  createCourseUnit: () => Promise<void>;
  updateCourseUnit: (unitIndex: number, updates: Partial<Omit<CourseUnit, 'id' | 'index' | 'assignments'>>) => Promise<void>;
  deleteCourseUnit: (unitIndex: number) => Promise<void>;
}

interface AssignmentsStore {
  createAssignment: () => Promise<void>;
  updateAssignment: (assignmentIndex: number, updates: Partial<Omit<AssignmentThumbnail, 'id' | 'index' | 'roleSpecificInfo'>>) => Promise<void>;
  deleteAssignment: (assignmentIndex: number) => Promise<void>;
}

interface CourseDataStore {
  loadCourseInfo: (params: { courseCode: string; }) => Promise<void>;
}

export type CourseEditStore = ContextStore & CourseInfoStore & CourseUnitsStore & AssignmentsStore & CourseDataStore;

export const createCourseEditStore = (initialRole: UserRole) => {
  return create<CourseEditStore>((set, get) => ({
    role: initialRole,
    courseInfo: {...DEFAULT_COURSE_INFO},
    activeUnitIndex: null,
    assignmentFiles: [],
    
    updateCourseInfo: (updates) => {
      const {courseInfo} = get();
      set({courseInfo: {...courseInfo, ...updates}})
    },
    
    setActiveUnitIndex: (activeUnitIndex) => {
      const {courseInfo} = get();
      if (activeUnitIndex !== null && (activeUnitIndex < 0 || activeUnitIndex > courseInfo.courseUnits.length)) {
        set({activeUnitIndex: null});
        return;
      }
      set({activeUnitIndex});
    },
    
    createCourseUnit: async () => {
      const {courseInfo} = get();
      
      const nextIndex = courseInfo.courseUnits.length;
      const newUnit: CourseUnit = {
        ...DEFAULT_COURSE_UNIT,
        index: nextIndex,
        id: v4()
      };
      
      await courseUnitService.createCourseUnit({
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
      const {courseInfo} = get();
      if (unitIndex < 0 || unitIndex >= courseInfo.courseUnits.length) return;
      
      const newUnit: CourseUnit = {
        ...courseInfo.courseUnits[unitIndex],
        ...updates
      };
      
      await courseUnitService.updateCourseUnit({
        courseCode: courseInfo.courseCode,
        courseUnitId: newUnit.id
      }, newUnit);
      
      const newCourseInfo: CourseInfo = {...courseInfo};
      newCourseInfo.courseUnits[unitIndex] = newUnit;
      set({courseInfo: newCourseInfo});
    },
    
    deleteCourseUnit: async (unitIndex) => {
      const {courseInfo} = get();
      if (unitIndex < 0 || unitIndex >= courseInfo.courseUnits.length) return;
      
      const idForRemoval = courseInfo.courseUnits[unitIndex].id;
      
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
    
    createAssignment: async () => {
      const {courseInfo, activeUnitIndex, role} = get();
      if (activeUnitIndex === null) return;
      
      const newAssignment: Omit<AssignmentThumbnail, 'roleSpecificInfo'> = {
        ...DEFAULT_ASSIGNMENT_THUMBNAIL,
        id: v4(),
        index: courseInfo.courseUnits[activeUnitIndex].assignments.length,
      };
      
      await assignmentService.createAssignment({
        courseCode: courseInfo.courseCode,
        courseUnitId: courseInfo.courseUnits[activeUnitIndex].id
      }, newAssignment);
      
      const newCourseInfo: CourseInfo = {...courseInfo};
      const roleSpecific: EitherOr<TeacherAssignmentThumbnail, StudentAssignmentThumbnail> =
        role === "teacher" ? {
          totalStudentsCount: 0,
          submittedCount: 0,
          gradedCount: 0,
          averageGrade: null,
        } : {
          submissionsCount: 0,
          grade: null,
        };
      newCourseInfo.courseUnits[activeUnitIndex].assignments.push({...newAssignment, roleSpecificInfo: roleSpecific});
      
      set({courseInfo: newCourseInfo});
    },
    
    updateAssignment: async (assignmentIndex, updates) => {
      const {courseInfo, activeUnitIndex} = get();
      if (activeUnitIndex === null) return;
      
      const newAssignment: AssignmentThumbnail = {
        ...courseInfo.courseUnits[activeUnitIndex].assignments[assignmentIndex],
        ...updates,
      }
      
      await assignmentService.updateAssignmentThumbnail({
        courseCode: courseInfo.courseCode,
        courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
        assignmentId: newAssignment.id,
      }, newAssignment);
      
      const newCourseInfo: CourseInfo = {...courseInfo};
      newCourseInfo.courseUnits[activeUnitIndex].assignments[assignmentIndex] = newAssignment;
      
      set({courseInfo: newCourseInfo});
    },
    
    deleteAssignment: async (assignmentIndex) => {
      const {courseInfo, activeUnitIndex} = get();
      if (activeUnitIndex === null || assignmentIndex < 0 || assignmentIndex > courseInfo.courseUnits[assignmentIndex].assignments.length) return;
      
      await assignmentService.deleteAssignment({
        courseCode: courseInfo.courseCode,
        courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
        assignmentId: courseInfo.courseUnits[activeUnitIndex].assignments[assignmentIndex].id,
      });
      
      const newAssignments = courseInfo.courseUnits[activeUnitIndex].assignments.splice(assignmentIndex, 1);
      for (let i = assignmentIndex; i < newAssignments.length; i++) {
        const a = newAssignments[i];
        a.index--;
        await assignmentService.updateAssignmentThumbnail({
          courseCode: courseInfo.courseCode,
          courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
          assignmentId: a.id,
        }, a);
      }
      const newCourseInfo: CourseInfo = {...courseInfo};
      newCourseInfo.courseUnits[activeUnitIndex].assignments = newAssignments;
      
      set({courseInfo: newCourseInfo});
    },
    
    loadCourseInfo: async ({courseCode}) => {
      const courseInfo = await courseService.getCourseDetail({courseCode});
      console.log(courseInfo);
      set({courseInfo});
    },
  }));
};

export type CourseEditStoreHook = ReturnType<typeof createCourseEditStore>;