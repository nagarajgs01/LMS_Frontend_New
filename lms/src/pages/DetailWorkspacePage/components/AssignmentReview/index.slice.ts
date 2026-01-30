import {LoadableStore} from "@/types/stores";
import {AssignmentEntity} from "@/pages/DetailWorkspacePage/config";
import {StateCreator} from "zustand";
import {AssignmentReviewStore} from "@/pages/DetailWorkspacePage/stores/useAssignmentReviewStore";
import {AssignmentForReviewResponse} from "@/apis";

export interface AssignmentReviewSlice extends LoadableStore<AssignmentForReviewResponse> {
  assignment: AssignmentEntity,
}

export const createAssignmentReviewSlice: StateCreator<
  AssignmentReviewStore,
  [["zustand/immer", never]],
  [],
  AssignmentReviewSlice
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
    
    const studentIds = Array<string>();
    for (const student of data.studentStates) {
      const stu = create("students", {studentName: student.studentName});
      studentIds.push(stu.id);
      
      if (student.submission !== null) {
        const sub = create("submissions", {...student.submission});
        addRelations("studentSubmissions", stu.id, [sub.id]);
        
        const submissionFileIds: string[] = [];
        for (const file of student.submission.submissionFiles) {
          const f = create("files", {...file});
          submissionFileIds.push(f.id);
        }
        addRelations("submissionFiles", sub.id, submissionFileIds);
        
        if (student.review !== null) {
          const r = create("reviews", {...student.review});
          addRelations("submissionReviews", sub.id, [r.id]);
        }
      }
    }
    
    addRelations("assignmentStudents", a.id, studentIds);
    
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
    id: "",
    createdAt: new Date(),
    updatedAt: new Date()
  },
});