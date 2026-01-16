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


export const normalizeCourseContentItems = async (items, token, loadFileContent = false) => {
  if (!items || items.length === 0) return [];

  const sortedItems = [...items].sort((a, b) => a.orderIndex - b.orderIndex);

  return await Promise.all(
    sortedItems.map(async (item) => {
      if (item.type === "file" && item.fileId) {
        try {
          const metadata = await getFileMetadata(item.fileId, token);
          return buildFileObject(item, metadata, token, loadFileContent);
        } catch (err) {
          console.error("Error fetching file metadata:", err);
          return buildFileObject(item, createDefaultFileMetadata(item.fileId), token, loadFileContent);
        }
      }

      return {
        id: item.id,
        type: item.type,
        content: item.content ?? "",
      };
    })
  );
};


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

const fileRowToBlock = (row) => ({
  id: row.id,
  type: "file",
  fileId: row.id,
  name: row.name,
  path: row.path,
  size: row.size,
  category: row.category || row.type,
});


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
    //THIS IS JUST TILL WE HAVE THE API PORT FIXED IT SHOULD BE SAME FOR ALL API 8080, THEN REMOVE FILE_API

    const API = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
    const FILE_API = "https://api.xlearnedu.com:8084/api";

    const headers = {
      token,
      "X-Timezone": timezone,
    };


    const courseLookup = await axios.get(`${API}/course/selectById/${courseId}`, { headers });
    const teacherId = courseLookup?.data?.data?.teacherId;


    const [
      courseRes,
      weeksRes,
      courseInfoRes,
      assignmentsRes,
      courseFilesRes,
      assignmentFilesRes,
      scheduleRes
    ] = await Promise.all([
      axios.get(`${API}/course/selectById/${courseId}`, { headers }),

      axios.get(`${API}/courseContent/selectByCourseIdWithItems/${courseId}`, { headers }),

      axios.get(`${API}/courseContentItem/selectCourseInfo/${courseId}`, { headers }),

      axios.get(`${API}/assignment/selectByCourseId/${courseId}`, { headers }),

      // NEED TO CHANGE THE FILE_API(8084) TO API(8080) WHEN THE API IS DEPLOYED IN STABLE SERVER
      axios.get(`${API}/courseContentItem/selectCourseFilesByCourseId`, {
        params: { courseId },
        headers: { token },
      }),

      // NEED TO CHANGE THE FILE_API(8084) TO API(8080) WHEN THE API IS DEPLOYED IN STABLE SERVER
      axios.get(`${API}/assignmentContentItem/selectAssignmentFilesByCourseId`, {
        params: { courseId },
        headers: { token },
      }),

      axios.get(
        `${API}/courseSchedule/selectAll?courseId=${courseId}&professorId=${teacherId}`,
        { headers }
      )
    ]);

    const assignmentList =
      (assignmentsRes?.data?.data ?? []).flatMap((group) => {
        const asgs = (group.assignments ?? []).map((a) => ({
          id: a.id,
          kind: "assignment",
          title: a.title ?? "Untitled",
          criteria: a.criteria ?? "Assignment",
          type: a.criteria ?? "Assignment",
          due: a.due ?? null,
          courseContentId: a.courseContentId ?? group.courseContentId,
        }));

        const quizzes = (group.quizzes ?? []).map((q) => ({
          id: `quiz-${q.id}`,
          quizId: q.id,
          kind: "quiz",
          title: q.title ?? "Untitled Quiz",
          criteria: "Quiz",
          type: "Quiz",
          due: q.dueAt ?? null,
          courseContentId: q.courseContentId ?? group.courseContentId,
        }));

        return [...asgs, ...quizzes];
      });



    const courseFiles = (courseFilesRes?.data?.data ?? []).map(f => ({
      fileId: f.id,
      name: f.name ?? "Untitled",
      path: f.path,
      type: f.type,
      category: f.category ?? "Course Slides",
      badgeType: f.category ?? "Course Slides",
    }));


    const assignmentFiles = (assignmentFilesRes?.data?.data ?? []).map(f => ({
      fileId: f.id,
      assignmentId: f.assignmentId,
      name: f.name ?? "Untitled",
      path: f.path,
      type: f.type,
      assignmentType: f.category ?? "Homework",
      dueTime: f.createTime,
    }));

    return {
      course: courseRes?.data?.data ?? {},
      weeks: weeksRes?.data?.data ?? [],
      courseInfoBlocks: courseInfoRes?.data?.data ?? [],
      assignmentList,
      courseFiles,
      assignmentFiles,
      schedule: scheduleRes?.data?.data ?? [],
    };

  } catch (err) {
    console.error("Error fetching course bundle:", err);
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

      await preloadFileMetadata(responseData, token);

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
            console.error(`Failed to delete content with id ${c.id}`);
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
              console.error(`Failed to delete file with id ${c.fileId}`);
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
            console.error(`Failed to delete content with id ${content.id}`);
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
              console.error(`Failed to delete content with id ${content.id}`);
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
                console.error(`Failed to delete file with id ${c.fileId}`);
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
          console.error(`Failed to delete content with id ${content.id}`);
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
            console.error(`Failed to delete file with id ${content.fileId}`);
          }
        }
      } catch (error) {
        console.error(`Error deleting content with id ${content.id}:`, error);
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
          console.error(`Failed to delete assignment with id ${assignment.id}`);
        }
      } catch (error) {
        console.error(`Error deleting assignment with id ${assignment.id}:`, error);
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
          return;
        }
      } catch (error) {
        console.error("Error uploading file content:", error);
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
          return;
        }
      } catch (error) {
        console.error("Error uploading text content:", error);
      }
    }
  });
};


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
          return;
        }
      } catch (error) {
        console.error("Error uploading file content:", error);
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
          return;
        }
      } catch (error) {
        console.error("Error uploading text content:", error);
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

export const handleCourseContentUpdate = async (courseContentId, data, token) => {
  try {
    const payload = {
      id: courseContentId,
      name: data.name,
      title: data.title,
      description: data.description,
      orderIndex: data.orderIndex,
    };

    const response = await axios.put(
      `${VITE_COURSE_API_DOMAIN}/courseContent/update`,
      payload,
      {
        headers: {
          token,
        },
      }
    );

    if (response.data.code !== "200") {
      console.error(`Failed to update course content with id ${courseContentId}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error updating course content:", error);
    return false;
  }
};

export const handleQuizDelete = async (quizzes, token) => {
  const deletePromises = (quizzes || [])
    .filter(q => q.quizId)
    .map(q =>
      axios.delete(`${VITE_COURSE_API_DOMAIN}/quiz/delete/${q.quizId}`, {
        headers: { token },
      })
    );

  await Promise.all(deletePromises);
};

