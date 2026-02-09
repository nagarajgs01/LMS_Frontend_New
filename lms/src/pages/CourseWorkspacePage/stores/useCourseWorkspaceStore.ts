import { create } from 'zustand';
import { ContextSlice, createContextSlice } from "./slices/contextSlice";
import { CourseDataSlice, createCourseDataSlice } from "./slices/courseDataSlice";
import { immer } from 'zustand/middleware/immer';
import { AggregateRootSlice, DataSliceConfig, RelationConfig } from "@/types/core/base";
import {
  AssignmentEntity,
  assignmentEntityConfig,
  CourseEntity,
  CourseUnitEntity,
  FileEntity,
  fileEntityConfig
} from "@/pages/DetailWorkspacePage/config";
import { AggregateRootGenerator } from "@/stores/core/AggregateRootGenerator";
import { assignmentApiService } from "@/apis/services/assignment-api";
import { courseApiService } from "@/apis/services/course-api";


const relationsConfig: RelationConfig[] = [{
  sourceEntity: 'courses',
  targetEntity: 'courseUnits',
  relationName: 'courseCourseUnits',
  type: 'oneToMany'
}, {
  sourceEntity: 'courseUnits',
  targetEntity: 'assignments',
  relationName: 'courseUnitAssignments',
  type: 'oneToMany'
}, {
  sourceEntity: 'assignments',
  targetEntity: 'files',
  relationName: 'assignmentFiles',
  type: 'oneToMany'
}];

type AssignmentDeleteDraftSlice = {
  stagedAssignmentDeletes: Map<number, number>;
  stageAssignmentDelete: (assignmentId: number, unitId: number) => void;
  clearStagedAssignmentDeletes: () => void;
  commitStagedAssignmentDeletes: (courseId: number) => Promise<void>;
};

type UnitDeleteDraftSlice = {
  stagedUnitDeletes: Set<number>;
  stageUnitDelete: (unitId: number) => void;
  clearStagedUnitDeletes: () => void;
  commitStagedUnitDeletes: (courseId: number) => Promise<void>;
};


type AggregateRoot = {
  courses: CourseEntity;
  courseUnits: CourseUnitEntity;
  assignments: AssignmentEntity;
  files: FileEntity;
};

const config: DataSliceConfig<AggregateRoot> = {
  entities: {
    courses: {},
    courseUnits: {},
    assignments: assignmentEntityConfig,
    files: fileEntityConfig,
  },
  relations: relationsConfig
};

export type CourseWorkspaceStore =
  AggregateRootSlice<AggregateRoot> &
  ContextSlice &
  CourseDataSlice &
  AssignmentDeleteDraftSlice &
  UnitDeleteDraftSlice;


export const createCourseWorkspaceStore = () => {
  return create<CourseWorkspaceStore>()(
    immer((set, get, api) => ({
      ...AggregateRootGenerator.createAggregateRoot(config)(set, get, api),
      ...createContextSlice(set, get, api),
      ...createCourseDataSlice(set, get, api),

      stagedAssignmentDeletes: new Map<number, number>(),

      stageAssignmentDelete: (assignmentId, unitId) =>
        set(state => {
          state.stagedAssignmentDeletes.set(assignmentId, unitId);
        }),      

      clearStagedAssignmentDeletes: () =>
        set(state => {
          state.stagedAssignmentDeletes.clear();
        }),

      commitStagedAssignmentDeletes: async (courseId: number) => {
        const {
          stagedAssignmentDeletes,
          removeRelations,
          delete: deleteEntity
        } = get();


        for (const [assignmentId, unitId] of stagedAssignmentDeletes) {
          await assignmentApiService.deleteAssignment(
            courseId,
            unitId,
            assignmentId
          );

          removeRelations("courseUnitAssignments", unitId, [assignmentId]);
          deleteEntity("assignments", assignmentId);
        }

        set(state => {
          state.stagedAssignmentDeletes.clear();
        });
      },

      stagedUnitDeletes: new Set<number>(),

      stageUnitDelete: (unitId) =>
        set(state => {
          state.stagedUnitDeletes.add(unitId);
        }),

      clearStagedUnitDeletes: () =>
        set(state => {
          state.stagedUnitDeletes.clear();
        }),

      commitStagedUnitDeletes: async (courseId: number) => {
        const {
          stagedUnitDeletes,
          stagedAssignmentDeletes,
          getRelated,
          removeRelations,
          delete: deleteEntity
        } = get();

        for (const unitId of stagedUnitDeletes) {
          await courseApiService.deleteCourseUnit(courseId, unitId);

          const assignments = getRelated("courseUnits", unitId, "courseUnitAssignments");
          assignments.forEach((a) => {
            stagedAssignmentDeletes.delete(a.id);
            deleteEntity("assignments", a.id);
          });

          removeRelations("courseCourseUnits", courseId, [unitId]);
          deleteEntity("courseUnits", unitId);
        }

        set(state => {
          state.stagedUnitDeletes.clear();
        });
      },

    })));




};

export const useCourseWorkspaceStore = createCourseWorkspaceStore();

