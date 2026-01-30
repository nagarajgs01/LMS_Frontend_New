import { IAssignmentService } from '../endpoints';
import axios from 'axios';
import {
    AssignmentQuery,
    CreateAssignmentRequest,
    AssignmentForStudentResponse,
    AssignmentSubmissionRequest,
    AssignmentForEditResponse,
    AssignmentForReviewResponse,
    ReviewSubmissionRequest,
    UpdateAssignmentRequest,
    UpdateAssignmentThumbnailRequest,
} from '../types/assignment';

const API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;

const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';

export class AssignmentService implements IAssignmentService {
    async createAssignment(query: Omit<AssignmentQuery, 'assignmentId'>, assignment: CreateAssignmentRequest): Promise<void> {
        const payload = {
            allowedSubmissionTimes: 20,
            courseId: "",
            courseContentId: "",
            criteria: "",
            description: "",
            due: "",
            gradePublish: false,
            groupMode: "",
            groupSize: 1,
            start: "",
            title: "",
            userId: "",
            group: Boolean(),
            submissionRequired: Boolean()

        };
        const response = await axios.post(`${API_DOMAIN}/assignment/add`,
            payload,
            {
                headers: {
                    token: "",
                    'X-Timezone': getBrowserTimeZone(),
                },
            }
        );
    }

    async deleteAssignment(query: AssignmentQuery): Promise<void> {
        const response = await axios.delete(
            `${API_DOMAIN}/assignment/delete/${query.assignmentId}`,
            {
                headers: {
                    token: "",
                    'X-Timezone': getBrowserTimeZone(),
                },
            }
        );
    }

    async getAssignmentForStudent(query: AssignmentQuery): Promise<AssignmentForStudentResponse> {
        const response = await axios.get(`${API_DOMAIN}/assignmentSubmission/selectAll`,
            {
                params: {
                    assignmentId: query.assignmentId,
                    studentId: "query.studentId",
                },
                headers: {
                    token: "",
                    'X-Timezone': getBrowserTimeZone(),
                },
            }
        );

        return response.data;
    }

    async submitAssignment(query: AssignmentQuery, submission: AssignmentSubmissionRequest): Promise<void> {
        const payload = {
            assignmentId: query.assignmentId,
            studentId: "userId",
            date: submission.submittedAt,
            status: "submit",
            grade: 0,
            comment: "",
            studentComment: submission.submissionContent ?? "",  //need to define this yet
        };

        const response = await axios.post(`${API_DOMAIN}/assignmentSubmission/add`,
            payload,
            {
                headers: {
                    token: "",
                    'X-Timezone': getBrowserTimeZone(),
                },
            }
        );
    }

    async getAssignmentForEdit(query: AssignmentQuery): Promise<AssignmentForEditResponse> {

        const response = await axios.get(`${API_DOMAIN}/assignment/selectById/${query.assignmentId}`,
            {
                headers: {
                    token: "",
                    'X-Timezone': getBrowserTimeZone(),
                },
            }
        );

        return response.data;
    }

    async updateAssignmentThumbnail(query: AssignmentQuery, updates: UpdateAssignmentThumbnailRequest): Promise<void> {
        const payload = {
            id: query.assignmentId,
        };

        const response = await axios.put(`${API_DOMAIN}/assignment/update`,
            payload,
            {
                headers: {
                    token: "",
                    'X-Timezone': getBrowserTimeZone(),
                },
            }
        );
    }
    async updateAssignment(query: AssignmentQuery, updates: UpdateAssignmentRequest): Promise<void> {
        const payload = {
            id: query.assignmentId,
            criteria: "",
            title: "",
            description: "",
            due: "",
            start: "",
            gradePublish: false,
            group: false,
            submissionRequired: true,
        };

        const response = await axios.put(`${API_DOMAIN}/assignment/update`,
            payload,
            {
                headers: {
                    token: "",
                    'X-Timezone': getBrowserTimeZone(),
                },
            }
        );
    }
    async getAssignmentForReview(query: AssignmentQuery): Promise<AssignmentForReviewResponse> {
        const params = {
            assignmentId: query.assignmentId,
        };

        const response = await axios.get(
            `${API_DOMAIN}/assignmentSubmission/selectAll`,
            {
                params,
                headers: {
                    token: "",
                    'X-Timezone': getBrowserTimeZone(),
                },
            }
        );

        return response.data;
    }
    async reviewSubmission(query: AssignmentQuery & { studentId: string; }, review: ReviewSubmissionRequest): Promise<void> {

        const payload = {
            assignmentId: query.assignmentId,
            studentId: query.studentId,
            grade: 0,
            comment: "",
        };

        const response = await axios.put(`${API_DOMAIN}/assignmentSubmission/updateGrade`,
            payload,
            {
                headers: {
                    token: "",
                    'X-Timezone': getBrowserTimeZone(),
                },
            }
        );
    }

}