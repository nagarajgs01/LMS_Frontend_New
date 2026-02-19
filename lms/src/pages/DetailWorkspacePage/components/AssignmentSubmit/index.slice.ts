import {LoadableStore} from "@/types/stores";
import {StateCreator} from "zustand";
import {AssignmentSubmissionStore} from "@/pages/DetailWorkspacePage/stores/useAssignmentSubmitStore";
import {AssignmentEntity} from "@/pages/DetailWorkspacePage/config";
import {AssignmentForSubmissionResponse} from "@/apis";

export interface AssignmentSubmissionSlice extends LoadableStore<AssignmentForSubmissionResponse> {
  assignment: AssignmentEntity,
}

export const createAssignmentSubmitSlice: StateCreator<
  AssignmentSubmissionStore,
  [["zustand/immer", never]],
  [],
  AssignmentSubmissionSlice
> = (set, get) => ({
  loadRoot: (data) => {
    const { load, addRelations, clearAll } = get();
    clearAll();
  
    const normalizedAssignment = {
      ...data.assignment,
      createdAt: new Date(data.assignment.createdAt),
      updatedAt: new Date(data.assignment.updatedAt),
      dueTime: new Date(data.assignment.dueTime),
    };
  
    load("assignments", normalizedAssignment);
  
    const fileIds: number[] = [];
  
    for (const file of data.assignment.attachments) {
      load("files", {
        ...file,
        filename: file.fileName, 
        createdAt: new Date(file.createdAt),
        updatedAt: new Date(file.updatedAt),
      });
      fileIds.push(file.id);
    }
    
  
    addRelations("assignmentFiles", data.assignment.id, fileIds);
  
    if (data.submission !== null && data.submission !== undefined) {
      const normalizedSubmission = {
        ...data.submission,
        createdAt: new Date(data.submission.createdAt),
        updatedAt: new Date(data.submission.updatedAt),
        studentName: "",
      };
  
      load("submissions", normalizedSubmission);
      addRelations("assignmentSubmissions", data.assignment.id, [
        data.submission.id,
      ]);
  
      const submissionFileIds: number[] = [];
  
      for (const file of data.submission.files) {
        load("files", {
          ...file,
          filename: file.fileName,
          createdAt: new Date(file.createdAt),
          updatedAt: new Date(file.updatedAt),
        });
        submissionFileIds.push(file.id);
      }      
  
      addRelations("submissionFiles", data.submission.id, submissionFileIds);
  
      if (data.review !== null && data.review !== undefined) {
        load("reviews", {
          ...data.review,
          createdAt: new Date(data.review.createdAt),
          updatedAt: new Date(data.review.updatedAt),
        });
        addRelations("submissionReviews", data.submission.id, [
          data.review.id,
        ]);
      }
    }
  
    set((state) => {
      state.assignment = normalizedAssignment;
    });
  },  
  assignment: {
    title: "",
    description: "",
    type: "",
    dueTime: new Date(),
    settings: {
      allowLateSubmission: false,
      allowedResubmissionCount: 0
    },
    id: -1,
    createdAt: new Date(),
    updatedAt: new Date()
  }
});