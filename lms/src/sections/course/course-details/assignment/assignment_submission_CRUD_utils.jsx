import axios from "axios";

const VITE_ASSIGNMENT_API_DOMAIN = import.meta.env.VITE_ASSIGNMENT_API_DOMAIN_NAME;
export const ASSIGNMENT_TYPES = [
  "Homework",
  "Lab Manual",
  "Team Project",
  "Others"
];

function formatDateForApi(date = new Date()) {
    const pad = (n) => String(n).padStart(2, "0");
  
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1); // months are 0-based
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());
  
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }


const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';

export const getContentsBySubmissionId = async (submissionId, token) => {
    try {
      const response = await axios.get(`${VITE_ASSIGNMENT_API_DOMAIN}/submissionContentItem/selectBySubmissionId/${submissionId}`, {
        headers: {
          'token': token,
          'X-Timezone': getBrowserTimeZone(),
        }
      });
      console.log("getContentsBySubmissionId response", response);
      if (response.data.code !== "200") {
        alert("Error fetching contents by submission id");
        return;
      }
      const responseData = response.data.data;
      return responseData;
    } catch (error) {
      console.error("Error fetching contents by submission id:", error);
    }
  }
  
  export const getAssignmentSubmission = async (assignmentId, userId, token) => {
    try {
      const response = await axios.get(`${VITE_ASSIGNMENT_API_DOMAIN}/assignmentSubmission/selectAll?assignmentId=${assignmentId}&userId=${userId}`, {
        headers: {
          'token': token,
          'X-Timezone': getBrowserTimeZone(),
        }
      });
      if (response.data.code !== "200") {
        alert("Error fetching assignment submission");
        return;
      }
      const responseData = response.data.data;
    //   console.log("responseData", responseData);
      return responseData;
    } catch (error) {
      console.error("Error fetching assignment submission:", error);
    }
  }

  // handle upload course details content
export const handleAssignmentSubmissionContentUpload = async (courseId, assignmentSubmissionId, contents, userId, token) => {
  contents.forEach(async (block, index) => {
    if (["image", "video", "file"].includes(block.type) || ASSIGNMENT_TYPES.includes(block.type))  {
      // file upload 
      const formData = new FormData();
      formData.append("file", block.content);
      formData.append("submissionId", assignmentSubmissionId);
      formData.append("category", block.type);
      formData.append("courseId", courseId);
      formData.append("userId", userId);
      // formData.append("isCourseInfo", 0);
      formData.append("analysis", 0);
      formData.append("orderIndex", index);

      try {
        const response = await axios.post(
          `${VITE_ASSIGNMENT_API_DOMAIN}/submissionContentItem/addWithFile`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              token: token,
            },
          }
        );
        console.log("🧾 response file", response);
        if (response.data.code !== "200") {
          alert("Error uploading file content");
          console.log("🧾 block", block);
          console.log("🧾 response", response);
          return;
        }
      } catch (error) {
        console.error("❌ Error uploading file content:", error);
      }
    } else {
      // text upload
      const payload = {
        submissionId: assignmentSubmissionId,
        type: block.type,
        content: block.content,
        uploadedBy: 10,
        orderIndex: index,
      };

      try {
        const response = await axios.post(
          `${VITE_ASSIGNMENT_API_DOMAIN}/submissionContentItem/add`,
          payload,
          {
            headers: {
              token: token,
            },
          }
        );
        console.log("🧾 response text", response);
        if (response.data.code !== "200") {
          alert("Error uploading text content");
          console.log("🧾 block", block);
          console.log("🧾 response", response);
          return;
        }
      } catch (error) {
        console.error("❌ Error uploading text content:", error);
      }
    }
  });
};

  export const deleteAssignmentSubmission = async (submissionId, token) => {
    try {
      console.log("deleteAssignmentSubmission", submissionId);
      const response = await axios.delete(`${VITE_ASSIGNMENT_API_DOMAIN}/assignmentSubmission/delete/${submissionId}`, {
        headers: {
          'token': token,
          'X-Timezone': getBrowserTimeZone(),
        }
      });
    //   console.log("delete response.data.data", response);
      if (response.data.code !== "200") {
        alert("Error deleting assignment submission");
        return;
      }
      return response.data.data;
    } catch (error) {
      console.error("Error deleting assignment submission:", error);
    }
  }

  export const addAssignmentSubmission = async (submission, userId, assignmentId, token) => {
    try {
    const payload = {
        assignmentId,         // shorthand for assignmentId: assignmentId
        studentId: userId,
        date: formatDateForApi(), // include if your API expects it
        status: "submit",
        grade: 0,
        comment: "",
        final: true,
    };
      const response = await axios.post(`${VITE_ASSIGNMENT_API_DOMAIN}/assignmentSubmission/add`, payload, {
        headers: {
          'token': token,
          'X-Timezone': getBrowserTimeZone(),
        }
      });
      console.log("add submission response.data.data", response);
      if (response.data.code !== "200") {
        alert("Error creating assignment submission");
        return;
      }
      return response.data.data;
    } catch (error) {
      console.error("Error creating assignment submission:", error);
    }
  }
  