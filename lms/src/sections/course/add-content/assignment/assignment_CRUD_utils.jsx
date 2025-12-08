import axios from "axios";
import { deduplicateRequest } from "../../../../utils/requestDeduplication";

const VITE_ASSIGNMENT_API_DOMAIN = import.meta.env.VITE_ASSIGNMENT_API_DOMAIN_NAME;
const VITE_QUIZ_API_DOMAIN = import.meta.env.VITE_QUIZ_API_DOMAIN_NAME;
export const ASSIGNMENT_TYPES = [
  "Homework",
  "Lab Manual",
  "Team Project",
  "Quiz",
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

    if (!Array.isArray(items)) {
        console.warn("⚠ normalizeAssignmentItems: items is not an array", items);
        return [];
    }

    return items.map(item => {
        if (item.type === "text") {
            return {
                id: item.id,
                type: "text",
                content: item.content ?? "<div><br></div>"
            };
        }
        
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
      case 'quiz':
        return 'bg-orange-400';
      case 'others':
        return 'bg-gray-400';
      default:
        return 'bg-gray-300';
    }
};

  export const getAssignmentInfo = async (courseId, token) => {
    try {
      //const response = await axios.get(`https://dev.xlearnedu.com:8084/api/assignment/selectByCourseId/${courseId}`, {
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
          //const response = await axios.get(`https://dev.xlearnedu.com:8084/api/assignment/selectByCourseId/${courseId}`, {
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
            return;
          }
        } catch (error) {
          console.error("Error uploading file content:", error);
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
            return;
          }
        } catch (error) {
          console.error("Error uploading text content:", error);
        }
      }
    });
};

export const handleAssignmentsDelete = async (initialCourseDetails, token) => {
  // 防御：没有数据就直接返回空数组，避免 undefined.flatMap 报错
  const list = Array.isArray(initialCourseDetails) ? initialCourseDetails : [];
  const items = list.flatMap((detail) => detail.assignments ?? []);

  const deletePromises = items.map(async (item) => {
    const isQuiz =
      item.isQuiz === true ||
      item.quizId != null ||
      item.type === "Quiz" ||
      item.type === "quiz" ||
      item.criteria === "Quiz";

    // ---- 不删情况：status 不是 "D" 一律跳过 ----
    if (!item?.status || item.status === "E") {
      // E = editing / 原始状态；其它未标记的也不删
      return { id: item.id, success: true, skipped: true };
    }
    if (item.status !== "D") {
      return { id: item.id, success: true, skipped: true };
    }

    try {
      // ================= ① Quiz 删除 =================
      if (isQuiz) {
        const quizId = item.quizId || item.id;
        if (!quizId) {
          console.warn("Quiz item to delete has no id:", item);
          return { id: item.id, success: false, isQuiz: true, error: "missing quizId" };
        }

        const quizRes = await axios.delete(
          `${VITE_QUIZ_API_DOMAIN}/quiz/delete/${quizId}`,
          {
            headers: {
              token,
              "X-Timezone": getBrowserTimeZone(),
            },
          }
        );

        const ok = quizRes?.data?.code === "200";
        if (!ok) {
          console.error(`❌ Failed to delete quiz ${quizId}:`, quizRes?.data);
        }

        return {
          id: quizId,
          success: ok,
          isQuiz: true,
          data: quizRes?.data,
        };
      }

      // ================= ② 普通作业删除 =================
      const contents = item.contents ?? [];

      // 先删 assignment 底下的 content item + 文件
      for (const content of contents) {
        if (!content?.id) continue;

        // 删除 assignmentContentItem
        try {
          const contentRes = await axios.delete(
            `${VITE_ASSIGNMENT_API_DOMAIN}/assignmentContentItem/delete/${content.id}`,
            { headers: { token } }
          );

          if (contentRes?.data?.code !== "200") {
            console.error(`❌ Failed to delete content with id ${content.id}`, contentRes?.data);
          }
        } catch (e) {
          console.error(`⚠️ Error deleting content ${content.id}:`, e);
        }

        // 如果有 fileId，再删文件
        if (content.fileId) {
          try {
            const fileRes = await axios.delete(
              `${VITE_ASSIGNMENT_API_DOMAIN}/diskFiles/delete/${content.fileId}`,
              { headers: { token } }
            );

            if (fileRes?.data?.code !== "200") {
              console.error(`❌ Failed to delete file with id ${content.fileId}`, fileRes?.data);
            }
          } catch (e) {
            console.error(`⚠️ Error deleting file ${content.fileId}:`, e);
          }
        }
      }

      // 再删 assignment 本身
      const assignmentRes = await axios.delete(
        `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/delete/${item.id}`,
        {
          headers: {
            token,
            "X-Timezone": getBrowserTimeZone(),
          },
        }
      );

      const ok = assignmentRes?.data?.code === "200";
      if (!ok) {
        console.error(`❌ Failed to delete assignment ${item.id}:`, assignmentRes?.data);
      }

      return {
        id: item.id,
        success: ok,
        isQuiz: false,
        data: assignmentRes?.data,
      };
    } catch (error) {
      console.error(`⚠️ Error deleting item ${item.id}:`, error);
      return { id: item.id, success: false, error };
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
