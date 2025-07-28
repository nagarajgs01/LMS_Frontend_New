import axios from "axios";

const VITE_ASSIGNMENT_API_DOMAIN = import.meta.env.VITE_ASSIGNMENT_API_DOMAIN_NAME;
const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';
const formatToDateTimeString = (input) => {
    const date = new Date(input);
    const pad = (n) => String(n).padStart(2, '0');
  
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());
  
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  export const getAssignmentInfo = async (courseId, token) => {
    try {
        const response = await axios.get(`${VITE_ASSIGNMENT_API_DOMAIN}/assignment/selectByCourseId/${courseId}`, {
            headers: {
                'token': token,
                'X-Timezone': getBrowserTimeZone(),
            }
        });
        if (response.data.code !== "200") {
            alert("Error fetching assignment info");
            return;
        }
        const responseData = response.data.data;
        return responseData;
    } catch (error) {
        console.error("Error fetching assignment info:", error);
    }
  }

  export const getAssignmentContents = async (assignmentId, token) => {
    try {
        const response = await axios.get(`${VITE_ASSIGNMENT_API_DOMAIN}/assignmentContentItem/selectByAssignmentId/${assignmentId}`, {
            headers: {
                'token': token,
                'X-Timezone': getBrowserTimeZone(),
            }
        });
        if (response.data.code !== "200") {
            alert("Error fetching assignment contents");
            return;
        }
        const responseData = response.data.data;
        return responseData;
    } catch (error) {
        console.error("Error fetching assignment contents:", error);
    }
  }
  // get assignment list by course id
  export const getAssignmentListByCourseId = async (courseId, token) => {
    try {
        const response = await axios.get(`${VITE_ASSIGNMENT_API_DOMAIN}/assignment/selectByCourseId/${courseId}`, {
            headers: {
                'token': token,
                'X-Timezone': getBrowserTimeZone(),
            }
        });
        if (response.data.code !== "200") {
            alert("Error fetching assignment list");
            return;
        }
        const responseData = response.data.data;
        return responseData;
    } catch (error) {
  }
}

  export const handleAssignmentsPerWeekAdd = async (courseId, courseContentId, assignments, userId, token) => {
    
      for (const assignment of assignments) {
        console.log(assignment);
        const { dueTime, type, title, contents } = assignment;

        try {
        const due = formatToDateTimeString(dueTime);
        const start = formatToDateTimeString(new Date());

        const payload = {
            allowedSubmissionTimes: 3,
            averageGrade: 50,
            courseId,
            courseContentId,
            criteria: type,
            description: "",
            due,
            gradePublish: 3,
            groupMode: "",
            groupSize: 1,
            highestGrade: 100,
            lowestGrade: 80,
            start,
            submissionNum: 5,
            title,
            userId
        };

        const response = await axios.post(
            `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/add`,
            payload,
            {
            headers: {
                token,
                'X-Timezone': getBrowserTimeZone(),
            }
            }
        );

        if (response.data.code !== "200") {
            console.error("❌ Failed to add assignment:", title, response.data);
            continue; // 다음 assignment로 넘어감
        }
        const assignmentId = response.data.data.assignmentId;
        console.log(`✅ Added assignment: ${title}, ID: ${assignmentId}`);

        // assignment.contents 와 handleAssignmentContentUpload 호출
        await handleAssignmentContentUpload(courseId, assignmentId, contents, userId, token);

        } catch (err) {
        console.error(`❌ Error while processing assignment "${assignment.title}":`, err);
        }
    }
};

// handle upload course details content
export const handleAssignmentContentUpload = async (courseId, assignmentId, contents, userId, token) => {
    contents.forEach(async (block, index) => {
      if (["image", "video", "file"].includes(block.type)) {
        // file upload 
        const formData = new FormData();
        formData.append("file", block.content);
        formData.append("assignmentId", assignmentId);
        formData.append("category", block.type);
        formData.append("courseId", courseId);
        formData.append("userId", userId);
        // formData.append("isCourseInfo", 0);
        formData.append("analysis", 0);
        formData.append("orderIndex", index);
  
        try {
          const response = await axios.post(
            `${VITE_ASSIGNMENT_API_DOMAIN}/assignmentContentItem/addWithFile`,
            formData,
            {
              headers: {
                "Content-Type": "multipart/form-data",
                token: token,
              },
            }
          );
          if (response.data.code !== "200") {
            alert("Error uploading file content");
            console.log("🧾 block", block);
            console.log("🧾 response", response);
            return;
          }
          console.log(`✅ Uploaded file content: ${block.type}`);
        } catch (error) {
          console.error("❌ Error uploading file content:", error);
        }
      } else {
        // text upload
        const payload = {
          assignmentId,
          type: block.type,
          content: block.content,
          uploadedBy: 10,
          orderIndex: index,
        };
  
        try {
          const response = await axios.post(
            `${VITE_ASSIGNMENT_API_DOMAIN}/assignmentContentItem/add`,
            payload,
            {
              headers: {
                token: token,
              },
            }
          );
          if (response.data.code !== "200") {
            alert("Error uploading text content");
            console.log("🧾 block", block);
            console.log("🧾 response", response);
            return;
          }
          console.log(`✅ Uploaded text content: ${block.type}`);
        } catch (error) {
          console.error("❌ Error uploading text content:", error);
        }
      }
    });
};

export const handleAssignmentsDelete = async (initialCourseDetails, token) => {
    console.log("🧾 initialCourseDetails", initialCourseDetails);
    const assignmentIds = initialCourseDetails
      .flatMap(detail => detail.assignments ?? [])
      .map(assignment => assignment.id);
  
    const deletePromises = assignmentIds.map(async (id) => {
      try {
        const response = await axios.delete(`${VITE_ASSIGNMENT_API_DOMAIN}/assignment/delete/${id}`, {
          headers: {
            token,
            'X-Timezone': getBrowserTimeZone(),
          }
        });
        console.log("🧾 response", response);
        const isSuccess = response.data.code === "200";
  
        if (isSuccess) {
          console.log(`✅ Deleted assignment ${id}`, response.data);
        } else {
          console.error(`❌ Failed to delete assignment ${id}:`, response.data);
        }
  
        return { id, success: isSuccess, data: response.data };
      } catch (error) {
        console.error(`⚠️ Error deleting assignment ${id}:`, error);
        return { id, success: false, error };
      }
    });
  
    const results = await Promise.all(deletePromises);
    console.log("📦 Assignment delete summary:", results);
  
    return results; // 필요 시 호출한 쪽에서 활용 가능
  };
// export const handleAssignmentsDelete = async (initialCourseDetails, token) => {
//     const assignmentIds = initialCourseDetails
//     .flatMap(detail => detail.assignments ?? [])
//     .map(assignment => assignment.id);

//     try {
//         // 2. 병렬 삭제 요청
//         await Promise.all(
//         assignmentIds.map(id =>
//             axios.delete(`${VITE_ASSIGNMENT_API_DOMAIN}/assignment/delete/${id}`, {
//             headers: {
//                 token,
//                 'X-Timezone': getBrowserTimeZone(),
//             } 
//             }).catch(err => {
//             console.error(`❌ Failed to delete assignment ${id}:`, err);
//             })
//         )
//         );
//         console.log("✅ All assignments deleted and course details reloaded.");

//     } catch (error) {
//         console.error("❌ Error during bulk assignment deletion:", error);
//     }
// };




