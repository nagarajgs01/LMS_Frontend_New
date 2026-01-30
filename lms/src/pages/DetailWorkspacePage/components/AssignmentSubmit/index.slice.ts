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
    const {create, addRelations, clearAll} = get();
    clearAll();
    const a = create("assignments", {...data});
    
    const fileIds: string[] = [];
    for (const file of data.attachments) {
      const f = create("files", {...file});
      fileIds.push(f.id);
    }
    addRelations("assignmentFiles", a.id, fileIds);
    
    if (data.submission !== null) {
      const s = create("submissions", {...data.submission});
      addRelations("assignmentSubmissions", a.id, [s.id]);
      
      const submissionFileIds: string[] = [];
      for (const file of data.submission.submissionFiles) {
        const f = create("files", {...file});
        submissionFileIds.push(f.id);
      }
      addRelations("submissionFiles", s.id, submissionFileIds);
      
      if (data.review !== null) {
        const r = create("reviews", {...data.review});
        addRelations("submissionReviews", s.id, [r.id]);
      }
    }
    
    set(state => {
      state.assignment = {...a};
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