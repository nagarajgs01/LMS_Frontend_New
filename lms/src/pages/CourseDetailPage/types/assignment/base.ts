import {FileInfo} from '../file';

export interface AssignmentBase {
  id: string;
  title: string;
  description: string;
  type: string;
  dueTime: string;
  attachments: FileInfo[];
  updatedAt: string;
  settings: AssignmentSettings;
}

export interface AssignmentSettings {
  allowLateSubmission: boolean;
  allowedResubmissionCount: number;
}