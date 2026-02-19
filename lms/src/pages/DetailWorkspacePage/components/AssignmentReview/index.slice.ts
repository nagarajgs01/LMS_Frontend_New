import { LoadableStore } from "@/types/stores";
import { AssignmentEntity, StudentEntity } from "@/pages/DetailWorkspacePage/config";
import { StateCreator } from "zustand";
import { AssignmentReviewStore } from "@/pages/DetailWorkspacePage/stores/useAssignmentReviewStore";
import { AssignmentForReviewResponse, FileResponse, Review } from "@/apis";

export interface AssignmentReviewSlice extends LoadableStore<AssignmentForReviewResponse> {
  assignment: AssignmentEntity;
  loadedSubmissionFiles: Record<number, boolean>;
  markSubmissionFilesLoaded: (submissionId: number) => void;
}


export const createAssignmentReviewSlice: StateCreator<
  AssignmentReviewStore,
  [["zustand/immer", never]],
  [],
  AssignmentReviewSlice
> = (set, get) => ({
  loadRoot: (data: any) => {
    const { load, addRelations, clearAll } = get();
    clearAll();
    set((state) => {
      state.loadedSubmissionFiles = {};
    });


    const assignmentIdFromQuery = data.__assignmentId;

    const assignmentNormalized = {
      ...data.assignment,
      id: data.assignment?.id ?? assignmentIdFromQuery ?? data.assignment?.id,
    };

    load("assignments", assignmentNormalized);

    const assignmentAttachmentIds: number[] = [];
    for (const rawFile of data.files ?? []) {
      const file = rawFile as FileResponse & { fileName?: string; filename?: string };

      const normalized = {
        ...file,
        filename: file.filename ?? file.fileName ?? "",
      };

      load("files", normalized);

      if (normalized.entityType === "nw_assignment") {
        assignmentAttachmentIds.push(normalized.id);
      } else if (normalized.entityType === "nw_submission") {
        addRelations("submissionFiles", normalized.entityId, [normalized.id]);
      }
    }
    addRelations("assignmentFiles", assignmentNormalized.id, assignmentAttachmentIds);

    // submissions
    const submissionIds: number[] = [];
    for (const submission of data.submissions ?? []) {
      load("submissions", { ...submission });
      submissionIds.push(submission.id);
    }
    addRelations("assignmentSubmissions", assignmentNormalized.id, submissionIds);

    // reviews
    for (const review of data.reviews ?? []) {
      load("reviews", { ...review });
      addRelations("submissionReviews", (review as Review).submissionId, [review.id]);
    }

    // students
    const students: StudentEntity[] = (data.students ?? []) as StudentEntity[];
    const studentIds: number[] = [];

    for (const s of students) {
      load("students", {
        id: s.id,
        name: s.name,
        username: s.username,
        email: (s as any).email ?? null,
      } as StudentEntity);
      studentIds.push(s.id);
    }
    addRelations("assignmentStudents", assignmentNormalized.id, studentIds);

    set((state) => {
      state.assignment = { ...assignmentNormalized };
    });
  },

  assignment: {
    title: "",
    description: "",
    type: "",
    dueTime: new Date(),
    settings: {
      allowLateSubmission: false,
      allowedResubmissionCount: 0,
    },
    id: -1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },

  loadedSubmissionFiles: {},

  markSubmissionFilesLoaded: (submissionId: number) => {
    set((state) => {
      state.loadedSubmissionFiles[submissionId] = true;
    });
  },

});
