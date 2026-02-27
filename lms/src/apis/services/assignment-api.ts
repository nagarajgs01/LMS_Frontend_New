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

export class AssignmentApiService {
  private apiClient = V2ApiClient;


  constructor(apiClient?: typeof V2ApiClient) {
    if (apiClient) {
      this.apiClient = apiClient;
    }
  }


  async getAssignmentForEdit(
    assignmentId: number
  ): Promise<ApiResponse<AssignmentForEditResponse>> {
    return this.apiClient.get<AssignmentForEditResponse>(
      `/v2/assignments/${assignmentId}/edit`
    );
  }

  async createAssignment(
    courseId: number,
    courseUnitId: number,
    request: {
      title: string;
      type: string;
      dueTime: Date;
      description: string;
      isGroup: number;
      submissionRequired: number;
      settings: {
        allowLateSubmission: boolean;
        allowedResubmissionCount: number;
      };
    }
  ): Promise<ApiResponse<number>> {
    return V2ApiClient8083.post<number>(
      `/v2/courses/${courseId}/units/${courseUnitId}/assignments/new`,
      request
    );
  }

  async editAssignment(
    assignmentId: number,
    request: EditAssignmentRequest
  ): Promise<ApiResponse<boolean>> {
    return this.apiClient.post<boolean>(
      `/v2/assignments/${assignmentId}/edit`,
      request
    );
  }

  async deleteAssignment(
    courseId: number,
    courseUnitId: number,
    assignmentId: number
  ): Promise<ApiResponse<boolean>> {
    return V2ApiClient8083.delete<boolean>(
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

    console.log("Is FormData:", formData instanceof FormData);
    console.log("File object:", file);

    return V2ApiClient8083.post<number>(
      `/v2/assignments/${assignmentId}/edit/attachments`,
      formData
    );
  }


  async deleteAssignmentAttachment(
    assignmentId: number,
    attachmentId: number
  ): Promise<ApiResponse<boolean>> {
    return this.apiClient.post<boolean>(
      `/v2/assignments/${assignmentId}/edit/attachments/${attachmentId}/delete`
    );
  }

  async getAssignmentForSubmission(
    assignmentId: number
  ): Promise<ApiResponse<AssignmentForSubmissionResponse>> {
    return this.apiClient.get<AssignmentForSubmissionResponse>(
      `/v2/assignments/${assignmentId}/submission`
    );
  }

  async submitAssignment(
    assignmentId: number,
    request: { submissionContent: string }
  ): Promise<ApiResponse<boolean>> {
    return this.apiClient.post<boolean>(
      `/v2/assignments/${assignmentId}/submission`,
      request
    );
  }

  async resubmitAssignment(
    assignmentId: number,
    submissionId: number,
    request: { submissionContent: string }
  ): Promise<ApiResponse<boolean>> {
    return this.apiClient.post<boolean>(
      `/v2/assignments/${assignmentId}/submissions/${submissionId}`,
      request
    );
  }

  async uploadAssignmentSubmissionFile(
    assignmentId: number,
    submissionId: number,
    file: File,
    fieldName = 'attachment'
  ): Promise<ApiResponse<number>> {
    const formData = new FormData();
    formData.append(fieldName, file);

    return this.apiClient.post<number>(
      `/v2/assignments/${assignmentId}/submissions/${submissionId}/files`,
      formData,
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

  async getAssignmentSubmissionFiles(
    assignmentId: number,
    submissionId: number
  ): Promise<ApiResponse<FileResponse[]>> {
    return this.apiClient.get<FileResponse[]>(
      `/v2/assignments/${assignmentId}/submissions/${submissionId}/files`
    );
  }

  async getAssignmentForReview(
    assignmentId: number
  ): Promise<ApiResponse<AssignmentForReviewResponse>> {
    return this.apiClient.get<AssignmentForReviewResponse>(
      `/v2/assignments/${assignmentId}/review`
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
    return this.apiClient.get<{ code: string; msg: string; data: any[] }>(
      `/learn/selectByCourseId/${courseId}`
    );
  }


  async setGradePublish(
    assignmentId: number,
    gradePublish: 0 | 1
  ): Promise<ApiResponse<boolean>> {
    return this.apiClient.post<boolean>(`/v2/assignments/${assignmentId}/edit`, {
      gradePublish,
    });
  }


  getAssignmentFileDownloadUrl(fileId: number): string {
    const base = (this.apiClient as any)?.getClient?.()?.defaults?.baseURL ?? "";
    const url = `${base}/v2/assignments/download/assignmentFile?fileId=${encodeURIComponent(
      String(fileId)
    )}`;
    return url;
  }

  async downloadAssignmentFileBlob(fileId: number): Promise<Blob> {
    const client = (this.apiClient as any).getClient?.();
    if (!client) {
      throw new Error("V2ApiClient.getClient() not available");
    }

    const res = await client.get(
      `/v2/assignments/download/assignmentFile`,
      {
        params: { fileId },
        responseType: "blob",
      }
    );

    return res.data as Blob;
  }
}

export const assignmentApiService = new AssignmentApiService();
