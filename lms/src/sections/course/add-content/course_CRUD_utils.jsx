import axios from 'axios';
import { ASSIGNMENT_TYPES } from './assignment/assignment_CRUD_utils';
import { getFileMetadata, getBatchFileMetadata } from '../../../utils/fileMetadataCache';
import { collectFileIds, buildFileObject, createDefaultFileMetadata } from '../../../utils/fileUtils';
import { deduplicateRequest } from '../../../utils/requestDeduplication';

const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;

export const FILE_TYPES = [
  "Course Slides",
  "Textbook",
  "Course Notes",
  "Others"
];


export const getBadgeColor = (type) => {
  switch (type.toLowerCase()) {
    case 'course slides':
      return 'bg-[rgba(35,190,58,1)]';
    case 'textbook':
      return 'bg-[rgba(242,115,22,1)]';
    case 'course notes':
      return 'bg-[rgba(246,61,104,1)]';
    case 'others':
      return 'bg-gray-400';
    default:
      return 'bg-gray-300';
  }
};


// export const normalizeCourseContentItems = async (items, token) => {
//     const sortedItems = [...items].sort((a, b) => a.orderIndex - b.orderIndex);

//     console.log("IN NORMALIZE COURSE CONTENT FUNCTION")

//     const simplified = await Promise.all(
//       sortedItems.map(async (item) => {
//         if (item.type === "file" || FILE_TYPES.includes(item.type) || ASSIGNMENT_TYPES.includes(item.type)) {
//           const result = await fetchFileById(item.fileId, token);
//           if (!result) {
//             return {
//               type: item.type,
//               id: item.id,
//               content: null,
//               fileId: item.fileId,
//             };
//           }

//           const { meta, file } = result;

//           if (meta.category === "image") {
//             const base64 = await blobToBase64(file);
//             return {
//               type: "image",
//               id: item.id,
//               content: file,
//               src: base64,
//               fileId: item.fileId,
//             };
//           }

//           if (meta.category === "file" || FILE_TYPES.includes(meta.category) || ASSIGNMENT_TYPES.includes(meta.category)) {
//             return {
//               type: meta.category,
//               id: item.id,
//               content: file,
//               name: meta.name,
//               size: meta.size,
//               mime: meta.type,
//               fileId: item.fileId,
//             };
//           }

//           return {
//             type: meta.category ?? "file",
//             id: item.id,
//             content: file,
//             fileId: item.fileId,
//           };
//         }

//         return {
//           type: item.type,
//           id: item.id,
//           content: item.content,
//         };
//       })
//     );

//     return simplified;
//   };

// START OF NEW CODE FOR REDUCING LOADING TIME

/**
 * 优化的课程内容项标准化函数 - 使用文件元数据缓存
 * @param {Array} items - 课程内容项数组
 * @param {string} token - 访问令牌
 * @param {boolean} loadFileContent - 是否加载文件内容（默认false，只获取元数据）
 * @returns {Promise<Array>} 标准化后的内容项数组
 */
export const normalizeCourseContentItems = async (items, token, loadFileContent = false) => {
  if (!items || items.length === 0) return [];

  const sortedItems = [...items].sort((a, b) => a.orderIndex - b.orderIndex);

  return await Promise.all(
    sortedItems.map(async (item) => {
      if (item.type === "file" && item.fileId) {
        try {
          // 使用缓存的文件元数据获取（依赖外部预加载）
          const metadata = await getFileMetadata(item.fileId, token);
          return buildFileObject(item, metadata, token, loadFileContent);
        } catch (err) {
          console.error("Error fetching file metadata:", err);
          return buildFileObject(item, createDefaultFileMetadata(item.fileId), token, loadFileContent);
        }
      }

      // For text/content type items
      return {
        id: item.id,
        type: item.type,
        content: item.content ?? "",
      };
    })
  );
};

/**
 * 批量预加载文件元数据
 * @param {Array} items - 课程内容项数组
 * @param {string} token - 访问令牌
 * @returns {Promise<Set>} 文件ID集合
 */
export const preloadFileMetadata = async (items, token) => {
  if (!items || items.length === 0) return new Set();

  const fileIds = collectFileIds(items);

  if (fileIds.length > 0) {
    await getBatchFileMetadata(fileIds, token);
  }

  return new Set(fileIds);
};



// END OF NEW CODE

// --- NEW CODE BY RAJ

// helper: normalize file rows into the “content block” the UI expects
const fileRowToBlock = (row) => ({
  id: row.id,
  type: "file",
  fileId: row.id,
  name: row.name,
  path: row.path,
  size: row.size,
  category: row.category || row.type,
});



// helper: normalize “items” from /courseContent/selectByCourseIdWithItems
const normalizeItems = (items = []) =>
  items.map((it) =>
    it.type === "text"
      ? { id: it.id, type: "text", content: it.content ?? "<div><br></div>" }
      : {
        id: it.id,
        type: "file",
        fileId: it.fileId,
        name: it.name,
        path: it.path,
        size: it.size,
        content: null,
      }
  );

  export async function fetchCoursePageBundle(courseId, userId, token, timezone) {
    try {
      const API = import.meta.env.VITE_COURSE_API_DOMAIN_NAME; // 8080
      const FILE_API = "https://api.xlearnedu.com:8084/api";   // 8084
  
      const headers = {
        token,
        "X-Timezone": timezone,
      };
  
      console.log("📡 Fetching in parallel:", { courseId, userId });
  
  
      // ----------------------------------------------------
      // 1️⃣ Pre-fetch ONLY the teacherId
      // (Does NOT modify or disturb your Promise.all order)
      // ----------------------------------------------------
      const courseLookup = await axios.get(`${API}/course/selectById/${courseId}`, { headers });
      const teacherId = courseLookup?.data?.data?.teacherId;
      console.log("👨‍🏫 teacherId for schedule =", teacherId);
  
  
      // ----------------------------------------------------
      // 2️⃣ Now run your EXACT Promise.all — NO CHANGES
      // ----------------------------------------------------
      const [
        courseRes,
        weeksRes,
        courseInfoRes,
        assignmentsRes,
        courseFilesRes,
        assignmentFilesRes,
        scheduleRes
      ] = await Promise.all([
        // COURSE INFO
        axios.get(`${API}/course/selectById/${courseId}`, { headers }),
  
        // WEEKS WITH ITEMS
        axios.get(`${API}/courseContent/selectByCourseIdWithItems/${courseId}`, { headers }),
  
        // ABOUT / SUMMARY blocks
        axios.get(`${API}/courseContentItem/selectCourseInfo/${courseId}`, { headers }),
  
        // ASSIGNMENT LIST
        axios.get(`${API}/assignment/selectByCourseId/${courseId}`, { headers }),
  
        // FILES (8084)
        axios.get(`${FILE_API}/courseContentItem/selectCourseFilesByCourseId`, {
          params: { courseId },
          headers: { token },
        }),
  
        // ASSIGNMENT FILES (8084)
        axios.get(`${FILE_API}/assignmentContentItem/selectAssignmentFilesByCourseId`, {
          params: { courseId },
          headers: { token },
        }),
  
        // ⭐ FIXED SCHEDULE API — ONLY THIS LINE CHANGED
        axios.get(
          `${API}/courseSchedule/selectAll?courseId=${courseId}&professorId=${teacherId}`,
          { headers }
        )
      ]);
  
      // ----------------------------------------------------
      // 🔍 Assignment Flattening (unchanged)
      // ----------------------------------------------------
      const assignmentList =
        (assignmentsRes?.data?.data ?? []).flatMap((group) =>
          (group.assignments ?? []).map((a) => ({
            id: a.id,
            title: a.title,
            criteria: a.criteria,
            due: a.due,
            courseContentId: a.courseContentId,
          }))
        );
  
      // ----------------------------------------------------
      // 📁 COURSE FILES (unchanged)
      // ----------------------------------------------------
      const courseFiles = (courseFilesRes?.data?.data ?? []).map(f => ({
        fileId: f.id,
        name: f.name ?? "Untitled",
        path: f.path,
        type: f.type,
        category: f.category ?? "Course Slides",
        badgeType: f.category ?? "Course Slides",
      }));
  
  
      // ----------------------------------------------------
      // 📁 ASSIGNMENT FILES (unchanged)
      // ----------------------------------------------------
      const assignmentFiles = (assignmentFilesRes?.data?.data ?? []).map(f => ({
        fileId: f.id,
        assignmentId: f.assignmentId,
        name: f.name ?? "Untitled",
        path: f.path,
        type: f.type,
        assignmentType: f.category ?? "Homework",
        dueTime: f.createTime,
      }));
  
  
      // ----------------------------------------------------
      // 🎁 RETURN CLEAN BUNDLE (unchanged)
      // ----------------------------------------------------
      return {
        course: courseRes?.data?.data ?? {},
        weeks: weeksRes?.data?.data ?? [],        // ✔ untouched
        courseInfoBlocks: courseInfoRes?.data?.data ?? [],
        assignmentList,
        courseFiles,
        assignmentFiles,
        schedule: scheduleRes?.data?.data ?? [],  // ✔ now correct
      };
  
    } catch (err) {
      console.error("❌ Error fetching course bundle:", err);
      throw err;
    }
  }  


// --- END NEW CODE BY RAJ ---

export const getCourseInfo = async (courseId, token) => {
  return deduplicateRequest(`course-info-${courseId}`, async () => {
    try {
      const response = await axios.get(`${VITE_COURSE_API_DOMAIN}/course/selectById/${courseId}`, {
        headers: {
          'token': token
        }
      });
      if (response.data.code !== "200") {
        // alert("Error fetching course info");
        return;
      }
      const responseData = response.data.data;
      return responseData;
    } catch (error) {
      console.error("Error fetching course info:", error);
    }
  });
}

export const getCourseDetails = async (courseId, token) => {
  return deduplicateRequest(`course-details-${courseId}`, async () => {
    try {
      const response = await axios.get(`${VITE_COURSE_API_DOMAIN}/courseContent/selectByCourseIdWithItems/${courseId}`, {
        headers: {
          'token': token
        }
      });
      if (response.data.code !== "200") {
        // alert("Error fetching course details");
        return;
      }

      return response.data.data;
    } catch (error) {
      console.error("Error fetching course details:", error);
    }
  });
}

export const getCourseContentInfo = async (courseId, token) => {
  return deduplicateRequest(`course-content-info-${courseId}`, async () => {
    const API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;

    try {
      const response = await axios.get(`${API_DOMAIN}/courseContentItem/selectCourseInfo/${courseId}`, {
        headers: { token },
      });

      if (response.data.code !== "200") {
        // alert("Error fetching course content info");
        return [];
      }

      const responseData = response.data.data;

      // 预加载文件元数据
      await preloadFileMetadata(responseData, token);

      // 使用优化的标准化函数（不加载文件内容）
      const simplifiedContents = await normalizeCourseContentItems(responseData, token, false);
      return simplifiedContents;

    } catch (error) {
      console.error("Error fetching course content info:", error);
      return [];
    }
  });
};

export const handleCourseAdd = async (courseInfo, token) => {
  try {
    const payload = {
      name: courseInfo.name,
      courseCode: courseInfo.courseCode,
      teacherId: courseInfo.teacherId,
      school: courseInfo.school,
      semester: courseInfo.semester,
      teacherName: courseInfo.teacherName,
      teacherPhone: courseInfo.teacherPhone,
      teacherEmail: courseInfo.teacherEmail,
      title: courseInfo.title
    };
    const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/course/add`, payload, {
      headers: {
        'token': token
      }
    });
    return response;
  } catch (error) {
    console.error("Error publishing a course:", error);
  }

}

export const handleInstructorAdd = async (courseId, userId, token) => {
  try {
    const payload = {
      courseId: courseId,
      userId: userId
    }
    const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/learn/add`, payload, {
      headers: {
        'token': token
      }
    });
    return response;
  } catch (error) {
    console.error("Error adding instructor to course:", error);
  }
}

export const handleCourseEdit = async (courseId, courseInfo, token) => {
  try {
    const payload = {
      name: courseInfo.name,
      courseCode: courseInfo.courseCode,
      teacherId: courseInfo.teacherId,
      school: courseInfo.school,
      semester: courseInfo.semester,
      teacherName: courseInfo.teacherName,
      teacherPhone: courseInfo.teacherPhone,
      teacherEmail: courseInfo.teacherEmail,
      title: courseInfo.title,
      id: courseId
    }
    const response = await axios.put(`${VITE_COURSE_API_DOMAIN}/course/update`, payload, {
      headers: {
        'token': token
      }
    });
    if (response.data.code !== "200") {
      // alert("Error editing course");
      return;
    }
    return response;
  } catch (error) {
    console.error("Error editing course:", error);
  }
}

export const handleCourseContentDelete = async (initialCourseContents, token) => {
  const deletePromises = initialCourseContents
    .filter(content => content.id)
    .map(async (content) => {
      if (content.status === "E") {
        const contents = content.contents ?? [];
        for (const c of contents) {
          if (!c.id) continue;

          // delete course content
          const contentRes = await axios.delete(
            `${VITE_COURSE_API_DOMAIN}/courseContentItem/delete/${c.id}`,
            {
              headers: { token },
            }
          );

          if (contentRes.data.code !== "200") {
            console.error(`❌ Failed to delete content with id ${c.id}`);
          }

          // delete file if exists
          if (c.fileId) {
            const fileRes = await axios.delete(
              `${VITE_COURSE_API_DOMAIN}/diskFiles/delete/${c.fileId}`,
              {
                headers: { token },
              }
            );

            if (fileRes.data.code !== "200") {
              console.error(`❌ Failed to delete file with id ${c.fileId}`);
            }
          }

        }

      }
      else if (content.status === "D") {
        try {
          const response = await axios.delete(`${VITE_COURSE_API_DOMAIN}/courseContent/delete/${content.id}`, {
            headers: {
              'token': token,
            },
          });

          if (response.data.code !== "200") {
            console.error(`❌ Failed to delete content with id ${content.id}`);
          }
          const contents = content.contents ?? [];
          for (const c of contents) {
            if (!c.id) continue;

            // delete course content
            const contentRes = await axios.delete(
              `${VITE_COURSE_API_DOMAIN}/courseContentItem/delete/${c.id}`,
              {
                headers: { token },
              }
            );

            if (contentRes.data.code !== "200") {
              console.error(`❌ Failed to delete content with id ${content.id}`);
            }
            // delete file if exists
            if (c.fileId) {
              const fileRes = await axios.delete(
                `${VITE_COURSE_API_DOMAIN}/diskFiles/delete/${c.fileId}`,
                {
                  headers: { token },
                }
              );

              if (fileRes.data.code !== "200") {
                console.error(`❌ Failed to delete file with id ${c.fileId}`);
              }
            }
          }
          // if (content.fileId) {
          //   console.log("🧾 content.fileId", content.fileId);
          //   const fileRes = await axios.delete(
          //     `${VITE_COURSE_API_DOMAIN}/diskFiles/delete/${content.fileId}`,
          //     {
          //       headers: {
          //         'token': token
          //       }
          //     }
          //   );

          //   if (fileRes.data.code !== "200") {
          //     console.error(`❌ Failed to delete file with id ${content.fileId}`);
          //   }
          // }
        } catch (error) {
          console.error(`⚠️ Error deleting content with id ${content.id}:`, error);
        }
      }
    });

  await Promise.all(deletePromises);
};

export const handleCourseInfoContentDelete = async (contents, token) => {
  const deletePromises = contents
    .filter(content => content.id)
    .map(async (content) => {
      try {
        const response = await axios.delete(`${VITE_COURSE_API_DOMAIN}/courseContentItem/delete/${content.id}`, {
          headers: {
            'token': token
          }
        });

        if (response.data.code !== "200") {
          console.error(`❌ Failed to delete content with id ${content.id}`);
        }
        if (content.fileId) {
          const fileRes = await axios.delete(
            `${VITE_COURSE_API_DOMAIN}/diskFiles/delete/${content.fileId}`,
            {
              headers: {
                'token': token
              }
            }
          );

          if (fileRes.data.code !== "200") {
            console.error(`❌ Failed to delete file with id ${content.fileId}`);
          }
        }
      } catch (error) {
        console.error(`⚠️ Error deleting content with id ${content.id}:`, error);
      }
    });

  await Promise.all(deletePromises);
}

export const handleAssignmentDelete = async (initialAssignmentsList, token) => {
  const deletePromises = initialAssignmentsList
    .filter(assignment => assignment.id)
    .map(async (assignment) => {
      try {
        const response = await axios.delete(`${VITE_COURSE_API_DOMAIN}/assignment/delete/${assignment.id}`, {
          headers: {
            'token': token
          }
        });
        if (response.data.code !== "200") {
          console.error(`❌ Failed to delete assignment with id ${assignment.id}`);
        }
      } catch (error) {
        console.error(`⚠️ Error deleting assignment with id ${assignment.id}:`, error);
      }
    });

  await Promise.all(deletePromises);
}


// handle add a course details (title, name, description, etc)
export const handleContentAdd = async (courseId, description, name, title, orderIndex, token) => {
  try {
    const payload = {
      courseId: courseId,
      description: description,
      name: name,
      title: title,
      orderIndex: orderIndex
    }
    const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/courseContent/add`, payload, {
      headers: {
        'token': token
      }
    });
    return response;
  } catch (error) {
    console.error("Error adding a course content:", error);
  }
}

// export const handleCourseContentEdit = async (courseId, courseContentId, contents, userId, token) => {

// }

export const handleCourseContentUpload = async (courseId, contents, userId, token) => {
  contents.forEach(async (block, index) => {
    if (["image", "video", "file"].includes(block.type) || FILE_TYPES.includes(block.type)) {
      // file upload 
      const formData = new FormData();
      formData.append("file", block.content);
      formData.append("category", block.type);
      formData.append("courseId", courseId);
      formData.append("userId", userId);
      formData.append("isCourseInfo", 1);
      formData.append("analysis", 0);
      formData.append("orderIndex", index);

      try {
        const response = await axios.post(
          `${VITE_COURSE_API_DOMAIN}/courseContentItem/addWithFile`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              token: token,
            },
          }
        );
        if (response.data.code !== "200") {
          // alert("Error uploading file content");
          return;
        }
      } catch (error) {
        console.error("❌ Error uploading file content:", error);
      }
    } else {
      // text upload
      const payload = {
        courseId: courseId,
        folderId: null,
        type: block.type,
        fileId: null,
        content: block.content,
        uploadedBy: 10,
        isCourseInfo: 1,
        orderIndex: index,
      };

      try {
        const response = await axios.post(
          `${VITE_COURSE_API_DOMAIN}/courseContentItem/add`,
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

// handle upload course details content
export const handleCourseDetailsContentUpload = async (courseId, courseContentId, contents, userId, token) => {
  contents.forEach(async (block, index) => {
    if (["image", "video", "file"].includes(block.type) || FILE_TYPES.includes(block.type)) {
      // file upload 
      const formData = new FormData();
      formData.append("file", block.content);
      formData.append("folderId", courseContentId);
      formData.append("category", block.type);
      formData.append("courseId", courseId);
      formData.append("userId", userId);
      formData.append("isCourseInfo", 0);
      formData.append("analysis", 0);
      formData.append("orderIndex", index);

      try {
        const response = await axios.post(
          `${VITE_COURSE_API_DOMAIN}/courseContentItem/addWithFile`,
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
        courseId: courseId,
        folderId: courseContentId,
        type: block.type,
        fileId: null,
        content: block.content,
        uploadedBy: 10,
        isCourseInfo: 0,
        orderIndex: index,
      };

      try {
        const response = await axios.post(
          `${VITE_COURSE_API_DOMAIN}/courseContentItem/add`,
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


export const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result); // result is a base64 data URL
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};
