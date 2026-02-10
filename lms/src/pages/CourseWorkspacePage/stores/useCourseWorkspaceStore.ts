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

type WorkspacePersistenceSlice = {
  persistWorkspaceChanges: (courseId: number) => Promise<void>;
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
  WorkspacePersistenceSlice &
  AssignmentDeleteDraftSlice;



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

      persistWorkspaceChanges: async (courseId: number) => {
        const {
          __meta,
          entities,
          markAsClean,
          commitStagedAssignmentDeletes,
        } = get() as any;

        await commitStagedAssignmentDeletes(courseId);

        const dirtyKeys = Array.from(__meta.dirty) as string[];

        for (const dirtyKey of dirtyKeys) {
          const [entityType, id] = dirtyKey.split(":");
          const entityId = Number(id);

          switch (entityType) {
            case "courses": {
              const course = entities.courses.byId[entityId];

              await courseApiService.updateCourse(entityId, {
                name: course.name,
                description: course.description,
                school: course.school,
                semester: course.semester,
              });

              markAsClean("courses", entityId);
              break;
            }

            case "courseUnits": {
              const unit = entities.courseUnits.byId[entityId];

              await courseApiService.editCourseUnit(courseId, entityId, {
                title: unit.title,
                description: unit.description,
              });

              markAsClean("courseUnits", entityId);
              break;
            }

            case "assignments": {
              const assignment = entities.assignments.byId[entityId];

              await assignmentApiService.editAssignment(entityId, {
                title: assignment.title,
                description: assignment.description,
                type: assignment.type,
                dueTime: assignment.dueTime,
                settings: assignment.settings,
              });

              markAsClean("assignments", entityId);
              break;
            }
          }
        }
      },
    })));




};

export const useCourseWorkspaceStore = createCourseWorkspaceStore();

