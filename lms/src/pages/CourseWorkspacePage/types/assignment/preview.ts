export interface AssignmentPreview {
  id: number;
  index: number;
  title: string;
  type: string;
  dueTime: string;

  gradePublish: number;
  submissionNumber: number;

  settings: {
    allowLateSubmission: boolean;
    allowedResubmissionCount: number;
  };
}
