import {create} from 'zustand';
import {hydrateCourseFromBundle} from '../utils/courseHydrationUtils';
import {extractCourseCode} from '../utils/courseValidationUtils';
import {
  handleContentAdd,
  handleCourseAdd,
  handleCourseContentUpload,
  handleCourseDetailsContentUpload,
  handleCourseEdit,
  handleInstructorAdd
} from '@/sections/course/add-content/course_CRUD_utils.jsx';
import {handleAssignmentsPerWeekAdd} from "@/sections/course/add-content/assignment/assignment_CRUD_utils";
import {Assignment, AssignmentFile, CourseInfo, CourseUnit} from "@/pages/CourseEditPage/types";
import {DEFAULT_COURSE_INFO, DEFAULT_COURSE_UNIT} from "@/pages/CourseEditPage/constants";

interface CourseUnitsStore {
  courseInfo: CourseInfo;
  setCourseInfo: (courseInfo: Partial<CourseInfo>) => void;
  
  courseUnits: CourseUnit[];
  activeUnitIndex: number | null;
  setActiveUnitIndex: (index: number | null) => void;
  
  addUnit: (unit?: Partial<CourseUnit>) => void;
  updateUnit: (unitIndex: number, updates: Partial<CourseUnit>) => void;
  removeUnit: (unitIndex: number) => void;
  
  updateUnitContent: (unitIndex: number, content: string) => void;
  
  updateAssignment: (unitIndex: number, assignmentIndex: number, assignment: Partial<Assignment>) => void;
  addAssignment: (unitIndex: number, assignment: Assignment) => void;
  removeAssignment: (unitIndex: number, assignmentIndex: number) => void;
  
  assignmentFiles: AssignmentFile[];
  
  hydrateFromBundle: (params: { courseId: string; user: any; t: any }) => Promise<void>;
  handleCreateCourse: (user: any, navigate: any) => Promise<void>;
  handleUpdateCourse: (courseId: string, user: any, navigate: any) => Promise<void>;
}

export const useCourseUnitsStore = create<CourseUnitsStore>((set, get) => ({
  courseInfo: {...DEFAULT_COURSE_INFO},
  assignmentFiles: [],
  courseUnits: [{...DEFAULT_COURSE_UNIT}],
  activeUnitIndex: null,
  initialCourseInfoContents: [],
  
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
  
  updateAssignment: (unitIndex, assignmentIndex, assignment) => {
    const {courseUnits} = get();
    
    if (unitIndex < 0 || unitIndex >= courseUnits.length) return;
    
    const newUnits = [...courseUnits];
    const unit = newUnits[unitIndex];
    
    if (assignmentIndex >= 0 && assignmentIndex < unit.assignments.length) {
      unit.assignments[assignmentIndex] = {
        ...unit.assignments[assignmentIndex],
        ...assignment
      };
    } else {
      unit.assignments.push(assignment as Assignment);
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
  
  removeAssignment: (unitIndex, assignmentIndex) => {
    const {courseUnits} = get();
    
    if (unitIndex < 0 || unitIndex >= courseUnits.length) return;
    
    const newUnits = [...courseUnits];
    const unit = newUnits[unitIndex];
    
    if (assignmentIndex >= 0 && assignmentIndex < unit.assignments.length) {
      unit.assignments.splice(assignmentIndex, 1);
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
  
  handleCreateCourse: async (user, navigate) => {
    const {courseInfo, courseUnits} = get();
    const courseCode = extractCourseCode(courseInfo.name) || courseInfo.courseCode;
    const courseInfoWithCode = {...courseInfo, courseCode};
    
    const response = await handleCourseAdd(courseInfoWithCode, user.accessToken);
    const newCourseId = response.data.data.courseId;
    
    await handleInstructorAdd(newCourseId, user.id, user.accessToken);
    await handleCourseContentUpload(newCourseId, courseInfo.contents, user.id, user.accessToken);
    
    for (let i = 0; i < courseUnits.length; i++) {
      const {name, title, description, contents} = courseUnits[i];
      
      const contentRes = await handleContentAdd(newCourseId, description, name, title, i, user.accessToken);
      const courseContentId = contentRes.data.data.courseContentId;
      await handleCourseDetailsContentUpload(newCourseId, courseContentId, contents, user.id, user.accessToken);
      await handleAssignmentsPerWeekAdd(newCourseId, courseContentId, courseUnits[i].assignments ?? [], user.id, user.accessToken);
    }
    
    navigate(`/course/${newCourseId}`);
  },
  
  handleUpdateCourse: async (courseId, user, navigate) => {
    const {courseInfo} = get();
    const courseCode = extractCourseCode(courseInfo.name) || courseInfo.courseCode;
    const courseInfoWithCode = {...courseInfo, courseCode};
    
    await handleCourseEdit(courseId, courseInfoWithCode, user.accessToken);
    
    // const hasCourseInfoChanged = JSON.stringify(initialCourseInfoContents) !== JSON.stringify(courseInfo.contents);
    // if (hasCourseInfoChanged) {
    //   await handleCourseInfoContentDelete(initialCourseInfoContents, user.accessToken);
    //   await handleCourseContentUpload(courseId, courseInfo.contents, user.id, user.accessToken);
    // }
    
    navigate(`/course/${courseId}`);
  }
}));