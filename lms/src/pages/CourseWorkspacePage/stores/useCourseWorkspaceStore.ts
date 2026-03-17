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
import { FileView } from "@/types/file";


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
  sourceEntity: 'courseUnits',
  targetEntity: 'files',
  relationName: 'courseUnitFiles',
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

type CourseFileSlice = {
  courseFiles: FileView[];
  setCourseFiles: (files: FileView[]) => void;
  newCourseFiles: File[];
  addCourseFile: (file: File) => void;
  removeCourseFile: (index: number) => void;
  clearCourseFiles: () => void;
};

type WorkspacePersistenceSlice = {
  isPersisting?: boolean;
  persistWorkspaceChanges: (courseId: number) => Promise<void>;
  stagedFileDeletes: Set<number>;
  stageFileDelete: (fileId: number) => void;
  clearStagedFileDeletes: () => void;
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
  UnitDeleteDraftSlice &
  CourseFileSlice &
  WorkspacePersistenceSlice;


export const createCourseWorkspaceStore = () => {
  return create<CourseWorkspaceStore>()(
    immer((set, get, api) => ({
      ...AggregateRootGenerator.createAggregateRoot(config)(set, get, api),
      ...createContextSlice(set, get, api),
      ...createCourseDataSlice(set, get, api),

      courseFiles: [] as FileView[],

      setCourseFiles: (files: FileView[]) =>
        set(state => {
          state.courseFiles = files;
        }),

      newCourseFiles: [] as File[],

      addCourseFile: (file: File) =>
        set(state => {
          state.newCourseFiles.push(file);
        }),

      removeCourseFile: (index: number) =>
        set(state => {
          state.newCourseFiles.splice(index, 1);
        }),

      clearCourseFiles: () =>
        set(state => {
          state.newCourseFiles = [];
        }),

      isPersisting: false,

      stagedFileDeletes: new Set<number>(),

      stageFileDelete: (fileId: number) =>
        set(state => {
          state.stagedFileDeletes.add(fileId);
        }),

      clearStagedFileDeletes: () =>
        set(state => {
          state.stagedFileDeletes.clear();
        }),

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

          const assignments = getRelated(
            "courseUnits",
            unitId,
            "courseUnitAssignments"
          );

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

      persistWorkspaceChanges: async (courseId: number) => {
        const {
          commitStagedAssignmentDeletes,
          commitStagedUnitDeletes,
          __meta,
          entities,
          markAsClean,
        } = get() as any;

        if ((get() as any).isPersisting) {
          throw new Error("persistWorkspaceChanges already running");
        }
        set((state: any) => { state.isPersisting = true; });

        try {
          await commitStagedAssignmentDeletes(courseId);
          await commitStagedUnitDeletes(courseId);

          const { stagedFileDeletes } = get();

          for (const fileId of stagedFileDeletes) {
            await courseApiService.deleteCourseUnitFile(fileId);
            get().delete("files", fileId);
          }

          set(state => {
            state.stagedFileDeletes.clear();
          });

          const dirtyKeys = Array.from((__meta && __meta.dirty) || []) as string[];

          for (const dirtyKey of dirtyKeys) {
            if (typeof dirtyKey !== "string" || !dirtyKey.includes(":")) continue;

            const [entityType, id] = dirtyKey.split(":");
            const entityId = id;

            const bucket = entities?.[entityType]?.byId;
            if (!bucket) {
              continue;
            }

            const entity = bucket[entityId];
            if (!entity) {


              try {
                markAsClean(entityType, entityId);
              } catch (err) {
              }
              continue;
            }

            try {
              switch (entityType) {
                case "courses": {
                  await courseApiService.updateCourse(entityId, {
                    name: entity.name,
                    description: entity.description,
                    school: entity.school,
                    semester: entity.semester,
                  });
                  markAsClean("courses", entityId);
                  break;
                }

                case "courseUnits": {
                  await courseApiService.editCourseUnit(courseId, entityId, {
                    title: entity.title,
                    description: entity.description,
                  });
                  markAsClean("courseUnits", entityId);
                  break;
                }

                case "assignments": {
                  await assignmentApiService.editAssignment(entityId, {
                    title: entity.title,
                    description: entity.description,
                    type: entity.type,
                    dueTime: entity.dueTime,
                    isGroup: entity.isGroup,
                    submissionRequired: entity.submissionRequired,
                    settings: {
                      allowLateSubmission: entity.settings.allowLateSubmission,
                      allowedResubmissionCount: entity.settings.allowedResubmissionCount,
                    },
                  });
                  markAsClean("assignments", entityId);
                  break;
                }

                case "files": {

                  const relation = get().__relations["courseUnits.courseUnitFiles"];
                  let relatedUnit: number | null = null;

                  if (relation) {
                    for (const unitId in relation) {
                      if (relation[unitId].includes(entityId)) {
                        relatedUnit = Number(unitId);
                        break;
                      }
                    }
                  }

                  if (entity._rawFile && relatedUnit) {

                    const response = await courseApiService.uploadCourseUnitFile(
                      relatedUnit,
                      entity._rawFile
                    );

                    // Replace the temp client entity with the real server entity
                    // to prevent duplication when files are re-fetched from server
                    const serverFileId = response?.data;
                    if (serverFileId != null && serverFileId !== entityId) {
                      (get() as any).delete("files", entityId);
                      (get() as any).load("files", {
                        id: serverFileId,
                        filename: entity.filename,
                        fileSize: entity.fileSize,
                        mimeType: entity.mimeType,
                        filePath: entity.filePath || "",
                        createdAt: entity.createdAt,
                        updatedAt: entity.updatedAt,
                      });
                      get().addRelations("courseUnitFiles", relatedUnit, [serverFileId]);
                    } else {
                      get().update("files", entityId, {
                        _rawFile: undefined
                      });
                      markAsClean("files", entityId);
                    }

                    break;
                  }

                  markAsClean("files", entityId);
                  break;
                }

                default:
                  break;
              }
            } catch (err) {


              console.error(`Failed to persist ${entityType}:${entityId}`, err);
              throw err;
            }
          }

          const { newCourseFiles } = get();
          for (const file of newCourseFiles) {
            await courseApiService.uploadCourseFile(courseId, file);
          }
          set(state => {
            state.newCourseFiles = [];
          });
        } finally {
          set((state: any) => { state.isPersisting = false; });
        }
      },

    })));




};

export const useCourseWorkspaceStore = createCourseWorkspaceStore();

