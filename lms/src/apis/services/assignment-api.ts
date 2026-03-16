import {
  ApiResponse,
  AssignmentForEditResponse,
  AssignmentForReviewResponse,
  AssignmentForSubmissionResponse,
  AssignmentSubmissionRequest,
  CreateSubmissionReviewRequest,
  EditAssignmentRequest,
  UpdateSubmissionReviewRequest,
  V2ApiClient,
  FileResponse,
} from "@/apis";

import { V2ApiClient8083 } from "@/apis/v2-api-client-8083";

export type GroupGradeUpdateRequest = {
  id: number;
  assignmentId: number;
  grade: number;
  comment: string;

  studentId?: number;
  graderId?: number;
  date?: string;
  status?: string;
  lateTime?: string;
  groupId?: number;
  late?: boolean;
  final?: boolean;
};

export type GroupSubmissionRequest = {
  id?: number;
  assignmentId: number;
  studentId?: number;
  graderId?: number;
  date?: string;
  status?: string;
  grade?: number;
  comment?: string;
  lateTime?: string;
  groupId?: number;
  late?: boolean;
  final?: boolean;

  submissionContent?: string;
};

export class AssignmentApiService {
  private apiClient = V2ApiClient;

  constructor(apiClient?: typeof V2ApiClient) {
    if (apiClient) this.apiClient = apiClient;
  }

  async getAssignmentForEdit(assignmentId: number): Promise<ApiResponse<AssignmentForEditResponse>> {
    return this.apiClient.get<AssignmentForEditResponse>(`/v2/assignments/${assignmentId}/edit`);
  }

  async createAssignment(
    courseId: number,
    courseUnitId: number,
    request: { title: string; type: string; dueTime: Date }
  ): Promise<ApiResponse<number>> {
    return V2ApiClient8083.post<number>(
      `/v2/courses/${courseId}/units/${courseUnitId}/assignments/new`,
      request
    );
  }

  async editAssignment(assignmentId: number, request: EditAssignmentRequest): Promise<ApiResponse<boolean>> {
    return this.apiClient.post<boolean>(`/v2/assignments/${assignmentId}/edit`, request);
  }

  async deleteAssignment(
    courseId: number,
    courseUnitId: number,
    assignmentId: number
  ): Promise<ApiResponse<boolean>> {
    return this.apiClient.post<boolean>(
      `/v2/courses/${courseId}/units/${courseUnitId}/assignments/${assignmentId}/delete`
    );
  }

  async uploadAssignmentAttachment(
    assignmentId: number,
    file: File,
    fieldName = "attachment"
  ): Promise<ApiResponse<number>> {
    const formData = new FormData();
    formData.append(fieldName, file);

    return V2ApiClient8083.post<number>(
      `/v2/assignments/${assignmentId}/edit/attachments`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
  }

  async deleteAssignmentAttachment(assignmentId: number, attachmentId: number): Promise<ApiResponse<boolean>> {
    return V2ApiClient8083.post<boolean>(
      `/v2/assignments/${assignmentId}/edit/attachments/${attachmentId}/delete`
    );
  }

  async getAssignmentForSubmission(assignmentId: number): Promise<ApiResponse<AssignmentForSubmissionResponse>> {
    return this.apiClient.get<AssignmentForSubmissionResponse>(`/v2/assignments/${assignmentId}/submission`);
  }

  async submitAssignment(assignmentId: number, request: AssignmentSubmissionRequest): Promise<ApiResponse<boolean>> {
    return this.apiClient.post<boolean>(`/v2/assignments/${assignmentId}/submission`, request);
  }

  async resubmitAssignment(
    assignmentId: number,
    submissionId: number,
    request: AssignmentSubmissionRequest
  ): Promise<ApiResponse<boolean>> {
    return this.apiClient.post<boolean>(`/v2/assignments/${assignmentId}/submissions/${submissionId}`, request);
  }

  async uploadAssignmentSubmissionFile(
    assignmentId: number,
    submissionId: number,
    file: File,
    fieldName = "file"
  ): Promise<ApiResponse<number>> {
    const formData = new FormData();
    formData.append(fieldName, file);

    return this.apiClient.post<number>(
      `/v2/assignments/${assignmentId}/submissions/${submissionId}/files`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
  }

  async deleteAssignmentSubmissionFile(
    assignmentId: number,
    submissionId: number,
    fileId: number
  ): Promise<ApiResponse<boolean>> {
    return this.apiClient.post<boolean>(
      `/v2/assignments/${assignmentId}/submissions/${submissionId}/files/${fileId}/delete`
    );
  }

  async getAssignmentForReview(
    courseId: number,
    assignmentId: number
  ): Promise<ApiResponse<AssignmentForReviewResponse>> {
    return V2ApiClient8083.get<AssignmentForReviewResponse>(
      `/v2/assignments/${courseId}/${assignmentId}/review`
    );
  }

  async createSubmissionReview(
    assignmentId: number,
    submissionId: number,
    request: CreateSubmissionReviewRequest
  ): Promise<ApiResponse<number>> {
    return this.apiClient.post<number>(
      `/v2/assignments/${assignmentId}/submissions/${submissionId}/review`,
      request
    );
  }

  async updateSubmissionReview(
    assignmentId: number,
    submissionId: number,
    request: Record<number, UpdateSubmissionReviewRequest>
  ): Promise<ApiResponse<boolean>> {
    return this.apiClient.post<boolean>(
      `/v2/assignments/${assignmentId}/submission/${submissionId}/reviews/updates`,
      request
    );
  }

  async selectStudentsByCourseId(
    courseId: number
  ): Promise<ApiResponse<{ code: string; msg: string; data: any[] }>> {
    return this.apiClient.get<{ code: string; msg: string; data: any[] }>(`/learn/selectByCourseId/${courseId}`);
  }

  getAssignmentFileDownloadUrl(fileId: number): string {
    const baseURL = (V2ApiClient8083 as any)?.getClient?.()?.defaults?.baseURL || "";
    return `${baseURL}/v2/assignments/download/assignmentFile?fileId=${encodeURIComponent(String(fileId))}`;
  }

  async downloadAssignmentFileBlob(fileId: number): Promise<Blob> {
    const client = (V2ApiClient8083 as any)?.getClient?.();
    if (!client) throw new Error("V2ApiClient.getClient() not available");

    const res = await client.get(`/v2/assignments/download/assignmentFile`, {
      params: { fileId },
      responseType: "blob",
    });

    return res.data as Blob;
  }

  async setGradePublish(
    assignmentId: number,
    gradePublish: 0 | 1
  ): Promise<ApiResponse<boolean>> {
    return V2ApiClient8083.post<boolean>(`/v2/assignments/${assignmentId}/edit`, {
      gradePublish,
    });
  }

  async updateGroupGrade(request: GroupGradeUpdateRequest): Promise<ApiResponse<any>> {
    const client = (V2ApiClient as any)?.getClient?.();
    if (!client) throw new Error("V2ApiClient.getClient() not available");

    const res = await client.post(`/assignmentSubmission/updateGroupGrade`, request);
    return res.data as ApiResponse<any>;
  }

  async addAsGroup(request: GroupSubmissionRequest): Promise<ApiResponse<any>> {
    const client = (V2ApiClient as any)?.getClient?.();
    if (!client) throw new Error("V2ApiClient.getClient() not available");

    const res = await client.post(`/assignmentSubmission/addAsGroup`, request);
    return res.data as ApiResponse<any>;
  }

  async selectGroupFinalByUser(params: Record<string, any> = {}): Promise<ApiResponse<any>> {
    const client = (V2ApiClient as any)?.getClient?.();
    if (!client) throw new Error("V2ApiClient.getClient() not available");

    const res = await client.get(`/assignmentSubmission/selectGroupFinalByUser`, { params });
    return res.data as ApiResponse<any>;
  }

  async selectFinalByUser(params: Record<string, any> = {}): Promise<ApiResponse<any>> {
    const client = (V2ApiClient as any)?.getClient?.();
    if (!client) throw new Error("V2ApiClient.getClient() not available");

    const res = await client.get(`/assignmentSubmission/selectFinalByUser`, { params });
    return res.data as ApiResponse<any>;
  }

  isGroupAssignmentFromReviewData(reviewData: any): boolean {
    return Boolean(reviewData?.assignment?.group);
  }
}



export const assignmentApiService = new AssignmentApiService();