import { LoadableStore } from "@/types/stores";
import { AssignmentEntity } from "@/pages/DetailWorkspacePage/config";
import { StateCreator } from "zustand";
import { AssignmentEditStore } from "@/pages/DetailWorkspacePage/stores/useAssignmentEditStore";
import { AssignmentForEditResponse } from "@/apis";

export interface AssignmentEditSlice extends LoadableStore<AssignmentForEditResponse> {
  assignment: AssignmentEntity;

  newFiles: File[];
  deletedExistingFileIds: number[];

  addNewFile: (file: File) => void;
  removeNewFile: (index: number) => void;
  markExistingFileDeleted: (id: number) => void;

  clearFileChanges: () => void;

  updateRoot: (patch: Partial<AssignmentEntity>) => void;
}

export const createAssignmentEditSlice: StateCreator<
  AssignmentEditStore,
  [["zustand/immer", never]],
  [],
  AssignmentEditSlice
> = (set, get) => ({

  newFiles: [],
  deletedExistingFileIds: [],

  loadRoot: (data) => {
    const { load, addRelations, clearAll } = get();
    clearAll();

    const isNew = !data || data.id === -1;

    if (!isNew) {
      load("assignments", { ...data });

      const fileIds: number[] = [];

      for (const file of data.attachments || []) {
        load("files", { ...file });
        fileIds.push(file.id);
      }

      addRelations("assignmentFiles", data.id, fileIds);
    }

    set(state => {
      if (isNew) {
        state.assignment = { ...state.assignment };
      } else {
        state.assignment = {
          ...state.assignment,
          ...data,
          settings: {
            ...state.assignment.settings,
            ...data.settings,
          }
        };
      }

      state.newFiles = [];
      state.deletedExistingFileIds = [];
    });
  },

  updateRoot: (patch: Partial<AssignmentEntity>) => {
    set(state => {
      state.assignment = {
        ...state.assignment,
        ...patch,
        updatedAt: new Date(),
      };

      const entityName = 'assignments';
      const id = state.assignment.id;
      if (state.entities && state.entities[entityName] && id !== undefined && id !== null) {
        const existing = state.entities[entityName].byId[id];
        if (existing) {
          state.entities[entityName].byId[id] = {
            ...existing,
            ...patch,
            updatedAt: new Date(),
          } as any;
          state.__meta.dirty.add(`${entityName}:${id}`);
        }
      }
    });
  },

  addNewFile: (file) => {
    set(state => {
      state.newFiles.push(file);
    });
  },

  removeNewFile: (index) => {
    set(state => {
      state.newFiles.splice(index, 1);
    });
  },

  markExistingFileDeleted: (id) => {
    set(state => {
      if (!state.deletedExistingFileIds.includes(id)) {
        state.deletedExistingFileIds.push(id);
      }
    });
  },

  clearFileChanges: () => {
    set(state => {
      state.newFiles = [];
      state.deletedExistingFileIds = [];
    });
  },

  assignment: {
    title: "",
    description: "",
    type: "Homework",
    dueTime: (() => {
      const d = new Date();
      d.setHours(23, 59, 0, 0);
      return d;
    })(),
    isGroup: 0,
    submissionRequired: 1,
    settings: {
      allowLateSubmission: true,
      allowedResubmissionCount: 20
    },
    id: -1,
    createdAt: new Date(),
    updatedAt: new Date()
  }
});