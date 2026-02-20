import { V2ApiClient8083 } from "@/apis/v2-api-client-8083";
import { ApiResponse } from "@/apis";
import { SubmissionEntity } from "@/pages/DetailWorkspacePage/config";

export const submissionApiService = {

    async getSubmission(
        assignmentId: number
    ): Promise<ApiResponse<SubmissionEntity>> {
        return await V2ApiClient8083.get<SubmissionEntity>(
            `/v2/assignments/${assignmentId}/submission`
        );
    },

    async createSubmission(
        assignmentId: number,
        submissionContent: string
    ): Promise<ApiResponse<boolean>> {
        return await V2ApiClient8083.post<boolean>(
            `/v2/assignments/${assignmentId}/submission`,
            { submissionContent }
        );
    },

    async resubmit(
        assignmentId: number,
        submissionId: number,
        submissionContent: string
    ): Promise<ApiResponse<boolean>> {
        return await V2ApiClient8083.post<boolean>(
            `/v2/assignments/${assignmentId}/submissions/${submissionId}`,
            { submissionContent }
        );
    },

    async createGroupSubmission(
        assignmentId: number,
        studentId: number
      ): Promise<number> {
      
        const now = new Date();
        const formattedDate =
          now.getFullYear() + "-" +
          String(now.getMonth() + 1).padStart(2, "0") + "-" +
          String(now.getDate()).padStart(2, "0") + " " +
          String(now.getHours()).padStart(2, "0") + ":" +
          String(now.getMinutes()).padStart(2, "0") + ":" +
          String(now.getSeconds()).padStart(2, "0");
      
        const payload = {
          assignmentId,
          studentId,
          date: formattedDate,
          status: "submit",
          grade: 0,
          comment: ""
        };
      
        const backend = await V2ApiClient8083.post<any>(
          `/assignmentSubmission/addAsGroup`,
          payload,
          {
            headers: {
              token: localStorage.getItem("accToken"),
              "X-Timezone": Intl.DateTimeFormat().resolvedOptions().timeZone
            }
          }
        );
      
        console.log("Backend raw response:", backend);
      
        if (!backend || backend.code !== 200) {
          throw new Error(backend?.data.msg || "Error creating group submission");
        }
      
        return backend.data?.submissionId;
      },          

    async uploadFiles(
        assignmentId: number,
        submissionId: number,
        files: File[]
    ): Promise<void> {

        for (const file of files) {
            const formData = new FormData();
            formData.append("file", file);

            await V2ApiClient8083.post(
                `/v2/assignments/${assignmentId}/submissions/${submissionId}/files`,
                formData
            );
        }
    }

};
