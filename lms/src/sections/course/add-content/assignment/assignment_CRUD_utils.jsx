import axios from "axios";
import { deduplicateRequest } from "../../../../utils/requestDeduplication";

const VITE_ASSIGNMENT_API_DOMAIN = import.meta.env.VITE_ASSIGNMENT_API_DOMAIN_NAME;
export const ASSIGNMENT_TYPES = [
  "Homework",
  "Lab Manual",
  "Team Project",
  "Others"
];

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

  export const normalizeAssignmentItems = (items = [], assignmentFiles = []) => {
    console.log("🛠 NORMALIZING ITEMS:", items);

    if (!Array.isArray(items)) {
        console.warn("⚠ normalizeAssignmentItems: items is not an array", items);
        return [];
    }

    return items.map(item => {
        // 📝 TEXT BLOCKS
        if (item.type === "text") {
            return {
                id: item.id,
                type: "text",
                content: item.content ?? "<div><br></div>"
            };
        }

        // 📄 FILE BLOCKS
        if (item.type === "file") {
            const meta = assignmentFiles.find(f => f.fileId === item.fileId);

            return {
                id: item.id,
                type: "file",
                fileId: item.fileId,
                name: meta?.name || "Unknown file",
                size: meta?.size || 0,
                path: meta?.path || "",
                assignmentType: meta?.assignmentType || "",
                content: null,   // NO blob here because backend does not send it
            };
        }

        return item;
    });
};


  

  export const getBadgeColor = (type) => {
    switch (type.toLowerCase()) {
      case 'homework':
        return 'bg-sky-400';
      case 'lab':
      case 'lab manual':
        return 'bg-indigo-500';
      case 'project':
      case 'team project':
        return 'bg-green-500';
      case 'others':
        return 'bg-gray-400';
      default:
        return 'bg-gray-300';
    }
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
            // alert("Error fetching assignment info");
            return;
        }
        const responseData = response.data.data;
        return responseData;
    } catch (error) {
        console.error("Error fetching assignment info:", error);
    }
  }

export const getAssignmentContents = async (assignmentId, token) => {
    return deduplicateRequest(`assignment-contents-${assignmentId}`, async () => {
        try {
            const response = await axios.get(`${VITE_ASSIGNMENT_API_DOMAIN}/assignmentContentItem/selectByAssignmentId/${assignmentId}`, {
                headers: {
                    'token': token,
                    'X-Timezone': getBrowserTimeZone(),
                }
            });
            console.log("RAJ RAJ RAJ", response);
            
            if (response.data.code !== "200") {
                // alert("Error fetching assignment contents");
                return;
            }
            const responseData = response.data.data;
            return responseData;
        } catch (error) {
            console.error("Error fetching assignment contents:", error);
        }
    });
}
  // get assignment list by course id
  export const getAssignmentListByCourseId = async (courseId, token) => {
    return deduplicateRequest(`assignment-list-${courseId}`, async () => {
        try {
            const response = await axios.get(`${VITE_ASSIGNMENT_API_DOMAIN}/assignment/selectByCourseId/${courseId}`, {
                headers: {
                    'token': token,
                    'X-Timezone': getBrowserTimeZone(),
                }
            });
            if (response.data.code !== "200") {
                // alert("Error fetching assignment list");
                return;
            }
            const responseData = response.data.data;
            return responseData;
        } catch (error) {
            console.error("Error fetching assignment list:", error);
        }
    });
}

  export const handleAssignmentsPerWeekAdd = async (courseId, courseContentId, assignments, userId, token) => {
      console.log("🧾 assignments", assignments);
      for (const assignment of assignments) {
        if (!assignment.status || (assignment.status !== "D" && assignment.status !== "L")) {
          if (assignment.status === "E") {
            const { dueTime, type, title, contents } = assignment;
            const due = formatToDateTimeString(dueTime);
            const start = formatToDateTimeString(new Date());

            const payload = {
                id: assignment.id,
                courseId,
                courseContentId,
                criteria: type,
                description: "",
                due,
                start,
                title,
                userId,
                group: Boolean(assignment?.isGroup),
            };

            const response = await axios.put(
                `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/update`,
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
                continue; 
            }
            await handleAssignmentContentUpload(courseId, assignment.id, assignment.contents, userId, token);
          } else {
            const { dueTime, type, title, contents } = assignment;

            try {
              const due = formatToDateTimeString(dueTime);
              const start = formatToDateTimeString(new Date());

              const payload = {
                  allowedSubmissionTimes: 20,
                  courseId,
                  courseContentId,
                  criteria: type,
                  description: "",
                  due,
                  gradePublish: false,
                  groupMode: "",
                  groupSize: 1,
                  start,
                  title,
                  userId,
                  group: Boolean(assignment?.isGroup),
                  //is_group: Boolean(assignment?.isGroup),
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

              // assignment.contents 와 handleAssignmentContentUpload 호출
              await handleAssignmentContentUpload(courseId, assignmentId, contents, userId, token);

            } catch (err) {
              console.error(`❌ Error while processing assignment "${assignment.title}":`, err);
            }
          }
      }
    }
};

// handle upload course details content
export const handleAssignmentContentUpload = async (courseId, assignmentId, contents, userId, token) => {
    contents.forEach(async (block, index) => {
      if (["image", "video", "file"].includes(block.type) || ASSIGNMENT_TYPES.includes(block.type))  {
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
        } catch (error) {
          console.error("❌ Error uploading text content:", error);
        }
      }
    });
};

export const handleAssignmentsDelete = async (initialCourseDetails, token) => {
  const deletePromises = initialCourseDetails
    .flatMap(detail => detail.assignments ?? [])
    .map(async (assignment) => {
        if (assignment.status && assignment.status === "E") {
          // delete contents under this assignment
          const contents = assignment.contents ?? [];
          for (const content of contents) {
            if (!content.id) continue;

            // delete course content
            const contentRes = await axios.delete(
              `${VITE_ASSIGNMENT_API_DOMAIN}/assignmentContentItem/delete/${content.id}`,
              {
                headers: { token },
              }
            );

            if (contentRes.data.code !== "200") {
              console.error(`❌ Failed to delete content with id ${content.id}`);
            }

            // delete file if exists
            if (content.fileId) {
              const fileRes = await axios.delete(
                `${VITE_ASSIGNMENT_API_DOMAIN}/diskFiles/delete/${content.fileId}`,
                {
                  headers: { token },
                }
              );
              
            if (fileRes.data.code !== "200") {
              console.error(`❌ Failed to delete file with id ${content.fileId}`);
            }
          }
        }
        }
        else if (assignment.status && assignment.status === "D") {
        try {
          // Step 1: delete contents under this assignment
          const contents = assignment.contents ?? [];

          for (const content of contents) {
            if (!content.id) continue;
            
            // delete course content
            const contentRes = await axios.delete(
              `${VITE_ASSIGNMENT_API_DOMAIN}/assignmentContentItem/delete/${content.id}`,
              {
                headers: { token },
              }
            );

            if (contentRes.data.code !== "200") {
              console.error(`❌ Failed to delete content with id ${content.id}`);
            }
            // delete file if exists
            if (content.fileId) {
              const fileRes = await axios.delete(
                `${VITE_ASSIGNMENT_API_DOMAIN}/diskFiles/delete/${content.fileId}`,
                {
                  headers: { token },
                }
              );

              if (fileRes.data.code !== "200") {
                console.error(`❌ Failed to delete file with id ${content.fileId}`);
              }
            }
          }

          // Step 2: delete the assignment itself
          const assignmentRes = await axios.delete(
            `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/delete/${assignment.id}`,
            {
              headers: {
                token,
                'X-Timezone': getBrowserTimeZone(),
              },
            }
          );

          const isSuccess = assignmentRes.data.code === "200";
          if (!isSuccess) {
            console.error(`❌ Failed to delete assignment ${assignment.id}:`, assignmentRes.data);
          } 

          return { id: assignment.id, success: isSuccess, data: assignmentRes.data };
        } catch (error) {
          console.error(`⚠️ Error deleting assignment ${assignment.id}:`, error);
          return { id: assignment.id, success: false, error };
        }
      }

    });

  const results = await Promise.all(deletePromises);
  return results;
};

// export const handleAssignmentsDelete = async (initialCourseDetails, token) => {
//     const assignmentIds = initialCourseDetails
//       .flatMap(detail => detail.assignments ?? [])
//       .map(assignment => assignment.id);
  
//     const deletePromises = assignmentIds.map(async (id) => {
//       try {
//         const response = await axios.delete(`${VITE_ASSIGNMENT_API_DOMAIN}/assignment/delete/${id}`, {
//           headers: {
//             token,
//             'X-Timezone': getBrowserTimeZone(),
//           }
//         });
//         const isSuccess = response.data.code === "200";
  
//         if (isSuccess) {
//         } else {
//           console.error(`❌ Failed to delete assignment ${id}:`, response.data);
//         }
  
//         return { id, success: isSuccess, data: response.data };
//       } catch (error) {
//         console.error(`⚠️ Error deleting assignment ${id}:`, error);
//         return { id, success: false, error };
//       }
//     });
  
//     const results = await Promise.all(deletePromises);
  
//     return results; // 필요 시 호출한 쪽에서 활용 가능
//   };
