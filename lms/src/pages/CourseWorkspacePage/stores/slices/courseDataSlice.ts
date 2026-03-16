import { StateCreator } from "zustand";
import { CourseWorkspaceStore } from "../useCourseWorkspaceStore";
import { CourseEntity } from "@/pages/DetailWorkspacePage/config";
import { CourseDetailDTO } from "@/apis";

export interface CourseDataSlice {
  loadCourseInfo: (courseInfo: CourseDetailDTO) => void;
  course: CourseEntity;
  updateCourse: (data: Partial<Omit<CourseEntity, 'id' | 'createdAt' | 'updatedAt'>>) => void;

  beginEdit: () => void;
  cancelEdit: () => void;
  commitEdit: () => void;

  commitUnitDraft: (
    unitId: number,
    data: { title: string; description: string }
  ) => void;

  _editSnapshot?: {
    course: CourseEntity;
    courseUnits: any[];
  };
}

export const createCourseDataSlice: StateCreator<
  CourseWorkspaceStore,
  [["zustand/immer", never]],
  [],
  CourseDataSlice
> = (set, get) => ({
  _editSnapshot: undefined,

  beginEdit: () => {
    const course = get().course;
    const courseUnits = get().getAll("courseUnits");

    set((state) => {
      state._editSnapshot = {
        course: structuredClone(course),
        courseUnits: structuredClone(courseUnits),
      };
    });
  },

  cancelEdit: () => {
    const snapshot = get()._editSnapshot;
    if (!snapshot) return;

    const { load, addRelations, clearCourseFiles, clearStagedFileDeletes } = get();

    set((state) => {
      state.course = snapshot.course;
    });

    const unitIds: number[] = [];
    snapshot.courseUnits.forEach((unit) => {
      load("courseUnits", unit);
      unitIds.push(unit.id);
    });

    addRelations(
      "courseCourseUnits",
      snapshot.course.id,
      unitIds
    );

    clearCourseFiles();
    clearStagedFileDeletes();

    set((state) => {
      state._editSnapshot = undefined;
    });
  },
  

  commitEdit: () => {
    set((state) => {
      state._editSnapshot = undefined;
    });
  },

  updateCourse: (data) => {
    const { course, update } = get();
    update("courses", course.id, data);
    set((state) => {
      Object.assign(state.course, data);
    });
  },

  commitUnitDraft: (unitId, data) => {
    console.log("commitUnitDraft CALLED", unitId, data);
    get().update("courseUnits", unitId, data);

    console.log(
      "DIRTY AFTER UNIT EDIT:",
      Array.from(get().__meta.dirty)
    );
  },

  loadCourseInfo: (courseInfo) => {
    const { load, addRelations } = get();

    load("courses", { ...courseInfo.courseInfo });

    const unitIds: number[] = [];
    for (const unit of courseInfo.courseUnits) {
      load("courseUnits", { ...unit });
      unitIds.push(unit.id);
    }

    addRelations("courseCourseUnits", courseInfo.courseInfo.id, unitIds);

    for (const assignment of courseInfo.assignments) {
      load("assignments", {
        id: assignment.id,
        courseUnitId: assignment.courseUnitId,
        title: assignment.title,
        type: assignment.type,
    
        description: "",
    
        isGroup: Number(assignment.isGroup ?? 0),
    
        settings: assignment.settings ?? {
          allowLateSubmission: false,
          allowedResubmissionCount: 0,
        },
    
        gradePublish: Number(assignment.gradePublish ?? 0),
        submissionNumber: Number(assignment.submissionNumber ?? 0),
        submissionRequired: Number(assignment.submissionRequired ?? 0),
        dueTime: new Date(assignment.dueTime),
        createdAt: new Date(assignment.createdAt),
        updatedAt: new Date(assignment.updatedAt),
      });
    
      addRelations("courseUnitAssignments", assignment.courseUnitId, [
        assignment.id,
      ]);
    }           
    
    const courseFileViews = (courseInfo.courseFiles || []).map((f) => ({
      id: f.id,
      filename: f.fileName,
      mimeType: f.mimeType,
      fileSize: f.fileSize,
      updatedAt: new Date(f.updatedAt),
      filePath: f.filePath,
    }));

    get().setCourseFiles(courseFileViews);

    set((state) => {
      state.course = { ...courseInfo.courseInfo };
      state._editSnapshot = undefined;
    });
  },

  course: {
    courseCode: "",
    name: "",
    description: "",
    school: "",
    semester: "",
    teacherName: "",
    teacherPhone: "",
    teacherEmail: "",
    id: -1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
});
